import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync, writeFileSync, cpSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {once} from "node:events";
import {request as httpRequest} from "node:http";
import {createLabServer, validateDal} from "./server.mjs";
const host = "mobile-lab.alentopizza.com";
const fixture = () => ["customer","staff"].map(a=>({relation:["delegate_permission/common.handle_all_urls","delegate_permission/common.use_as_origin"],target:{namespace:"android_app",package_name:"com.alentopizza.mobile."+a+".lab",sha256_cert_fingerprints:[Array(32).fill("AB").join(":")]}}));
test("DAL accepts only both lab packages and exact relation/fingerprint format", () => {
  assert.equal(validateDal(fixture()).length,2);
  for (const mutate of [d=>d.pop(),d=>d[0].target.package_name="com.alentopizza.app",d=>d[1]=d[0],d=>d[0].relation.pop(),d=>d[0].target.sha256_cert_fingerprints=["bad"]]) {
    const d=fixture();mutate(d);assert.throws(()=>validateDal(d));
  }
});
test("isolated host, exact static routes, no API, no redirects or cookies",async t=>{
  const root=mkdtempSync(join(tmpdir(),"alento-lab-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const source=dirname(fileURLToPath(import.meta.url));
  for(const file of ["index.html","lab.js","lab.css"])cpSync(join(source,file),join(root,file));
  writeFileSync(join(root,"assetlinks.json"),JSON.stringify(fixture()));
  const server=createLabServer(root);server.listen(0,"127.0.0.1");await once(server,"listening");
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  // Node fetch rewrites Host; use the actual HTTP API to test virtual-host isolation.
  const request=(path,options={})=>new Promise((resolve,reject)=>{
    const req=httpRequest({hostname:"127.0.0.1",port:server.address().port,path,
      method:options.method||"GET",headers:{Host:host,...options.headers}},res=>{
      const chunks=[];res.on("data",chunk=>chunks.push(chunk));res.on("error",reject);
      res.on("end",()=>{const body=Buffer.concat(chunks).toString("utf8");resolve({
        status:res.statusCode,headers:{get:name=>res.headers[name]??null},
        text:async()=>body,json:async()=>JSON.parse(body)
      });});
    });req.on("error",reject);req.end();
  });
  for(const p of ["/","/lab.js","/lab.css","/.well-known/assetlinks.json"]) {
    const r=await request(p);assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"no-store");assert.equal(r.headers.get("set-cookie"),null);assert.equal(r.headers.get("location"),null);await r.text();
  }
  const dal=await request("/.well-known/assetlinks.json");assert.match(dal.headers.get("content-type"),/^application\/json/);assert.deepEqual(await dal.json(),fixture());
  assert.equal((await request("/api/orders")).status,404);
  assert.equal((await request("/server.mjs")).status,404);
  assert.equal((await request("/?redirect=https://alentopizza.com")).status,404);
  assert.equal((await request("/",{headers:{Host:"alentopizza.com"}})).status,421);
  assert.equal((await request("/",{method:"POST"})).status,405);
});
