/* PickMax · Ligas: Tarjetas analíticas DashFut para Corners, Tiros al Arco, Tarjetas, Faltas, Offsides, Goles, Jugadores + Vista Analista (Excel/CSV) */
(function(){
var $=function(i){return document.getElementById(i)};
var TZ='America/Lima';
var CODES={'Premier League':'PL',LaLiga:'PD','Serie A':'SA','Ligue 1':'FL1',Bundesliga:'BL1','Primeira Liga':'PPL','1A Pro League':'BJL','A-League':'AUL','Scottish Premiership':'SCO','Champions League':'CL','Europa League':'EL','Conference League':'ECL'};
var NAMES={g:'GRAL',l:'LOCAL',v:'VISITA'};
var MODE={}, JUG_SUB='goals';

var css=document.createElement('style');
css.textContent=
'#taCards{display:none!important}'+
'.ta-row .ta-bar i.red{background:#ef6a6a}'+
'.ta-row .ta-bar i.am{background:var(--am)}'+
'.ta-val.am{color:var(--am)}'+
'.st-kpis{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}'+
'.st-kpis div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}'+
'.st-kpis small{display:block;font-size:.72rem;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px}'+
'.st-kpis b{font-size:1.25rem;color:var(--em)}'+
'.jug-pills{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px}'+
'.jug-pills button{font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:99px;padding:7px 14px}'+
'.jug-pills button.on{background:#0a0a0b;color:#fff;border-color:#0a0a0b}'+
'html:not(.light) .jug-pills button.on{background:var(--em);color:#04150e;border-color:var(--em)}'+
'.an-bg{position:fixed;inset:0;z-index:130;background:rgba(0,0,0,.78);backdrop-filter:blur(6px);display:none;overflow-y:auto;padding:20px 14px 48px}'+
'.an-bg.open{display:block}'+
'.an-wrap{max-width:1180px;margin:0 auto;background:var(--bg);border:1px solid var(--line);border-radius:18px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.6)}'+
'.an-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}'+
'.an-flt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}'+
'.an-flt select,.an-flt input{font:inherit;font-size:.84rem;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:9px;padding:9px 11px;width:100%}'+
'@media(max-width:760px){.st-kpis,.an-flt{grid-template-columns:1fr}}';
document.head.appendChild(css);

var tb=$('tbl').closest('.box');
var host=document.createElement('div');
host.id='stc';host.className='ta-grid';host.style.display='none';
tb.parentNode.insertBefore(host,tb);

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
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
function activeTab(){
  var b=document.querySelector('#tabs button.on');
  return b?b.textContent.trim():'';
}
function getSplitVal(s,m,kG,kL,kV){
  if(m==='l')return s[kL]!=null?s[kL]:null;
  if(m==='v')return s[kV]!=null?s[kV]:null;
  return s[kG]!=null?s[kG]:null;
}
function getPj(s,x,m,pjL,pjV){
  if(m==='l')return s[pjL]!=null?s[pjL]:null;
  if(m==='v')return s[pjV]!=null?s[pjV]:null;
  return s.pj!=null?s.pj:x.pj;
}

function makeCard(mk,title,sub,L,opts){
  var m=opts.noSplit?'g':(MODE[mk]||'g');
  var S=L&&L.stats?L.stats:{};
  var rows=[];
  if(L){
    rows=L.table.map(function(x){
      var s=S[x.t.n]||{};
      var v=opts.fn(x,s,m);
      var pj=opts.pjFn?opts.pjFn(x,s,m):(m==='g'?(s.pj||x.pj):null);
      return{t:x.t,v:v,pj:pj};
    }).filter(function(r){return r.v!=null&&isFinite(r.v)});
    rows.sort(function(a,b){return opts.asc?(a.v-b.v):(b.v-a.v)});
    rows=rows.slice(0,5);
  }
  var pillsHtml=opts.noSplit?('<span class="pill">'+(opts.badge||'Temporada')+'</span>'):
    ('<div class="ta-pills" data-mk="'+mk+'">'+['g','l','v'].map(function(x){return '<button type="button" data-m="'+x+'"'+(x===m?' class="on"':'')+'>'+NAMES[x]+'</button>'}).join('')+'</div>');
  var hd='<div class="ta-hd"><div><h3>'+title+'</h3><small>'+sub+'</small></div>'+pillsHtml+'</div>';
  if(!rows.length)return '';
  var mx=Math.max.apply(null,rows.map(function(r){return Math.abs(r.v)}).concat(0.1));
  var cls=opts.color||'';
  var dec=opts.dec!=null?opts.dec:1;
  var suf=opts.suf||'';
  var body=rows.map(function(r,i){
    var w=opts.asc?Math.max(18,Math.round((1-(r.v/(mx*1.25)))*100)):Math.max(10,Math.min(100,Math.round(Math.max(0,r.v)/mx*100)));
    return '<div class="ta-row"><div class="ta-top"><span class="ta-tm"><b>'+(i+1)+' ·</b> '+team(r.t)+(r.pj!=null?' <small>'+r.pj+'p</small>':'')+'</span>'+
      '<span class="ta-val'+(cls?' '+cls:'')+'">'+(opts.sign&&r.v>0?'+':'')+r.v.toFixed(dec)+suf+'</span></div>'+
      '<div class="ta-bar"><i'+(cls?' class="'+cls+'"':'')+' style="width:'+w+'%;opacity:'+(1-i*.11).toFixed(2)+'"></i></div></div>';
  }).join('');
  var foot=opts.foot?opts.foot(rows[0],m):'';
  return '<div class="box">'+hd+body+(foot?'<div class="ta-foot">'+foot+'</div>':'')+'</div>';
}

/* Splits de goles desde partidos reales */
function teamGoalSplits(L){
  var map={};
  if(!L||!L.ms)return map;
  L.ms.forEach(function(m){
    if(m.s!=='FINISHED'||m.h==null||m.a==null)return;
    [[m.H.n,m.h,m.a,true],[m.A.n,m.a,m.h,false]].forEach(function(it){
      var o=map[it[0]]||(map[it[0]]={n:0,gf:0,ga:0,nL:0,gfL:0,gaL:0,nV:0,gfV:0,gaV:0,o25:0,bt:0,cs:0});
      o.n++;o.gf+=it[1];o.ga+=it[2];
      if(it[1]+it[2]>2)o.o25++;
      if(it[1]>0&&it[2]>0)o.bt++;
      if(it[2]===0)o.cs++;
      if(it[3]){o.nL++;o.gfL+=it[1];o.gaL+=it[2]}
      else{o.nV++;o.gfV+=it[1];o.gaV+=it[2]}
    });
  });
  return map;
}

function renderTabCards(tab,L){
  if(!L)return '<div class="pm-skel" style="grid-column:1/-1;height:140px"></div>';

  if(tab==='Corners'){
    var topC=L.table.map(function(x){var s=(L.stats||{})[x.t.n]||{};return{n:x.t.n,c:s.c,tot:(s.c!=null&&s.ca!=null)?s.c+s.ca:null}}).filter(function(r){return r.c!=null});
    var bestC=topC.slice().sort(function(a,b){return b.c-a.c})[0];
    var hotC=topC.slice().sort(function(a,b){return (b.tot||0)-(a.tot||0)})[0];
    var kpiBar=(L.kpi&&L.kpi.c)||bestC?('<div class="st-kpis">'+(L.kpi&&L.kpi.c?'<div><small>Promedio de liga</small><b>'+L.kpi.c.toFixed(1)+' córn/pdo</b></div>':'')+
      (bestC?'<div><small>Líder a favor</small><b>'+esc(bestC.n)+' ('+bestC.c.toFixed(1)+')</b></div>':'')+
      (hotC&&hotC.tot?'<div><small>Partidos más calientes</small><b>'+esc(hotC.n)+' ('+hotC.tot.toFixed(1)+')</b></div>':'')+'</div>'):'';
    return kpiBar+
      makeCard('c_a','Mayor promedio de córners','Equipos con más córners a favor por partido',L,{fn:function(x,s,m){return getSplitVal(s,m,'c','cL','cV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjCL','pjCV')},foot:function(r){return esc(r.t.n)+' lidera con '+r.v.toFixed(1)+' córners/pdo.'}})+
      makeCard('c_b','Más córners concede','Equipos que más córners permiten al rival',L,{color:'red',fn:function(x,s,m){return getSplitVal(s,m,'ca','caL','caV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjCL','pjCV')},foot:function(r){return esc(r.t.n)+' concede '+r.v.toFixed(1)+' córners por partido.'}})+
      makeCard('c_hot','Partidos más calientes','Mayor suma de córners propios + concedidos',L,{color:'am',fn:function(x,s,m){var a=getSplitVal(s,m,'c','cL','cV'),b=getSplitVal(s,m,'ca','caL','caV');return a!=null&&b!=null?a+b:null},pjFn:function(x,s,m){return getPj(s,x,m,'pjCL','pjCV')},foot:function(r){return 'En los juegos de '+esc(r.t.n)+' se ven '+r.v.toFixed(1)+' córners de media.'}})+
      makeCard('c_dom','Domina en córners','Mayor diferencia positiva entre córners a favor y en contra',L,{sign:true,fn:function(x,s,m){var a=getSplitVal(s,m,'c','cL','cV'),b=getSplitVal(s,m,'ca','caL','caV');return a!=null&&b!=null?a-b:null},pjFn:function(x,s,m){return getPj(s,x,m,'pjCL','pjCV')},foot:function(r){return esc(r.t.n)+' supera al rival por +'+r.v.toFixed(1)+' córners/pdo.'}});
  }

  if(tab==='Tiros al Arco'){
    return ''+
      makeCard('st_a','Mayor promedio tiros al arco','Equipos con más disparos a puerta por partido',L,{fn:function(x,s,m){return getSplitVal(s,m,'st','stL','stV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjStL','pjStV')},foot:function(r){return esc(r.t.n)+' lidera con '+r.v.toFixed(1)+' tiros al arco/pdo.'}})+
      makeCard('st_b','Más tiros al arco recibe','Equipos más exigidos en defensa',L,{color:'red',fn:function(x,s,m){return getSplitVal(s,m,'sta','staL','staV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjStL','pjStV')},foot:function(r){return esc(r.t.n)+' recibe '+r.v.toFixed(1)+' tiros al arco por partido.'}})+
      makeCard('st_acc','Precisión ofensiva (% al arco)','Porcentaje de remates totales que van a puerta',L,{color:'am',suf:'%',dec:0,noSplit:true,badge:'Efectividad',fn:function(x,s){return s.st&&s.s?(s.st/s.s*100):null},foot:function(r){return esc(r.t.n)+' dirige el '+r.v.toFixed(0)+'% de sus remates entre los tres palos.'}})+
      makeCard('st_conv','Conversión a gol','Porcentaje de tiros al arco que terminan en gol',L,{suf:'%',dec:0,noSplit:true,badge:'Definición',fn:function(x,s){return s.g!=null&&s.st?(s.g/s.st*100):null},foot:function(r){return esc(r.t.n)+' convierte en gol el '+r.v.toFixed(0)+'% de sus tiros a puerta.'}})+
      makeCard('st_gk','Solidez del portero (% parada est.)','Porcentaje estimado de tiros al arco recibidos que no acaban en gol',L,{suf:'%',dec:0,noSplit:true,badge:'Portería',fn:function(x,s){return s.gc!=null&&s.sta?Math.max(0,Math.min(100,(1-s.gc/s.sta)*100)):null},foot:function(r){return 'El arco de '+esc(r.t.n)+' detiene aprox. el '+r.v.toFixed(0)+'% de los tiros recibidos.'}})+
      makeCard('st_act','Partidos más activos al arco','Mayor suma de tiros a puerta propios + rivales',L,{color:'am',fn:function(x,s,m){var a=getSplitVal(s,m,'st','stL','stV'),b=getSplitVal(s,m,'sta','staL','staV');return a!=null&&b!=null?a+b:null},pjFn:function(x,s,m){return getPj(s,x,m,'pjStL','pjStV')},foot:function(r){return 'Promedio combinado de '+r.v.toFixed(1)+' tiros al arco en partidos de '+esc(r.t.n)+'.'}});
  }

  if(tab==='Tarjetas'){
    return ''+
      makeCard('t_a','Más tarjetas recibe','Equipos más amonestados por partido (amarillas + rojas)',L,{color:'red',fn:function(x,s,m){return getSplitVal(s,m,'t','tL','tV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjTL','pjTV')},foot:function(r){return esc(r.t.n)+' recibe '+r.v.toFixed(1)+' tarjetas/pdo.'}})+
      makeCard('t_b','Rivales con más tarjetas','Equipos ante quienes los rivales ven más tarjetas',L,{color:'am',fn:function(x,s,m){return getSplitVal(s,m,'tr','trL','trV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjTL','pjTV')},foot:function(r){return 'Los rivales de '+esc(r.t.n)+' promedian '+r.v.toFixed(1)+' tarjetas.'}})+
      makeCard('t_hot','Partidos más sucios','Mayor total combinado de tarjetas por partido',L,{color:'red',fn:function(x,s,m){var a=getSplitVal(s,m,'t','tL','tV'),b=getSplitVal(s,m,'tr','trL','trV');return a!=null&&b!=null?a+b:null},pjFn:function(x,s,m){return getPj(s,x,m,'pjTL','pjTV')},foot:function(r){return 'Los cruces de '+esc(r.t.n)+' promedian '+r.v.toFixed(1)+' tarjetas totales.'}})+
      makeCard('t_cln','Más disciplinados','Equipos con menos tarjetas propias por partido',L,{asc:true,fn:function(x,s,m){return getSplitVal(s,m,'t','tL','tV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjTL','pjTV')},foot:function(r){return esc(r.t.n)+' es el más limpio con solo '+r.v.toFixed(1)+' tarjetas/pdo.'}});
  }

  if(tab==='Faltas'){
    return ''+
      makeCard('f_a','Más faltas comete','Equipos con mayor promedio de infracciones cometidas',L,{color:'red',fn:function(x,s,m){return getSplitVal(s,m,'fa','faL','faV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjFL','pjFV')},foot:function(r){return esc(r.t.n)+' comete '+r.v.toFixed(1)+' faltas/pdo.'}})+
      makeCard('f_b','Más faltas recibe (El provocador)','Equipos que más infracciones provocan al rival',L,{color:'am',fn:function(x,s,m){return getSplitVal(s,m,'fas','fasL','fasV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjFL','pjFV')},foot:function(r){return esc(r.t.n)+' recibe '+r.v.toFixed(1)+' faltas por partido.'}})+
      makeCard('f_int','Partidos más intensos','Mayor total combinado de faltas (comete + recibe)',L,{color:'am',fn:function(x,s,m){var a=getSplitVal(s,m,'fa','faL','faV'),b=getSplitVal(s,m,'fas','fasL','fasV');return a!=null&&b!=null?a+b:null},pjFn:function(x,s,m){return getPj(s,x,m,'pjFL','pjFV')},foot:function(r){return 'Partidos de '+esc(r.t.n)+' promedian '+r.v.toFixed(1)+' faltas totales.'}})+
      makeCard('f_cln','Más limpio','Equipos que menos faltas cometen por partido',L,{asc:true,fn:function(x,s,m){return getSplitVal(s,m,'fa','faL','faV')},pjFn:function(x,s,m){return getPj(s,x,m,'pjFL','pjFV')},foot:function(r){return esc(r.t.n)+' apenas comete '+r.v.toFixed(1)+' faltas/pdo.'}});
  }

  if(tab==='Offsides'){
    return ''+
      makeCard('o_a','Más offsides genera','Equipos que caen más veces en fuera de juego',L,{noSplit:true,badge:'Ataque',fn:function(x,s){return s.of}})+
      makeCard('o_b','Defensa trampa','Equipos que más fueras de juego provocan al rival',L,{noSplit:true,color:'am',badge:'Defensa',fn:function(x,s){return s.ofr}})+
      makeCard('o_min','Menos offsides genera','Ataques con menos fueras de juego por partido',L,{noSplit:true,asc:true,badge:'Control',fn:function(x,s){return s.of}})+
      makeCard('o_rat','Offsides cada 10 remates','Frecuencia de fuera de juego en relación al volumen ofensivo',L,{noSplit:true,color:'red',badge:'Ratio',fn:function(x,s){return s.of!=null&&s.s?(s.of/s.s*10):null}});
  }

  if(tab==='Goles'){
    var gs=teamGoalSplits(L);
    var gVal=function(x,m,isFor){
      var o=gs[x.t.n];if(!o)return null;
      if(m==='l')return o.nL?(isFor?o.gfL:o.gaL)/o.nL:null;
      if(m==='v')return o.nV?(isFor?o.gfV:o.gaV)/o.nV:null;
      return o.n?(isFor?o.gf:o.ga)/o.n:null;
    };
    var gPj=function(x,s,m){var o=gs[x.t.n];return !o?null:(m==='l'?o.nL:m==='v'?o.nV:o.n)};
    return ''+
      makeCard('g_f','Mayor promedio de goles anotados','Goles a favor por partido según condición',L,{dec:2,fn:function(x,s,m){return gVal(x,m,true)},pjFn:gPj,foot:function(r){return esc(r.t.n)+' anota '+r.v.toFixed(2)+' goles por partido.'}})+
      makeCard('g_a','Más goles recibe','Defensas más vulnerables por partido',L,{dec:2,color:'red',fn:function(x,s,m){return gVal(x,m,false)},pjFn:gPj,foot:function(r){return esc(r.t.n)+' concede '+r.v.toFixed(2)+' goles por partido.'}})+
      makeCard('g_o25','Partidos con más goles (+2.5 %)','Porcentaje de partidos con 3 o más goles totales',L,{noSplit:true,dec:0,suf:'%',color:'am',badge:'Over 2.5',fn:function(x){var o=gs[x.t.n];return o&&o.n?(o.o25/o.n*100):null},foot:function(r){return esc(r.t.n)+' supera 2.5 goles en el '+r.v.toFixed(0)+'% de sus encuentros.'}})+
      makeCard('g_bt','Rey del Ambos Marcan (BTTS %)','Equipos con mayor porcentaje de gol en ambos arcos',L,{noSplit:true,dec:0,suf:'%',badge:'BTTS',fn:function(x){var o=gs[x.t.n];return o&&o.n?(o.bt/o.n*100):null},foot:function(r){return esc(r.t.n)+' cumple BTTS en el '+r.v.toFixed(0)+'% de la temporada.'}})+
      makeCard('g_cs','Portería a cero (Clean Sheets %)','Equipos que más veces dejan su arco invicto',L,{noSplit:true,dec:0,suf:'%',badge:'Solidez',fn:function(x){var o=gs[x.t.n];return o&&o.n?(o.cs/o.n*100):null},foot:function(r){return esc(r.t.n)+' mantiene su valla invicta en el '+r.v.toFixed(0)+'% de sus juegos.'}})+
      makeCard('g_lv','Mayor salto Local vs Visita','Diferencia de goles anotados en casa vs visitante',L,{noSplit:true,dec:2,sign:true,color:'am',badge:'Localía',fn:function(x){var o=gs[x.t.n];return o&&o.nL&&o.nV?(o.gfL/o.nL - o.gfV/o.nV):null},foot:function(r){return esc(r.t.n)+' anota '+r.v.toFixed(2)+' goles más por partido jugando en casa.'}});
  }

  if(tab==='Jugadores'){
    var code=lgCode();
    var jLg=window.PMJ&&window.PMJ.ligas&&window.PMJ.ligas[code];
    var jList=(jLg&&jLg.jugadores)||[];
    var subs=[
      ['g','⚽ Goleadores'],['a','🎯 Asistencias'],['st','🥅 Tiros al arco'],['s','💥 Remates'],
      ['fc','⚠️ Faltas cometidas'],['fs','🛡️ Faltas recibidas'],['y','🟨 Amarillas'],['r','🟥 Rojas'],
      ['sv','🧤 Atajadas'],['of','🚩 Offsides']
    ];
    if(subs.every(function(it){return it[0]!==JUG_SUB}))JUG_SUB='g';
    var pills='<div class="jug-pills">'+subs.map(function(it){
      return '<button type="button" data-jsub="'+it[0]+'"'+(JUG_SUB===it[0]?' class="on"':'')+'>'+it[1]+'</button>';
    }).join('')+'</div>';

    if(jList.length){
      var crMap={};(L.table||[]).forEach(function(x){crMap[x.t.n]=x.t.c||''});
      var filtered=jList.filter(function(p){return (p.tot&&p.tot[JUG_SUB]>0)}).sort(function(a,b){
        return (b.tot[JUG_SUB]-a.tot[JUG_SUB])||((b.tot[JUG_SUB]/(b.pj||1))-(a.tot[JUG_SUB]/(a.pj||1)));
      });
      var lbl=subs.filter(function(it){return it[0]===JUG_SUB})[0][1];
      var top10=filtered.slice(0,10);
      var mx=top10.length?Math.max(top10[0].tot[JUG_SUB],1):1;

      /* También actualiza la tabla completa #tbl con el Top 30 de la categoría */
      if($('tbT'))$('tbT').textContent=lbl+' · '+((($('lgName')||{}).textContent)||'')+' ('+jList.length+' jugadores)';
      if($('tbl')){
        $('tbl').innerHTML='<table><tr><th>#</th><th>Jugador</th><th>Pos</th><th>Equipo</th><th>PJ</th><th>'+esc(lbl)+'</th><th>Prom/PJ</th><th>G · A</th></tr>'+
          filtered.slice(0,30).map(function(p,i){
            var v=p.tot[JUG_SUB]||0, avg=p.pj?(v/p.pj).toFixed(2):'-';
            return '<tr><td>'+(i+1)+'</td><td><b>'+esc(p.n)+'</b></td><td><span class="pill">'+esc(p.p)+'</span></td><td>'+team({n:p.t,c:crMap[p.t]||''})+'</td><td>'+p.pj+'</td><td class="p">'+v+'</td><td class="p a">'+avg+'</td><td>'+p.tot.g+'G · '+p.tot.a+'A</td></tr>';
          }).join('')+'</table>';
      }

      return pills+'<div class="box" style="grid-column:1/-1"><div class="ta-hd"><div><h3>TOP 10 · '+lbl+'</h3><small>Temporada actual · '+(($('lgName')||{}).textContent||'')+' · '+jList.length+' jugadores en BD</small></div><span class="pill">TEMPORADA</span></div>'+
        (top10.map(function(p,i){
          var v=p.tot[JUG_SUB]||0,avg=p.pj?(v/p.pj).toFixed(2):'0.00',w=Math.max(8,Math.round(v/mx*100));
          return '<div class="ta-row"><div class="ta-top"><span class="ta-tm"><b>'+(i+1)+' ·</b> '+esc(p.n)+' <small>'+esc(p.p)+' · '+team({n:p.t,c:crMap[p.t]||''})+' · '+p.pj+' PJ ('+avg+'/pdo)</small></span><span class="ta-val">'+v+'</span></div>'+
            '<div class="ta-bar"><i style="width:'+w+'%;opacity:'+(1-i*.06).toFixed(2)+'"></i></div></div>';
        }).join(''))+'</div>';
    }

    var sc=L.sc||[];
    if(!sc.length)return pills+'<div class="pm-skel" style="grid-column:1/-1;height:140px"></div>';
    var top=sc.slice().sort(function(a,b){return (b.g||0)-(a.g||0)}).slice(0,10);
    var mx2=Math.max(top[0].g||1,1);
    return pills+'<div class="box" style="grid-column:1/-1"><div class="ta-hd"><div><h3>TOP 10 · ⚽ Goleadores</h3><small>Temporada actual</small></div><span class="pill">TEMPORADA</span></div>'+
      top.map(function(x,i){
        var v=x.g||0,w=Math.max(8,Math.round(v/mx2*100));
        return '<div class="ta-row"><div class="ta-top"><span class="ta-tm"><b>'+(i+1)+' ·</b> '+esc(x.n)+' <small>'+team(x.t)+' · '+(x.pj||'-')+' PJ</small></span><span class="ta-val">'+v+'</span></div>'+
          '<div class="ta-bar"><i style="width:'+w+'%;opacity:'+(1-i*.06).toFixed(2)+'"></i></div></div>';
      }).join('')+'</div>';
  }
  return '';
}

/* Modal Vista Analista (Excel / CSV) */
var anBg=document.createElement('div');
anBg.id='pmAnalistaModal';
anBg.className='an-bg';
anBg.setAttribute('role','dialog');
anBg.setAttribute('aria-modal','true');
anBg.innerHTML='<div class="an-wrap" id="pmAnalistaWrap"></div>';
document.body.appendChild(anBg);
var anSt={md:'all',team:'all',status:'all',q:''};

function getAnalistaRows(L){
  var S=L.stats||{};
  var q=anSt.q.trim().toLowerCase();
  return (L.ms||[]).filter(function(m){
    if(anSt.md!=='all'&&String(m.md)!==String(anSt.md))return false;
    if(anSt.team!=='all'&&m.H.n!==anSt.team&&m.A.n!==anSt.team)return false;
    if(anSt.status==='fin'&&m.s!=='FINISHED')return false;
    if(anSt.status==='prog'&&m.s==='FINISHED')return false;
    if(q&&(m.H.n+' '+m.A.n).toLowerCase().indexOf(q)===-1)return false;
    return true;
  }).sort(function(a,b){return new Date(b.d)-new Date(a.d)}).map(function(m){
    var sh=S[m.H.n]||{},sa=S[m.A.n]||{};
    var fin=m.s==='FINISHED'&&m.h!=null&&m.a!=null;
    var tot=fin?(m.h+m.a):null;
    var dt=new Date(m.d);
    return {
      fecha:dt.toLocaleDateString('es-PE',{timeZone:TZ,day:'2-digit',month:'2-digit',year:'2-digit'})+' '+dt.toLocaleTimeString('es-PE',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false}),
      md:m.md,h:m.H.n,a:m.A.n,score:fin?(m.h+' - '+m.a):'vs',
      tot:tot!=null?tot:'—',btts:fin?(m.h>0&&m.a>0?'SÍ':'NO'):'—',o25:fin?(tot>2?'SÍ':'NO'):'—',
      rem:(sh.sL!=null&&sa.sV!=null)?(sh.sL.toFixed(1)+' / '+sa.sV.toFixed(1)):(sh.s!=null&&sa.s!=null?(sh.s.toFixed(1)+' / '+sa.s.toFixed(1)):'—'),
      st:(sh.stL!=null&&sa.stV!=null)?(sh.stL.toFixed(1)+' / '+sa.stV.toFixed(1)):'—',
      cor:(sh.cL!=null&&sa.cV!=null)?(sh.cL.toFixed(1)+' / '+sa.cV.toFixed(1)):'—',
      tar:(sh.tL!=null&&sa.tV!=null)?(sh.tL.toFixed(1)+' / '+sa.tV.toFixed(1)):'—'
    };
  });
}

function renderAnalista(){
  var L=league(),wrap=$('pmAnalistaWrap');
  if(!L||!wrap)return;
  var lgTitle=($('lgName')||{}).textContent||'Liga';
  var mds=[],seen={};(L.ms||[]).forEach(function(m){if(!seen[m.md]){seen[m.md]=1;mds.push(m.md)}});mds.sort(function(a,b){return a-b});
  var teams=(L.table||[]).map(function(x){return x.t.n}).sort();
  var rows=getAnalistaRows(L);

  wrap.innerHTML=
    '<div class="an-top">'+
      '<div><h3 style="margin:0;font-size:1.25rem">📊 Vista Analista · '+esc(lgTitle)+' ('+rows.length+' partidos)</h3><small style="color:var(--mut)">Tabla completa partido a partido lista para filtrar y exportar a Excel (.CSV)</small></div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
        '<button type="button" class="btn" id="anCsv" style="padding:8px 16px;font-size:.86rem">↓ Exportar Excel (.CSV)</button>'+
        '<button type="button" class="pm-m-back" id="anClose">✕ Cerrar</button>'+
      '</div>'+
    '</div>'+
    '<div class="an-flt">'+
      '<select id="anMd"><option value="all">Todas las jornadas ('+mds.length+')</option>'+mds.map(function(md){return '<option value="'+md+'"'+(String(anSt.md)===String(md)?' selected':'')+'>Jornada '+md+'</option>'}).join('')+'</select>'+
      '<select id="anTm"><option value="all">Todos los equipos</option>'+teams.map(function(t){return '<option value="'+esc(t)+'"'+(anSt.team===t?' selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select>'+
      '<select id="anSt"><option value="all"'+(anSt.status==='all'?' selected':'')+'>Estado: Todos</option><option value="fin"'+(anSt.status==='fin'?' selected':'')+'>Solo Finalizados</option><option value="prog"'+(anSt.status==='prog'?' selected':'')+'>Solo Programados</option></select>'+
      '<input id="anQ" type="search" value="'+esc(anSt.q)+'" placeholder="🔍 Buscar equipo...">'+
    '</div>'+
    '<div class="tw" style="max-height:62vh"><table><tr><th>Fecha (Lima)</th><th>J</th><th>Local</th><th>Score</th><th>Visita</th><th>Goles</th><th>BTTS</th><th>+2.5</th><th>Remates (L/V)</th><th>Al arco (L/V)</th><th>Córners (L/V)</th><th>Tarjetas (L/V)</th></tr>'+
      rows.map(function(r){
        return '<tr><td>'+esc(r.fecha)+'</td><td>'+r.md+'</td><td><b>'+esc(r.h)+'</b></td><td class="p">'+esc(r.score)+'</td><td><b>'+esc(r.a)+'</b></td><td>'+r.tot+'</td><td>'+r.btts+'</td><td>'+r.o25+'</td><td>'+r.rem+'</td><td>'+r.st+'</td><td>'+r.cor+'</td><td>'+r.tar+'</td></tr>';
      }).join('')+
    '</table></div>';
}

function exportCsv(){
  var L=league();if(!L)return;
  var rows=getAnalistaRows(L);
  var head=['Fecha (Lima)','Jornada','Local','Marcador','Visita','Total Goles','BTTS','Over 2.5','Remates L/V','Tiros al Arco L/V','Corners L/V','Tarjetas L/V'];
  var q=function(v){return '"'+String(v).replace(/"/g,'""')+'"'};
  var csv='\uFEFF'+head.map(q).join(',')+'\n'+rows.map(function(r){
    return [r.fecha,r.md,r.h,r.score,r.a,r.tot,r.btts,r.o25,r.rem,r.st,r.cor,r.tar].map(q).join(',');
  }).join('\n');
  var blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');
  a.href=url;
  a.download='pickmax_analista_'+(lgCode()||'liga').toLowerCase()+'.csv';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url)},1000);
}

anBg.addEventListener('click',function(e){
  if(e.target===anBg||e.target.closest('#anClose')){anBg.classList.remove('open');document.body.style.overflow='';return}
  if(e.target.closest('#anCsv')){exportCsv();return}
});
anBg.addEventListener('change',function(e){
  if(e.target.id==='anMd'){anSt.md=e.target.value;renderAnalista()}
  if(e.target.id==='anTm'){anSt.team=e.target.value;renderAnalista()}
  if(e.target.id==='anSt'){anSt.status=e.target.value;renderAnalista()}
});
anBg.addEventListener('input',function(e){
  if(e.target.id==='anQ'){anSt.q=e.target.value;renderAnalista();var i=$('anQ');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&anBg.classList.contains('open')){anBg.classList.remove('open');document.body.style.overflow=''}});
document.addEventListener('pm:openanalista',function(){anSt={md:'all',team:'all',status:'all',q:''};anBg.classList.add('open');document.body.style.overflow='hidden';renderAnalista()});

var SUPPORTED=['Corners','Tiros al Arco','Tarjetas','Faltas','Offsides','Goles','Jugadores'];

function update(){
  var tab=activeTab();
  if(SUPPORTED.indexOf(tab)===-1){host.style.display='none';return}
  var sx=window.scrollX,sy=window.scrollY,h=host.offsetHeight;
  if(h)host.style.minHeight=h+'px';
  var L=league();
  host.style.display='grid';
  host.innerHTML=renderTabCards(tab,L);
  host.style.minHeight='';
  if(Math.abs(window.scrollY-sy)>2){
    var root=document.documentElement,prev=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';window.scrollTo(sx,sy);root.style.scrollBehavior=prev;
  }
}

host.addEventListener('click',function(e){
  var tm=e.target.closest('[data-pmteam]');
  if(tm){document.dispatchEvent(new CustomEvent('pm:openteam',{detail:{lg:tm.dataset.pmlg,team:tm.dataset.pmteam}}));return}
  var js=e.target.closest('[data-jsub]');
  if(js){JUG_SUB=js.dataset.jsub;update();return}
  var b=e.target.closest('.ta-pills button');if(!b)return;
  e.preventDefault();e.stopPropagation();
  MODE[b.parentNode.dataset.mk]=b.dataset.m;
  update();
});
$('tabs').addEventListener('click',function(){setTimeout(update,0)});
$('chipsL').addEventListener('click',function(){setTimeout(update,50)});
$('selS').addEventListener('change',function(){setTimeout(update,50)});
document.addEventListener('pmdata',update);
document.addEventListener('pmjugadores',update);
var mo=new MutationObserver(update);
['srcNote','lgName','lgSea'].forEach(function(id){var n=$(id);if(n)mo.observe(n,{childList:true,characterData:true,subtree:true})});
update();
})();
