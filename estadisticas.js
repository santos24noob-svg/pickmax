/* PickMax · Tiros al Arco, Corners, Tarjetas y Faltas: dos cuadros con GRAL · LOCAL · VISITA */
(function(){
var $=function(i){return document.getElementById(i)};
var CODES={'Premier League':'PL',LaLiga:'PD','Serie A':'SA','Ligue 1':'FL1',Bundesliga:'BL1','Primeira Liga':'PPL','1A Pro League':'BJL','Champions League':'CL','Europa League':'EL','Conference League':'ECL'};
var NAMES={g:'GRAL',l:'LOCAL',v:'VISITA'};
var SCOPE={g:'en la temporada',l:'como local',v:'de visitante'};

/* a = cuadro izquierdo, b = cuadro derecho. Cada modo: [clave del promedio, clave de partidos] */
var TABS={
 'Tiros al Arco':{label:'tiros al arco',unit:'tiros al arco/pdo',
  a:{t:'Mayor promedio de tiros al arco',s:'Equipos con más disparos a puerta por partido',lead:'lidera con',k:{g:['st','pj'],l:['stL','pjStL'],v:['stV','pjStV']}},
  b:{t:'Más tiros al arco recibe',s:'Equipos que más disparos a puerta conceden por partido',lead:'es el equipo más expuesto: concede',k:{g:['sta','pj'],l:['staL','pjStL'],v:['staV','pjStV']}}},
 Corners:{label:'córners',unit:'córners/pdo',
  a:{t:'Mayor promedio de córners',s:'Equipos con más córners a favor por partido',lead:'lidera con',k:{g:['c','pj'],l:['cL','pjCL'],v:['cV','pjCV']}},
  b:{t:'Más córners concede',s:'Equipos que más córners permiten por partido',lead:'es el que más córners concede:',k:{g:['ca','pj'],l:['caL','pjCL'],v:['caV','pjCV']}}},
 Tarjetas:{label:'tarjetas',unit:'tarjetas/pdo',
  a:{t:'Más tarjetas recibe',s:'Equipos con más tarjetas propias por partido (amarillas y rojas)',lead:'es el que más tarjetas recibe:',k:{g:['t','pj'],l:['tL','pjTL'],v:['tV','pjTV']}},
  b:{t:'Rivales con más tarjetas',s:'Equipos ante los que sus rivales ven más tarjetas por partido',lead:'es ante quien más tarjetas ven sus rivales:',k:{g:['tr','pj'],l:['trL','pjTL'],v:['trV','pjTV']}}},
 Faltas:{label:'faltas',unit:'faltas/pdo',
  a:{t:'Más faltas comete',s:'Equipos que más faltas cometen por partido',lead:'es el que más faltas comete:',k:{g:['fa','pj'],l:['faL','pjFL'],v:['faV','pjFV']}},
  b:{t:'Más faltas recibe',s:'Equipos que más faltas reciben por partido',lead:'es el que más faltas recibe:',k:{g:['fas','pj'],l:['fasL','pjFL'],v:['fasV','pjFV']}}}
};
var MODE={};

/* El módulo viejo de Tiros al Arco (taCards) queda oculto: este lo reemplaza */
var css=document.createElement('style');
css.textContent='#taCards{display:none!important}.ta-row .ta-bar i.red{background:#ef6a6a}';
document.head.appendChild(css);

var tb=$('tbl').closest('.box');
var host=document.createElement('div');
host.id='stc';host.className='ta-grid';host.style.display='none';
tb.parentNode.insertBefore(host,tb);

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function team(t){return (t.c?'<img class="cr" src="'+esc(t.c)+'" alt="" onerror="this.remove()">':'')+esc(t.n)}

function league(){
  var P=window.PMD,code=CODES[($('lgName')||{}).textContent],yr=($('selS').value||'').slice(0,4);
  if(!P||!P.L||!code)return null;
  var L=P.L[code];
  return (L&&L.y===yr)?L:null;
}
function activeTab(){
  var b=document.querySelector('#tabs button.on');
  return b?b.textContent.trim():'';
}

function card(tab,side,L){
  var cfg=TABS[tab],c=cfg[side],mk=tab+side,m=MODE[mk]||'g',k=c.k[m],S=L&&L.stats?L.stats:{},rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      return{t:x.t,v:s[k[0]],pj:s[k[1]]!=null?s[k[1]]:(m==='g'?x.pj:null)};
    }).filter(function(r){return r.v!=null}).sort(function(p,q){return q.v-p.v}).slice(0,5);
  }
  var red=side==='b';
  var hd='<div class="ta-hd"><div><h3>'+c.t+'</h3><small>'+c.s+'</small></div><div class="ta-pills" data-mk="'+mk+'">'+
    ['g','l','v'].map(function(x){return '<button type="button" data-m="'+x+'"'+(x===m?' class="on"':'')+'>'+NAMES[x]+'</button>'}).join('')+'</div></div>';
  if(!rows.length){
    var msg=!L?'Cargando datos… Si no aparecen, carga datos_ligas.json con el botón de arriba.'
      :m==='g'?'Esta fuente no trae '+cfg.label+' para esta liga o temporada.'
      :'Faltan los datos de '+cfg.label+' de '+(m==='l'?'local':'visita')+' en datos_ligas.json. Actualiza actualizar.js y ejecuta Run workflow.';
    return '<div class="box">'+hd+'<div class="ta-foot">'+msg+'</div></div>';
  }
  var mx=rows[0].v||1;
  var body=rows.map(function(r,i){
    return '<div class="ta-row"><div class="ta-top"><span class="ta-tm"><b>'+(i+1)+' ·</b> '+team(r.t)+(r.pj!=null?' <small>'+r.pj+' partidos</small>':'')+'</span>'+
      '<span class="ta-val'+(red?' red':'')+'">'+r.v.toFixed(1)+'</span></div>'+
      '<div class="ta-bar"><i'+(red?' class="red"':'')+' style="width:'+Math.min(100,Math.round(r.v/mx*100))+'%;opacity:'+(1-i*.12).toFixed(2)+'"></i></div></div>';
  }).join('');
  var gap=rows.length>=5?rows[0].v-rows[4].v:null;
  var tag=gap==null?'':(gap>=2?'diferencia muy marcada':gap>=1.2?'diferencia notable':'diferencia ajustada');
  var foot=esc(rows[0].t.n)+' '+c.lead+' '+rows[0].v.toFixed(1)+' '+cfg.unit+' '+SCOPE[m]+'.'+
    (gap!=null?' La brecha con el 5° es de '+gap.toFixed(1)+' — '+tag+'.':'');
  return '<div class="box">'+hd+body+'<div class="ta-foot">'+foot+'</div></div>';
}

