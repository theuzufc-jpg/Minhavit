import test from "node:test";
import assert from "node:assert/strict";
import {hasNewTeamAlert,playTeamChime,readyTableNumbers,teamAlertIds} from "../lib/app/teamAlerts.ts";
const o=(dbId,etapa,mesa,cancelado=false)=>({dbId,etapa,entrega:{mesa},cancelado});
test("kitchen reports an incoming order only after the first list, never after refresh of the same list",()=>{
 const first=teamAlertIds([o(8,1,7)],"cozinha",[]);
 assert.equal(hasNewTeamAlert(null,first),false);
 const second=teamAlertIds([o(9,1,4),o(8,1,7),o(10,1,7,true)],"cozinha",[]);
 assert.equal(hasNewTeamAlert(first,second),true);
 assert.equal(hasNewTeamAlert(second,second),false);
 assert.equal(hasNewTeamAlert(second,teamAlertIds([o(9,2,4),o(8,1,7)],"cozinha",[])),false);
});
test("waiter sees only her own ready tables, even when another assigned table is selected",()=>{
 const orders=[o(8,2,7),o(9,3,4),o(10,3,4),o(11,3,9),o(12,3,7,true),o(13,4,7)];
 assert.deepEqual(readyTableNumbers(orders,[4,7]),[4]);
 assert.equal(hasNewTeamAlert(teamAlertIds(orders,"garcom",[4,7]),teamAlertIds([...orders,o(14,3,7)],"garcom",[4,7])),true);
 assert.equal(hasNewTeamAlert(teamAlertIds(orders,"garcom",[4,7]),teamAlertIds([...orders,o(14,3,9)],"garcom",[4,7])),false);
});
test("audio reports a blocked context and reuses a running context for the two chime types",()=>{
 const hits=[],ignore=()=>{},param={setValueAtTime:v=>hits.push(v),linearRampToValueAtTime:ignore,exponentialRampToValueAtTime:ignore};
 const osc={frequency:param,connect:ignore,start:ignore,stop:ignore};
 const ctx={state:"suspended",currentTime:4,destination:{},createOscillator:()=>osc,createGain:()=>({gain:param,connect:ignore})};
 assert.equal(playTeamChime(ctx,"new"),false);
 assert.deepEqual(hits,[]);
 ctx.state="running";
 assert.equal(playTeamChime(ctx,"new"),true);
 assert.equal(playTeamChime(ctx,"ready"),true);
 assert.deepEqual(hits,[784,988,.002,660,880,.002]);
});
