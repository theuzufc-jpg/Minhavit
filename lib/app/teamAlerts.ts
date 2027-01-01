/** Alerts describe work the current membership can act on, even with a UI table filter. */
type NoticeOrder={autoAceite?:boolean;dbId:number;etapa:number;cancelado?:boolean;entrega?:{mesa?:number|string}};
export function teamAlertIds(orders: readonly NoticeOrder[], role: string, tables: readonly number[]) {
  const allowed=new Set(tables);
  return new Set(orders.filter(o=>!o.cancelado && (role==="garcom"
    ? o.etapa===3 && allowed.has(Number(o.entrega?.mesa))
    : o.etapa===1 || (o.autoAceite && o.etapa===2))).map(o=>o.dbId));
}
export function hasNewTeamAlert(previous: ReadonlySet<number> | null, current: ReadonlySet<number>) {
  return previous!==null && Array.from(current).some(id=>!previous.has(id));
}
export function readyTableNumbers(orders: readonly NoticeOrder[], tables: readonly number[]) {
  const ready=teamAlertIds(orders,"garcom",tables);
  return [...new Set(orders.filter(o=>ready.has(o.dbId)).map(o=>Number(o.entrega?.mesa)))].sort((a,b)=>a-b);
}
export function playTeamChime(ctx: AudioContext, notification: "new"|"ready") {
  if(ctx.state!=="running")return false;
  const osc=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime;
  osc.type="sine";
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(notification==="ready"?660:784,t);
  osc.frequency.setValueAtTime(notification==="ready"?880:988,t+.16);
  gain.gain.setValueAtTime(.002,t);
  gain.gain.linearRampToValueAtTime(.155,t+.021);
  gain.gain.exponentialRampToValueAtTime(.035,t+.14);
  gain.gain.linearRampToValueAtTime(.11,t+.18);
  gain.gain.exponentialRampToValueAtTime(.001,t+.34);
  osc.onended=()=>{osc.disconnect();gain.disconnect();};
  osc.start(t);
  osc.stop(t+.35);
  return true;
}
