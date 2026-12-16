import type { Prisma } from "@prisma/client";
import { pushAudienceWhere } from "./pushCampaigns";

export const MAX_TARGET_CLIENTS = 50;
export const MAX_TARGET_DEVICES = 500;

export function parseTargetCustomerIds(value: unknown): number[] | null {
  if (!Array.isArray(value) || !value.length || value.length > MAX_TARGET_CLIENTS ||
      !value.every((id) => typeof id === "number" && Number.isSafeInteger(id) && id > 0) ||
      new Set(value).size !== value.length) return null;
  return value as number[];
}

export function parseTargetDeviceIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.length || value.length > MAX_TARGET_DEVICES ||
      !value.every((id) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id)) ||
      new Set(value).size !== value.length) return null;
  return value as string[];
}

export function exactPushTargets(confirmed: readonly string[], actual: readonly string[]) {
  return confirmed.length > 0 && confirmed.length === actual.length &&
    new Set(actual).size === actual.length && new Set(confirmed).size === confirmed.length &&
    actual.every((id) => confirmed.includes(id));
}

export function specificCustomerWhere(customerIds: number[]): Prisma.DriverPushSubscriptionWhereInput {
  return { AND: [pushAudienceWhere("CUSTOMERS_LINKED"), { customerId: { in: customerIds } }] };
}

// Diagnóstico conservador: cliente verificado, consentimiento vigente y no dispositivo interno.
export function individualTestWhere(): Prisma.DriverPushSubscriptionWhereInput {
  return { AND: [pushAudienceWhere("CUSTOMERS_LINKED"), { customerIdentitySource: "ACCOUNT" }] };
}
