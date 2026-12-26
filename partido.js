/* PickMax · Vista de Partido: Estadísticas, Alineaciones, Jugadores, Tabla, Rachas y Patrones, Copa y Noticias */
(function(){
var TZ='America/Lima';
var LEAGUE_NAMES={PL:'Premier League',PD:'LaLiga',SA:'Serie A',FL1:'Ligue 1',BL1:'Bundesliga',PPL:'Primeira Liga',BJL:'1A Pro League',CL:'Champions League',EL:'Europa League',ECL:'Conference League'};
var STATUS_TXT={SCHEDULED:'Programado',TIMED:'Programado',IN_PLAY:'En vivo',PAUSED:'Descanso',FINISHED:'Finalizado',POSTPONED:'Aplazado',SUSPENDED:'Suspendido',CANCELLED:'Cancelado'};
var MAIN_TABS=['Estadísticas','Alineaciones','Jugadores','Tabla de Posiciones','Rachas y Patrones','Copa','Noticias'];
var STAT_SUBS=['General','Goles','Remates','Tiros al arco','Corners','Faltas','Tarjetas','Offsides'];

var state={open:false,lg:null,match:null,tab:'Estadísticas',sub:'General',mode:'lv'};

var css=document.createElement('style');
css.textContent=
'.pm-match-bg{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.78);backdrop-filter:blur(6px);display:none;overflow-y:auto;padding:24px 14px 48px}'+
'.pm-match-bg.open{display:block}'+
'.pm-match-wrap{max-width:1040px;margin:0 auto;background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.6)}'+
'.pm-m-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}'+
'.pm-m-back{font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:8px 14px;display:inline-flex;align-items:center;gap:6px}'+
'.pm-m-back:hover{border-color:var(--em);color:var(--em)}'+
'.pm-m-meta{font-size:.82rem;color:var(--mut);display:flex;align-items:center;gap:8px;flex-wrap:wrap}'+
'.pm-m-hero{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px 18px;margin-bottom:18px}'+
'.pm-m-team{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px}'+
'.pm-m-team img{width:52px;height:52px;object-fit:contain}'+
'.pm-m-team strong{font-size:1.05rem;line-height:1.2}'+
'.pm-m-team small{font-size:.76rem;color:var(--mut)}'+
'.pm-m-score{text-align:center;min-width:110px}'+
'.pm-m-score b{display:block;font-size:1.8rem;letter-spacing:-.5px;color:var(--tx)}'+
'.pm-m-score span{display:inline-block;margin-top:4px;font-size:.74rem;padding:3px 10px;border-radius:99px;background:rgba(16,217,140,.12);color:var(--em);font-weight:700}'+
'.pm-m-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}'+
'.pm-m-tabs button{font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:9px 15px;transition:.15s}'+
'.pm-m-tabs button:hover{border-color:var(--em)}'+
'.pm-m-tabs button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}'+
'.pm-m-tabs button.rachas-btn{background:#dc2626;border-color:#dc2626;color:#fff}'+
'.pm-m-tabs button.rachas-btn.on{background:#ef4444;border-color:#fff;box-shadow:0 0 0 2px rgba(239,68,68,.35)}'+
'.pm-m-subs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--line)}'+
'.pm-m-subs button{font:inherit;font-size:.78rem;font-weight:600;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:8px;padding:6px 12px}'+
'.pm-m-subs button:hover{color:var(--tx)}'+
'.pm-m-subs button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}'+
'.pm-m-mode{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}'+
'.pm-m-mode .ta-pills button{font-size:.74rem}'+
'.pm-cmp-list{display:grid;gap:12px}'+
'.pm-cmp{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}'+
'.pm-cmp-hd{display:flex;justify-content:space-between;align-items:center;font-size:.86rem;margin-bottom:8px;gap:8px}'+
'.pm-cmp-hd b{font-size:.95rem;min-width:48px}'+
'.pm-cmp-hd b.h{color:var(--em);text-align:left}'+
'.pm-cmp-hd b.a{color:var(--am);text-align:right}'+
'.pm-cmp-hd span{color:var(--mut);font-size:.8rem;text-align:center;flex:1}'+
'.pm-cmp-bars{display:grid;grid-template-columns:1fr 1fr;gap:6px}'+
'.pm-cmp-bar{height:8px;border-radius:99px;background:var(--bg2);overflow:hidden;display:flex}'+
'.pm-cmp-bar.h{justify-content:flex-end}'+
'.pm-cmp-bar i{display:block;height:100%;border-radius:99px}'+
'.pm-cmp-bar.h i{background:var(--em)}'+
'.pm-cmp-bar.a i{background:var(--am)}'+
'.pm-m-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}'+
'.pm-prob-list{display:grid;gap:10px;margin-top:12px}'+
'.pm-prob{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}'+
'.pm-prob h4{margin:0 0 4px;font-size:.92rem;color:var(--tx)}'+
'.pm-prob p{margin:0;font-size:.82rem;color:var(--mut);line-height:1.45}'+
'.pm-badge{font-size:.7rem;font-weight:800;padding:3px 9px;border-radius:99px;white-space:nowrap}'+
'.pm-badge.hi{background:rgba(16,217,140,.16);color:var(--em)}'+
'.pm-badge.md{background:rgba(245,184,46,.16);color:var(--am)}'+
'.pm-badge.lo{background:rgba(147,161,156,.16);color:var(--mut)}'+
'.pm-hl-row{background:rgba(16,217,140,.12)!important}'+
'.pm-hl-row td:first-child{border-left:3px solid var(--em)}'+
'.pm-form-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px}'+
'.pm-pred-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}'+
'.pm-pred-kpis div{background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center}'+
'.pm-pred-kpis small{display:block;font-size:.72rem;color:var(--mut)}'+
'.pm-pred-kpis b{font-size:1.15rem;color:var(--em)}'+
'.pm-1x2{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 4px}'+
'.pm-1x2 div{background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;text-align:center}'+
'.pm-1x2 small{display:block;font-size:.72rem;color:var(--mut)}'+
'.pm-1x2 b{font-size:1.05rem;color:var(--tx)}'+
'.pm-1x2 div.top{border-color:var(--em);background:rgba(16,217,140,.08)}'+
'.pm-1x2 div.top b{color:var(--em)}'+
'@media(max-width:720px){.pm-m-grid{grid-template-columns:1fr}.pm-pred-kpis{grid-template-columns:repeat(2,1fr)}.pm-m-hero{grid-template-columns:1fr auto 1fr;padding:14px 10px}.pm-m-team img{width:40px;height:40px}.pm-m-score b{font-size:1.35rem}}';
document.head.appendChild(css);

var bg=document.createElement('div');
bg.id='pmMatchModal';
bg.className='pm-match-bg';
bg.setAttribute('role','dialog');
bg.setAttribute('aria-modal','true');
bg.innerHTML='<div class="pm-match-wrap" id="pmMatchWrap"></div>';
document.body.appendChild(bg);

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function num(v,d){return v!=null&&!isNaN(v)?Number(v).toFixed(d==null?1:d):'N/D'}
function fmtDate(d){
  var dt=new Date(d);
  return dt.toLocaleDateString('es-PE',{timeZone:TZ,weekday:'short',day:'2-digit',month:'2-digit'})+' · '+
    dt.toLocaleTimeString('es-PE',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false})+' (Lima)';
}
function tmImg(t){return t&&t.c?'<img src="'+esc(t.c)+'" alt="" onerror="this.remove()">':''}

function getLeague(code){
  var P=window.PMD;
  return P&&P.L?P.L[code]:null;
}

function findTeamRow(L,name){
  if(!L||!L.table)return null;
  return L.table.filter(function(r){return r.t&&r.t.n===name})[0]||null;
}

function getFinished(L,teamName,limit,side){
  if(!L||!L.ms)return[];
  return L.ms.filter(function(m){
    if(m.s!=='FINISHED'||m.h==null||m.a==null)return false;
    if(side==='h')return m.H.n===teamName;
    if(side==='a')return m.A.n===teamName;
    return m.H.n===teamName||m.A.n===teamName;
  }).sort(function(a,b){return new Date(b.d)-new Date(a.d)}).slice(0,limit||5);
}

function analyzeForm(ms,teamName){
  var res={n:ms.length,w:0,d:0,l:0,gf:0,ga:0,ov25:0,ov15:0,btts:0,cs:0,fts:0,unbeaten:0,winStreak:0,scoringStreak:0,ov25Streak:0,bttsStreak:0,badges:[]};
  var unb=true,ws=true,ss=true,os=true,bs=true;
  ms.forEach(function(m){
    var isH=m.H.n===teamName;
    var gf=isH?m.h:m.a,ga=isH?m.a:m.h,tot=gf+ga;
    res.gf+=gf;res.ga+=ga;
    if(tot>2)res.ov25++;else os=false;
    if(tot>1)res.ov15++;
    if(gf>0&&ga>0)res.btts++;else bs=false;
    if(ga===0)res.cs++;
    if(gf===0)res.fts++;
    if(gf>0){if(ss)res.scoringStreak++}else{ss=false}
    if(os)res.ov25Streak++;
    if(bs)res.bttsStreak++;
    if(gf>ga){res.w++;res.badges.push('W');if(unb)res.unbeaten++;if(ws)res.winStreak++}
    else if(gf===ga){res.d++;res.badges.push('D');if(unb)res.unbeaten++;ws=false}
    else{res.l++;res.badges.push('L');unb=false;ws=false}
  });
  return res;
}

function statPair(sH,sA,kG,kL,kV){
  if(state.mode==='lv'){
    var vH=sH&&sH[kL]!=null?sH[kL]:(sH?sH[kG]:null);
    var vA=sA&&sA[kV]!=null?sA[kV]:(sA?sA[kG]:null);
    return [vH,vA];
  }
  return [sH?sH[kG]:null,sA?sA[kG]:null];
}

function cmpRow(label,vH,vA,d,unit){
  var hTxt=vH!=null?Number(vH).toFixed(d==null?1:d)+(unit||''):'N/D';
  var aTxt=vA!=null?Number(vA).toFixed(d==null?1:d)+(unit||''):'N/D';
  var mx=Math.max(Number(vH)||0,Number(vA)||0,0.01);
  var wH=vH!=null?Math.min(100,Math.round((Number(vH)/mx)*100)):0;
  var wA=vA!=null?Math.min(100,Math.round((Number(vA)/mx)*100)):0;
  return '<div class="pm-cmp">'+
    '<div class="pm-cmp-hd"><b class="h">'+hTxt+'</b><span>'+esc(label)+'</span><b class="a">'+aTxt+'</b></div>'+
    '<div class="pm-cmp-bars"><div class="pm-cmp-bar h"><i style="width:'+wH+'%"></i></div><div class="pm-cmp-bar a"><i style="width:'+wA+'%"></i></div></div>'+
  '</div>';
}

function modeBar(){
  var m=state.mode;
  return '<div class="pm-m-mode">'+
    '<span class="mono">'+(m==='lv'?'MODO: LOCAL VS VISITA (RENDIMIENTO ESPECÍFICO)':'MODO: PROMEDIO GENERAL DE TEMPORADA')+'</span>'+
    '<div class="ta-pills">'+
      '<button type="button" data-pmmode="lv" class="'+(m==='lv'?'on':'')+'">LOCAL vs VISITA</button>'+
      '<button type="button" data-pmmode="gral" class="'+(m==='gral'?'on':'')+'">GRAL</button>'+
    '</div>'+
  '</div>';
}

function renderStats(L,m){
  var S=L&&L.stats?L.stats:{},sH=S[m.H.n]||{},sA=S[m.A.n]||{};
  var rH=findTeamRow(L,m.H.n),rA=findTeamRow(L,m.A.n);
  var fH=analyzeForm(getFinished(L,m.H.n,5,state.mode==='lv'?'h':null),m.H.n);
  var fA=analyzeForm(getFinished(L,m.A.n,5,state.mode==='lv'?'a':null),m.A.n);
  var sub=state.sub;
  var html=modeBar();

  if(sub==='General'){
    var gH=rH&&rH.pj?(rH.gf/rH.pj):sH.g, gA=rA&&rA.pj?(rA.gf/rA.pj):sA.g;
    var gcH=rH&&rH.pj?(rH.ga/rH.pj):sH.gc, gcA=rA&&rA.pj?(rA.ga/rA.pj):sA.gc;
    if(state.mode==='lv'&&fH.n)gH=fH.gf/fH.n,gcH=fH.ga/fH.n;
    if(state.mode==='lv'&&fA.n)gA=fA.gf/fA.n,gcA=fA.ga/fA.n;
    var sP=statPair(sH,sA,'s','sL','sV');
    var stP=statPair(sH,sA,'st','stL','stV');
    var cP=statPair(sH,sA,'c','cL','cV');
    var tP=statPair(sH,sA,'t','tL','tV');
    var faP=statPair(sH,sA,'fa','faL','faV');
    html+='<div class="pm-cmp-list">'+
      cmpRow('Goles a favor / partido',gH,gA,2)+
      cmpRow('Goles en contra / partido',gcH,gcA,2)+
      cmpRow('% Over 2.5 goles',sH.o25,sA.o25,0,'%')+
      cmpRow('% Ambos marcan (BTTS)',sH.bt,sA.bt,0,'%')+
      cmpRow('Remates totales / partido',sP[0],sP[1],1)+
      cmpRow('Tiros al arco / partido',stP[0],stP[1],1)+
      cmpRow('Córners a favor / partido',cP[0],cP[1],1)+
      cmpRow('Tarjetas propias / partido',tP[0],tP[1],1)+
      cmpRow('Faltas cometidas / partido',faP[0],faP[1],1)+
    '</div>';
    return html;
  }

  if(sub==='Goles'){
    var allH=analyzeForm(getFinished(L,m.H.n,10,state.mode==='lv'?'h':null),m.H.n);
    var allA=analyzeForm(getFinished(L,m.A.n,10,state.mode==='lv'?'a':null),m.A.n);
    var gfH=allH.n?allH.gf/allH.n:sH.g, gfA=allA.n?allA.gf/allA.n:sA.g;
    var gaH=allH.n?allH.ga/allH.n:sH.gc, gaA=allA.n?allA.ga/allA.n:sA.gc;
    var o15H=allH.n?Math.round(allH.ov15/allH.n*100):null, o15A=allA.n?Math.round(allA.ov15/allA.n*100):null;
    var csH=allH.n?Math.round(allH.cs/allH.n*100):null, csA=allA.n?Math.round(allA.cs/allA.n*100):null;
    html+='<div class="pm-cmp-list">'+
      cmpRow('Goles anotados / partido',gfH,gfA,2)+
      cmpRow('Goles recibidos / partido',gaH,gaA,2)+
      cmpRow('% Over 1.5 goles (reciente)',o15H,o15A,0,'%')+
      cmpRow('% Over 2.5 goles (temporada)',sH.o25,sA.o25,0,'%')+
      cmpRow('% Ambos marcan (BTTS)',sH.bt,sA.bt,0,'%')+
      cmpRow('% Portería a cero (reciente)',csH,csA,0,'%')+
    '</div>';
    return html;
  }

  if(sub==='Remates'){
    var f=statPair(sH,sA,'s','sL','sV'), c=statPair(sH,sA,'sa','saL','saV');
    var exp=(f[0]!=null&&f[1]!=null&&c[0]!=null&&c[1]!=null)?((f[0]+c[1]+f[1]+c[0])/2).toFixed(1):'N/D';
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Remates a favor / partido',f[0],f[1],1)+
      cmpRow('Remates concedidos / partido',c[0],c[1],1)+
    '</div><div class="box" style="margin-top:12px"><h3>Proyección de remates totales del partido</h3><p class="sub" style="margin:0">Promedio esperado combinado: <b style="color:var(--em)">'+exp+' remates</b> entre ambos equipos.</p></div>';
  }

  if(sub==='Tiros al arco'){
    var f=statPair(sH,sA,'st','stL','stV'), c=statPair(sH,sA,'sta','staL','staV');
    var sF=statPair(sH,sA,'s','sL','sV');
    var accH=f[0]!=null&&sF[0]?Math.round(f[0]/sF[0]*100):null;
    var accA=f[1]!=null&&sF[1]?Math.round(f[1]/sF[1]*100):null;
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Tiros al arco a favor / partido',f[0],f[1],1)+
      cmpRow('Tiros al arco concedidos / partido',c[0],c[1],1)+
      cmpRow('Precisión de remate (% al arco)',accH,accA,0,'%')+
    '</div>';
  }

  if(sub==='Corners'){
    var f=statPair(sH,sA,'c','cL','cV'), c=statPair(sH,sA,'ca','caL','caV');
    var exp=(f[0]!=null&&f[1]!=null&&c[0]!=null&&c[1]!=null)?((f[0]+c[1]+f[1]+c[0])/2).toFixed(1):'N/D';
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Córners a favor / partido',f[0],f[1],1)+
      cmpRow('Córners concedidos / partido',c[0],c[1],1)+
    '</div><div class="box" style="margin-top:12px"><h3>Proyección de córners del partido</h3><p class="sub" style="margin:0">Total esperado combinado: <b style="color:var(--em)">'+exp+' córners</b>.</p></div>';
  }

  if(sub==='Faltas'){
    var f=statPair(sH,sA,'fa','faL','faV'), c=statPair(sH,sA,'fas','fasL','fasV');
    var exp=(f[0]!=null&&f[1]!=null)?(f[0]+f[1]).toFixed(1):'N/D';
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Faltas cometidas / partido',f[0],f[1],1)+
      cmpRow('Faltas recibidas / partido',c[0],c[1],1)+
    '</div><div class="box" style="margin-top:12px"><h3>Proyección de faltas del partido</h3><p class="sub" style="margin:0">Promedio esperado combinado: <b style="color:var(--am)">'+exp+' faltas</b>.</p></div>';
  }

  if(sub==='Tarjetas'){
    var f=statPair(sH,sA,'t','tL','tV'), c=statPair(sH,sA,'tr','trL','trV');
    var exp=(f[0]!=null&&f[1]!=null&&c[0]!=null&&c[1]!=null)?((f[0]+c[1]+f[1]+c[0])/2).toFixed(1):'N/D';
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Tarjetas propias / partido',f[0],f[1],1)+
      cmpRow('Tarjetas del rival / partido',c[0],c[1],1)+
    '</div><div class="box" style="margin-top:12px"><h3>Proyección de tarjetas del partido</h3><p class="sub" style="margin:0">Total esperado combinado: <b style="color:var(--am)">'+exp+' tarjetas</b>.</p></div>';
  }

  if(sub==='Offsides'){
    if(sH.of==null&&sA.of==null){
      return '<div class="box"><p class="sub" style="margin:0">Esta fuente de datos no incluye estadísticas de offsides para esta liga/temporada.</p></div>';
    }
    return html+'<div class="pm-cmp-list">'+
      cmpRow('Offsides propios / partido',sH.of,sA.of,1)+
      cmpRow('Offsides del rival / partido',sH.ofr,sA.ofr,1)+
    '</div>';
  }
  return '';
}

function poissonP(lam,k){
  var f=1;for(var i=2;i<=k;i++)f*=i;
  return Math.exp(-lam)*Math.pow(lam,k)/f;
}

function calcPoisson(L,m,sH,sA,rH,rA,fH,fA,fHL,fAV){
  var fin=(L&&L.ms?L.ms:[]).filter(function(x){return x.s==='FINISHED'&&x.h!=null&&x.a!=null});
  var lgH=1.42,lgA=1.15;
  if(fin.length>=10){
    var sh=0,sa=0;
    fin.forEach(function(x){sh+=x.h;sa+=x.a});
    lgH=Math.max(0.7,sh/fin.length);
    lgA=Math.max(0.6,sa/fin.length);
  }
  var gfH=fHL.n>=3?(0.65*(fHL.gf/fHL.n)+0.35*(rH&&rH.pj?rH.gf/rH.pj:lgH)):(rH&&rH.pj?rH.gf/rH.pj:(sH.g||lgH));
  var gaH=fHL.n>=3?(0.65*(fHL.ga/fHL.n)+0.35*(rH&&rH.pj?rH.ga/rH.pj:lgA)):(rH&&rH.pj?rH.ga/rH.pj:(sH.gc||lgA));
  var gfA=fAV.n>=3?(0.65*(fAV.gf/fAV.n)+0.35*(rA&&rA.pj?rA.gf/rA.pj:lgA)):(rA&&rA.pj?rA.gf/rA.pj:(sA.g||lgA));
  var gaA=fAV.n>=3?(0.65*(fAV.ga/fAV.n)+0.35*(rA&&rA.pj?rA.ga/rA.pj:lgH)):(rA&&rA.pj?rA.ga/rA.pj:(sA.gc||lgH));

  var attH=gfH/lgH, defH=gaH/lgA;
  var attA=gfA/lgA, defA=gaA/lgH;
  var lamH=Math.min(3.8,Math.max(0.35,lgH*attH*defA));
  var lamA=Math.min(3.5,Math.max(0.3,lgA*attA*defH));

  var p1=0,px=0,p2=0,ov15=0,ov25=0,ov35=0,btts=0,scores=[];
  for(var i=0;i<=6;i++){
    var pi=poissonP(lamH,i);
    for(var j=0;j<=6;j++){
      var p=pi*poissonP(lamA,j);
      if(i>j)p1+=p; else if(i===j)px+=p; else p2+=p;
      if(i+j>=2)ov15+=p;
      if(i+j>=3)ov25+=p;
      if(i+j>=4)ov35+=p;
      if(i>0&&j>0)btts+=p;
      scores.push({h:i,a:j,p:p});
    }
  }
  var tot=p1+px+p2||1;
  p1/=tot;px/=tot;p2/=tot;
  scores.sort(function(a,b){return b.p-a.p});
  var bttsHist=(sH.bt!=null&&sA.bt!=null)?(sH.bt+sA.bt)/200:btts;
  var ov25Hist=(sH.o25!=null&&sA.o25!=null)?(sH.o25+sA.o25)/200:ov25;
  return {
    lamH:lamH,lamA:lamA,xg:lamH+lamA,
    p1:Math.round(p1*100),px:Math.round(px*100),p2:Math.round(p2*100),
    ov15:Math.round(ov15*100),
    ov25:Math.round((0.6*ov25+0.4*ov25Hist)*100),
    ov35:Math.round(ov35*100),
    btts:Math.round((0.6*btts+0.4*bttsHist)*100),
    topScores:scores.slice(0,3)
  };
}

function renderRachas(L,m){
  var S=L&&L.stats?L.stats:{},sH=S[m.H.n]||{},sA=S[m.A.n]||{};
  var rH=findTeamRow(L,m.H.n),rA=findTeamRow(L,m.A.n);
  var msH=getFinished(L,m.H.n,5,null),msA=getFinished(L,m.A.n,5,null);
  var msHL=getFinished(L,m.H.n,6,'h'),msAV=getFinished(L,m.A.n,6,'a');
  var fH=analyzeForm(msH,m.H.n),fA=analyzeForm(msA,m.A.n);
  var fHL=analyzeForm(msHL,m.H.n),fAV=analyzeForm(msAV,m.A.n);
  var mod=calcPoisson(L,m,sH,sA,rH,rA,fH,fA,fHL,fAV);

  var probs=[];

  /* 1. Resultado probable (Poisson 1X2 + Doble oportunidad) */
  var top1x2=mod.p1>=mod.px&&mod.p1>=mod.p2?'1':(mod.p2>=mod.px&&mod.p2>=mod.p1?'2':'X');
  if(mod.p1>=54){
    probs.push({t:'Victoria de '+m.H.n+' ('+mod.p1+'%) · 1X ('+(mod.p1+mod.px)+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:m.H.n+' proyecta '+mod.lamH.toFixed(2)+' goles esperados frente a '+mod.lamA.toFixed(2)+' de '+m.A.n+'. Claro favoritismo jugando de local.'});
  }else if(mod.p2>=50){
    probs.push({t:'Victoria de '+m.A.n+' ('+mod.p2+'%) · X2 ('+(mod.p2+mod.px)+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:m.A.n+' supera en proyección ofensiva ('+mod.lamA.toFixed(2)+' vs '+mod.lamH.toFixed(2)+' xG) y llega con ventaja para puntuar o ganar fuera.'});
  }else if(mod.p1+mod.px>=72){
    probs.push({t:'Doble oportunidad 1X: '+m.H.n+' o Empate ('+(mod.p1+mod.px)+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:'Cruce competitivo con ventaja para el local ('+mod.p1+'% victoria · '+mod.px+'% empate). Marcador más probable: '+mod.topScores[0].h+'–'+mod.topScores[0].a+'.'});
  }else if(mod.p2+mod.px>=72){
    probs.push({t:'Doble oportunidad X2: '+m.A.n+' o Empate ('+(mod.p2+mod.px)+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:m.A.n+' puntuaría de visita ('+mod.p2+'% victoria · '+mod.px+'% empate). Marcador más probable: '+mod.topScores[0].h+'–'+mod.topScores[0].a+'.'});
  }else{
    probs.push({t:'Partido muy parejo ('+mod.p1+'% / '+mod.px+'% / '+mod.p2+'%)',lvl:'md',tag:'Equilibrado',
      d:'Poca diferencia entre ambos según Poisson ('+mod.lamH.toFixed(2)+' vs '+mod.lamA.toFixed(2)+' goles esperados). Marcadores probables: '+mod.topScores.map(function(s){return s.h+'–'+s.a}).join(', ')+'.'});
  }

  /* 2. Goles & Over/Under + BTTS */
  if(mod.ov25>=58){
    probs.push({t:'Over 2.5 goles ('+mod.ov25+'%) · +1.5 goles ('+mod.ov15+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:'Proyección combinada de '+mod.xg.toFixed(2)+' goles totales. El modelo y los promedios recientes apuntan a un partido abierto.'});
  }else if(mod.ov15>=72){
    probs.push({t:'Over 1.5 goles ('+mod.ov15+'% · '+mod.xg.toFixed(2)+' goles esperados)',lvl:'hi',tag:'Probabilidad Alta',
      d:'Alta probabilidad de ver al menos 2 goles en el encuentro (Over 2.5 en '+mod.ov25+'%).'});
  }else{
    probs.push({t:'Tendencia cerrada: Under 2.5 goles ('+(100-mod.ov25)+'%)',lvl:'md',tag:'Tendencia Media',
      d:'Proyección contenida de '+mod.xg.toFixed(2)+' goles totales; partido de pocas ocasiones claras.'});
  }

  if(mod.btts>=56){
    probs.push({t:'Ambos equipos marcan: SÍ ('+mod.btts+'%)',lvl:'hi',tag:'Probabilidad Alta',
      d:'Tanto '+m.H.n+' ('+mod.lamH.toFixed(2)+' xG) como '+m.A.n+' ('+mod.lamA.toFixed(2)+' xG) tienen alta opción de anotar.'});
  }else if(mod.btts<=42){
    probs.push({t:'Ambos equipos marcan: NO ('+(100-mod.btts)+'%)',lvl:'md',tag:'Tendencia Media',
      d:'Probabilidad de portería a cero para al menos uno de los dos (BTTS estimado en '+mod.btts+'%).'});
  }

  /* 3. Córners */
  if(sH.c!=null&&sA.c!=null){
    var cH=sH.cL!=null?sH.cL:sH.c, caH=sH.caL!=null?sH.caL:sH.ca;
    var cA=sA.cV!=null?sA.cV:sA.c, caA=sA.caV!=null?sA.caV:sA.ca;
    var expC=((cH+caA)+(cA+caH))/2;
    probs.push({
      t:(expC>=10?'Muchos córners (+9.5 esperados)':expC>=8.5?'Ritmo medio-alto de córners (~'+expC.toFixed(1)+')':'Córners moderados (~'+expC.toFixed(1)+')'),
      lvl:expC>=9.8?'hi':'md',tag:expC>=9.8?'Probabilidad Alta':'Tendencia Media',
      d:m.H.n+' promedia '+cH.toFixed(1)+' córners a favor en casa y '+m.A.n+' '+cA.toFixed(1)+' de visita. Proyección total del cruce: '+expC.toFixed(1)+' córners.'
    });
  }

  /* 4. Remates y Dominio */
  if(sH.s!=null&&sA.s!=null){
    var shH=sH.sL!=null?sH.sL:sH.s, shA=sA.sV!=null?sA.sV:sA.s;
    var dom=shH>=shA+2?m.H.n:shA>=shH+2?m.A.n:null;
    probs.push({
      t:dom?('Mayor volumen ofensivo para '+dom):'Volumen de remates repartido',
      lvl:'md',tag:'Tendencia Media',
      d:m.H.n+' remata '+shH.toFixed(1)+' veces/pdo de local y '+m.A.n+' '+shA.toFixed(1)+' de visita.'
    });
  }

  /* 5. Tarjetas */
  if(sH.t!=null&&sA.t!=null){
    var tH=sH.tL!=null?sH.tL:sH.t, trH=sH.trL!=null?sH.trL:sH.tr;
    var tA=sA.tV!=null?sA.tV:sA.t, trA=sA.trV!=null?sA.trV:sA.tr;
    var expT=((tH+trA)+(tA+trH))/2;
    probs.push({
      t:(expT>=4.2?'Cruce friccionado: +3.5 tarjetas esperadas':'Disciplina moderada (~'+expT.toFixed(1)+' tarjetas)'),
      lvl:expT>=4.2?'hi':'lo',tag:expT>=4.2?'Probabilidad Alta':'Referencia',
      d:'Proyección combinada de '+expT.toFixed(1)+' tarjetas totales ('+m.H.n+' '+tH.toFixed(1)+' propias · '+m.A.n+' '+tA.toFixed(1)+' propias).'
    });
  }

  function streakCard(team,f,ms){
    var items=[];
    if(f.winStreak>=2)items.push('🔥 '+f.winStreak+' victorias consecutivas');
    else if(f.unbeaten>=3)items.push('🛡️ '+f.unbeaten+' partidos seguidos sin perder');
    if(f.scoringStreak>=2)items.push('⚽ Marcando en '+f.scoringStreak+' partidos seguidos');
    if(f.ov25>=3)items.push('📈 Over 2.5 en '+f.ov25+' de los últimos '+f.n);
    if(f.btts>=3)items.push('🤝 Ambos marcan en '+f.btts+' de los últimos '+f.n);
    if(f.cs>=2)items.push('🧤 Portería a cero en '+f.cs+' de los últimos '+f.n);
    if(!items.length&&f.n)items.push('📊 Promedio reciente: '+(f.gf/f.n).toFixed(1)+' GF y '+(f.ga/f.n).toFixed(1)+' GC');
    var badges=f.badges.map(function(z){return '<span class="fm '+z.toLowerCase()+'">'+z+'</span>'}).join('');
    var recent=ms.slice(0,3).map(function(x){return '<small style="display:block;color:var(--mut);margin-top:3px">'+esc(x.H.n)+' '+x.h+'–'+x.a+' '+esc(x.A.n)+'</small>'}).join('');
    return '<div class="box"><h3>'+tmImg(team)+'<span>'+esc(team.n)+'</span></h3>'+
      '<div class="pm-form-row"><span class="mono">ÚLTIMOS '+f.n+':</span>'+badges+'</div>'+
      '<ul style="margin:12px 0 8px;padding-left:18px;color:var(--tx);font-size:.86rem;display:grid;gap:6px">'+items.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul>'+
      recent+'</div>';
  }

  var h2h=(L&&L.ms?L.ms:[]).filter(function(x){
    return x.s==='FINISHED'&&x.h!=null&&((x.H.n===m.H.n&&x.A.n===m.A.n)||(x.H.n===m.A.n&&x.A.n===m.H.n));
  });
  var h2hHtml=h2h.length?('<div class="box" style="margin-top:14px"><h3>Cara a cara en esta temporada</h3>'+
    h2h.map(function(x){return '<div class="mt"><span>'+esc(x.H.n)+'</span><b>'+x.h+' – '+x.a+'</b><span>'+esc(x.A.n)+'</span></div>'}).join('')+'</div>'):'';

  var probBar='<div class="pm-1x2">'+
    '<div class="'+(top1x2==='1'?'top':'')+'"><small>'+esc(m.H.n)+' (1)</small><b>'+mod.p1+'%</b></div>'+
    '<div class="'+(top1x2==='X'?'top':'')+'"><small>Empate (X)</small><b>'+mod.px+'%</b></div>'+
    '<div class="'+(top1x2==='2'?'top':'')+'"><small>'+esc(m.A.n)+' (2)</small><b>'+mod.p2+'%</b></div>'+
  '</div>'+
  '<div class="pm-pred-kpis">'+
    '<div><small>Goles esperados</small><b>'+mod.xg.toFixed(2)+'</b></div>'+
    '<div><small>+1.5 Goles</small><b>'+mod.ov15+'%</b></div>'+
    '<div><small>+2.5 Goles</small><b>'+mod.ov25+'%</b></div>'+
    '<div><small>Ambos marcan</small><b>'+mod.btts+'%</b></div>'+
  '</div>';

  return '<div class="box"><h3>Resumen de lo más probable en el partido <span class="pill">Modelo Poisson + Local/Visita</span></h3>'+
    '<p class="sub" style="margin:0 0 8px">Probabilidades calculadas con goles esperados (Poisson), rendimiento específico de local/visita y forma reciente. Marcadores más probables: <b>'+mod.topScores.map(function(s){return s.h+'–'+s.a+' ('+Math.round(s.p*100)+'%)'}).join(' · ')+'</b>.</p>'+
    probBar+
    '<div class="pm-prob-list">'+probs.map(function(p){
      return '<div class="pm-prob"><div><h4>'+esc(p.t)+'</h4><p>'+esc(p.d)+'</p></div><span class="pm-badge '+p.lvl+'">'+p.tag+'</span></div>';
    }).join('')+'</div>'+
    '<p class="ta-foot" style="margin-top:12px">Nota: Porcentajes y proyecciones calculados con datos históricos verificables. No garantizan resultados futuros.</p></div>'+
    '<div class="pm-m-grid">'+streakCard(m.H,fH,msH)+streakCard(m.A,fA,msA)+'</div>'+h2hHtml;
}

function renderAlineaciones(L,m){
  var sc=L&&L.sc?L.sc.filter(function(x){return x.t&&(x.t.n===m.H.n||x.t.n===m.A.n)}):[];
  var byTeam=function(name){
    var list=sc.filter(function(x){return x.t.n===name});
    if(!list.length)return '<p class="sub" style="margin:0">Sin datos de jugadores destacados para este equipo en el archivo actual.</p>';
    return list.map(function(x){
      return '<div class="rk"><span>'+esc(x.n)+' <small>'+x.pj+' PJ</small></span><b class="p">'+x.g+' goles'+(x.a!=null?' · '+x.a+' asist.':'')+'</b></div>';
    }).join('');
  };
  return '<div class="box"><h3>Estado de alineaciones <span class="pill">'+(STATUS_TXT[m.s]||m.s)+'</span></h3>'+
    '<p class="sub" style="margin:0">Las alineaciones oficiales se confirman aproximadamente 1 hora antes del inicio del partido y no se incluyen en el archivo estático. Abajo tienes los jugadores clave de cada club según la tabla de goleadores.</p></div>'+
    '<div class="pm-m-grid">'+
      '<div class="box"><h3>'+tmImg(m.H)+esc(m.H.n)+' · Referentes</h3>'+byTeam(m.H.n)+'</div>'+
      '<div class="box"><h3>'+tmImg(m.A)+esc(m.A.n)+' · Referentes</h3>'+byTeam(m.A.n)+'</div>'+
    '</div>';
}

function renderJugadores(L,m){
  var sc=L&&L.sc?L.sc.filter(function(x){return x.t&&(x.t.n===m.H.n||x.t.n===m.A.n)}):[];
  if(!sc.length){
    return '<div class="box"><h3>Jugadores del partido</h3><p class="sub" style="margin:0">No hay estadísticas individuales cargadas para estos equipos en esta liga. Ejecuta actualizar.js para incluir goleadores.</p></div>';
  }
  return '<div class="box"><h3>Goleadores y asistidores del cruce</h3><div class="tw"><table><tr><th>Jugador</th><th>Equipo</th><th>PJ</th><th>Goles</th><th>Asist.</th><th>Penales</th><th>G/PJ</th></tr>'+
    sc.map(function(x){
      return '<tr><td>'+esc(x.n)+'</td><td>'+tmImg(x.t)+esc(x.t.n)+'</td><td>'+x.pj+'</td><td class="p">'+x.g+'</td><td>'+(x.a==null?'-':x.a)+'</td><td>'+(x.pe==null?'-':x.pe)+'</td><td class="p a">'+(x.pj?(x.g/x.pj).toFixed(2):'-')+'</td></tr>';
    }).join('')+'</table></div></div>';
}

function renderTabla(L,m){
  if(!L||!L.table||!L.table.length)return '<div class="box"><p class="sub" style="margin:0">Tabla no disponible.</p></div>';
  return '<div class="box"><h3>Tabla de posiciones · '+esc(LEAGUE_NAMES[state.lg]||state.lg)+'</h3><div class="tw"><table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr>'+
    L.table.map(function(x){
      var hl=(x.t.n===m.H.n||x.t.n===m.A.n)?' class="pm-hl-row"':'';
      return '<tr'+hl+'><td>'+x.p+'</td><td>'+tmImg(x.t)+esc(x.t.n)+'</td><td>'+x.pj+'</td><td>'+x.w+'</td><td>'+x.d+'</td><td>'+x.l+'</td><td>'+(x.dg>0?'+':'')+x.dg+'</td><td class="p">'+x.pts+'</td></tr>';
    }).join('')+'</table></div></div>';
}

function renderCopa(L,m){
  var rH=findTeamRow(L,m.H.n),rA=findTeamRow(L,m.A.n);
  var k=L&&L.kpi?L.kpi:{};
  return '<div class="box"><h3>Contexto de competición · '+esc(LEAGUE_NAMES[state.lg]||state.lg)+'</h3>'+
    '<p class="sub" style="margin:0 0 14px">Jornada '+m.md+' de la temporada '+(L&&L.y?L.y:'actual')+'. '+
    (rH?esc(m.H.n)+' ocupa el puesto #'+rH.p+' con '+rH.pts+' pts. ':'')+
    (rA?esc(m.A.n)+' ocupa el puesto #'+rA.p+' con '+rA.pts+' pts.':'')+'</p>'+
    '<div class="kpi8" style="margin-bottom:0">'+
      '<div><small>Posición Local</small><b>'+(rH?'#'+rH.p:'-')+'</b></div>'+
      '<div><small>Posición Visita</small><b>'+(rA?'#'+rA.p:'-')+'</b></div>'+
      '<div><small>Córners / pdo liga</small><b>'+(k.c?k.c.toFixed(1):'N/D')+'</b></div>'+
      '<div><small>Tarjetas / pdo liga</small><b>'+(k.t?k.t.toFixed(1):'N/D')+'</b></div>'+
    '</div></div>';
}

function renderNoticias(L,m){
  var rH=findTeamRow(L,m.H.n),rA=findTeamRow(L,m.A.n);
  var S=L&&L.stats?L.stats:{},sH=S[m.H.n]||{},sA=S[m.A.n]||{};
  var notes=[];
  if(rH&&rA){
    notes.push({t:'Duelo en la tabla: #'+rH.p+' vs #'+rA.p,p:m.H.n+' suma '+rH.pts+' puntos ('+rH.w+'G '+rH.d+'E '+rH.l+'P) y '+m.A.n+' llega con '+rA.pts+' puntos ('+rA.w+'G '+rA.d+'E '+rA.l+'P).'});
  }
  if(sH.o25!=null&&sA.o25!=null){
    notes.push({t:'Tendencia de goles en el cruce',p:'Ambos clubes promedian un '+Math.round((sH.o25+sA.o25)/2)+'% de partidos con más de 2.5 goles y '+Math.round((sH.bt+sA.bt)/2)+'% con ambos equipos marcando.'});
  }
  var sc=L&&L.sc?L.sc.filter(function(x){return x.t&&(x.t.n===m.H.n||x.t.n===m.A.n)}).slice(0,2):[];
  if(sc.length){
    notes.push({t:'Nombres propios a seguir',p:sc.map(function(x){return x.n+' ('+x.t.n+': '+x.g+' goles)'}).join(' y ')+'.'});
  }
  if(!notes.length)notes.push({t:'Previa del partido',p:'Encuentro programado para el '+fmtDate(m.d)+' en '+esc(LEAGUE_NAMES[state.lg]||state.lg)+'.'});
  return '<div class="pm-prob-list">'+notes.map(function(n){
    return '<div class="pm-prob"><div><h4>'+esc(n.t)+'</h4><p>'+esc(n.p)+'</p></div><span class="pm-badge md">Previa</span></div>';
  }).join('')+'</div>';
}

function render(){
  var wrap=document.getElementById('pmMatchWrap');
  if(!state.open||!state.match||!wrap)return;
  var L=getLeague(state.lg),m=state.match;
  var rH=findTeamRow(L,m.H.n),rA=findTeamRow(L,m.A.n);
  var scoreTxt=m.h!=null?(m.h+' – '+m.a):new Date(m.d).toLocaleTimeString('es-PE',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false});
  var stTxt=STATUS_TXT[m.s]||m.s||'Programado';

  var tabsHtml='<div class="pm-m-tabs">'+MAIN_TABS.map(function(t){
    var cls=(t===state.tab?'on ':'')+(t==='Rachas y Patrones'?'rachas-btn':'');
    return '<button type="button" data-pmtab="'+esc(t)+'" class="'+cls.trim()+'">'+esc(t)+'</button>';
  }).join('')+'</div>';

  var subHtml='';
  if(state.tab==='Estadísticas'){
    subHtml='<div class="pm-m-subs">'+STAT_SUBS.map(function(s){
      return '<button type="button" data-pmsub="'+esc(s)+'" class="'+(s===state.sub?'on':'')+'">'+esc(s)+'</button>';
    }).join('')+'</div>';
  }

  var body='';
  if(state.tab==='Estadísticas')body=renderStats(L,m);
  else if(state.tab==='Alineaciones')body=renderAlineaciones(L,m);
  else if(state.tab==='Jugadores')body=renderJugadores(L,m);
  else if(state.tab==='Tabla de Posiciones')body=renderTabla(L,m);
  else if(state.tab==='Rachas y Patrones')body=renderRachas(L,m);
  else if(state.tab==='Copa')body=renderCopa(L,m);
  else if(state.tab==='Noticias')body=renderNoticias(L,m);

  wrap.innerHTML=
    '<div class="pm-m-top">'+
      '<button type="button" class="pm-m-back" id="pmMatchClose">← Volver al fixture</button>'+
      '<div class="pm-m-meta"><span>'+esc(LEAGUE_NAMES[state.lg]||state.lg)+'</span><span>·</span><span>Jornada '+m.md+'</span><span>·</span><span>'+fmtDate(m.d)+'</span></div>'+
    '</div>'+
    '<div class="pm-m-hero">'+
      '<div class="pm-m-team">'+tmImg(m.H)+'<strong>'+esc(m.H.n)+'</strong><small>Local'+(rH?' · #'+rH.p+' ('+rH.pts+' pts)':'')+'</small></div>'+
      '<div class="pm-m-score"><b>'+scoreTxt+'</b><span>'+esc(stTxt)+'</span></div>'+
      '<div class="pm-m-team">'+tmImg(m.A)+'<strong>'+esc(m.A.n)+'</strong><small>Visita'+(rA?' · #'+rA.p+' ('+rA.pts+' pts)':'')+'</small></div>'+
    '</div>'+
    tabsHtml+subHtml+'<div id="pmMatchBody">'+body+'</div>';
}

