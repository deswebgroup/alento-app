"use client";

import { createElement } from "react";
import type { OrderLineConfiguration } from "@/lib/orderConfiguration";
import PublicCartLine from "./PublicCartLine";

type PosCartLineItem = {
  key: string;
  productId: number;
  name: string;
  detail: string;
  unitPrice: number;
  quantity: number;
  configuration: OrderLineConfiguration;
  notes?: string;
};

type Props = {
  item: PosCartLineItem;
  imageUrl?: string | null;
  editable: boolean;
  onEdit: () => void;
  onChangeQty: (delta: number) => void;
};

function formatCOP(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// El POS mantiene sus acciones y cantidades; la presentación es la misma del cliente.
export default function PosCartLine({ item, imageUrl, editable, onEdit, onChangeQty }: Props) {
  return createElement(PublicCartLine, {
    item: {...item, imageUrl: imageUrl ?? null, detail: item.configuration.kind === "STANDARD" && item.detail === "Producto" ? undefined : item.detail},
    theme: "light",
    price: formatCOP(item.unitPrice * item.quantity),
    adjustableQuantity: true,
    onEdit: editable ? onEdit : undefined,
    onChangeQuantity: onChangeQty,
  });
}
