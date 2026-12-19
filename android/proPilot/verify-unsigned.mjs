import {execFileSync} from "node:child_process";
import {mkdirSync,copyFileSync,writeFileSync,readFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
const sdk=process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if(!sdk)throw Error("SDK no disponible");
const tools=join(sdk,"build-tools","35.0.0"),apk="proPilot/build/outputs/apk/release/proPilot-release-unsigned.apk";
const aapt=(...args)=>execFileSync(join(tools,"aapt"),args,{encoding:"utf8"});
const pkg="com.alentopizza.mobile.pro.pilot",badging=aapt("dump","badging",apk);
if(!badging.includes("package: name='"+pkg+"'")||!badging.includes("versionName='0.1.4-pilot'")||!badging.includes("versionCode='5'")||badging.includes("application-debuggable"))throw Error("APK piloto no corresponde");
const allowed=new Set(["android.permission.INTERNET","android.permission.ACCESS_NETWORK_STATE","android.permission.ACCESS_COARSE_LOCATION","android.permission.ACCESS_FINE_LOCATION","android.permission.FOREGROUND_SERVICE","android.permission.FOREGROUND_SERVICE_LOCATION","android.permission.POST_NOTIFICATIONS",pkg+".DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"]);
for(const line of aapt("dump","permissions",apk).split("\n").filter(l=>l.includes("uses-permission"))){
 const match=line.match(/uses-permission[^:]*:\s*name='([^']+)'/);
 if(!match||!allowed.has(match[1]))throw Error("Permiso no autorizado: "+line);
}
const manifest=aapt("dump","xmltree",apk,"AndroidManifest.xml");
if(!manifest.includes("androidx.browser.customtabs.PostMessageService")||manifest.includes("android.intent.action.VIEW"))throw Error("Canal requerido o filtro de app links inesperado");
let signed=false;
try {execFileSync(join(tools,"apksigner"),["verify",apk],{stdio:"ignore"});signed=true;} catch(e){if(e.status===null)throw e;}
if(signed)throw Error("No se debe firmar en CI");
mkdirSync("pro-pilot-output",{recursive:true});
copyFileSync(apk,"pro-pilot-output/alento-pro-pilot-unsigned.apk");
copyFileSync("proPilot/sign-pilot.ps1","pro-pilot-output/sign-pilot.ps1");
writeFileSync("pro-pilot-output/BUILD.txt","SHA: "+(process.env.GITHUB_SHA||"local")+"\nPaquete piloto no firmado. No instalar ni publicar.\n");
const names=["alento-pro-pilot-unsigned.apk","sign-pilot.ps1","BUILD.txt"];
writeFileSync("pro-pilot-output/SHA256SUMS.txt",names.map(n=>createHash("sha256").update(readFileSync("pro-pilot-output/"+n)).digest("hex")+"  "+n).join("\n")+"\n");
