/* PickMax · Remates: dos cuadros (rematan más / reciben más) con GRAL · LOCAL · VISITA */
(function(){
var $=function(i){return document.getElementById(i)};
var CODES={'Premier League':'PL',LaLiga:'PD','Serie A':'SA','Ligue 1':'FL1',Bundesliga:'BL1'};
/* Claves esperadas en datos_ligas.json -> stats[equipo]:
   GRAL:   s  (remates a favor/PJ)   sa  (remates en contra/PJ)   pj
   LOCAL:  sL (a favor/PJ de local)  saL (en contra/PJ de local)  pjL
   VISITA: sV (a favor/PJ de visita) saV (en contra/PJ de visita) pjV  */
var KEYS={g:['s','sa','pj'],l:['sL','saL','pjL'],v:['sV','saV','pjV']};
var NAMES={g:'GRAL',l:'LOCAL',v:'VISITA'};
var mode={a:'g',b:'g'};

var css=document.createElement('style');
css.textContent=
'.rt{display:flex;gap:4px}'+
'.rt button{font:inherit;font-size:.7rem;font-weight:600;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:6px;padding:3px 9px}'+
'.rt button.on{color:var(--em);border-color:var(--em);background:rgba(16,217,140,.1)}'+
'.rbx h3{align-items:flex-start;gap:10px}.rbx h3 small{display:block;color:var(--mut);font-weight:400;font-size:.78rem;margin-top:2px}'+
'.rr{padding:9px 0}.rr .h{display:flex;justify-content:space-between;gap:8px;font-size:.9rem;margin-bottom:5px}'+
'.rr .h b{color:var(--em)}.rr .h small{color:var(--mut);font-weight:400;margin-left:6px}'+
'.rr .bar{height:9px}.rr.red .h b{color:#ef6a6a}.rr.red .bar i{background:#ef6a6a}'+
'.rn{color:var(--mut);font-size:.82rem;margin:12px 0 0}.rn.empty{padding:14px 0}';
document.head.appendChild(css);

var tb=$('tbl').closest('.box');
var rem=document.createElement('div');
rem.id='rem';rem.className='panel';rem.style.cssText='display:none;margin-bottom:16px';
tb.parentNode.insertBefore(rem,tb);

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function team(t){return (t.c?'<img class="cr" src="'+esc(t.c)+'" alt="" onerror="this.remove()">':'')+esc(t.n)}

function league(){
  var P=window.PMD,code=CODES[($('lgName')||{}).textContent],yr=($('selS').value||'').slice(0,4);
  if(!P||!P.L||!code)return null;
  var L=P.L[code];
  return (L&&L.y===yr)?L:null;
}

function box(side,L){
  var m=mode[side],k=KEYS[m],f=side==='a'?k[0]:k[1],S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      return{t:x.t,v:s[f],pj:s[k[2]]!=null?s[k[2]]:(m==='g'?x.pj:null)};
    }).filter(function(r){return r.v!=null}).sort(function(p,q){return q.v-p.v}).slice(0,5);
  }
  var title=side==='a'?'Mayor promedio de remates':'Más remates recibe';
  var sub=side==='a'?'Equipos con más remates por partido en promedio':'Equipos que más conceden remates por partido';
  var btns=['g','l','v'].map(function(x){
    return '<button data-s="'+side+'" data-m="'+x+'"'+(x===m?' class="on"':'')+'>'+NAMES[x]+'</button>';
  }).join('');
  var body;
  if(!rows.length){
    body='<p class="rn empty">'+(m==='g'
      ?'Esta fuente no trae remates para esta liga/temporada. Carga datos_ligas.json actualizado.'
      :'Faltan los remates de '+(m==='l'?'local':'visita')+' en datos_ligas.json. Actualiza actualizar.js para incluirlos.')+'</p>';
  }else{
    var mx=rows[0].v||1;
    body=rows.map(function(r,i){
      return '<div class="rr'+(side==='b'?' red':'')+'" style="opacity:'+(1-i*.12).toFixed(2)+'">'+
        '<div class="h"><span>'+(i+1)+' · '+team(r.t)+(r.pj!=null?'<small>'+r.pj+' partidos</small>':'')+'</span><b>'+r.v.toFixed(1)+'</b></div>'+
        '<div class="bar"><i style="width:'+(r.v/mx*100).toFixed(1)+'%"></i></div></div>';
    }).join('');
    var gap=rows.length>=5?rows[0].v-rows[4].v:null,g=gap==null?'':gap.toFixed(1);
    var lvl=gap==null?'':(gap<2?'nivel bastante parejo':gap<4?'diferencia notable':'diferencia muy marcada');
    var scope=m==='g'?'en la temporada':(m==='l'?'jugando de local':'jugando de visita');
    body+='<p class="rn">'+(side==='a'
      ?esc(rows[0].t.n)+' lidera con '+rows[0].v.toFixed(1)+' rem/pdo '+scope+'.'
      :esc(rows[0].t.n)+' es el equipo más expuesto: concede '+rows[0].v.toFixed(1)+' rem/pdo '+scope+'.')+
      (gap!=null?' La brecha con el 5° es de '+g+' rem — '+lvl+'.':'')+'</p>';
  }
  return '<div class="box rbx"><h3><span>'+title+'<small>'+sub+'</small></span><span class="rt">'+btns+'</span></h3>'+body+'</div>';
}

function active(){
  var b=document.querySelector('#tabs button.on');
  return !!b&&b.textContent.trim()==='Remates Totales';
}

function update(){
  if(!active()){rem.style.display='none';tb.style.display='';return}
  tb.style.display='none';rem.style.display='';
  var L=league();
  rem.innerHTML=box('a',L)+box('b',L);
}

rem.addEventListener('click',function(e){
  var b=e.target.closest('button[data-s]');if(!b)return;
  mode[b.dataset.s]=b.dataset.m;update();
});
$('tabs').addEventListener('click',function(){setTimeout(update,0)});
$('chipsL').addEventListener('click',function(){setTimeout(update,50)});
$('selS').addEventListener('change',function(){setTimeout(update,50)});
document.addEventListener('pmdata',update);
var mo=new MutationObserver(update);
['srcNote','lgName','lgSea'].forEach(function(id){
  var n=$(id);if(n)mo.observe(n,{childList:true,characterData:true,subtree:true});
});
update();
})();