function hasOffsides(){
  var P=window.PMD;
  if(!P||!P.L)return false;
  return Object.keys(P.L).some(function(c){
    var S=P.L[c].stats;
    return !!S&&Object.keys(S).some(function(t){return S[t].of!=null});
  });
}

function update(){
  /* La pestaña Offsides solo aparece si la fuente trae datos */
  var ob=[].filter.call(document.querySelectorAll('#tabs button'),function(b){return b.textContent.trim()==='Offsides'})[0];
  if(ob)ob.style.display=hasOffsides()?'':'none';

  var tab=activeTab();
  if(!TABS[tab]){host.style.display='none';return}
  var sx=window.scrollX,sy=window.scrollY,h=host.offsetHeight;
  if(h)host.style.minHeight=h+'px';
  var L=league();
  host.style.display='grid';
  host.innerHTML=card(tab,'a',L)+card(tab,'b',L);
  host.style.minHeight='';
  if(Math.abs(window.scrollY-sy)>2){
    var root=document.documentElement,prev=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';
    window.scrollTo(sx,sy);
    root.style.scrollBehavior=prev;
  }
}

host.addEventListener('click',function(e){
  var b=e.target.closest('.ta-pills button');if(!b)return;
  e.preventDefault();
  e.stopPropagation();
  MODE[b.parentNode.dataset.mk]=b.dataset.m;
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
