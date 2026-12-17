/* PickMax · Ficha de partido: se abre al tocar cualquier partido (hash #partido) */
(function(){
var TZ='America/Lima',box,cur,tab='est',sub='General';
var LG={PL:'Premier League',PD:'LaLiga',SA:'Serie A',FL1:'Ligue 1',BL1:'Bundesliga',CL:'Champions League',EL:'Europa League',ECL:'Conference League'};
/* [título, clave a favor, clave en contra, sufijos local/visita para favor, contra] */
var M={Goles:[['Goles a favor','g'],['Goles en contra','gc'],['% más de 2.5','o25'],['% ambos marcan','bt']],
 Remates:[['Remates','s','sL','sV'],['Remates recibidos','sa','saL','saV']],
 'Tiros al arco':[['Tiros al arco','st','stL','stV'],['Tiros al arco recibidos','sta','staL','staV']],
 Corners:[['Córners a favor','c','cL','cV'],['Córners en contra','ca','caL','caV']],
 Faltas:[['Faltas cometidas','fa','faL','faV'],['Faltas recibidas','fas','fasL','fasV']],
 Tarjetas:[['Tarjetas propias','t','tL','tV'],['Tarjetas del rival','tr','trL','trV']],
 Offsides:[['Offsides','of'],['Offsides del rival','ofr']]};
M.General=[M.Goles[0],M.Goles[1],M.Remates[0],M['Tiros al arco'][0],M.Corners[0],M.Faltas[0],M.Tarjetas[0]];
var css=document.createElement('style');
css.textContent='#pmM{position:fixed;inset:0;z-index:999;background:var(--bg);color:var(--tx);overflow:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 40px;display:none}#pmM .w{max-width:860px;margin:auto}#pmM button{font:inherit;cursor:pointer;background:var(--card);color:var(--mut);border:1px solid var(--line);border-radius:8px;padding:8px 14px}#pmM button.on{color:var(--em);border-color:var(--em)}#pmM .hd{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin:10px 0;text-align:center}#pmM .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start;margin-top:12px}#pmM .vs img{width:56px;height:56px;object-fit:contain;display:block;margin:0 auto 6px}#pmM .big{font-size:2rem;font-weight:700}#pmM .f i{display:inline-block;width:20px;line-height:20px;margin:6px 1px;border-radius:4px;font:700 .7rem sans-serif;color:#000;background:var(--am)}#pmM .f .G{background:var(--em)}#pmM .f .P{background:#ff6b6b}#pmM .tabs{display:flex;gap:6px;overflow-x:auto;margin:8px 0}#pmM .tabs button{white-space:nowrap}#pmM .st{margin:16px 0}#pmM .st div{display:flex;justify-content:space-between}#pmM .bar{height:6px;background:var(--line);border-radius:3px;margin-top:4px;overflow:hidden;display:flex}#pmM .bar b{background:var(--em)}#pmM .bar u{background:var(--am)}#pmM table{width:100%;border-collapse:collapse}#pmM td,#pmM th{padding:7px 4px;border-bottom:1px solid var(--line);text-align:left}#pmM tr.me{color:var(--em)}[data-m]{cursor:pointer}';
document.head.appendChild(css);
function e(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function find(k){var L=window.PMD&&window.PMD.L;for(var c in L){var m=(L[c].ms||[]).filter(function(x){return key(x)===k})[0];if(m)return{c:c,L:L[c],m:m}}}
function key(m){return m.H.n+'|'+m.A.n+'|'+m.d}
function form(L,n,before){return (L.ms||[]).filter(function(x){return x.h!=null&&x.s==='FINISHED'&&(x.H.n===n||x.A.n===n)&&new Date(x.d)<new Date(before)}).sort(function(a,b){return new Date(a.d)-new Date(b.d)}).slice(-5).map(function(x){var d=(x.h-x.a)*(x.H.n===n?1:-1),r=d>0?'G':d<0?'P':'E';return'<i class="'+r+'" title="'+e(x.H.n+' '+x.h+'-'+x.a+' '+x.A.n)+'">'+r+'</i>'}).join('')}
function btns(list,sel,attr){return'<div class="tabs">'+list.map(function(x){return'<button data-'+attr+'="'+x[0]+'" class="'+(x[0]===sel?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'}
function stats(o){var S=o.L.stats||{},a=S[o.m.H.n]||{},b=S[o.m.A.n]||{},sc=window.pmScope||'g';
 var h=btns(Object.keys(M).map(function(k){return[k,k]}),sub,'sub')+btns([['g','General'],['lv','Local y visita']],sc,'sc');
 var rows=M[sub].map(function(r){var lv=sc==='lv'&&r[2],x=a[lv?r[2]:r[1]],y=b[lv?r[3]:r[1]];if(x==null&&y==null)return'';var t=(x||0)+(y||0)||1;
  return'<div class="st"><div><b>'+(x==null?'–':x)+'</b><span>'+r[0]+'</span><b>'+(y==null?'–':y)+'</b></div><div class="bar"><b style="width:'+100*(x||0)/t+'%"></b><u style="width:'+100*(y||0)/t+'%"></u></div></div>'}).join('');
 return h+(rows||'<p>No hay datos de este apartado para estos equipos.</p>')}
function players(o){var l=(o.L.sc||[]).filter(function(p){var t=p.t&&p.t.n||p.tm||p.t;return t===o.m.H.n||t===o.m.A.n});
 return l.length?'<table><tr><th>Jugador</th><th>Equipo</th><th>Goles</th></tr>'+l.map(function(p){return'<tr><td>'+e(p.n||p.name)+'</td><td>'+e(p.t&&p.t.n||p.tm||p.t)+'</td><td>'+e(p.g!=null?p.g:p.goals)+'</td></tr>'}).join('')+'</table>':'<p>Ningún jugador de estos equipos figura entre los goleadores guardados.</p>'}
function table(o){return'<table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr>'+(o.L.table||[]).map(function(r){var me=r.t.n===o.m.H.n||r.t.n===o.m.A.n;return'<tr class="'+(me?'me':'')+'"><td>'+r.p+'</td><td>'+e(r.t.n)+'</td><td>'+r.pj+'</td><td>'+r.dg+'</td><td>'+r.pts+'</td></tr>'}).join('')+'</table>'}
function rachas(o){return[o.m.H.n,o.m.A.n].map(function(n){var l=(o.L.ms||[]).filter(function(x){return x.s==='FINISHED'&&(x.H.n===n||x.A.n===n)&&new Date(x.d)<new Date(o.m.d)}).sort(function(a,b){return new Date(b.d)-new Date(a.d)});
 var run=function(ok){var i=0;while(i<l.length){var x=l[i],f=x.H.n===n?x.h:x.a,c=x.H.n===n?x.a:x.h;if(!ok(f,c))break;i++}return i};
 return'<h3>'+e(n)+'</h3><table>'+[['Sin perder',function(f,c){return f>=c}],['Ganando',function(f,c){return f>c}],['Marcando',function(f){return f>0}],['Ambos marcan',function(f,c){return f>0&&c>0}],['Más de 2.5 goles',function(f,c){return f+c>2}]].map(function(r){return'<tr><td>'+r[0]+'</td><td>'+run(r[1])+' partidos seguidos</td></tr>'}).join('')+'</table>'}).join('')}
function draw(){var o=cur,m=o.m,d=new Date(m.d);
 var team=function(t){return'<div>'+(t.c?'<img src="'+e(t.c)+'" alt="">':'')+'<b>'+e(t.n)+'</b><div class="f">'+form(o.L,t.n,m.d)+'</div></div>'};
 box.innerHTML='<div class="w"><button data-x>← Volver</button><div class="hd"><div>'+LG[o.c]+' · Jornada '+m.md+'</div><div class="vs">'+team(m.H)+'<div><div class="big">'+(m.h!=null?m.h+' – '+m.a:d.toLocaleTimeString('es-PE',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false}))+'</div>'+d.toLocaleDateString('es-PE',{timeZone:TZ,weekday:'short',day:'numeric',month:'short'})+'</div>'+team(m.A)+'</div></div>'+
 btns([['est','Estadísticas'],['jug','Jugadores'],['tab','Tabla de posiciones'],['rac','Rachas']],tab,'tab')+{est:stats,jug:players,tab:table,rac:rachas}[tab](o)+'</div>'}
function route(){var h=location.hash,o=h.indexOf('#partido=')===0&&find(decodeURIComponent(h.slice(9)));
 if(!box){box=document.createElement('div');box.id='pmM';document.body.appendChild(box)}
 box.style.display=o?'block':'none';document.body.style.overflow=o?'hidden':'';if(o){cur=o;draw()}}
document.addEventListener('click',function(ev){var t=ev.target,b=t.closest('#pmM button');
 if(b){if(b.hasAttribute('data-x')){history.replaceState(null,'',location.pathname+location.search);route();return}
  tab=b.getAttribute('data-tab')||tab;sub=b.getAttribute('data-sub')||sub;window.pmScope=b.getAttribute('data-sc')||window.pmScope;draw();return}
 var r=t.closest('[data-m]');if(r){tab='est';sub='General';location.hash='partido='+encodeURIComponent(r.getAttribute('data-m'))}});
window.addEventListener('hashchange',route);document.addEventListener('pmdata',route);route();
})();
