import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const src=readFileSync(new URL("./lab.js",import.meta.url),"utf8");
const origin="https://mobile-lab.alentopizza.com";
function setup(actual=origin,secure=true) {
  const elements=new Map(),events={},timers=new Map();let n=0;
  const document={getElementById(id){if(!elements.has(id))elements.set(id,{textContent:"",dataset:{},disabled:true,addEventListener(name,fn){this[name]=fn;}});return elements.get(id);}};
  runInNewContext(src,{document,location:{origin:actual},window:{isSecureContext:secure,addEventListener(n,fn){events[n]=fn;}},setTimeout(fn){timers.set(++n,fn);return n;},clearTimeout(id){timers.delete(id);}});
  const makePort=()=>({sent:[],closed:false,postMessage(msg){this.sent.push(msg)},close(){this.closed=true}});
  return {events,elements,timers,makePort};
}
test("wrong origin, insecure context, malformed hello are ignored",()=>{
  for(const [actual,secure,sender,msg] of [[origin,true,"https://evil.invalid","alento.hello.v1"],["https://evil.invalid",true,origin,"alento.hello.v1"],[origin,false,origin,"alento.hello.v1"],[origin,true,origin,"alento.hello.v2"]]){
    const s=setup(actual,secure),p=s.makePort();s.events.message({origin:sender,data:msg,ports:[p]});assert.equal(p.sent.length,0);
  }
});
test("both audiences, invalid reply, repeat, navigation teardown",()=>{
  for(const a of ["customer","staff"]){
    const s=setup(),p=s.makePort();s.events.message({origin,data:"alento.hello.v1",ports:[p]});
    assert.deepEqual(p.sent,["alento.ping.v1"]);p.onmessage({data:"alento.pong.v2:"+a});assert.notEqual(s.elements.get("status").dataset.state,"ok");
    p.onmessage({data:"alento.pong.v1:"+a});assert.equal(s.elements.get("status").dataset.state,"ok");assert.equal(s.elements.get("retry").disabled,false);
    s.elements.get("retry").click();assert.equal(p.sent.length,2);s.events.pagehide();assert.equal(p.closed,true);p.onmessage({data:"alento.pong.v1:"+a});assert.notEqual(s.elements.get("status").dataset.state,"ok");
  }
});
test("no bridge or reply times out without success",()=>{
  const s=setup();for(const fn of s.timers.values())fn();assert.equal(s.elements.get("status").dataset.state,"error");
  const p=s.makePort();s.events.message({origin,data:"alento.hello.v1",ports:[p]});for(const fn of s.timers.values())fn();assert.equal(s.elements.get("reply-state").dataset.state,"error");
});
