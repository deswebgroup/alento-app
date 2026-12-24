import PublicMenuClient from "./PublicMenuClient";
import { getPublicCatalog } from "@/lib/publicCatalog.server";

export const dynamic = "force-dynamic";

export default async function PublicMenuPage() {
  const catalog = await getPublicCatalog();
  return <PublicMenuClient initialCatalog={catalog} />;
}
