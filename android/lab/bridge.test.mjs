import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const src=readFileSync(new URL("./lab.js",import.meta.url),"utf8");
const origin="https://mobile-lab.alentopizza.com";
const native="android-app://mobile-lab.alentopizza.com";
function setup(actual=origin,secure=true,online=true,revision="2A.3") {
  const elements=new Map(),events={},timers=new Map();let n=0,sequence=0;
  const document={getElementById(id){if(!elements.has(id))elements.set(id,{textContent:"",dataset:{},disabled:true,addEventListener(name,fn){this[name]=fn;}});return elements.get(id);}};
  for(const id of ["origin-state","dal-state","channel-state","reply-state"])document.getElementById(id).dataset.state="pending";
  document.getElementById("web-revision").textContent=revision;
  const navigator={onLine:online};
  const crypto={getRandomValues(a){a.fill(++sequence);return a;}};
  runInNewContext(src,{document,navigator,crypto,location:{origin:actual},window:{isSecureContext:secure,addEventListener(n,fn){events[n]=fn;}},setTimeout(fn){timers.set(++n,fn);return n;},clearTimeout(id){timers.delete(id);}});
  const makePort=()=>({sent:[],closed:false,postMessage(msg){this.sent.push(msg)},close(){this.closed=true}});
  const deliver=(p,options={})=>events.message({origin:native,data:"",ports:[p],isTrusted:true,source:null,...options});
  const network=(connected)=>{navigator.onLine=connected;events[connected?"online":"offline"]();};
  const getStatus=()=>elements.get("status").dataset.state;
  const answer=(p,a)=>{const value=p.sent.at(-1);assert.match(value,/^alento\.ping\.v2:[0-9a-f]{32}$/);return "alento.pong.v2:"+a+":"+value.split(":")[1];};
  const tick=()=>{const next=timers.entries().next().value;if(next){timers.delete(next[0]);next[1]();}};
  return {events,elements,timers,makePort,deliver,network,getStatus,answer,tick};
}
test("Chromium empty port proactively challenges without hello for both audiences",()=>{
  for(const audience of ["customer","staff"])for(const sender of [native,native+"/",native+"/com.alentopizza.mobile."+audience+".lab",origin]){
    const s=setup(),p=s.makePort();s.deliver(p,{origin:sender});
    assert.equal(s.elements.get("channel-state").dataset.state,"ok");
    assert.equal(p.sent.length,1);
    p.onmessage({data:"alento.pong.v1:"+audience});
    assert.notEqual(s.getStatus(),"ok");
    const first=s.answer(p,audience);
    p.onmessage({data:first});assert.equal(s.getStatus(),"ok");
    s.elements.get("retry").click();assert.equal(p.sent.length,2);
    p.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
    p.onmessage({data:s.answer(p,audience)});assert.equal(s.getStatus(),"ok");
    s.events.pagehide();assert.equal(p.closed,true);p.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
    const late=s.makePort();s.deliver(late);assert.equal(late.onmessage,undefined);
  }
});
test("simultaneous hello port still works with exact origin",()=>{
  const s=setup(),p=s.makePort();s.deliver(p,{origin,data:"alento.hello.v1"});
  p.onmessage({data:s.answer(p,"customer")});assert.equal(s.getStatus(),"ok");
});
test("reject wrong sender, spoofed window, untrusted events, malformed hello and port count",()=>{
  for(const options of [{origin:"https://evil.invalid"},{origin:"null"},{origin:native+".evil.invalid"},{origin:native+"/com.other.app"},{source:{}},{isTrusted:false},{data:"alento.hello.v2"},{ports:[]},{ports:[{},{}]}]){
    const s=setup(),p=s.makePort();s.deliver(p,options);assert.equal(p.onmessage,undefined);assert.equal(s.elements.get("channel-state").dataset.state,"pending");
  }
  for(const s of [setup("https://evil.invalid"),setup(origin,false)]){const p=s.makePort();s.deliver(p);assert.equal(p.onmessage,undefined);}
});
test("reject mismatched audience, duplicate port and unknown reply",()=>{
  const s=setup(),p=s.makePort(),p2=s.makePort();s.deliver(p,{origin:native+"/com.alentopizza.mobile.customer.lab"});p.onmessage({data:"alento.hello.v1"});
  s.deliver(p2);assert.equal(p2.onmessage,undefined);
  for(const data of [s.answer(p,"staff"),"alento.pong.v1:customer","garbage"]){p.onmessage({data});assert.notEqual(s.getStatus(),"ok");}
  p.onmessage({data:s.answer(p,"customer")});assert.equal(s.getStatus(),"ok");
});
test("no port or no pong ends without false success; retries are bounded",()=>{
  const s=setup();s.tick();assert.equal(s.getStatus(),"error");
  const p=s.makePort();s.deliver(p);assert.equal(p.sent.length,1);
  const first=s.answer(p,"customer");
  s.tick();assert.equal(p.sent.length,2);
  p.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
  s.tick();assert.equal(p.sent.length,3);s.tick();assert.equal(s.getStatus(),"error");
  assert.equal(s.elements.get("reply-state").dataset.state,"error");
  assert.equal(s.timers.size,0);assert.equal(s.elements.get("retry").disabled,false);
  p.onmessage({data:s.answer(p,"customer")});assert.equal(s.getStatus(),"error");
  s.elements.get("retry").click();assert.equal(p.sent.length,4);
  p.onmessage({data:s.answer(p,"customer")});assert.equal(s.getStatus(),"ok");
});
test("offline invalidates proof and online requires a new challenge on same document",()=>{
  for(const a of ["customer","staff"]){
    const s=setup(),p=s.makePort();s.deliver(p,{data:"alento.hello.v1"});
    const first=s.answer(p,a);p.onmessage({data:first});assert.equal(s.getStatus(),"ok");
    s.network(false);assert.equal(s.getStatus(),"error");assert.equal(s.elements.get("retry").disabled,true);
    p.onmessage({data:first});s.elements.get("retry").click();assert.equal(p.sent.length,1);assert.notEqual(s.getStatus(),"ok");
    s.network(true);assert.equal(p.sent.length,2);p.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
    p.onmessage({data:s.answer(p,a)});assert.equal(s.getStatus(),"ok");
  }
});
test("verified replacement after offline, stale port and old challenge cannot confirm",()=>{
  const s=setup(),p=s.makePort(),p2=s.makePort();s.deliver(p,{data:"alento.hello.v1"});const first=s.answer(p,"staff");
  s.network(false);s.network(true);s.deliver(p2);assert.equal(p.closed,true);
  p.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
  p2.onmessage({data:"alento.hello.v1"});p2.onmessage({data:first});assert.notEqual(s.getStatus(),"ok");
  p2.onmessage({data:s.answer(p2,"staff")});assert.equal(s.getStatus(),"ok");
});
test("initial offline and restored page wait for a fresh verified channel",()=>{
  const s=setup(origin,true,false),p=s.makePort();s.deliver(p,{data:"alento.hello.v1"});
  assert.equal(p.sent.length,0);s.network(true);p.onmessage({data:s.answer(p,"customer")});assert.equal(s.getStatus(),"ok");
  s.events.pagehide();s.events.pageshow({persisted:true});assert.notEqual(s.getStatus(),"ok");
  const p2=s.makePort();s.deliver(p2,{data:"alento.hello.v1"});p2.onmessage({data:s.answer(p2,"customer")});assert.equal(s.getStatus(),"ok");
});
test("replacement after timeout still requires verified origin",()=>{
  const s=setup(),p=s.makePort();s.deliver(p,{data:"alento.hello.v1"});
  s.tick();s.tick();s.tick();
  const rogue=s.makePort();s.deliver(rogue,{origin:"https://evil.invalid"});assert.equal(rogue.onmessage,undefined);assert.equal(p.closed,false);
  const fresh=s.makePort();s.deliver(fresh,{data:"alento.hello.v1"});assert.equal(p.closed,true);
  fresh.onmessage({data:s.answer(fresh,"customer")});assert.equal(s.getStatus(),"ok");
});
test("lost or late hello cannot prevent challenge or reset a confirmed response",()=>{
  const s=setup(),p=s.makePort();s.deliver(p);
  s.tick();assert.equal(p.sent.length,2);
  p.onmessage({data:"alento.hello.v1"});assert.equal(p.sent.length,2);
  p.onmessage({data:s.answer(p,"staff")});assert.equal(s.getStatus(),"ok");
  p.onmessage({data:"alento.hello.v1"});assert.equal(p.sent.length,2);assert.equal(s.getStatus(),"ok");
  assert.equal(s.elements.get("protocol-state").textContent,"v2 confirmado");
});
test("mixed web revisions fail closed; no messages even after online or pageshow",()=>{
  const s=setup(origin,true,true,"2A.2"),p=s.makePort();s.deliver(p);
  s.network(false);s.network(true);s.events.pageshow({persisted:true});
  assert.equal(p.onmessage,undefined);assert.equal(p.sent.length,0);assert.equal(s.getStatus(),"error");
});
test("offline cancels pending retries and rechecks on restore with fresh nonce",()=>{
  const s=setup(),p=s.makePort();s.deliver(p);const old=s.answer(p,"staff");
  s.network(false);assert.equal(s.timers.size,0);s.tick();assert.equal(p.sent.length,1);
  s.network(true);assert.equal(p.sent.length,2);p.onmessage({data:old});assert.notEqual(s.getStatus(),"ok");
  p.onmessage({data:s.answer(p,"staff")});assert.equal(s.getStatus(),"ok");
});
