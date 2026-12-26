/* PickMax · Remates: dos cuadros + tabla general con GRAL · LOCAL · VISITA */
(function(){
var $=function(i){return document.getElementById(i)};
var CODES={'Premier League':'PL',LaLiga:'PD','Serie A':'SA','Ligue 1':'FL1',Bundesliga:'BL1','Primeira Liga':'PPL','1A Pro League':'BJL','Champions League':'CL','Europa League':'EL','Conference League':'ECL'};
var KEYS={g:['s','sa','pj'],l:['sL','saL','pjL'],v:['sV','saV','pjV']};
var NAMES={g:'GRAL',l:'LOCAL',v:'VISITA'};
var mode={a:'g',b:'g'};
var tmode='g',tsort='a';

var css=document.createElement('style');
css.textContent=
'.rt{display:flex;gap:4px;flex-wrap:wrap}'+
'.rt button{font:inherit;font-size:.7rem;font-weight:600;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:6px;padding:3px 9px}'+
'.rt button.on{color:var(--em);border-color:var(--em);background:rgba(16,217,140,.1)}'+
'.rbx h3{align-items:flex-start;gap:10px}.rbx h3 small{display:block;color:var(--mut);font-weight:400;font-size:.78rem;margin-top:2px}'+
'.rr{padding:9px 0}.rr .h{display:flex;justify-content:space-between;gap:8px;font-size:.9rem;margin-bottom:5px}'+
'.rr .h b{color:var(--em)}.rr .h small{color:var(--mut);font-weight:400;margin-left:6px}'+
'.rr .bar{height:9px}.rr.red .h b{color:#ef6a6a}.rr.red .bar i{background:#ef6a6a}'+
'.rn{color:var(--mut);font-size:.82rem;margin:12px 0 0}.rn.empty{padding:14px 0}'+
'.rtab{grid-column:1/-1}.rtab .tw{max-height:none}.rtab table{min-width:420px}'+
'.rtab td.col{color:var(--am);font-weight:700}.rtab td.col.r{color:#ef6a6a}';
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
    return '<button type="button" data-s="'+side+'" data-m="'+x+'"'+(x===m?' class="on"':'')+'>'+NAMES[x]+'</button>';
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

/* Tabla general: todos los equipos, de mayor a menor */
function table(L){
  var k=KEYS[tmode],S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      return{t:x.t,a:s[k[0]],b:s[k[1]],pj:s[k[2]]!=null?s[k[2]]:(tmode==='g'?x.pj:null)};
    }).filter(function(r){return r.a!=null&&r.b!=null});
    var f=tsort==='a'?'a':'b';
    rows.sort(function(p,q){return q[f]-p[f]});
  }
  var mb=['g','l','v'].map(function(x){
    return '<button type="button" data-tm="'+x+'"'+(x===tmode?' class="on"':'')+'>'+NAMES[x]+'</button>';
  }).join('');
  var sb=[['a','Más remates a favor'],['b','Más remates en contra']].map(function(x){
    return '<button type="button" data-ts="'+x[0]+'"'+(x[0]===tsort?' class="on"':'')+'>'+x[1]+'</button>';
  }).join('');
  var body;
  if(!rows.length){
    body='<p class="rn empty">'+(tmode==='g'
      ?'Esta fuente no trae remates para esta liga/temporada.'
      :'Faltan los remates de '+(tmode==='l'?'local':'visita')+' en datos_ligas.json. Ejecuta actualizar.js.')+'</p>';
  }else{
    body='<div class="tw"><table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>Remates a favor</th><th>Remates en contra</th></tr>'+
      rows.map(function(r,i){
        return '<tr><td>'+(i+1)+'</td><td>'+team(r.t)+'</td><td>'+(r.pj!=null?r.pj:'-')+'</td>'+
          '<td class="'+(tsort==='a'?'col':'')+'">'+r.a.toFixed(1)+'</td>'+
          '<td class="'+(tsort==='b'?'col r':'')+'">'+r.b.toFixed(1)+'</td></tr>';
      }).join('')+'</table></div>';
  }
  return '<div class="box rbx rtab"><h3><span>Remates Totales · promedio por partido<small>Todos los equipos de mayor a menor</small></span><span class="rt">'+mb+'</span></h3>'+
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
  rem.innerHTML=box('a',L)+box('b',L)+table(L);
  rem.style.minHeight='';
  if(Math.abs(window.scrollY-sy)>2){
    var root=document.documentElement,prev=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';
    window.scrollTo(sx,sy);
    root.style.scrollBehavior=prev;
  }
}

rem.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  e.preventDefault();
  e.stopPropagation();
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
['srcNote','lgName','lgSea'].forEach(function(id){
  var n=$(id);if(n)mo.observe(n,{childList:true,characterData:true,subtree:true});
});
update();
})();
