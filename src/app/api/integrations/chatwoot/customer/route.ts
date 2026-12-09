import { timingSafeEqual } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderItemDetailText, presentOrderItemConfiguration, fulfillmentLabel } from "@/lib/orderPresentation";
import { DELIVERY_FLOW, statusLabel } from "@/lib/orderWorkflow";
import { CLUB_ALENTO_SETTING_KEY, normalizeClubAlentoSettings } from "@/lib/clubAlento";
import {
  computeDrivingRoute,
  computeTwoWheelerRoute,
  computeWalkingRoute,
} from "@/lib/googleMapsServer";
import { resolveDeliveryPricing } from "@/lib/deliveryPricing";
import { customerCommercialSegment, customerDaysSince, customerFrequencyDays } from "@/lib/customerCommercialSegment";

function secureEqual(received: string, expected: string) {
  const left = Buffer.from(received);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

const SETTINGS_KEY = "pos_settings";

type DeliveryBand = {
  id: string;
  name?: string;
  minMeters: number;
  maxMeters: number;
  fee: number;
  active: boolean;
};

type SettingsValue = {
  store?: {
    address?: string;
    formattedAddress?: string;
    latitude?: number | null;
    longitude?: number | null;
  };
  deliveryBands?: DeliveryBand[];
};

function finiteCoordinate(value: unknown) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function phoneCandidates(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return { e164: "", local: [] as string[] };

  const local =
    digits.startsWith("57") && digits.length === 12 ? digits.slice(2) : digits;

  const e164 =
    digits.startsWith("57")
      ? `+${digits}`
      : digits.length === 10
        ? `+57${digits}`
        : `+${digits}`;

  return {
    e164,
    local: Array.from(new Set([digits, local].filter(Boolean))),
  };
}

function orderCode(source: string, sequenceNumber: number | null, id: number) {
  const number = sequenceNumber ?? id;
  return `${source}-${String(number).padStart(4, "0")}`;
}

// Preserve the established API enum while sharing the current commercial rule.
const signalCodes = {
  "Sin compras": "SIN_COMPRAS",
  "Nuevo": "NUEVO",
  "Activo": "ACTIVO",
  "Frecuente": "FRECUENTE",
  "Por recuperar": "POR_RECUPERAR",
} as const;

const ACTIVE_LIMIT = 20;
const HISTORY_LIMIT = 12;
const ACTIVE_STATUSES = ["DRAFT", "CONFIRMED", ...DELIVERY_FLOW.filter((status) => status !== "DELIVERED" && status !== "COMPLETED")] as const;
const contextOrderSelect = {
  id: true,
  sequenceNumber: true,
  source: true,
  status: true,
  fulfillmentType: true,
  subtotal: true,
  deliveryFee: true,
  discount: true,
  total: true,
  notes: true,
  deliveryZoneName: true,
  createdAt: true,
  updatedAt: true,
  scheduledFor: true,
  address: {
    select: {
      address: true,
      formattedAddress: true,
      neighborhood: true,
      city: true,
      notes: true,
      latitude: true,
      longitude: true,
    },
  },
  items: {
    orderBy: { id: "asc" },
    select: {
      productName: true,
      variantName: true,
      quantity: true,
      unitPrice: true,
      lineTotal: true,
      configuration: true,
      notes: true,
    },
  },
  payments: {
    orderBy: { id: "asc" },
    select: {
      method: true,
      amount: true,
      cashReceived: true,
      changeDue: true,
      status: true,
    },
  },
  clubPoint: {
    select: {
      points: true,
      amountBase: true,
    },
  },
} satisfies Prisma.OrderSelect;

function serializeContextOrder(order: Prisma.OrderGetPayload<{ select: typeof contextOrderSelect }>) {
  return {
      id: order.id,
      number: order.sequenceNumber ?? order.id,
      code: orderCode(order.source, order.sequenceNumber, order.id),
      source: order.source,
      status: order.status,
      statusLabel: statusLabel(order.status),
      fulfillmentType: order.fulfillmentType,
      fulfillmentLabel: fulfillmentLabel(order.fulfillmentType),
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.deliveryFee),
      discount: Number(order.discount),
      total: Number(order.total),
      notes: order.notes,
      deliveryZoneName: order.deliveryZoneName,
      pointsEarned: order.clubPoint?.points ?? 0,
      pointsBase:
        order.clubPoint?.amountBase == null
          ? null
          : Number(order.clubPoint.amountBase),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      scheduledFor: order.scheduledFor,
      address: order.address,
      items: order.items.map((item) => ({
        productName: item.productName,
        variantName: item.variantName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
        detail: orderItemDetailText(item.configuration),
        details: presentOrderItemConfiguration(item.configuration),
        notes: item.notes,
      })),
      payments: order.payments.map((payment) => ({
        method: payment.method,
        amount: Number(payment.amount),
        cashReceived:
          payment.cashReceived == null ? null : Number(payment.cashReceived),
        changeDue:
          payment.changeDue == null ? null : Number(payment.changeDue),
        status: payment.status,
      })),
  };
}

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const configuredKey = process.env.CHATWOOT_DASHBOARD_KEY?.trim() ?? "";
  const receivedKey = request.headers.get("x-alento-chatwoot-key")?.trim() ?? "";

  if (!configuredKey) {
    return NextResponse.json(
      { error: "La integración de Chatwoot todavía no tiene una clave configurada." },
      { status: 503 },
    );
  }

  if (!receivedKey || !secureEqual(receivedKey, configuredKey)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const rawPhone = request.nextUrl.searchParams.get("phone")?.trim() ?? "";
  const { e164, local } = phoneCandidates(rawPhone);

  if (!rawPhone || local.length === 0) {
    return NextResponse.json({ error: "Teléfono inválido." }, { status: 400 });
  }

  let customerId: number | null = null;

  if (e164) {
    const account = await prisma.customerAccount.findUnique({
      where: { phoneE164: e164 },
      select: { customerId: true },
    });
    customerId = account?.customerId ?? null;
  }

  const customer = customerId
    ? await prisma.customer.findUnique({
        where: { id: customerId },
        select: {
          id: true,
          name: true,
          phone: true,
          countryCode: true,
          email: true,
          notes: true,
          createdAt: true,
          addresses: {
            orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
            take: 1,
            select: {
              id: true,
              isDefault: true,
              label: true,
              address: true,
              formattedAddress: true,
              neighborhood: true,
              city: true,
              notes: true,
              latitude: true,
              longitude: true,
            },
          },
        },
      })
    : await prisma.customer.findFirst({
        where: { phone: { in: local } },
        select: {
          id: true,
          name: true,
          phone: true,
          countryCode: true,
          email: true,
          notes: true,
          createdAt: true,
          addresses: {
            orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
            take: 1,
            select: {
              id: true,
              isDefault: true,
              label: true,
              address: true,
              formattedAddress: true,
              neighborhood: true,
              city: true,
              notes: true,
              latitude: true,
              longitude: true,
            },
          },
        },
      });

  if (!customer) {
    return NextResponse.json({ error: "Cliente no encontrado." }, { status: 404 });
  }

  const orderWhere = {
    customerId: customer.id,
    status: { not: "CANCELED" as const },
  };

  const [ordersForMetrics, recentOrders, activeOrders, historyOrders, points, clubRow] = await Promise.all([
    prisma.order.findMany({
      where: orderWhere,
      orderBy: { createdAt: "desc" },
      select: {
        total: true,
        createdAt: true,
      },
    }),
    prisma.order.findMany({
      where: orderWhere,
      orderBy: { createdAt: "desc" },
      take: HISTORY_LIMIT,
      select: contextOrderSelect,
    }),
    prisma.order.findMany({
      where: { customerId: customer.id, status: { in: [...ACTIVE_STATUSES] } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: ACTIVE_LIMIT + 1,
      select: contextOrderSelect,
    }),
    prisma.order.findMany({
      where: { customerId: customer.id, status: { in: ["DELIVERED", "COMPLETED"] } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: HISTORY_LIMIT,
      select: contextOrderSelect,
    }),
    prisma.clubPointTransaction.aggregate({
      where: { customerId: customer.id },
      _sum: { points: true },
    }),
    prisma.appSetting.findUnique({ where: { key: CLUB_ALENTO_SETTING_KEY }, select: { value: true } }),
  ]);
  const clubSettings = normalizeClubAlentoSettings(clubRow?.value);

  const settingsRow = await prisma.appSetting.findUnique({
    where: { key: SETTINGS_KEY },
    select: { value: true },
  });
  const settings = (settingsRow?.value ?? null) as SettingsValue | null;
  const defaultAddress = customer.addresses[0] ?? null;
  const storeLatitude = finiteCoordinate(settings?.store?.latitude);
  const storeLongitude = finiteCoordinate(settings?.store?.longitude);
  const customerLatitude = finiteCoordinate(defaultAddress?.latitude);
  const customerLongitude = finiteCoordinate(defaultAddress?.longitude);

  let deliveryContext: {
    available: boolean;
    covered: boolean;
    distanceMeters: number | null;
    durationSeconds: number | null;
    quotedFee: number | null;
    zoneName: string | null;
    origin: {
      address: string;
      latitude: number;
      longitude: number;
    } | null;
    destination: {
      address: string;
      latitude: number;
      longitude: number;
    } | null;
    walkingRoute: {
      distanceMeters: number;
      durationSeconds: number | null;
      encodedPolyline: string;
    } | null;
    motorcycleRoute: {
      distanceMeters: number;
      durationSeconds: number | null;
      encodedPolyline: string;
      fallbackToDriving: boolean;
    } | null;
  } = {
    available: false,
    covered: false,
    distanceMeters: null,
    durationSeconds: null,
    quotedFee: null,
    zoneName: null,
    origin: null,
    destination: null,
    walkingRoute: null,
    motorcycleRoute: null,
  };

  if (
    storeLatitude != null &&
    storeLongitude != null &&
    customerLatitude != null &&
    customerLongitude != null
  ) {
    try {
      const routeInput = {
        origin: {
          latitude: storeLatitude,
          longitude: storeLongitude,
        },
        destination: {
          latitude: customerLatitude,
          longitude: customerLongitude,
        },
      };

      const pricing = resolveDeliveryPricing({ settings, destination: routeInput.destination });

      const [drivingResult, walkingResult, motorcycleResult] =
        await Promise.allSettled([
          computeDrivingRoute(routeInput),
          computeWalkingRoute(routeInput),
          computeTwoWheelerRoute(routeInput),
        ]);

      const drivingRoute =
        drivingResult.status === "fulfilled"
          ? drivingResult.value
          : null;
      const walkingRoute =
        walkingResult.status === "fulfilled" ? walkingResult.value : null;
      const motorcycleBase =
        motorcycleResult.status === "fulfilled"
          ? motorcycleResult.value
          : drivingRoute;

      deliveryContext = {
        available: true,
        covered: pricing.covered,
        distanceMeters: Math.round(pricing.commercialDistanceMeters),
        durationSeconds: drivingRoute?.durationSeconds ?? null,
        quotedFee: pricing.deliveryFee,
        zoneName: pricing.deliveryZoneName,
        origin: {
          address:
            settings?.store?.formattedAddress ||
            settings?.store?.address ||
            "Alentó Pizza",
          latitude: storeLatitude,
          longitude: storeLongitude,
        },
        destination: {
          address:
            defaultAddress?.address ||
            defaultAddress?.formattedAddress ||
            "Cliente",
          latitude: customerLatitude,
          longitude: customerLongitude,
        },
        walkingRoute,
        motorcycleRoute: motorcycleBase
          ? {
              ...motorcycleBase,
              fallbackToDriving: motorcycleResult.status !== "fulfilled",
            }
          : null,
      };
    } catch (error) {
      console.warn("Chatwoot customer route calculation failed", error);
    }
  }

  const purchaseCount = ordersForMetrics.length;
  const totalSpent = ordersForMetrics.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );
  const averageTicket = purchaseCount ? totalSpent / purchaseCount : 0;
  const chronological = [...ordersForMetrics].reverse();
  const firstOrderAt = chronological[0]?.createdAt ?? null;
  const lastOrderAt = ordersForMetrics[0]?.createdAt ?? null;
  const frequencyDays = customerFrequencyDays(purchaseCount, firstOrderAt, lastOrderAt);
  const daysSinceLastOrder = customerDaysSince(lastOrderAt);
  const signal = signalCodes[customerCommercialSegment({ purchaseCount, lastOrderAt, frequencyDays })];

  const response = NextResponse.json({
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      phoneE164: customerId !== null ? e164 : null,
      countryCode: customer.countryCode,
      email: customer.email,
      notes: customer.notes,
      createdAt: customer.createdAt,
      defaultAddress: customer.addresses[0] ?? null,
    },
    deliveryContext,
    metrics: {
      purchaseCount,
      totalSpent,
      averageTicket,
      firstOrderAt,
      lastOrderAt,
      frequencyDays,
      daysSinceLastOrder,
      commercialSignal: signal,
      clubPoints: points._sum.points ?? 0,
    },
    orders: recentOrders.map(serializeContextOrder),
    activeOrders: activeOrders.slice(0, ACTIVE_LIMIT).map(serializeContextOrder),
    activeOrdersHasMore: activeOrders.length > ACTIVE_LIMIT,
    historyOrders: historyOrders.map(serializeContextOrder),
    historyLimit: HISTORY_LIMIT,
    club: {
      enabled: clubSettings.enabled,
      pointsBalance: points._sum.points ?? 0,
      pointValueCop: clubSettings.pointValueCop,
      minimumRedemptionPurchase: clubSettings.minimumRedemptionPurchase,
    },
    schemaVersion: "1.1",
    generatedAt: new Date().toISOString(),
  });

  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
