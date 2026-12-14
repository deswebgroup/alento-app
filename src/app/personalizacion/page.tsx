import { redirect } from "next/navigation";

// Compatibilidad con marcadores y enlaces históricos; misma sección ADMIN.
export default function PersonalizationPage() {
  redirect("/configuracion?section=personalizacion");
}
