// Public certificate fingerprints, not private signing keys.
import customer from "../../public/.well-known/assetlinks.json";
export const proAssetLinks = [
  {
    "relation": [
      "delegate_permission/common.handle_all_urls",
      "delegate_permission/common.use_as_origin"
    ],
    "target": {
      "namespace": "android_app",
      "package_name": "com.alentopizza.mobile.pro.pilot",
      "sha256_cert_fingerprints": [
        "EF:00:A8:B3:E2:66:58:CF:58:CF:55:52:38:60:80:D7:FC:AF:BD:67:78:14:B5:FC:A6:7D:45:1A:58:74:43:1D"
      ]
    }
  }
];
export function mobileAssetLinks(host: string | null) {
  const name = (host ?? "").trim().toLowerCase().replace(/:\d+$/, "");
  if (name === "pro.alentopizza.com") return proAssetLinks;
  if (name === "clientes.alentopizza.com" || name === "alentopizza.com" || name === "www.alentopizza.com") return customer;
  return [];
}
