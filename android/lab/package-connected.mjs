import {execFileSync} from "node:child_process";
import {cpSync, mkdirSync, writeFileSync, readFileSync, rmSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {validateDal} from "./server.mjs";
const sdk=process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if(!sdk)throw new Error("SDK Android no disponible");
const tools=join(sdk,"build-tools","35.0.0");
const out="lab-release",site=join(out,"site");
rmSync(out,{recursive:true,force:true});mkdirSync(site,{recursive:true});
const dal=[],certs=[];
for(const module of ["customer","staff"]){
  const apk=join(module,"build","outputs","apk","debug",module+"-debug.apk");
  const packageName="com.alentopizza.mobile."+module+".lab";
  const badging=execFileSync(join(tools,"aapt"),["dump","badging",apk],{encoding:"utf8"});
  if(!badging.includes("package: name='"+packageName+"'") || !badging.includes("versionName='0.2.0-lab-connected'"))throw new Error("APK no corresponde a variante conectada");
  const permissions=execFileSync(join(tools,"aapt"),["dump","permissions",apk],{encoding:"utf8"});
  const allowed=new Set(["android.permission.INTERNET","android.permission.ACCESS_NETWORK_STATE",packageName+".DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"]);
  for(const line of permissions.split("\n").filter(l=>l.includes("uses-permission"))){
    const match=line.match(/uses-permission[^:]*:\s*name='([^']+)'/);
    if(!match||!allowed.has(match[1]))throw new Error("Permiso fuera de alcance o no interpretable: "+line.trim());
  }
  const signature=execFileSync(join(tools,"apksigner"),["verify","--print-certs",apk],{encoding:"utf8"});
  const hashes=[...signature.matchAll(/Signer #\d+ certificate SHA-256 digest:\s*([0-9a-f]{64})/gi)];
  if(hashes.length!==1)throw new Error("Se requiere un firmante por APK");
  const fingerprint=hashes[0][1].toUpperCase().match(/../g).join(":");
  dal.push({relation:["delegate_permission/common.handle_all_urls","delegate_permission/common.use_as_origin"],target:{namespace:"android_app",package_name:packageName,sha256_cert_fingerprints:[fingerprint]}});
  certs.push(packageName+" "+fingerprint);
  cpSync(apk,join(out,module+"-connected.apk"));
  console.log("APK verificado:",packageName,fingerprint);
}
validateDal(dal);
for(const file of ["index.html","lab.js","lab.css","server.mjs","Dockerfile"])cpSync(join("lab",file),join(site,file));
writeFileSync(join(site,"assetlinks.json"),JSON.stringify(dal,null,2)+"\n");
writeFileSync(join(out,"CERTIFICATES.txt"),certs.join("\n")+"\n");
writeFileSync(join(out,"BUILD.txt"),"SHA: "+(process.env.GITHUB_SHA||"local")+"\nSolo laboratorio HTTPS. No publicar APK debug.\n");
execFileSync("zip",["-q","../lab-site.zip","index.html","lab.js","lab.css","server.mjs","Dockerfile","assetlinks.json"],{cwd:site});
const names=["customer-connected.apk","staff-connected.apk","lab-site.zip","CERTIFICATES.txt","BUILD.txt"];
writeFileSync(join(out,"SHA256SUMS.txt"),names.map(n=>createHash("sha256").update(readFileSync(join(out,n))).digest("hex")+"  "+n).join("\n")+"\n");
