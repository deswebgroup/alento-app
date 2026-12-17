import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { productSeoPath } from "@/lib/seo";
import PublicMenuClient from "./PublicMenuClient";

export const dynamic = "force-dynamic";

// Enlaces disponibles en HTML incluso sin ejecutar la carga del catálogo del cliente.
async function ProductDirectory() {
  const products = await prisma.product.findMany({
    where: { active: true, visibleInPos: true, type: { notIn: ["MODIFIER", "INTERNAL"] } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  }).catch(() => []);
  if (!products.length) return null;
  return (
    <details className="mx-auto mb-2 max-w-[720px] px-4 text-sm text-white">
      <summary className="cursor-pointer py-3 font-semibold">Productos de la A a la Z</summary>
      <nav aria-label="Fichas de productos" className="grid gap-x-4 sm:grid-cols-2">
        {products.map(product => (
          <Link key={product.id} href={productSeoPath(product.id, product.name)} prefetch={false}
            className="border-b border-white/10 py-3 hover:underline">{product.name}</Link>
        ))}
      </nav>
    </details>
  );
}

export default function PublicMenuPage() {
  return (
    <PublicMenuClient>
      <Suspense fallback={null}><ProductDirectory /></Suspense>
    </PublicMenuClient>
  );
}
