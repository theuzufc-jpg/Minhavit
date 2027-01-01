import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
async function source(name){
 const code=readFileSync(new URL('../lib/app/'+name+'.ts',import.meta.url),'utf8').replace('import "server-only";','');
 return import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(code)).toString('base64'));
}
const order=await source('orders'),delivery=await source('deliveryPayment'),alerts=await source('teamAlerts'),plan=await source('plano');
test('Pix pendente não libera a cozinha nem na retirada',()=>{
 for(const fulfillment of ['retirada','entrega'])for(const metodo of ['pixmanual','cartao','pix']){
  assert.equal(delivery.deliveryReadyForKitchen({fulfillment,doc:{pag:{metodo}},pay_status:'comprovante_enviado'}),false);
 }
});
test('comprovante e aviso pausam a expiração sem liquidar',()=>{
 for(const d of [{comp:{verdict:'manual',ok:false}},{avisoPix:1}])assert.equal(order.statusColumns({etapa:0,pag:{status:'aguardando'},...d}).pay_status,'comprovante_enviado')
});
test('pedido confirmado avança só com aceite configurado',()=>{
 for(const autoAceite of [false,true]){
  const doc=order.markPaidDoc({etapa:0,autoAceite,pag:{status:'aguardando'}},'Pix');
  assert.equal(doc.etapa,autoAceite?2:1);assert.equal(order.statusColumns(doc).pay_status,'pago');
 }
});
test('alerta não toca para um pedido repetido',()=>{
 const ids=alerts.teamAlertIds([{dbId:3,autoAceite:true,etapa:2}],'cozinha',[]);
 assert(!!alerts.hasNewTeamAlert(new Set(),ids));assert(!alerts.hasNewTeamAlert(ids,ids))
});
test('teste ativa Essencial e não Max',()=>{
 const row={plan:'gratis',created_at:new Date().toISOString()};
 assert(plan.recursosEssencial(row));assert(!plan.max(row));assert(!plan.recursosEssencial({...row,created_at:new Date(Date.now()-19*86400000).toISOString()}))
});
test('dados de conferência não vão ao cliente',()=>{
 const d=order.publicDocOf({doc:{tentativa:'id',custoItens:4},proof_check:{verdict:'manual',reasons:['alerta']}});
 assert(!d.tentativa&&!d.custoItens&&!d.comp.reasons)
});
