/* PickMax · Remates Totales: tarjetas analíticas estilo DashFut (GRAL · LOCAL · VISITA) + tabla general */
(function(){
var $=function(i){return document.getElementById(i)};
var CODES={'Premier League':'PL',LaLiga:'PD','Serie A':'SA','Ligue 1':'FL1',Bundesliga:'BL1','Primeira Liga':'PPL','1A Pro League':'BJL','A-League':'AUL','Scottish Premiership':'SCO','Champions League':'CL','Europa League':'EL','Conference League':'ECL'};
var KEYS={g:['s','sa','pj'],l:['sL','saL','pjL'],v:['sV','saV','pjV']};
var NAMES={g:'GRAL',l:'LOCAL',v:'VISITA'};
var mode={a:'g',b:'g',act:'g',dom:'g'};
var tmode='g',tsort='a';

var css=document.createElement('style');
css.textContent=
'.rt{display:flex;gap:4px;flex-wrap:wrap}'+
'.rt button{font:inherit;font-size:.7rem;font-weight:700;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:6px;padding:3px 9px}'+
'.rt button.on{color:var(--em);border-color:var(--em);background:rgba(16,217,140,.1)}'+
'.rbx h3{align-items:flex-start;gap:10px}.rbx h3 small{display:block;color:var(--mut);font-weight:400;font-size:.78rem;margin-top:2px}'+
'.rr{padding:9px 0}.rr .h{display:flex;justify-content:space-between;gap:8px;font-size:.9rem;margin-bottom:5px}'+
'.rr .h b{color:var(--em)}.rr .h small{color:var(--mut);font-weight:400;margin-left:6px}'+
'.rr .bar{height:9px}.rr.red .h b{color:#ef6a6a}.rr.red .bar i{background:#ef6a6a}'+
'.rr.am .h b{color:var(--am)}.rr.am .bar i{background:var(--am)}'+
'.rn{color:var(--mut);font-size:.82rem;margin:12px 0 0}.rn.empty{padding:14px 0}'+
'.rtab{grid-column:1/-1}.rtab .tw{max-height:none}.rtab table{min-width:460px}'+
'.rtab td.col{color:var(--am);font-weight:700}.rtab td.col.r{color:#ef6a6a}'+
'.pm-tm-link{cursor:pointer}.pm-tm-link:hover{color:var(--em);text-decoration:underline}';
document.head.appendChild(css);

var tb=$('tbl').closest('.box');
var rem=document.createElement('div');
rem.id='rem';rem.className='panel';rem.style.cssText='display:none;margin-bottom:16px';
tb.parentNode.insertBefore(rem,tb);

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function lgCode(){return CODES[($('lgName')||{}).textContent]}
function team(t){
  var c=lgCode()||'';
  return '<span class="pm-tm-link" data-pmteam="'+esc(t.n)+'" data-pmlg="'+esc(c)+'">'+(t.c?'<img class="cr" src="'+esc(t.c)+'" alt="" onerror="this.remove()">':'')+esc(t.n)+'</span>';
}

function league(){
  var P=window.PMD,code=lgCode(),yr=($('selS').value||'').slice(0,4);
  if(!P||!P.L||!code)return null;
  var L=P.L[code];
  return (L&&L.y===yr)?L:null;
}

function pills(side,cur){
  return ['g','l','v'].map(function(x){
    return '<button type="button" data-s="'+side+'" data-m="'+x+'"'+(x===cur?' class="on"':'')+'>'+NAMES[x]+'</button>';
  }).join('');
}

function barCard(side,title,sub,L,computeFn,colorCls,unitTxt,leadTxt){
  var m=mode[side]||'g',k=KEYS[m],S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      var v=computeFn(s,k);
      return{t:x.t,v:v,pj:s[k[2]]!=null?s[k[2]]:(m==='g'?x.pj:null)};
    }).filter(function(r){return r.v!=null&&isFinite(r.v)}).sort(function(p,q){return q.v-p.v}).slice(0,5);
  }
  if(!rows.length)return '';
  var mx=Math.max(rows[0].v,0.1);
  var body=rows.map(function(r,i){
    var w=Math.max(8,Math.min(100,Math.round(Math.max(0,r.v)/mx*100)));
    return '<div class="rr'+(colorCls?' '+colorCls:'')+'" style="opacity:'+(1-i*.1).toFixed(2)+'">'+
      '<div class="h"><span>'+(i+1)+' · '+team(r.t)+(r.pj!=null?'<small>'+r.pj+'p</small>':'')+'</span><b>'+(r.v>0&&side==='dom'?'+':'')+r.v.toFixed(1)+'</b></div>'+
      '<div class="bar"><i style="width:'+w+'%"></i></div></div>';
  }).join('');
  var scope=m==='g'?'en la temporada':(m==='l'?'de local':'de visita');
  body+='<p class="rn">'+esc(rows[0].t.n)+' '+leadTxt+' '+rows[0].v.toFixed(1)+' '+unitTxt+' '+scope+'.</p>';
  return '<div class="box rbx"><h3><span>'+title+'<small>'+sub+'</small></span><span class="rt">'+pills(side,m)+'</span></h3>'+body+'</div>';
}

