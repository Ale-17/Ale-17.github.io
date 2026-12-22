(()=>{
'use strict';
const format=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
const money=n=>format.format(n)+' €';
const million=n=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/1e6)+' M€';
const date=t=>new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(t));
const elem=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!=null)e.textContent=value;return e};
const append=(p,...children)=>{p.append(...children);return p};
function render(target,s){
 const card=elem('section','recovery-card');
 const title=elem('div','recovery-title');
 append(title,elem('h2','', 'Saldos de rivales'),elem('span','recovery-badge','Provisional'));
 const mine=s.managers.find(m=>Number.isFinite(m.observed_balance));
 append(card,title,elem('p','recovery-date','Captura de Mister · '+date(s.captured_at)),elem('p','recovery-private-message','Modo incógnito activo. Desactívalo para ver los saldos.'));
 if(mine) append(card,append(elem('div','recovery-own'),elem('div','','Tu saldo real observado'),elem('strong','privacy-value',money(mine.observed_balance))));
 append(card,elem('p','recovery-note','Subtotal documentado = saldo certificado + traspasos, premios y movimientos de cláusulas con evidencia. Faltan ajustes sin conciliar; no es una cifra exacta ni un límite de puja.'));
 const list=elem('div','recovery-list');
 for(const m of s.managers.filter(m=>m!==mine).sort((a,b)=>a.name.localeCompare(b.name,'es'))){
  const row=elem('div','recovery-row'),left=elem('div','recovery-left'),right=elem('div','recovery-right');
  append(left,elem('strong','',m.name),elem('small','','Plantilla '+m.observed_roster_count+' · '+million(m.observed_team_value)));
  if(m.clause_changes.length)append(left,elem('small','recovery-warning','Cambios de cláusula: '+m.clause_changes.map(c=>c.player).join(', ')));
  else append(left,elem('small','','Sin cambios de cláusula visibles'));
  if(m.documented_clause_delta)append(left,elem('small','recovery-booked privacy-value','Cláusulas contabilizadas: '+money(m.documented_clause_delta)));
  if(m.unconfirmed_visible_drop_delta)append(left,elem('small','recovery-warning privacy-value','Posible devolución adicional: +'+money(m.unconfirmed_visible_drop_delta)+' (sin confirmar en feed)'));
  append(right,elem('strong','privacy-value',million(m.subtotal_before_pending)),elem('small','','Subtotal documentado'));
  append(row,left,right);append(list,row);
 }
 append(card,list,elem('p','recovery-foot',s.transfer_count+' traspasos reconciliados · premios observados hasta '+s.cash_observations_through.split('-').reverse().join('/')+(s.clause_evidence_observations?' · '+s.clause_evidence_observations+' capturas de cláusulas conservadas.':'.')),elem('p','recovery-note','Mercado, recomendaciones y capacidad de puja anteriores: no utilizar como actuales.'));
 target.replaceChildren(card);target.hidden=false;
}
async function run(){
 const fetchJSON=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(r.status);return r.json()};
 try{
  const [s,h]=await Promise.all([fetchJSON('./data/rival_recovery.json'),fetchJSON('./data/snapshot_health.json').catch(()=>null)]);
  if(s.status!=='provisional_reconstruction'||!s.rosters_reconciled||!Array.isArray(s.managers)||s.managers.length<2||!Number.isFinite(Date.parse(s.captured_at)))return;
  if(h&&Date.parse(h.snapshot_at)>=Date.parse(s.captured_at))return;
  for(const id of ['recoveryHome','recoveryTable']){const el=document.getElementById(id);if(el)render(el,s)}
  const mine=s.managers.find(m=>Number.isFinite(m.observed_balance));
  const balance=document.getElementById('headerBalance');
  if(mine&&balance){const actual=elem('strong','privacy-value recovery-header-balance',million(mine.observed_balance));actual.title='Saldo real observado · '+date(s.captured_at);balance.insertAdjacentElement('afterend',actual);}
  const line=document.getElementById('snapshotLine');if(line){const currentLine=elem('span','muted-line recovery-current-line','Captura provisional · '+date(s.captured_at));line.insertAdjacentElement('afterend',currentLine)}
  document.documentElement.classList.add('recovery-active');
 }catch(e){console.warn('Recovery data unavailable',e)}
}
run();
})();
