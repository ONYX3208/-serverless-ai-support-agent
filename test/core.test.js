import test from "node:test";
import assert from "node:assert/strict";
import { processEvent } from "../src/core.js";

function fixture(overrides={}, eventOverrides={}) {
  const calls=[];
  return {
    calls,
    event:{id:"demo-id",recipient:"support@example.com",enabled:true,automated:false,paused:false,subject:"FAQ: shipping",...eventOverrides},
    ports:{
      forward:async()=>{calls.push("forward");},
      getApproved:async()=>({answer:"Demo shipping policy."}),
      claim:async()=>true,
      reserve:async()=>true,
      classify:async(topic)=>({choices:[{finish_reason:"stop",message:{content:JSON.stringify({topic})}}]}),
      stillEnabled:async()=>true,
      reply:async()=>{calls.push("reply");},
      ...overrides
    }
  };
}
const cases=[
 ["approved FAQ","replied",{},{}],
 ["offline","offline",{},{enabled:false}],
 ["automated sender","human_only",{},{automated:true}],
 ["paused sender","human_only",{},{paused:true}],
 ["unknown request","human_only",{},{subject:"Please refund my order"}],
 ["missing knowledge","no_knowledge",{getApproved:async()=>null},{}],
 ["duplicate","duplicate",{claim:async()=>false},{}],
 ["quota exhausted","quota",{reserve:async()=>false},{}],
 ["truncated inference","ai_failure",{classify:async()=>({choices:[{finish_reason:"length",message:{content:null}}]})},{}],
 ["wrong topic","ai_failure",{classify:async()=>({choices:[{finish_reason:"stop",message:{content:'{"topic":"returns"}'}}]})},{}],
 ["late kill switch","offline",{stillEnabled:async()=>false},{}]
];
for (const [name, expected, overrides, eventOverrides] of cases) {
  test(name, async()=>{
    const f=fixture(overrides,eventOverrides);
    assert.equal(await processEvent(f.event,f.ports),expected);
    assert.equal(f.calls[0],"forward");
    assert.equal(f.calls.includes("reply"),expected==="replied");
  });
}
test("forward failure propagates",async()=>{
  const f=fixture({forward:async()=>{throw Error("synthetic failure");}});
  await assert.rejects(processEvent(f.event,f.ports));
});