function localVsVisitaCard(L){
  var S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      if(s.sL==null||s.sV==null)return null;
      return{t:x.t,l:s.sL,v:s.sV,diff:s.sL-s.sV};
    }).filter(Boolean).sort(function(a,b){return Math.abs(b.diff)-Math.abs(a.diff)}).slice(0,5);
  }
  if(!rows.length)return '';
  var body=rows.map(function(r,i){
    return '<div class="rk"><span>'+(i+1)+' · '+team(r.t)+'</span><span>🏠 <b>'+r.l.toFixed(1)+'</b> · ✈️ <b>'+r.v.toFixed(1)+'</b> <small style="color:'+(r.diff>=0?'var(--em)':'#ef6a6a')+';font-weight:700">('+(r.diff>=0?'+':'')+r.diff.toFixed(1)+')</small></span></div>';
  }).join('');
  return '<div class="box rbx rtab"><h3><span>Local vs Visita · Mayor contraste en remates<small>Equipos cuya producción ofensiva cambia más al jugar en casa vs fuera</small></span><span class="pill">Splits L/V</span></h3>'+body+'</div>';
}

function table(L){
  var k=KEYS[tmode],S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      return{t:x.t,a:s[k[0]],b:s[k[1]],pj:s[k[2]]!=null?s[k[2]]:(tmode==='g'?x.pj:null)};
    }).filter(function(r){return r.a!=null&&r.b!=null});
    rows.sort(function(p,q){
      if(tsort==='b')return q.b-p.b;
      if(tsort==='tot')return (q.a+q.b)-(p.a+p.b);
      if(tsort==='dif')return (q.a-q.b)-(p.a-p.b);
      return q.a-p.a;
    });
  }
  var mb=['g','l','v'].map(function(x){return '<button type="button" data-tm="'+x+'"'+(x===tmode?' class="on"':'')+'>'+NAMES[x]+'</button>'}).join('');
  var sb=[['a','A favor'],['b','En contra'],['tot','Total partido'],['dif','Diferencia']].map(function(x){
    return '<button type="button" data-ts="'+x[0]+'"'+(x[0]===tsort?' class="on"':'')+'>'+x[1]+'</button>';
  }).join('');
  if(!rows.length)return '';
  var body=
    '<div class="tw"><table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>Remates a favor</th><th>Remates en contra</th><th>Total pdo</th><th>Dif.</th></tr>'+
    rows.map(function(r,i){
      var dif=r.a-r.b;
      return '<tr><td>'+(i+1)+'</td><td>'+team(r.t)+'</td><td>'+(r.pj!=null?r.pj:'-')+'</td>'+
        '<td class="'+(tsort==='a'?'col':'')+'">'+r.a.toFixed(1)+'</td>'+
        '<td class="'+(tsort==='b'?'col r':'')+'">'+r.b.toFixed(1)+'</td>'+
        '<td class="'+(tsort==='tot'?'col':'')+'">'+(r.a+r.b).toFixed(1)+'</td>'+
        '<td style="font-weight:700;color:'+(dif>=0?'var(--em)':'#ef6a6a')+'">'+(dif>=0?'+':'')+dif.toFixed(1)+'</td></tr>';
    }).join('')+'</table></div>';
  return '<div class="box rbx rtab"><h3><span>Remates Totales · Tabla completa<small>Todos los equipos ordenables por mercado</small></span><span class="rt">'+mb+'</span></h3>'+
    '<div class="rt" style="margin-bottom:10px">'+sb+'</div>'+body+'</div>';
}

function active(){
  var b=document.querySelector('#tabs button.on');
  return !!b&&b.textContent.trim()==='Remates Totales';
}

function update(){
  if(!active()){rem.style.display='none';tb.style.display='';return}
  var sx=window.scrollX,sy=window.scrollY,h=rem.offsetHeight;
  if(h)rem.style.minHeight=h+'px';
  tb.style.display='none';rem.style.display='';
  var L=league();
  rem.innerHTML=
    barCard('a','Mayor promedio de remates','Equipos con más disparos por partido',L,function(s,k){return s[k[0]]},'','rem/pdo','lidera con')+
    barCard('b','Más remates recibe','Equipos que más disparos conceden por partido',L,function(s,k){return s[k[1]]},'red','rem/pdo concedidos','es el más expuesto con')+
    barCard('act','Partidos más activos','Mayor suma total de remates (propios + rival)',L,function(s,k){return s[k[0]]!=null&&s[k[1]]!=null?s[k[0]]+s[k[1]]:null},'am','rem totales/pdo','protagoniza los partidos más abiertos:')+
    barCard('dom','Dominio en remates','Mayor diferencia positiva entre remates a favor y en contra',L,function(s,k){return s[k[0]]!=null&&s[k[1]]!=null?s[k[0]]-s[k[1]]:null},'','rem/pdo de ventaja','domina con una diferencia de')+
    localVsVisitaCard(L)+
    table(L);
  rem.style.minHeight='';
  if(Math.abs(window.scrollY-sy)>2){
    var root=document.documentElement,prev=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';window.scrollTo(sx,sy);root.style.scrollBehavior=prev;
  }
}

rem.addEventListener('click',function(e){
  var tm=e.target.closest('[data-pmteam]');
  if(tm){document.dispatchEvent(new CustomEvent('pm:openteam',{detail:{lg:tm.dataset.pmlg,team:tm.dataset.pmteam}}));return}
  var b=e.target.closest('button');if(!b)return;
  e.preventDefault();e.stopPropagation();
  if(b.dataset.s){mode[b.dataset.s]=b.dataset.m}
  else if(b.dataset.tm){tmode=b.dataset.tm}
  else if(b.dataset.ts){tsort=b.dataset.ts}
  else return;
  update();
});
$('tabs').addEventListener('click',function(){setTimeout(update,0)});
$('chipsL').addEventListener('click',function(){setTimeout(update,50)});
$('selS').addEventListener('change',function(){setTimeout(update,50)});
document.addEventListener('pmdata',update);
var mo=new MutationObserver(update);
['srcNote','lgName','lgSea'].forEach(function(id){var n=$(id);if(n)mo.observe(n,{childList:true,characterData:true,subtree:true})});
update();
})();