function openMatch(detail){
  var L=getLeague(detail.lg);
  if(!L||!L.ms)return;
  var m=L.ms.filter(function(x){
    return x.H.n===detail.h&&x.A.n===detail.a&&String(x.d)===String(detail.d);
  })[0];
  if(!m)return;
  state.open=true;
  state.lg=detail.lg;
  state.match=m;
  state.tab=detail.tab||'Estadísticas';
  state.sub='General';
  bg.classList.add('open');
  bg.scrollTop=0;
  document.body.style.overflow='hidden';
  render();
}

function closeMatch(){
  state.open=false;
  bg.classList.remove('open');
  document.body.style.overflow='';
}

bg.addEventListener('click',function(e){
  if(e.target===bg){closeMatch();return}
  var cl=e.target.closest('#pmMatchClose');
  if(cl){closeMatch();return}
  var tb=e.target.closest('[data-pmtab]');
  if(tb){state.tab=tb.getAttribute('data-pmtab');render();return}
  var sb=e.target.closest('[data-pmsub]');
  if(sb){state.sub=sb.getAttribute('data-pmsub');render();return}
  var md=e.target.closest('[data-pmmode]');
  if(md){state.mode=md.getAttribute('data-pmmode');render();return}
});

document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&state.open)closeMatch();
});
document.addEventListener('pm:openmatch',function(e){
  if(e.detail)openMatch(e.detail);
});
})();
