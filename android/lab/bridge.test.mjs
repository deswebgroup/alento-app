import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const src=readFileSync(new URL("./lab.js",import.meta.url),"utf8");
const origin="https://mobile-lab.alentopizza.com";
const native="android-app://mobile-lab.alentopizza.com";
function setup(actual=origin,secure=true) {
  const elements=new Map(),events={},timers=new Map();let n=0;
  const document={getElementById(id){if(!elements.has(id))elements.set(id,{textContent:"",dataset:{},disabled:true,addEventListener(name,fn){this[name]=fn;}});return elements.get(id);}};
  for(const id of ["origin-state","dal-state","channel-state","reply-state"])document.getElementById(id).dataset.state="pending";
  runInNewContext(src,{document,location:{origin:actual},window:{isSecureContext:secure,addEventListener(n,fn){events[n]=fn;}},setTimeout(fn){timers.set(++n,fn);return n;},clearTimeout(id){timers.delete(id);}});
  const makePort=()=>({sent:[],closed:false,postMessage(msg){this.sent.push(msg)},close(){this.closed=true}});
  const deliver=(p,options={})=>events.message({origin:native,data:"",ports:[p],isTrusted:true,source:null,...options});
  return {events,elements,timers,makePort,deliver};
}
test("Chromium empty port then hello then pong for both audiences",()=>{
  for(const audience of ["customer","staff"])for(const sender of [native,native+"/",native+"/com.alentopizza.mobile."+audience+".lab",origin]){
    const s=setup(),p=s.makePort();s.deliver(p,{origin:sender});
    assert.equal(s.elements.get("channel-state").dataset.state,"ok");
    assert.deepEqual(p.sent,[]);
    p.onmessage({data:"alento.pong.v1:"+audience});
    assert.notEqual(s.elements.get("status").dataset.state,"ok");
    p.onmessage({data:"alento.hello.v1"});assert.deepEqual(p.sent,["alento.ping.v1"]);
    p.onmessage({data:"alento.pong.v1:"+audience});assert.equal(s.elements.get("status").dataset.state,"ok");
    s.elements.get("retry").click();assert.equal(p.sent.length,2);
    p.onmessage({data:"alento.pong.v1:"+audience});assert.equal(s.elements.get("status").dataset.state,"ok");
    s.events.pagehide();assert.equal(p.closed,true);p.onmessage({data:"alento.pong.v1:"+audience});assert.notEqual(s.elements.get("status").dataset.state,"ok");
    const late=s.makePort();s.deliver(late);assert.deepEqual(late.sent,[]);assert.equal(late.onmessage,undefined);
  }
});
test("legacy simultaneous hello still works with exact origin",()=>{
  const s=setup(),p=s.makePort();s.deliver(p,{origin,data:"alento.hello.v1"});assert.deepEqual(p.sent,["alento.ping.v1"]);
  p.onmessage({data:"alento.pong.v1:customer"});assert.equal(s.elements.get("status").dataset.state,"ok");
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
  for(const data of ["alento.pong.v1:staff","alento.pong.v2:customer","garbage"]){p.onmessage({data});assert.notEqual(s.elements.get("status").dataset.state,"ok");}
  p.onmessage({data:"alento.pong.v1:customer"});assert.equal(s.elements.get("status").dataset.state,"ok");
});
test("no port, no hello and no pong all time out without success",()=>{
  const s=setup();for(const fn of [...s.timers.values()])fn();assert.equal(s.elements.get("status").dataset.state,"error");
  const p=s.makePort();s.deliver(p);for(const fn of [...s.timers.values()])fn();assert.equal(s.elements.get("status").dataset.state,"error");
  p.onmessage({data:"alento.hello.v1"});for(const fn of [...s.timers.values()])fn();assert.equal(s.elements.get("reply-state").dataset.state,"error");
});
