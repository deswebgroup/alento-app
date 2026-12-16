import { headers } from "next/headers";
import { accessEnvironment } from "@/lib/accessEnvironment";
import UnifiedLoginPage from "./UnifiedLoginPage";

export default async function LoginPage() {
  const environment = accessEnvironment((await headers()).get("host"));
  return <UnifiedLoginPage environment={environment} />;
}
