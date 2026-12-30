/* PickMax · Vista de Partido estilo Apple + DashFut: Estadísticas (8 sub-mercados lado a lado y matrices), ✨ Lo Más Probable (todas las estadísticas con % y ¿Por qué?), Alineaciones, Jugadores, Tabla, Rachas y Patrones, Copa y Noticias */
(function () {
  var TZ = 'America/Lima';
  var LEAGUES = {
    PL: { n: 'Premier League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/23.png' },
    PD: { n: 'LaLiga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/15.png' },
    SA: { n: 'Serie A', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/12.png' },
    FL1: { n: 'Ligue 1', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/9.png' },
    BL1: { n: 'Bundesliga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/10.png' },
    PPL: { n: 'Primeira Liga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png' },
    BJL: { n: '1A Pro League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/6.png' },
    AUL: { n: 'A-League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/1308.png' },
    SCO: { n: 'Scottish Premiership', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/45.png' },
    CL: { n: 'Champions League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2.png' },
    EL: { n: 'Europa League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png' },
    ECL: { n: 'Conference League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png' }
  };
  var STATUS_TXT = { SCHEDULED: 'Programado', TIMED: 'Programado', IN_PLAY: 'En vivo', PAUSED: 'Descanso', FINISHED: 'Finalizado', POSTPONED: 'Aplazado', SUSPENDED: 'Suspendido', CANCELLED: 'Cancelado' };
  var BASE_TABS = ['Estadísticas', '✨ Lo Más Probable', 'Alineaciones', 'Jugadores', 'Tabla de Posiciones', 'Rachas y Patrones', 'Copa', 'Noticias'];
  var STAT_SUBS = ['General', 'Goles', 'Remates', 'Tiros al arco', 'Corners', 'Faltas', 'Tarjetas', 'Offsides'];
  var JMKT = [
    { k: 'st', n: 'Tiros al arco', fn: function (m) { return m[3]; } },
    { k: 'g', n: 'Goles', fn: function (m) { return m[0]; } },
    { k: 'ga', n: 'Gol o asistencia', fn: function (m) { return m[0] + m[1]; } },
    { k: 's', n: 'Remates totales', fn: function (m) { return m[2]; } },
    { k: 'fc', n: 'Faltas cometidas', fn: function (m) { return m[4]; } },
    { k: 'fs', n: 'Faltas recibidas', fn: function (m) { return m[5]; } },
    { k: 'card', n: 'Tarjetas (A+R)', fn: function (m) { return m[6] + m[7]; } },
    { k: 'of', n: 'Offsides', fn: function (m) { return m[8]; } },
    { k: 'sv', n: 'Atajadas', fn: function (m) { return m[9]; } }
  ];

  var state = {
    open: false, lg: null, match: null, tab: 'Estadísticas', sub: 'General',
    periodH: 'all', periodA: 'all', periodS: 'all', teamSw: 'h',
    openHistH: false, openHistA: false, histFltH: 'all', histFltA: 'all',
    openStatLog: null, statLogFlt: 'all',
    probCat: 'all', jmkt: 'st', jline: 1, jteam: 'all', jult: 10
  };

  var css = document.createElement('style');
  css.textContent = [
    '.pm-match-bg{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.72);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);display:none;overflow-y:auto;padding:20px 14px 56px}',
    '.pm-match-bg.open{display:block}',
    '.pm-match-wrap{max-width:1060px;margin:0 auto;background:var(--bg);border:1px solid var(--line);border-radius:26px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.6)}',
    '.pm-match-wrap td img,.pm-match-wrap .box h3 img{width:20px;height:20px;object-fit:contain;vertical-align:-4px;margin-right:6px;flex-shrink:0}',
    '.pm-match-wrap .box h3{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}',

    /* DashFut + Apple Stadium Hero */
    '.pm-hero-wrap{position:relative;margin-bottom:26px}',
    '.pm-m-hero{position:relative;background:radial-gradient(620px 260px at 50% 0%,rgba(48,209,88,.16),transparent 70%),linear-gradient(180deg,#121418 0%,#08090b 100%);color:#f5f5f7;border:1px solid rgba(255,255,255,.11);border-radius:24px;padding:18px 22px 30px;box-shadow:0 20px 44px rgba(0,0,0,.4)}',
    '.pm-h-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:18px}',
    '.pm-h-back{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;font-size:1.05rem;cursor:pointer;display:inline-grid;place-items:center;transition:.18s}',
    '.pm-h-back:hover{background:rgba(255,255,255,.18);transform:scale(1.05)}',
    '.pm-h-lg{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:.94rem;color:#fff}',
    '.pm-h-lg img{width:22px;height:22px;object-fit:contain;background:#fff;border-radius:6px;padding:2px}',
    '.pm-h-md{font-size:.78rem;font-weight:600;color:#a1a1aa;background:rgba(255,255,255,.08);padding:5px 11px;border-radius:99px}',
    '.pm-h-grid{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px}',
    '.pm-m-team{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;cursor:pointer}',
    '.pm-m-team:hover strong{color:#30d158}',
    '.pm-crest-ring{width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);display:grid;place-items:center;padding:10px}',
    '.pm-crest-ring img{width:50px;height:50px;object-fit:contain}',
    '.pm-m-team strong{font-size:1.06rem;line-height:1.2;color:#fff;font-weight:700}',
    '.pm-m-team small{font-size:.74rem;color:#9ca3af}',
    '.pm-h-form{display:flex;gap:4px;justify-content:center}',
    '.pm-h-form i{font-style:normal;width:20px;height:20px;line-height:20px;border-radius:5px;text-align:center;font-size:.68rem;font-weight:800;color:#fff}',
    '.pm-h-form i.g{background:#22c55e}.pm-h-form i.e{background:#eab308}.pm-h-form i.p{background:#ef4444}',
    '.pm-m-score{text-align:center;min-width:120px}',
    '.pm-m-score b{display:block;font-size:clamp(1.9rem,4vw,2.7rem);letter-spacing:-.04em;color:#fff;line-height:1;font-variant-numeric:tabular-nums}',
    '.pm-m-score small{display:block;font-size:.76rem;color:#8e8e93;letter-spacing:.14em;text-transform:uppercase;margin-top:6px;font-weight:700}',
    '.pm-h-date{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);background:#0a0a0c;color:#f5f5f7;border:1px solid rgba(255,255,255,.16);border-radius:99px;padding:5px 16px;font-family:ui-monospace,Consolas,monospace;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.35)}',

    /* Tabs principales y sub-tabs estilo Apple + DashFut */
    '.pm-m-tabs{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}',
    '.pm-m-tabs button{font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:980px;padding:8px 15px;transition:.18s}',
    '.pm-m-tabs button:hover{border-color:var(--em)}',
    '.pm-m-tabs button.on{background:#1d1d1f;color:#fff;border-color:#1d1d1f}',
    'html:not(.light) .pm-m-tabs button.on{background:#f5f5f7;color:#0a0a0c;border-color:#f5f5f7}',
    '.pm-m-tabs button.prob-btn{background:linear-gradient(135deg,#0a84ff 0%,#30d158 100%);border:0;color:#fff;font-weight:700;box-shadow:0 4px 16px rgba(10,132,255,.28)}',
    '.pm-m-tabs button.prob-btn.on{box-shadow:0 0 0 2px var(--tx),0 6px 20px rgba(48,209,88,.4);color:#fff}',
    '.pm-m-tabs button.rachas-btn{background:linear-gradient(180deg,#ff453a,#d70015);border:0;color:#fff;font-weight:700}',
    '.pm-m-tabs button.rachas-btn.on{box-shadow:0 0 0 2px var(--tx);color:#fff}',

    '.pm-m-subs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;padding:5px;background:rgba(128,128,128,.08);border:1px solid var(--line);border-radius:14px}',
    '.pm-m-subs button{font:inherit;font-size:.78rem;font-weight:600;cursor:pointer;background:transparent;color:var(--mut);border:0;border-radius:10px;padding:7px 13px;transition:.15s}',
    '.pm-m-subs button:hover{color:var(--tx)}',
    '.pm-m-subs button.on{background:var(--card);color:var(--tx);box-shadow:0 2px 8px rgba(0,0,0,.15)}',
    'html:not(.light) .pm-m-subs button.on{background:#2c2c2e;color:#fff}',

    /* DashFut Match Stats Cards */
    '.ms-sec-ey{font-family:ui-monospace,Consolas,monospace;font-size:.72rem;letter-spacing:.14em;color:var(--mut);text-transform:uppercase;margin:0 0 10px}',
    '.ms-2col{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}',
    '.ms-card{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:var(--ap-shadow-sm)}',
    '.ms-chd{background:#0b0c0f;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px}',
    '.ms-chd-l{display:flex;align-items:center;gap:10px;font-weight:700;font-size:.92rem}',
    '.ms-chd-l img{width:28px;height:28px;object-fit:contain}',
    '.ms-pj-pill{font-family:ui-monospace,Consolas,monospace;font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.12);color:#e5ece9}',
    '.ms-ctrl{padding:12px 14px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--line)}',
    '.ms-ctrl span{font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.1em;color:var(--mut);text-transform:uppercase}',
    '.ms-pills{display:inline-flex;gap:4px}',
    '.ms-pills button{font:inherit;font-size:.72rem;font-weight:700;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:8px;padding:4px 10px}',
    '.ms-pills button.on{background:#1d1d1f;color:#fff;border-color:#1d1d1f}',
    'html:not(.light) .ms-pills button.on{background:var(--em);color:#031509;border-color:var(--em)}',
    '.ms-tbl{width:100%;border-collapse:collapse;min-width:0!important}',
    '.ms-tbl th{font-family:ui-monospace,Consolas,monospace;font-size:.66rem;color:var(--mut);padding:9px 10px;border-bottom:1px solid var(--line);text-align:center}',
    '.ms-tbl th:first-child{text-align:left;padding-left:14px}',
    '.ms-tbl td{padding:9px 10px;border-bottom:1px solid var(--line);font-size:.82rem;text-align:center;font-family:ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}',
    '.ms-tbl td:first-child{text-align:left;padding-left:14px;font-family:inherit;font-weight:600;color:var(--tx)}',
    '.ms-tbl tr:last-child td{border-bottom:0}',
    '.ms-cell-hi{background:rgba(48,209,88,.14);color:var(--em);font-weight:800;border-radius:6px}',
    '.ms-cell-lo{background:rgba(255,69,58,.12);color:#ff453a;font-weight:700;border-radius:6px}',
    '.ms-rec{padding:10px 14px;font-size:.78rem;color:var(--mut);border-top:1px solid var(--line);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}',
    '.ms-auto{margin:0 12px 12px;padding:10px 12px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);font-size:.78rem;color:var(--mut);line-height:1.45}',
    '.ms-auto b{display:flex;align-items:center;gap:6px;font-size:.66rem;letter-spacing:.1em;color:var(--tx);margin-bottom:4px;font-family:ui-monospace,Consolas,monospace}',
    '.ms-auto b i{width:7px;height:7px;border-radius:50%;background:var(--em);display:inline-block}',

    /* Collapsible Match History Bar */
    '.ms-hist-btn{width:100%;background:#0b0c0f;color:#fff;border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;font:inherit;font-size:.84rem;font-weight:700}',
    '.ms-hist-btn:hover{border-color:var(--em)}',
    '.ms-hist-btn span{display:inline-flex;align-items:center;gap:9px}',
    '.ms-hist-btn img{width:22px;height:22px;object-fit:contain}',
    '.ms-hist-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:8px}',
    '.ms-hrow{display:grid;grid-template-columns:56px 1fr auto 22px;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--line);font-size:.78rem}',
    '.ms-hrow:last-child{border-bottom:0}',

    /* Dual-crest Team Switcher + Stacked Summary Bars */
    '.ms-sw{display:inline-flex;gap:4px;background:rgba(255,255,255,.1);padding:3px;border-radius:10px}',
    '.ms-sw button{border:0;background:transparent;color:#a1a1aa;padding:5px 10px;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:.76rem;font-weight:700}',
    '.ms-sw button img{width:18px;height:18px;object-fit:contain}',
    '.ms-sw button.on{background:#fff;color:#0a0a0c}',
    '.ms-sum-stack{display:grid;gap:8px;margin-bottom:14px}',
    '.ms-sum-bar{background:#0b0c0f;color:#fff;border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:13px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;transition:.15s}',
    '.ms-sum-bar:hover,.ms-sum-bar.on{border-color:var(--em)}',
    '.ms-sum-bar-l{display:flex;align-items:center;gap:10px;font-weight:700;font-size:.94rem}',
    '.ms-sum-bar-l img{width:26px;height:26px;object-fit:contain}',
    '.ms-sum-bar-r{font-family:ui-monospace,Consolas,monospace;font-weight:800;font-size:1rem;color:var(--em)}',
    '.ms-prog-hd{padding:12px 16px 6px;display:flex;align-items:center;justify-content:space-between;gap:12px}',
    '.ms-prog-hd b{font-family:ui-monospace,Consolas,monospace;font-size:1.15rem;color:var(--tx)}',
    '.ms-pbar{flex:1;height:7px;border-radius:99px;background:var(--bg2);overflow:hidden}',
    '.ms-pbar i{display:block;height:100%;border-radius:99px;background:var(--em)}',
    '.ms-pbar i.am{background:var(--am)}',

    /* H2H Card */
    '.h2h-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}',
    '.h2h-kpis div{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:11px;text-align:center}',
    '.h2h-kpis b{display:block;font-size:1.15rem;color:var(--tx)}',
    '.h2h-kpis small{font-size:.72rem;color:var(--mut)}',

    /* ✨ Lo Más Probable Tab (Apple Sports Intelligence aesthetic) */
    '.mp-spot{background:radial-gradient(500px 220px at 90% 0%,rgba(48,209,88,.18),transparent 70%),linear-gradient(135deg,#12141a 0%,#1a1e28 100%);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:22px 24px;margin-bottom:16px;display:grid;grid-template-columns:auto 1fr;gap:20px;align-items:center}',
    '.mp-ring{position:relative;width:88px;height:88px;flex-shrink:0}',
    '.mp-ring svg{width:88px;height:88px;transform:rotate(-90deg)}',
    '.mp-ring-txt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:ui-monospace,Consolas,monospace}',
    '.mp-ring-txt b{font-size:1.35rem;line-height:1;color:#fff}',
    '.mp-ring-txt small{font-size:.58rem;color:#9ca3af;letter-spacing:.08em;margin-top:2px}',
    '.mp-spot-ey{display:inline-flex;align-items:center;gap:6px;font-family:ui-monospace,Consolas,monospace;font-size:.68rem;font-weight:800;letter-spacing:.12em;color:#30d158;text-transform:uppercase;margin-bottom:6px}',
    '.mp-spot h3{margin:0 0 6px;font-size:1.25rem;color:#fff;line-height:1.2}',
    '.mp-spot p{margin:0;font-size:.86rem;color:#cbd5e1;line-height:1.5}',
    '.mp-filters{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px}',
    '.mp-filters button{font:inherit;font-size:.78rem;font-weight:600;cursor:pointer;background:var(--card);color:var(--mut);border:1px solid var(--line);border-radius:980px;padding:7px 14px;transition:.15s}',
    '.mp-filters button:hover{color:var(--tx);border-color:var(--em)}',
    '.mp-filters button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}',
    'html:not(.light) .mp-filters button.on{background:var(--em);color:#031509;border-color:var(--em)}',
    '.mp-list{display:grid;gap:12px}',
    '.mp-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;box-shadow:var(--ap-shadow-sm)}',
    '.mp-ctop{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}',
    '.mp-cat{display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:3px 9px;border-radius:99px;background:var(--bg2);color:var(--mut);margin-bottom:6px}',
    '.mp-card h4{margin:0;font-size:1.02rem;color:var(--tx);line-height:1.25}',
    '.mp-pct-box{text-align:right;flex-shrink:0}',
    '.mp-pct{display:block;font-size:1.55rem;font-weight:800;line-height:1;font-family:ui-monospace,Consolas,monospace}',
    '.mp-pct.hi{color:var(--em)}.mp-pct.md{color:#0a84ff}.mp-pct.lo{color:var(--am)}',
    '.mp-fair{display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:.68rem;color:var(--mut);margin-top:4px}',
    '.mp-bar{height:6px;border-radius:99px;background:var(--bg2);overflow:hidden;margin-bottom:12px}',
    '.mp-bar i{display:block;height:100%;border-radius:99px}',
    '.mp-bar i.hi{background:linear-gradient(90deg,#248a3d,#30d158)}.mp-bar i.md{background:linear-gradient(90deg,#0071e3,#0a84ff)}.mp-bar i.lo{background:linear-gradient(90deg,#c96900,#ff9f0a)}',
    '.mp-why{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:11px 14px}',
    '.mp-why-lbl{font-size:.72rem;font-weight:700;color:var(--tx);margin-bottom:4px;display:flex;align-items:center;gap:6px}',
    '.mp-why p{margin:0 0 8px;font-size:.82rem;color:var(--mut);line-height:1.5}',
    '.mp-proofs{display:flex;gap:6px;flex-wrap:wrap}',
    '.mp-proofs span{font-family:ui-monospace,Consolas,monospace;font-size:.7rem;padding:3px 9px;border-radius:99px;background:var(--card);border:1px solid var(--line);color:var(--tx)}',

    /* Utilidades compartidas (Rachas, Tabla, Noticias) */
    '.pm-m-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}',
    '.pm-prob-list{display:grid;gap:10px;margin-top:12px}',
    '.pm-prob{background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}',
    '.pm-prob h4{margin:0 0 4px;font-size:.92rem;color:var(--tx)}',
    '.pm-prob p{margin:0;font-size:.82rem;color:var(--mut);line-height:1.45}',
    '.pm-badge{font-size:.7rem;font-weight:800;padding:3px 9px;border-radius:99px;white-space:nowrap}',
    '.pm-badge.hi{background:rgba(48,209,88,.16);color:var(--em)}.pm-badge.md{background:rgba(255,159,10,.16);color:var(--am)}.pm-badge.lo{background:rgba(142,142,147,.16);color:var(--mut)}.pm-badge.lg{background:rgba(10,132,255,.16);color:#0a84ff}',
    '.pm-hl-row{background:rgba(48,209,88,.12)!important}.pm-hl-row td:first-child{border-left:3px solid var(--em)}',
    '.pm-form-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px}',
    '.rp-sec-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px}',
    '.rp-sec-pill{display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;border-radius:6px;background:#f97316;color:#fff}',
    '.rp-sec-pill.red{background:#ef4444}',
    '.rp-list{display:grid;gap:12px;margin-bottom:18px}',
    '.rp-card{background:rgba(16,217,140,.06);border:1px solid rgba(16,217,140,.35);border-radius:14px;padding:14px 16px;display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:start}',
    '.rp-card.hot{background:rgba(245,158,11,.06);border-color:rgba(245,158,11,.38)}',
    '.rp-ico{font-size:1.25rem;line-height:1.2;text-align:center;padding-top:2px}',
    '.rp-tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}',
    '.rp-tag{font-family:ui-monospace,Consolas,monospace;font-size:.64rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:2px 8px;border-radius:6px}',
    '.rp-tag.dato{background:#10b981;color:#04150e}',
    '.rp-tag.liga{background:#2563eb;color:#fff}',
    '.rp-tag.racha{background:#ef4444;color:#fff}',
    '.rp-tag.cond{background:var(--bg2);border:1px solid var(--line);color:var(--tx)}',
    '.rp-card h4{margin:0 0 4px;font-size:.96rem;color:var(--tx);line-height:1.3}',
    '.rp-card p{margin:0;font-size:.82rem;color:var(--mut);line-height:1.45}',
    '.rp-foot{margin-top:10px;padding-top:8px;border-top:1px solid rgba(16,217,140,.22);display:flex;justify-content:flex-end}',
    '.rp-link{font-family:ui-monospace,Consolas,monospace;font-size:.68rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tx);background:transparent;border:0;padding:2px 0;cursor:pointer;opacity:.82}',
    '.rp-link:hover{color:var(--em);opacity:1}',
    '.rp-ul{margin:10px 0 0;padding-left:18px;display:grid;gap:6px;font-size:.83rem;color:var(--tx)}',
    '.rp-ul li small{color:var(--mut)}',
    '.ms-log-box{background:linear-gradient(180deg,rgba(16,40,28,.45),rgba(11,15,14,.92));border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:12px 14px;margin-top:4px;margin-bottom:6px;overflow-x:auto}',
    '.ms-log-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:.76rem;color:var(--mut)}',
    '.ms-log-flts{display:flex;gap:4px}',
    '.ms-log-flts button{font:inherit;font-size:.7rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--mut);border:1px solid var(--line);border-radius:7px;padding:3px 9px}',
    '.ms-log-flts button.on{border-color:var(--em);color:var(--em);background:rgba(16,217,140,.12)}',
    '.ms-log-tbl{width:100%;border-collapse:collapse;font-size:.82rem;min-width:560px}',
    '.ms-log-tbl th{font-size:.74rem;color:var(--mut);font-weight:600;text-transform:none;letter-spacing:0;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.1)}',
    '.ms-log-tbl th.c{text-align:center}.ms-log-tbl th.r{text-align:right}',
    '.ms-log-tbl td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:middle}',
    '.ms-log-tbl tr:last-child td{border-bottom:0}',
    '.ms-log-comp{display:flex;align-items:center;gap:8px;color:var(--tx);font-size:.78rem;white-space:nowrap}',
    '.ms-log-comp img{width:18px;height:18px;object-fit:contain;background:#fff;border-radius:4px;padding:1px;margin:0!important}',
    '.ms-log-res{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}',
    '.ms-log-tm{display:flex;align-items:center;gap:6px;font-weight:600;color:var(--tx);min-width:0}',
    '.ms-log-tm.h{justify-content:flex-end;text-align:right}',
    '.ms-log-tm.a{justify-content:flex-start;text-align:left}',
    '.ms-log-tm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ms-log-tm img{width:18px;height:18px;object-fit:contain;margin:0!important;flex-shrink:0}',
    '.ms-log-sc{display:inline-block;min-width:48px;text-align:center;font-weight:800;font-size:.78rem;padding:3px 10px;border-radius:7px;color:#fff;font-family:ui-monospace,Consolas,monospace}',
    '.ms-log-sc.w{background:#059669}.ms-log-sc.d{background:#d97706}.ms-log-sc.l{background:#dc2626}',
    '.ms-log-val{text-align:right;font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:.86rem;color:var(--tx);white-space:nowrap}',
    '.ms-log-val span{color:var(--mut);margin:0 5px}',
    '@media(max-width:760px){.ms-2col,.pm-m-grid{grid-template-columns:1fr}.mp-spot{grid-template-columns:1fr;text-align:center;justify-items:center}.pm-m-hero{padding:16px 14px 28px}.pm-crest-ring{width:56px;height:56px}.pm-crest-ring img{width:38px;height:38px}}'
  ].join('\n');
  document.head.appendChild(css);

  var bg = document.createElement('div');
  bg.id = 'pmMatchModal';
  bg.className = 'pm-match-bg';
  bg.setAttribute('role', 'dialog');
  bg.setAttribute('aria-modal', 'true');
  bg.innerHTML = '<div class="pm-match-wrap" id="pmMatchWrap"></div>';
  document.body.appendChild(bg);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmtDate(d) {
    var dt = new Date(d);
    return dt.toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
  }
  function fmtTime(d) {
    return new Date(d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function tmImg(t) { return t && t.c ? '<img src="' + esc(t.c) + '" alt="" onerror="this.remove()">' : ''; }
  function getLeague(code) { var P = window.PMD; return P && P.L ? P.L[code] : null; }
  function findTeamRow(L, name) { if (!L || !L.table) return null; return L.table.filter(function (r) { return r.t && r.t.n === name; })[0] || null; }
  function findExtra(code, name) {
    var map = window.PMJ && window.PMJ.ligas && window.PMJ.ligas[code] && window.PMJ.ligas[code].equipos;
    return map ? (map[name] || null) : null;
  }
  function normName(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[øØ]/g, 'o')
      .toLowerCase().replace(/[.'’`]/g, '').replace(/[-&/]/g, ' ')
      .replace(/\b(fc|cf|sc|ac|as|rc|cd|ud|sd|rcd|ca|ssc|us|sv|afc|sk|fk|club|de|la|le)\b/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  var CREST_ALIAS = {
    'man city': 'manchester city', 'manchester c': 'manchester city',
    'man united': 'manchester united', 'man utd': 'manchester united', 'manchester u': 'manchester united',
    'nottm forest': 'nottingham forest', 'wolves': 'wolverhampton', 'spurs': 'tottenham',
    'ath madrid': 'atletico madrid', 'atletico': 'atletico madrid',
    'ath bilbao': 'athletic club', 'athletic': 'athletic club',
    'paris sg': 'paris saint germain', 'psg': 'paris saint germain',
    'inter': 'inter milan', 'internazionale': 'inter milan',
    'st gilloise': 'union st gilloise', 'union sg': 'union st gilloise',
    'st truiden': 'sint truiden', 'la coruna': 'deportivo', 'fc koln': 'cologne',
    'dundee united': 'dundee utd'
  };
  function sameTeamName(a, b) {
    var x = normName(a), y = normName(b);
    if (!x || !y) return false;
    x = CREST_ALIAS[x] || x; y = CREST_ALIAS[y] || y;
    if (x === y) return true;
    /* Nunca confundir equipos distintos que comparten ciudad/prefijo */
    var excl = ['city', 'united', 'utd', 'victory', 'cercle', 'club', 'atletico', 'real', 'espanyol', 'sociedad', 'betis', 'milan', 'inter', 'dortmund', 'monchengladbach', 'rangers', 'celtic', 'hearts', 'hibernian', 'west ham', 'west brom', 'sheffield'];
    for (var i = 0; i < excl.length; i++) {
      var w = excl[i];
      var rx = new RegExp('\\b' + w + '\\b');
      if (rx.test(x) !== rx.test(y)) return false;
    }
    var tx = x.split(' ').filter(Boolean), ty = y.split(' ').filter(Boolean);
    var sh = tx.length <= ty.length ? tx : ty, lo = tx.length <= ty.length ? ty : tx;
    return sh.length > 0 && sh.every(function (t) { return t.length >= 3 && lo.indexOf(t) !== -1; });
  }
  function lookupCrest(L, name) {
    if (!name) return '';
    var pools = [];
    if (L) pools.push(L);
    if (window.PMD && window.PMD.L) {
      Object.keys(window.PMD.L).forEach(function (k) { if (window.PMD.L[k] !== L) pools.push(window.PMD.L[k]); });
    }
    for (var p = 0; p < pools.length; p++) {
      var lg = pools[p];
      if (lg.table) {
        for (var i = 0; i < lg.table.length; i++) {
          var t = lg.table[i].t;
          if (t && t.c && (sameTeamName(t.n, name) || sameTeamName(t.shortName, name))) return t.c;
        }
      }
      if (lg.ms) {
        for (var j = 0; j < lg.ms.length; j++) {
          var x = lg.ms[j];
          if (x.H && x.H.c && sameTeamName(x.H.n, name)) return x.H.c;
          if (x.A && x.A.c && sameTeamName(x.A.n, name)) return x.A.c;
        }
      }
    }
    return '';
  }

  /* Modelo Poisson para probabilidades estadísticas reales */
  function poisP(lam, k) {
    if (lam <= 0) return k === 0 ? 1 : 0;
    var p = Math.exp(-lam);
    for (var i = 1; i <= k; i++) p = p * lam / i;
    return p;
  }
  function poisGe(lam, k) {
    var sum = 0;
    for (var i = 0; i < k; i++) sum += poisP(lam, i);
    return Math.max(0, Math.min(1, 1 - sum));
  }
  function clampPct(p) { return Math.max(50, Math.min(93, Math.round(p))); }

  function getFinished(L, teamName, limit, side) {
    if (!L || !L.ms) return [];
    var list = L.ms.filter(function (m) {
      if (m.s !== 'FINISHED' || m.h == null || m.a == null) return false;
      if (side === 'h') return m.H.n === teamName;
      if (side === 'a') return m.A.n === teamName;
      return m.H.n === teamName || m.A.n === teamName;
    }).sort(function (a, b) { return new Date(b.d) - new Date(a.d); });
    return limit ? list.slice(0, limit) : list;
  }

  function calcStats(ms, teamName) {
    var n = ms.length, w = 0, d = 0, l = 0, gf = 0, ga = 0;
    var fO = [0, 0, 0, 0], aO = [0, 0, 0, 0], tO = [0, 0, 0, 0, 0];
    var f0 = 0, a0 = 0, bt = 0, btW = 0, btD = 0, btL = 0, winO25 = 0, winU25 = 0, btO25 = 0, btU25 = 0, wOrO25 = 0;
    var badges = [];
    ms.forEach(function (m) {
      var isH = m.H.n === teamName, f = isH ? m.h : m.a, c = isH ? m.a : m.h, tot = f + c;
      gf += f; ga += c;
      if (f > c) { w++; badges.push('G'); } else if (f === c) { d++; badges.push('E'); } else { l++; badges.push('P'); }
      for (var k = 0; k < 4; k++) { if (f > k) fO[k]++; if (c > k) aO[k]++; }
      for (var j = 0; j < 5; j++) { if (tot > j) tO[j]++; }
      if (f === 0) f0++;
      if (c === 0) a0++;
      if (f > 0 && c > 0) {
        bt++;
        if (f > c) btW++; else if (f === c) btD++; else btL++;
        if (tot > 2) btO25++; else btU25++;
      }
      if (f > c && tot > 2) winO25++;
      if (f > c && tot < 3) winU25++;
      if (f > c || tot > 2) wOrO25++;
    });
    var pc = function (x) { return n ? Math.round(100 * x / n) : null; };
    return {
      n: n, w: w, d: d, l: l, gf: gf, ga: ga, badges: badges,
      gfp: n ? gf / n : null, gap: n ? ga / n : null, totp: n ? (gf + ga) / n : null,
      wPct: pc(w), dobPct: pc(w + d), btPct: pc(bt), csPct: pc(a0), ftsPct: pc(f0),
      fO: fO.map(pc), aO: aO.map(pc), tO: tO.map(pc),
      btW: pc(btW), btD: pc(btD), btL: pc(btL),
      winO25: pc(winO25), winU25: pc(winU25), btO25: pc(btO25), btU25: pc(btU25), wOrO25: pc(wOrO25)
    };
  }

  function cellCls(val, hiTh, loTh) {
    if (val == null) return '';
    if (val >= (hiTh == null ? 65 : hiTh)) return ' class="ms-cell-hi"';
    if (val <= (loTh == null ? 25 : loTh)) return ' class="ms-cell-lo"';
    return '';
  }

  function barChartSvg(ms, teamName, mode) {
    if (!ms.length) return '';
    var list = ms.slice(0, 18).reverse();
    var w = 360, h = 92, bw = Math.max(8, Math.floor((w - 20) / list.length) - 4);
    var vals = list.map(function (m) {
      var isH = m.H.n === teamName, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
      return { v: mode === 'for' ? f : (mode === 'ag' ? c : f + c), isH: isH };
    });
    var mx = Math.max.apply(null, vals.map(function (x) { return x.v; }).concat(3));
    var bars = vals.map(function (it, idx) {
      var x = 10 + idx * (bw + 4);
      var bh = Math.max(4, Math.round((it.v / mx) * 58));
      var col = mode === 'for' ? (it.v >= 2 ? '#30d158' : it.v === 1 ? '#ff9f0a' : '#ff453a')
        : mode === 'ag' ? (it.v === 0 ? '#30d158' : it.v === 1 ? '#ff9f0a' : '#ff453a')
        : (it.v >= 3 ? '#30d158' : it.v >= 2 ? '#0a84ff' : '#8e8e93');
      return '<rect x="' + x + '" y="' + (68 - bh) + '" width="' + bw + '" height="' + bh + '" rx="3" fill="' + col + '"/>' +
        '<text x="' + (x + bw / 2) + '" y="' + (64 - bh) + '" text-anchor="middle" fill="#9ca3af" font-size="8" font-family="ui-monospace,monospace">' + it.v + '</text>' +
        '<circle cx="' + (x + bw / 2) + '" cy="80" r="2.6" fill="' + (it.isH ? '#0a84ff' : '#6e6e73') + '"/>';
    }).join('');
    return '<div style="padding:10px 14px 12px;border-top:1px solid var(--line)"><div style="display:flex;justify-content:space-between;font-size:.68rem;color:var(--mut);margin-bottom:6px;font-family:ui-monospace,Consolas,monospace"><span>EVOLUCIÓN ÚLT. ' + list.length + ' PARTIDOS</span><span>● Local · ● Visita</span></div><svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="display:block;max-height:96px">' + bars + '</svg></div>';
  }

  /* ================== ESTADÍSTICAS ESTILO DASHFUT ================== */
  function renderGeneralCard(L, team, sideKey, perKey) {
    var lim = perKey === 'all' ? null : Number(perKey);
    var allMs = getFinished(L, team.n, lim, null);
    var locMs = getFinished(L, team.n, lim, 'h');
    var visMs = getFinished(L, team.n, lim, 'a');
    var sg = calcStats(allMs, team.n), sl = calcStats(locMs, team.n), sv = calcStats(visMs, team.n);
    var ex = findExtra(state.lg, team.n);
    var f2 = function (v) { return v != null ? v.toFixed(2) : '—'; };
    var fp = function (v) { return v != null ? v + '%' : '—'; };

    var rows = [
      ['% Ganar', sg.wPct, sl.wPct, sv.wPct, fp, 60, 25],
      ['% Doble Oport.', sg.dobPct, sl.dobPct, sv.dobPct, fp, 75, 40],
      ['Goles a favor', sg.gfp, sl.gfp, sv.gfp, f2, 1.8, 0.8],
      ['Goles en contra', sg.gap, sl.gap, sv.gap, f2, 99, 0.9],
      ['Goles totales', sg.totp, sl.totp, sv.totp, f2, 2.8, 1.6],
      ['BTTS', sg.btPct, sl.btPct, sv.btPct, fp, 60, 30],
      ['Clean sheets', sg.csPct, sl.csPct, sv.csPct, fp, 45, 15]
    ];
    if (ex && ex.g1t && ex.g1t[0] != null) rows.push(['Goles 1er tiempo', ex.g1t[0], ex.g1t[1], ex.g1t[2], function (v) { return v != null ? Number(v).toFixed(1) : '—'; }, 1.1, 0.3]);

    var note = sideKey === 'h'
      ? (team.n + ' registra ' + fp(sl.wPct) + ' de victorias y ' + f2(sl.gfp) + ' GF/pdo jugando en casa (' + sl.n + ' PJ), con BTTS en ' + fp(sl.btPct) + '.')
      : (team.n + ' registra ' + fp(sv.wPct) + ' de victorias y ' + f2(sv.gfp) + ' GF/pdo jugando de visita (' + sv.n + ' PJ), concediendo ' + f2(sv.gap) + ' GC/pdo.');

    return '<div class="ms-card">' +
      '<div class="ms-chd"><div class="ms-chd-l">' + tmImg(team) + '<span>' + esc(team.n) + '</span></div><span class="ms-pj-pill">' + sg.n + ' PJ</span></div>' +
      '<div class="ms-ctrl"><span>PERÍODO</span><div class="ms-pills">' +
        [['all', 'Total'], ['10', 'Últ. 10'], ['5', 'Últ. 5']].map(function (p) {
          return '<button type="button" data-pmside="' + sideKey + '" data-pmper="' + p[0] + '"' + (perKey === p[0] ? ' class="on"' : '') + '>' + p[1] + '</button>';
        }).join('') +
      '</div></div>' +
      '<table class="ms-tbl"><thead><tr><th>ESTADÍSTICA</th><th>GENERAL</th><th>LOCAL<br><small>' + sl.n + ' PJ</small></th><th>VISITA<br><small>' + sv.n + ' PJ</small></th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td>' + r[0] + '</td><td' + cellCls(r[1], r[5], r[6]) + '>' + r[4](r[1]) + '</td><td' + cellCls(r[2], r[5], r[6]) + '>' + r[4](r[2]) + '</td><td' + cellCls(r[3], r[5], r[6]) + '>' + r[4](r[3]) + '</td></tr>';
        }).join('') +
      '</tbody></table>' +
      '<div class="ms-rec"><span><b>' + sg.w + '</b> Victorias · <b>' + sg.d + '</b> Empates · <b>' + sg.l + '</b> Derrotas</span></div>' +
      '<div class="ms-auto"><b><i></i>ANÁLISIS AUTOMÁTICO · ' + sg.n + ' PARTIDOS</b>' + esc(note) + '</div>' +
    '</div>';
  }

  function renderHistAccordion(L, team, sideKey, isOpen, flt) {
    var ms = getFinished(L, team.n, 20, flt === 'h' ? 'h' : (flt === 'a' ? 'a' : null));
    var allCnt = getFinished(L, team.n, 40, null).length;
    return '<div>' +
      '<button type="button" class="ms-hist-btn" data-histtog="' + sideKey + '"><span>' + tmImg(team) + esc(team.n) + '</span><span>Ver sus ' + allCnt + ' partidos ' + (isOpen ? '▴' : '▾') + '</span></button>' +
      (isOpen ? ('<div class="ms-hist-box"><div class="ms-pills" style="margin-bottom:8px">' +
        [['all', 'Total'], ['h', 'Local'], ['a', 'Visita']].map(function (x) {
          return '<button type="button" data-histflt="' + sideKey + '" data-hfv="' + x[0] + '"' + (flt === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>';
        }).join('') + '</div>' +
        (ms.map(function (x) {
          var isH = x.H.n === team.n, f = isH ? x.h : x.a, c = isH ? x.a : x.h;
          var res = f > c ? 'g' : f === c ? 'e' : 'p', rL = f > c ? 'G' : f === c ? 'E' : 'P';
          return '<div class="ms-hrow"><small style="color:var(--mut)">J' + x.md + '</small><span>' + esc(x.H.n) + ' vs ' + esc(x.A.n) + '</span><b>' + x.h + '–' + x.a + '</b><span class="pm-h-form"><i class="' + res + '">' + rL + '</i></span></div>';
        }).join('') || '<small style="color:var(--mut)">Sin partidos.</small>') +
      '</div>') : '') +
    '</div>';
  }

  function collectH2H(L, m) {
    var list = [], seen = {};
    var add = function (d, hN, aN, hG, aG, hC, aC, hT, aT, src) {
      var key = String(d).slice(0, 10) + '|' + normName(hN) + '|' + normName(aN);
      if (seen[key]) return;
      seen[key] = 1;
      list.push({ d: d, H: hN, A: aN, h: hG, a: aG, hc: hC, ac: aC, ht: hT, at: aT, src: src || '' });
    };
    if (window.PMD && window.PMD.L) {
      Object.keys(window.PMD.L).forEach(function (code) {
        var lg = window.PMD.L[code];
        (lg && lg.ms ? lg.ms : []).forEach(function (x) {
          if (x.s !== 'FINISHED' || x.h == null || x.a == null) return;
          var fwd = sameTeamName(x.H.n, m.H.n) && sameTeamName(x.A.n, m.A.n);
          var rev = sameTeamName(x.H.n, m.A.n) && sameTeamName(x.A.n, m.H.n);
          if (fwd || rev) add(x.d, x.H.n, x.A.n, x.h, x.a, null, null, null, null, LEAGUES[code] ? LEAGUES[code].n : code);
        });
      });
    }
    (L && L.h2h ? L.h2h : []).forEach(function (r) {
      var fwd = sameTeamName(r[1], m.H.n) && sameTeamName(r[2], m.A.n);
      var rev = sameTeamName(r[1], m.A.n) && sameTeamName(r[2], m.H.n);
      if (!fwd && !rev) return;
      var iso = r[0] && r[0].indexOf('/') !== -1 ? r[0].split('/').reverse().join('-') : (r[0] || '');
      add(iso, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], 'Temp. ant.');
    });
    return list.sort(function (a, b) { return new Date(b.d) - new Date(a.d); });
  }

  function renderH2H(L, m) {
    var h2h = collectH2H(L, m);
    if (!h2h.length) {
      return '<div class="ms-card"><div class="ms-chd"><div class="ms-chd-l"><span>Head to Head Statistics (H2H)</span></div><span class="ms-pj-pill">SIN CRUCES PREVIOS</span></div><div style="padding:14px 16px;font-size:.84rem;color:var(--mut)">No hay enfrentamientos previos registrados entre ' + esc(m.H.n) + ' y ' + esc(m.A.n) + ' en las últimas 3 temporadas.</div></div>';
    }
    var hw = 0, dw = 0, aw = 0, o15 = 0, o25 = 0, bt = 0, gs = 0;
    var cSum = 0, cCnt = 0, tSum = 0, tCnt = 0;
    h2h.forEach(function (x) {
      var isFwd = sameTeamName(x.H, m.H.n);
      var gH = isFwd ? x.h : x.a, gA = isFwd ? x.a : x.h;
      gs += x.h + x.a;
      if (gH > gA) hw++; else if (gH === gA) dw++; else aw++;
      if (x.h + x.a > 1) o15++; if (x.h + x.a > 2) o25++; if (x.h > 0 && x.a > 0) bt++;
      if (x.hc != null && x.ac != null) { cSum += x.hc + x.ac; cCnt++; }
      if (x.ht != null && x.at != null) { tSum += x.ht + x.at; tCnt++; }
    });
    var n = h2h.length;
    var notes = [];
    if (hw > aw) notes.push(m.H.n + ' domina el historial (' + hw + 'G ' + dw + 'E ' + aw + 'P)');
    else if (aw > hw) notes.push(m.A.n + ' domina el historial (' + aw + 'G ' + dw + 'E ' + hw + 'P)');
    else notes.push('Historial muy parejo (' + hw + 'G ' + dw + 'E ' + aw + 'P)');
    if (Math.round(o25 / n * 100) >= 60) notes.push('tendencia a +2.5 goles (' + Math.round(o25 / n * 100) + '%)');
    if (Math.round(bt / n * 100) >= 60) notes.push('suelen anotar ambos (' + Math.round(bt / n * 100) + '%)');
    if (cCnt && (cSum / cCnt) >= 9.5) notes.push('promedio alto de córners (' + (cSum / cCnt).toFixed(1) + '/p)');
    if (tCnt && (tSum / tCnt) >= 4.0) notes.push('duelos con fricción (' + (tSum / tCnt).toFixed(1) + ' tarj/p)');

    return '<div class="ms-card"><div class="ms-chd"><div class="ms-chd-l"><span>Head to Head Statistics (H2H)</span></div><span class="ms-pj-pill">' + n + ' PARTIDOS (3 TEMP.)</span></div>' +
      '<div style="padding:14px 16px">' +
        '<p class="sub" style="margin:0 0 10px;font-size:.82rem"><b>Análisis H2H:</b> ' + esc(notes.join(' · ')) + '.</p>' +
        '<div class="h2h-kpis">' +
          '<div><b>' + hw + ' (' + Math.round(hw / n * 100) + '%)</b><small>Victorias ' + esc(m.H.n) + '</small></div>' +
          '<div><b>' + dw + ' (' + Math.round(dw / n * 100) + '%)</b><small>Empates</small></div>' +
          '<div><b>' + aw + ' (' + Math.round(aw / n * 100) + '%)</b><small>Victorias ' + esc(m.A.n) + '</small></div>' +
          '<div><b>' + Math.round(o15 / n * 100) + '%</b><small>Over 1.5</small></div>' +
          '<div><b>' + Math.round(o25 / n * 100) + '%</b><small>Over 2.5</small></div>' +
          '<div><b>' + Math.round(bt / n * 100) + '%</b><small>BTTS · ' + (gs / n).toFixed(2) + ' g/p</small></div>' +
          (cCnt ? '<div><b>' + (cSum / cCnt).toFixed(1) + '</b><small>Córners / pdo H2H</small></div>' : '') +
          (tCnt ? '<div><b>' + (tSum / tCnt).toFixed(1) + '</b><small>Tarjetas / pdo H2H</small></div>' : '') +
        '</div>' +
        h2h.map(function (x) {
          var cH = lookupCrest(L, x.H), cA = lookupCrest(L, x.A);
          var extra = (x.hc != null ? ' · ' + (x.hc + x.ac) + ' córn' : '') + (x.ht != null ? ' · ' + (x.ht + x.at) + ' tarj' : '');
          return '<div class="mt" style="flex-wrap:wrap"><small class="mono" style="width:100%;margin-bottom:4px">' + esc(String(x.d).slice(0, 10)) + (x.src ? ' · ' + esc(x.src) : '') + esc(extra) + '</small>' +
            '<span>' + (cH ? '<img class="cr" src="' + esc(cH) + '" alt="" onerror="this.remove()">' : '') + esc(x.H) + '</span>' +
            '<b>' + x.h + ' – ' + x.a + '</b>' +
            '<span>' + (cA ? '<img class="cr" src="' + esc(cA) + '" alt="" onerror="this.remove()">' : '') + esc(x.A) + '</span></div>';
        }).join('') +
      '</div></div>';
  }

  function teamSwitcherHtml(m) {
    return '<div class="ms-sw">' +
      '<button type="button" data-tsw="h"' + (state.teamSw === 'h' ? ' class="on"' : '') + '>' + tmImg(m.H) + esc(m.H.n) + '</button>' +
      '<button type="button" data-tsw="a"' + (state.teamSw === 'a' ? ' class="on"' : '') + '>' + tmImg(m.A) + esc(m.A.n) + '</button>' +
    '</div>';
  }

  function renderPoissonMatrix(title, unit, m, avgG, avgL, avgV, thresholds, extraRows) {
    var activeTm = state.teamSw === 'h' ? m.H : m.A;
    var rows = thresholds.map(function (th) {
      var k = Math.ceil(th);
      var pG = avgG != null ? Math.round(poisGe(avgG, k) * 100) : null;
      var pL = avgL != null ? Math.round(poisGe(avgL, k) * 100) : null;
      var pV = avgV != null ? Math.round(poisGe(avgV, k) * 100) : null;
      return '<tr><td>Over ' + th.toFixed(1) + ' ' + unit + '</td><td' + cellCls(pG, 65, 25) + '>' + (pG != null ? pG + '%' : '—') + '</td><td' + cellCls(pL, 65, 25) + '>' + (pL != null ? pL + '%' : '—') + '</td><td' + cellCls(pV, 65, 25) + '>' + (pV != null ? pV + '%' : '—') + '</td></tr>';
    }).join('');
    var exHtml = (extraRows || []).filter(Boolean).map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td class="ms-cell-hi">' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>';
    }).join('');

    return '<div class="ms-card" style="margin-bottom:14px">' +
      '<div class="ms-chd"><div class="ms-chd-l"><span>' + esc(title) + ' · ' + esc(activeTm.n) + '</span></div>' + teamSwitcherHtml(m) + '</div>' +
      '<div class="ms-prog-hd"><b>' + (avgG != null ? Number(avgG).toFixed(2) : '—') + ' <small style="font-size:.76rem;color:var(--mut);font-weight:500">' + unit + '/pdo</small></b><div class="ms-pbar"><i style="width:' + Math.min(100, Math.round(((avgG || 0) / (thresholds[thresholds.length - 1] * 1.25)) * 100)) + '%"></i></div></div>' +
      '<table class="ms-tbl"><thead><tr><th>LÍNEA / MÉTRICA</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' + exHtml + rows + '</tbody></table>' +
    '</div>';
  }

  function renderStats(L, m) {
    var S = L && L.stats ? L.stats : {}, sH = S[m.H.n] || {}, sA = S[m.A.n] || {};
    var exH = findExtra(state.lg, m.H.n), exA = findExtra(state.lg, m.A.n);
    var sub = state.sub;

    if (sub === 'General') {
      return '<p class="ms-sec-ey">ESTADÍSTICAS POR EQUIPO</p>' +
        '<div class="ms-2col">' + renderGeneralCard(L, m.H, 'h', state.periodH) + renderGeneralCard(L, m.A, 'a', state.periodA) + '</div>' +
        '<div class="ms-2col">' + renderHistAccordion(L, m.H, 'h', state.openHistH, state.histFltH) + renderHistAccordion(L, m.A, 'a', state.openHistA, state.histFltA) + '</div>' +
        renderH2H(L, m);
    }

    if (sub === 'Goles') {
      var actTm = state.teamSw === 'h' ? m.H : m.A;
      var lim = state.periodS === 'all' ? null : Number(state.periodS);
      var mAll = getFinished(L, actTm.n, lim, null), mLoc = getFinished(L, actTm.n, lim, 'h'), mVis = getFinished(L, actTm.n, lim, 'a');
      var sg = calcStats(mAll, actTm.n), sl = calcStats(mLoc, actTm.n), sv = calcStats(mVis, actTm.n);
      var fp = function (v) { return v != null ? v + '%' : '—'; };
      var perCtrl = '<div class="ms-ctrl"><span>PERÍODO · ' + sg.n + ' PARTIDOS (L=' + sl.n + ' V=' + sv.n + ')</span><div class="ms-pills">' +
        [['all', 'Total'], ['10', 'Últ. 10'], ['5', 'Últ. 5']].map(function (p) {
          return '<button type="button" data-pmside="s" data-pmper="' + p[0] + '"' + (state.periodS === p[0] ? ' class="on"' : '') + '>' + p[1] + '</button>';
        }).join('') + '</div></div>';

      var cFor = '<div class="ms-card" style="margin-bottom:14px"><div class="ms-chd"><div class="ms-chd-l"><span>GOLES MARCADOS · ' + esc(actTm.n) + '</span></div>' + teamSwitcherHtml(m) + '</div>' + perCtrl +
        '<div class="ms-prog-hd"><b>' + (sg.gfp != null ? sg.gfp.toFixed(2) : '—') + ' <small style="font-size:.76rem;color:var(--mut)">goles/pdo</small></b><div class="ms-pbar"><i style="width:' + Math.min(100, Math.round((sg.gfp || 0) * 32)) + '%"></i></div></div>' +
        '<table class="ms-tbl"><thead><tr><th>MERCADO</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
          [0, 1, 2, 3].map(function (k) { return '<tr><td>Over ' + (k + 0.5) + '</td><td' + cellCls(sg.fO[k], 65, 25) + '>' + fp(sg.fO[k]) + '</td><td' + cellCls(sl.fO[k], 65, 25) + '>' + fp(sl.fO[k]) + '</td><td' + cellCls(sv.fO[k], 65, 25) + '>' + fp(sv.fO[k]) + '</td></tr>'; }).join('') +
          '<tr><td>No marcó</td><td' + cellCls(sg.ftsPct, 99, 20) + '>' + fp(sg.ftsPct) + '</td><td>' + fp(sl.ftsPct) + '</td><td>' + fp(sv.ftsPct) + '</td></tr>' +
        '</tbody></table>' + barChartSvg(mAll, actTm.n, 'for') + '</div>';

      var cAg = '<div class="ms-card" style="margin-bottom:14px"><div class="ms-chd"><div class="ms-chd-l"><span>GOLES RECIBIDOS · ' + esc(actTm.n) + '</span></div>' + teamSwitcherHtml(m) + '</div>' +
        '<div class="ms-prog-hd"><b>' + (sg.gap != null ? sg.gap.toFixed(2) : '—') + ' <small style="font-size:.76rem;color:var(--mut)">recibidos/pdo</small></b><div class="ms-pbar"><i class="am" style="width:' + Math.min(100, Math.round((sg.gap || 0) * 32)) + '%"></i></div></div>' +
        '<table class="ms-tbl"><thead><tr><th>MERCADO</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
          [0, 1, 2, 3].map(function (k) { return '<tr><td>Over ' + (k + 0.5) + '</td><td>' + fp(sg.aO[k]) + '</td><td>' + fp(sl.aO[k]) + '</td><td>' + fp(sv.aO[k]) + '</td></tr>'; }).join('') +
          '<tr><td>Portería a 0 (No recibió)</td><td' + cellCls(sg.csPct, 45, 15) + '>' + fp(sg.csPct) + '</td><td>' + fp(sl.csPct) + '</td><td>' + fp(sv.csPct) + '</td></tr>' +
        '</tbody></table>' + barChartSvg(mAll, actTm.n, 'ag') + '</div>';

      var cTot = '<div class="ms-card" style="margin-bottom:14px"><div class="ms-chd"><div class="ms-chd-l"><span>TOTALES DEL PARTIDO · ' + esc(actTm.n) + '</span></div>' + teamSwitcherHtml(m) + '</div>' +
        '<div class="ms-prog-hd"><b>' + (sg.totp != null ? sg.totp.toFixed(2) : '—') + ' <small style="font-size:.76rem;color:var(--mut)">goles totales/pdo</small></b><div class="ms-pbar"><i style="width:' + Math.min(100, Math.round((sg.totp || 0) * 24)) + '%"></i></div></div>' +
        '<table class="ms-tbl"><thead><tr><th>MERCADO</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
          [0, 1, 2, 3, 4].map(function (k) { return '<tr><td>Over ' + (k + 0.5) + '</td><td' + cellCls(sg.tO[k], 65, 25) + '>' + fp(sg.tO[k]) + '</td><td' + cellCls(sl.tO[k], 65, 25) + '>' + fp(sl.tO[k]) + '</td><td' + cellCls(sv.tO[k], 65, 25) + '>' + fp(sv.tO[k]) + '</td></tr>'; }).join('') +
          '<tr><td>Ambos Anotan (BTTS)</td><td' + cellCls(sg.btPct, 60, 30) + '>' + fp(sg.btPct) + '</td><td' + cellCls(sl.btPct, 60, 30) + '>' + fp(sl.btPct) + '</td><td' + cellCls(sv.btPct, 60, 30) + '>' + fp(sv.btPct) + '</td></tr>' +
          '<tr><td style="padding-left:24px;color:var(--mut)">↳ BTTS & Gana</td><td>' + fp(sg.btW) + '</td><td>' + fp(sl.btW) + '</td><td>' + fp(sv.btW) + '</td></tr>' +
          '<tr><td style="padding-left:24px;color:var(--mut)">↳ BTTS & Empata</td><td>' + fp(sg.btD) + '</td><td>' + fp(sl.btD) + '</td><td>' + fp(sv.btD) + '</td></tr>' +
          '<tr><td style="padding-left:24px;color:var(--mut)">↳ BTTS & Pierde</td><td>' + fp(sg.btL) + '</td><td>' + fp(sl.btL) + '</td><td>' + fp(sv.btL) + '</td></tr>' +
        '</tbody></table>' + barChartSvg(mAll, actTm.n, 'tot') + '</div>';

      /* Apuestas Especiales lado a lado */
      var spCard = function (tm, label) {
        var g = calcStats(getFinished(L, tm.n, null, null), tm.n);
        var l = calcStats(getFinished(L, tm.n, null, 'h'), tm.n);
        var v = calcStats(getFinished(L, tm.n, null, 'a'), tm.n);
        return '<div class="ms-card"><div class="ms-chd"><div class="ms-chd-l">' + tmImg(tm) + '<span>' + esc(tm.n) + ' · ' + label + '</span></div><span class="ms-pj-pill">' + g.n + ' PJ</span></div>' +
          '<table class="ms-tbl"><thead><tr><th>APUESTA ESPECIAL</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
            '<tr><td>Gana o +2.5 goles</td><td' + cellCls(g.wOrO25, 70, 35) + '>' + fp(g.wOrO25) + '</td><td>' + fp(l.wOrO25) + '</td><td>' + fp(v.wOrO25) + '</td></tr>' +
            '<tr><td>Gana y +2.5 goles</td><td>' + fp(g.winO25) + '</td><td>' + fp(l.winO25) + '</td><td>' + fp(v.winO25) + '</td></tr>' +
            '<tr><td>Gana y -2.5 goles</td><td>' + fp(g.winU25) + '</td><td>' + fp(l.winU25) + '</td><td>' + fp(v.winU25) + '</td></tr>' +
            '<tr><td>BTTS y +2.5 goles</td><td' + cellCls(g.btO25, 55, 20) + '>' + fp(g.btO25) + '</td><td>' + fp(l.btO25) + '</td><td>' + fp(v.btO25) + '</td></tr>' +
            '<tr><td>BTTS y -2.5 goles</td><td>' + fp(g.btU25) + '</td><td>' + fp(l.btU25) + '</td><td>' + fp(v.btU25) + '</td></tr>' +
          '</tbody></table></div>';
      };

      return cFor + cAg + cTot + '<p class="ms-sec-ey">APUESTAS ESPECIALES</p><div class="ms-2col">' + spCard(m.H, 'LOCAL') + spCard(m.A, 'VISITA') + '</div>';
    }

    var findCrest = function (name) {
      var url = lookupCrest(L, name);
      return url ? '<img src="' + esc(url) + '" alt="" onerror="this.remove()">' : '';
    };

    var renderStatLog = function (tm, ex, idxPair, statTitle) {
      var hist = ex && ex.hist ? ex.hist : [];
      var flt = state.statLogFlt || 'all';
      var list = hist.filter(function (r) {
        if (flt !== 'all' && r[2] !== flt) return false;
        return r[idxPair[0]] != null || r[idxPair[1]] != null;
      });
      var lgInfo = LEAGUES[state.lg] || { n: state.lg, logo: '' };
      var lgCell = '<div class="ms-log-comp">' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + '<span>' + esc(lgInfo.n) + '</span></div>';
      var fltsHtml = '<div class="ms-log-flts">' +
        [['all', 'Todos'], ['L', 'Local'], ['V', 'Visita']].map(function (x) {
          return '<button type="button" data-slflt="' + x[0] + '"' + (flt === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>';
        }).join('') + '</div>';
      var body = list.length ? '<div style="max-height:360px;overflow-y:auto"><table class="ms-log-tbl"><thead><tr><th>Competición</th><th class="c">Resultado</th><th class="r">' + esc(statTitle) + '</th></tr></thead><tbody>' + list.map(function (r) {
        var isHome = r[2] === 'L';
        var hName = isHome ? tm.n : r[1], aName = isHome ? r[1] : tm.n;
        var hImg = isHome ? tmImg(tm) : findCrest(r[1]), aImg = isHome ? findCrest(r[1]) : tmImg(tm);
        var hG = isHome ? r[3] : r[4], aG = isHome ? r[4] : r[3];
        var resCls = r[3] > r[4] ? 'w' : (r[3] === r[4] ? 'd' : 'l');
        var myV = r[idxPair[0]], oppV = r[idxPair[1]];
        var hStat = isHome ? myV : oppV, aStat = isHome ? oppV : myV;
        return '<tr>' +
          '<td>' + lgCell + '</td>' +
          '<td><div class="ms-log-res">' +
            '<div class="ms-log-tm h"><span>' + esc(hName) + '</span>' + hImg + '</div>' +
            '<span class="ms-log-sc ' + resCls + '">' + hG + ' - ' + aG + '</span>' +
            '<div class="ms-log-tm a">' + aImg + '<span>' + esc(aName) + '</span></div>' +
          '</div></td>' +
          '<td class="ms-log-val">' + (hStat != null ? hStat : '-') + '<span>-</span>' + (aStat != null ? aStat : '-') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>'
        : '<p class="sub" style="margin:0;font-size:.8rem">Sin registros partido a partido aún para este filtro.</p>';
      return '<div class="ms-log-box"><div class="ms-log-hd"><span>Últimos ' + list.length + ' partidos de <b>' + esc(tm.n) + '</b></span>' + fltsHtml + '</div>' + body + '</div>';
    };

    var sumStack = function (label, unit, vH, vA, idxPair, statTitle) {
      var barH = '<div class="ms-sum-bar' + (state.teamSw === 'h' ? ' on' : '') + '" data-tsw="h"><div class="ms-sum-bar-l">' + tmImg(m.H) + '<span>' + esc(m.H.n) + '</span></div><span class="ms-sum-bar-r">' + (vH != null ? Number(vH).toFixed(1) + ' ' + unit : '') + (state.openStatLog === 'h' ? ' ⌄' : ' ›') + '</span></div>';
      var barA = '<div class="ms-sum-bar' + (state.teamSw === 'a' ? ' on' : '') + '" data-tsw="a"><div class="ms-sum-bar-l">' + tmImg(m.A) + '<span>' + esc(m.A.n) + '</span></div><span class="ms-sum-bar-r">' + (vA != null ? Number(vA).toFixed(1) + ' ' + unit : '') + (state.openStatLog === 'a' ? ' ⌄' : ' ›') + '</span></div>';
      return '<p class="ms-sec-ey">' + label + ' · <small style="font-weight:400;opacity:.75">toca un equipo para ver partido a partido</small></p><div class="ms-sum-stack">' +
        barH + (idxPair && state.openStatLog === 'h' ? renderStatLog(m.H, exH, idxPair, statTitle || sub) : '') +
        barA + (idxPair && state.openStatLog === 'a' ? renderStatLog(m.A, exA, idxPair, statTitle || sub) : '') +
      '</div>';
    };

    var curS = state.teamSw === 'h' ? sH : sA;
    var curEx = state.teamSw === 'h' ? exH : exA;

    if (sub === 'Remates') {
      var rEx = curEx && curEx.rem ? [
        ['Línea segura (80%)', curEx.rem.l80[0], curEx.rem.l80[1], curEx.rem.l80[2]],
        ['% partidos +10 remates', curEx.rem.p10[0] + '%', curEx.rem.p10[1] + '%', curEx.rem.p10[2] + '%'],
        ['% partidos +15 remates', curEx.rem.p15[0] + '%', curEx.rem.p15[1] + '%', curEx.rem.p15[2] + '%']
      ] : [];
      return sumStack('REMATES POR PARTIDO', 'rem/pdo', sH.s, sA.s, [5, 6]) +
        renderPoissonMatrix('ANÁLISIS HISTÓRICO · REMATES TOTALES', 'rem', m, curS.s, curS.sL, curS.sV, [8.5, 9.5, 10.5, 11.5, 12.5, 13.5, 14.5], rEx);
    }

    if (sub === 'Tiros al arco') {
      var accEx = curEx && curEx.rem && curEx.rem.acc ? [['Precisión al arco %', curEx.rem.acc[0] + '%', curEx.rem.acc[1] + '%', curEx.rem.acc[2] + '%']] : [];
      return sumStack('TIROS AL ARCO POR PARTIDO', 'arco/pdo', sH.st, sA.st, [7, 8]) +
        renderPoissonMatrix('ANÁLISIS HISTÓRICO · TIROS AL ARCO', 'arco', m, curS.st, curS.stL, curS.stV, [2.5, 3.5, 4.5, 5.5, 6.5], accEx);
    }

    if (sub === 'Corners') {
      var corCard = function (tm, s, ex) {
        var f1 = function (v) { return v != null ? Number(v).toFixed(1) : '—'; };
        var cpg = (s.c != null && s.g) ? (s.c / s.g).toFixed(1) : '—';
        var rows = [
          ['Córners a favor/pdo', f1(s.c), f1(s.cL), f1(s.cV)],
          ['Córners concedidos/pdo', f1(s.ca), f1(s.caL), f1(s.caV)],
          ['Total córners/pdo', s.c != null && s.ca != null ? f1(s.c + s.ca) : '—', s.cL != null && s.caL != null ? f1(s.cL + s.caL) : '—', s.cV != null && s.caV != null ? f1(s.cV + s.caV) : '—'],
          ['Córners por gol', cpg, '—', '—']
        ];
        if (ex && ex.cor) {
          rows.push(['Línea segura total (80%)', ex.cor.l80[0], ex.cor.l80[1], ex.cor.l80[2]]);
          rows.push(['% partidos +8 totales', ex.cor.p8[0] + '%', ex.cor.p8[1] + '%', ex.cor.p8[2] + '%']);
          rows.push(['% partidos +10 totales', ex.cor.p10[0] + '%', ex.cor.p10[1] + '%', ex.cor.p10[2] + '%']);
        }
        return '<div class="ms-card"><div class="ms-chd"><div class="ms-chd-l">' + tmImg(tm) + '<span>CÓRNERS · ' + esc(tm.n) + '</span></div><span class="ms-pj-pill">' + (s.pj || '-') + ' PJ</span></div>' +
          '<table class="ms-tbl"><thead><tr><th>MÉTRICA</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
            rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="ms-cell-hi">' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') +
          '</tbody></table></div>';
      };
      return sumStack('CÓRNERS POR PARTIDO', 'cór/pdo', sH.c, sA.c, [9, 10]) +
        '<p class="ms-sec-ey">ESTADÍSTICAS DE CÓRNERS POR EQUIPO</p>' +
        '<div class="ms-2col">' + corCard(m.H, sH, exH) + corCard(m.A, sA, exA) + '</div>';
    }

    if (sub === 'Faltas') {
      var fEx = curEx && curEx.fal ? [
        ['Línea segura (80%)', curEx.fal.l80[0], curEx.fal.l80[1], curEx.fal.l80[2]],
        ['% partidos +10 faltas', curEx.fal.p10[0] + '%', curEx.fal.p10[1] + '%', curEx.fal.p10[2] + '%'],
        ['% partidos +14 faltas', curEx.fal.p14[0] + '%', curEx.fal.p14[1] + '%', curEx.fal.p14[2] + '%']
      ] : [];
      return sumStack('FALTAS POR PARTIDO', 'fal/pdo', sH.fa, sA.fa, [11, 12]) +
        renderPoissonMatrix('FALTAS POR EQUIPO · FALTAS COMETIDAS', 'fal', m, curS.fa, curS.faL, curS.faV, [8.5, 9.5, 10.5, 11.5, 12.5, 13.5], fEx);
    }

    if (sub === 'Tarjetas') {
      var tEx = curEx && curEx.ama ? [
        ['Línea segura amarillas (80%)', curEx.ama.l80[0], curEx.ama.l80[1], curEx.ama.l80[2]],
        ['% partidos +2 propias', curEx.ama.p2[0] + '%', curEx.ama.p2[1] + '%', curEx.ama.p2[2] + '%'],
        ['% partidos +3 propias', curEx.ama.p3[0] + '%', curEx.ama.p3[1] + '%', curEx.ama.p3[2] + '%']
      ] : [];
      var redCard = curEx && curEx.roj
        ? '<div class="ms-card" style="margin-bottom:14px"><div class="ms-chd"><div class="ms-chd-l"><span>TARJETA ROJA · ' + esc((state.teamSw === 'h' ? m.H : m.A).n) + '</span></div>' + teamSwitcherHtml(m) + '</div>' +
            '<div style="padding:14px 16px"><p class="sub" style="margin:0 0 10px;font-size:.82rem">% de partidos donde hubo al menos 1 tarjeta roja:</p>' +
            '<div class="h2h-kpis" style="margin:0">' +
              '<div><b>' + curEx.roj.p1[0] + '%</b><small>General</small></div>' +
              '<div><b>' + curEx.roj.p1[1] + '%</b><small>Como Local</small></div>' +
              '<div><b>' + curEx.roj.p1[2] + '%</b><small>Como Visitante</small></div>' +
            '</div></div></div>'
        : '';
      var totT = (sH.t != null && sA.t != null && sH.tr != null && sA.tr != null) ? ((sH.tL || sH.t) + (sA.trV || sA.tr) + (sA.tV || sA.t) + (sH.trL || sH.tr)) / 2 : null;
      var totCard = totT != null ? '<div class="ms-card"><div class="ms-chd"><div class="ms-chd-l"><span>TOTAL TARJETAS DEL PARTIDO (PROYECCIÓN)</span></div><span class="ms-pj-pill">' + totT.toFixed(1) + ' tarj/pdo</span></div>' +
        '<table class="ms-tbl"><thead><tr><th>LÍNEA COMBINADA</th><th>PROB. ESTIMADA</th><th>LOCAL PROPIAS</th><th>VISITA PROPIAS</th></tr></thead><tbody>' +
          [1.5, 2.5, 3.5, 4.5].map(function (th) {
            var p = Math.round(poisGe(totT, Math.ceil(th)) * 100);
            return '<tr><td>Over ' + th.toFixed(1) + ' tarjetas</td><td' + cellCls(p, 65, 25) + '>' + p + '%</td><td>' + (sH.tL || sH.t).toFixed(1) + '</td><td>' + (sA.tV || sA.t).toFixed(1) + '</td></tr>';
          }).join('') +
        '</tbody></table></div>' : '';
      var refCard = (L && L.refs && L.refs.length) ? '<div class="ms-card" style="margin-top:14px"><div class="ms-chd"><div class="ms-chd-l"><span>ÁRBITROS DE LA LIGA · % AMARILLAS</span></div><span class="ms-pj-pill">' + L.refs.length + ' ÁRBITROS</span></div>' +
        '<table class="ms-tbl"><thead><tr><th>ÁRBITRO</th><th>PJ</th><th>AMAR./PDO</th><th>+2.5 AMAR.</th><th>+3.5 AMAR.</th></tr></thead><tbody>' +
          L.refs.slice(0, 8).map(function (rf) {
            return '<tr><td>' + esc(rf.n) + '</td><td>' + rf.pj + '</td><td class="ms-cell-hi">' + rf.y.toFixed(1) + '</td><td' + cellCls(rf.p3, 70, 35) + '>' + rf.p3 + '%</td><td>' + rf.p4 + '%</td></tr>';
          }).join('') +
        '</tbody></table></div>' : '';
      return sumStack('TARJETAS POR PARTIDO', 'tarj/pdo', sH.t, sA.t, [13, 14]) +
        renderPoissonMatrix('TARJETAS PROPIAS', 'tarj', m, curS.t, curS.tL, curS.tV, [0.5, 1.5, 2.5, 3.5], tEx) + redCard + totCard + refCard;
    }

    if (sub === 'Offsides') {
      if (sH.of == null && sA.of == null) return '';
      return sumStack('FUERAS DE JUEGO · POR PARTIDO', 'off/pdo', sH.of, sA.of, [15, 16]) +
        renderPoissonMatrix('OFFSIDES POR EQUIPO', 'off', m, curS.of, curS.of, curS.of, [0.5, 1.5, 2.5, 3.5], []);
    }
    return '';
  }

  /* ================== ✨ LO MÁS PROBABLE (TODAS LAS ESTADÍSTICAS CON % Y ¿POR QUÉ?) ================== */
  function buildMostProbable(L, m) {
    var S = L && L.stats ? L.stats : {}, sH = S[m.H.n] || {}, sA = S[m.A.n] || {};
    var exH = findExtra(state.lg, m.H.n), exA = findExtra(state.lg, m.A.n);
    var rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n);
    var stH = calcStats(getFinished(L, m.H.n, 15, null), m.H.n), stA = calcStats(getFinished(L, m.A.n, 15, null), m.A.n);
    var stHL = calcStats(getFinished(L, m.H.n, 10, 'h'), m.H.n), stAV = calcStats(getFinished(L, m.A.n, 10, 'a'), m.A.n);

    var gfH = stHL.gfp != null ? stHL.gfp : (sH.g != null ? sH.g : 1.35);
    var gaH = stHL.gap != null ? stHL.gap : (sH.gc != null ? sH.gc : 1.15);
    var gfA = stAV.gfp != null ? stAV.gfp : (sA.g != null ? sA.g : 1.15);
    var gaA = stAV.gap != null ? stAV.gap : (sA.gc != null ? sA.gc : 1.3);
    var lamH = Math.max(0.35, (gfH + gaA) / 2);
    var lamA = Math.max(0.30, (gfA + gaH) / 2);
    var lamTot = lamH + lamA;

    /* Probabilidades exactas 1X2 desde matriz Poisson 0..6 */
    var pHome = 0, pDraw = 0, pAway = 0;
    for (var i = 0; i <= 6; i++) {
      for (var j = 0; j <= 6; j++) {
        var pij = poisP(lamH, i) * poisP(lamA, j);
        if (i > j) pHome += pij; else if (i === j) pDraw += pij; else pAway += pij;
      }
    }
    var picks = [];

    /* 1. Resultado / Doble Oportunidad */
    var p1X = (pHome + pDraw) * 100, pX2 = (pAway + pDraw) * 100;
    var ppgH = rH && rH.pj ? rH.pts / rH.pj : 1.3, ppgA = rA && rA.pj ? rA.pts / rA.pj : 1.2;
    if (pHome * 100 >= 62 && ppgH >= ppgA + 0.45) {
      var pr1 = clampPct(pHome * 100 + 4);
      picks.push({
        cat: 'res', tag: 'RESULTADO 1X2', title: 'Victoria Local · ' + m.H.n, pct: pr1,
        why: m.H.n + ' llega claramente superior en casa (' + (rH ? '#' + rH.p + ', ' : '') + ppgH.toFixed(2) + ' pts/pdo) frente a ' + m.A.n + ' (' + ppgA.toFixed(2) + ' pts/pdo). Con proyección de ' + lamH.toFixed(2) + ' goles a favor vs ' + lamA.toFixed(2) + ' recibidos, domina el modelo de resultado.',
        proofs: [m.H.n + ' Local G: ' + (stHL.wPct != null ? stHL.wPct + '%' : '-'), 'xG Proy.: ' + lamH.toFixed(2) + ' vs ' + lamA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')]
      });
    } else if (pAway * 100 >= 60 && ppgA >= ppgH + 0.5) {
      var pr2 = clampPct(pAway * 100 + 4);
      picks.push({
        cat: 'res', tag: 'RESULTADO 1X2', title: 'Victoria Visitante · ' + m.A.n, pct: pr2,
        why: m.A.n + ' muestra mejor rendimiento general (' + ppgA.toFixed(2) + ' pts/pdo) y fuera de casa (' + (stAV.wPct != null ? stAV.wPct + '% victorias' : 'sólido') + '), superando en proyección goleadora (' + lamA.toFixed(2) + ' vs ' + lamH.toFixed(2) + ') a ' + m.H.n + '.',
        proofs: [m.A.n + ' Visita G: ' + (stAV.wPct != null ? stAV.wPct + '%' : '-'), 'xG Proy.: ' + lamH.toFixed(2) + ' vs ' + lamA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')]
      });
    } else if (p1X >= pX2) {
      var emp1X = stHL.dobPct != null ? (p1X * 0.65 + stHL.dobPct * 0.35) : p1X;
      picks.push({
        cat: 'res', tag: 'DOBLE OPORTUNIDAD', title: '1X · ' + m.H.n + ' gana o empata', pct: clampPct(emp1X),
        why: m.H.n + ' puntúa en el ' + (stHL.dobPct != null ? stHL.dobPct + '%' : 'la mayoría') + ' de sus partidos como local (' + stHL.w + 'G ' + stHL.d + 'E ' + stHL.l + 'P) y mantiene ventaja estadística frente a ' + m.A.n + ' de visita (' + (stAV.wPct != null ? stAV.wPct + '% victorias' : '-') + ').',
        proofs: ['Local no pierde: ' + (stHL.dobPct != null ? stHL.dobPct + '%' : '-'), 'Visita gana: ' + (stAV.wPct != null ? stAV.wPct + '%' : '-'), 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2)]
      });
    } else {
      var empX2 = stAV.dobPct != null ? (pX2 * 0.65 + stAV.dobPct * 0.35) : pX2;
      picks.push({
        cat: 'res', tag: 'DOBLE OPORTUNIDAD', title: 'X2 · ' + m.A.n + ' gana o empata', pct: clampPct(empX2),
        why: m.A.n + ' evita la derrota en el ' + (stAV.dobPct != null ? stAV.dobPct + '%' : 'buena parte') + ' de sus salidas (' + stAV.w + 'G ' + stAV.d + 'E ' + stAV.l + 'P) y promedia ' + ppgA.toFixed(2) + ' pts/pdo frente a ' + ppgH.toFixed(2) + ' de ' + m.H.n + '.',
        proofs: ['Visita no pierde: ' + (stAV.dobPct != null ? stAV.dobPct + '%' : '-'), 'Local gana: ' + (stHL.wPct != null ? stHL.wPct + '%' : '-'), 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2)]
      });
    }

    /* 2. Goles Totales */
    var pO15 = poisGe(lamTot, 2) * 100, pO25 = poisGe(lamTot, 3) * 100, pU35 = (1 - poisGe(lamTot, 4)) * 100;
    var histO25 = (sH.o25 != null && sA.o25 != null) ? (sH.o25 + sA.o25) / 2 : pO25;
    var blendO25 = pO25 * 0.55 + histO25 * 0.45;
    var histO15 = (stH.tO[1] != null && stA.tO[1] != null) ? (stH.tO[1] + stA.tO[1]) / 2 : pO15;
    var blendO15 = pO15 * 0.5 + histO15 * 0.5;
    if (blendO25 >= 62) {
      picks.push({
        cat: 'res', tag: 'GOLES TOTALES', title: 'Más de 2.5 goles en el partido', pct: clampPct(blendO25),
        why: 'La proyección esperada combinada es de ' + lamTot.toFixed(2) + ' goles totales. ' + m.H.n + ' supera 2.5 goles en ' + (sH.o25 != null ? sH.o25 + '%' : '-') + ' de sus juegos y ' + m.A.n + ' en ' + (sA.o25 != null ? sA.o25 + '%' : '-') + ', con tendencia clara a marcadores abiertos.',
        proofs: ['Goles esperados: ' + lamTot.toFixed(2), m.H.n + ' +2.5: ' + (sH.o25 != null ? sH.o25 + '%' : '-'), m.A.n + ' +2.5: ' + (sA.o25 != null ? sA.o25 + '%' : '-')]
      });
    } else if (blendO15 >= 72) {
      picks.push({
        cat: 'res', tag: 'GOLES TOTALES', title: 'Más de 1.5 goles en el partido', pct: clampPct(blendO15),
        why: 'Aunque el ritmo no asegura 3 goles, la proyección de ' + lamTot.toFixed(2) + ' goles combinados y el ' + Math.round(histO15) + '% histórico de partidos con 2 o más tantos hacen que +1.5 goles sea la línea más sólida.',
        proofs: ['Goles esperados: ' + lamTot.toFixed(2), 'Hist. +1.5 prom.: ' + Math.round(histO15) + '%', 'GF comb.: ' + (gfH + gfA).toFixed(2) + '/pdo']
      });
    } else {
      picks.push({
        cat: 'res', tag: 'GOLES TOTALES', title: 'Menos de 3.5 goles en el partido', pct: clampPct(pU35),
        why: 'Cruce de ritmo moderado con solo ' + lamTot.toFixed(2) + ' goles totales proyectados y baja frecuencia de partidos de 4+ tantos entre ambos equipos.',
        proofs: ['Goles esperados: ' + lamTot.toFixed(2), m.H.n + ' GC Local: ' + gaH.toFixed(2), m.A.n + ' GC Visita: ' + gaA.toFixed(2)]
      });
    }

    /* 3. Ambos Anotan (BTTS) */
    var pBtPois = poisGe(lamH, 1) * poisGe(lamA, 1) * 100;
    var histBt = (sH.bt != null && sA.bt != null) ? (sH.bt + sA.bt) / 2 : pBtPois;
    var blendBt = pBtPois * 0.5 + histBt * 0.5;
    if (blendBt >= 54) {
      picks.push({
        cat: 'res', tag: 'AMBOS MARCAN', title: 'Ambos equipos marcan · SÍ (BTTS)', pct: clampPct(blendBt),
        why: m.H.n + ' marca ' + gfH.toFixed(2) + ' goles/pdo de local (BTTS ' + (sH.bt != null ? sH.bt + '%' : '-') + ') y ' + m.A.n + ' anota ' + gfA.toFixed(2) + ' de visita (BTTS ' + (sA.bt != null ? sA.bt + '%' : '-') + '), con ambas defensas concediendo regularmente.',
        proofs: [m.H.n + ' BTTS: ' + (sH.bt != null ? sH.bt + '%' : '-'), m.A.n + ' BTTS: ' + (sA.bt != null ? sA.bt + '%' : '-'), 'Prob. Poisson: ' + Math.round(pBtPois) + '%']
      });
    } else {
      var noBt = 100 - blendBt;
      picks.push({
        cat: 'res', tag: 'AMBOS MARCAN', title: 'Ambos equipos marcan · NO', pct: clampPct(noBt),
        why: 'Al menos uno de los dos equipos suele quedarse sin anotar o mantener su valla invicta (BTTS histórico combinado de solo ' + Math.round(histBt) + '%).',
        proofs: ['BTTS comb.: ' + Math.round(histBt) + '%', m.H.n + ' CS: ' + (stH.csPct != null ? stH.csPct + '%' : '-'), m.A.n + ' CS: ' + (stA.csPct != null ? stA.csPct + '%' : '-')]
      });
    }

    /* 4. Equipo más probable en anotar */
    var pScH = poisGe(lamH, 1) * 100, pScA = poisGe(lamA, 1) * 100;
    var scHome = pScH >= pScA;
    var scTm = scHome ? m.H.n : m.A.n, scLam = scHome ? lamH : lamA, scPct = scHome ? pScH : pScA;
    var scRate = scHome ? (stHL.fO[0] != null ? stHL.fO[0] : stH.fO[0]) : (stAV.fO[0] != null ? stAV.fO[0] : stA.fO[0]);
    var blendSc = scRate != null ? (scPct * 0.5 + scRate * 0.5) : scPct;
    picks.push({
      cat: 'res', tag: 'GOL DE EQUIPO', title: 'Anota ' + scTm + ' (+0.5 goles)', pct: clampPct(blendSc),
      why: scTm + ' proyecta ' + scLam.toFixed(2) + ' goles esperados y anotó en el ' + (scRate != null ? scRate + '%' : 'la gran mayoría') + ' de sus encuentros ' + (scHome ? 'en casa' : 'de visita') + ', frente a un rival que concede ' + (scHome ? gaA : gaH).toFixed(2) + ' goles/pdo.',
      proofs: [scTm + ' marcó en: ' + (scRate != null ? scRate + '%' : '-'), 'xG equipo: ' + scLam.toFixed(2), 'Rival concede: ' + (scHome ? gaA : gaH).toFixed(2) + '/pdo']
    });

    /* 5. Goles 1er Tiempo (si hay datos reales en datos_jugadores.json) */
    if (exH && exA && exH.g1t && exA.g1t && exH.g1t[1] != null && exA.g1t[2] != null) {
      var l1t = (exH.g1t[1] + exA.g1t[2]) * 1.15;
      var p1t = poisGe(l1t, 1) * 100;
      var over1t = p1t >= 56;
      picks.push({
        cat: 'res', tag: '1ER TIEMPO', title: over1t ? 'Al menos 1 gol en el 1er Tiempo (+0.5 1T)' : 'Menos de 1.5 goles en el 1er Tiempo',
        pct: clampPct(over1t ? p1t : (1 - poisGe(l1t, 2)) * 100),
        why: m.H.n + ' promedia ' + exH.g1t[1] + ' goles en el 1T jugando en casa y ' + m.A.n + ' ' + exA.g1t[2] + ' en el 1T de visita (proyección de ' + l1t.toFixed(2) + ' goles antes del descanso).',
        proofs: [m.H.n + ' 1T Local: ' + exH.g1t[1], m.A.n + ' 1T Visita: ' + exA.g1t[2], '2T prom. comb.: ' + ((exH.g2t[1] || 0) + (exA.g2t[2] || 0)).toFixed(1)]
      });
    }

    var lgMean = function (key) {
      var arr = Object.keys(S).map(function (k) { return S[k][key]; }).filter(function (v) { return v != null && isFinite(v); });
      return arr.length ? arr.reduce(function (a, b) { return a + b; }, 0) / arr.length : null;
    };
    var isBigH = !!(rH && rH.p <= 6), isBigA = !!(rA && rA.p <= 6);
    var adjPair = function (vH, vA, cH, cA, lgDef, penBig) {
      var fH = lgDef && cA != null ? Math.max(0.75, Math.min(1.28, cA / lgDef)) : 1;
      var fA = lgDef && cH != null ? Math.max(0.75, Math.min(1.28, cH / lgDef)) : 1;
      if (isBigA && !isBigH) fH *= (penBig || 0.90);
      if (isBigH && !isBigA) fA *= (penBig || 0.90);
      return { h: vH * fH, a: vA * fA, note: (isBigA && !isBigH) ? (m.H.n + ' baja por enfrentar a un grande (' + m.A.n + ' Top ' + rA.p + ')') : ((isBigH && !isBigA) ? (m.A.n + ' baja por enfrentar a un grande (' + m.H.n + ' Top ' + rH.p + ')') : '') };
    };

    var rankTxt = function (key, teamName, label) {
      var r = rankMetric(L, function (s) { return s[key]; }, teamName);
      return r ? (label + ' #' + r.rank + '° (' + r.v.toFixed(1) + ')') : null;
    };

    /* 6. Remates Totales (ajustado por rival / equipo grande + ranking de liga) */
    if (sH.s != null && sA.s != null) {
      var rHL = sH.sL != null ? sH.sL : sH.s, rAV = sA.sV != null ? sA.sV : sA.s;
      var raHL = sH.saL != null ? sH.saL : sH.sa, raAV = sA.saV != null ? sA.saV : sA.sa;
      var rkSH = rankMetric(L, function (s) { return s.sL != null ? s.sL : s.s; }, m.H.n);
      var rkSaA = rankMetric(L, function (s) { return s.saV != null ? s.saV : s.sa; }, m.A.n);
      var adjS = adjPair(rHL, rAV, raHL, raAV, lgMean('sa'), 0.88);
      var expS = adjS.h + adjS.a;
      var lineS = Math.max(15.5, Math.floor(expS - 3.5) + 0.5);
      var pS = poisGe(expS, Math.ceil(lineS)) * 100;
      var safeH = exH && exH.rem ? exH.rem.l80[1] : null;
      var rkNoteS = (rkSH && rkSaA) ? (' En la liga: ' + m.H.n + ' es #' + rkSH.rank + '° rematando de local y ' + m.A.n + ' es #' + rkSaA.rank + '° concediendo remates de visita.') : '';
      picks.push({
        cat: 'rem', tag: 'REMATES TOTALES', title: 'Más de ' + lineS.toFixed(1) + ' remates totales en el partido', pct: clampPct(pS),
        why: 'Proyección ajustada por rival de ' + expS.toFixed(1) + ' remates (' + adjS.h.toFixed(1) + ' ' + m.H.n + ' + ' + adjS.a.toFixed(1) + ' ' + m.A.n + ').' + rkNoteS + (adjS.note ? ' ' + adjS.note + '.' : '') + (safeH != null ? ' Piso 80% local: ' + safeH + '+.' : ''),
        proofs: [rankTxt('sL', m.H.n, m.H.n + ' L') || (m.H.n + ' est.: ' + adjS.h.toFixed(1)), rankTxt('saV', m.A.n, m.A.n + ' conc V') || (m.A.n + ' est.: ' + adjS.a.toFixed(1)), 'Proy.: ' + expS.toFixed(1) + ' rem']
      });
    }

    /* 7. Tiros al Arco (ajustado por rival + ranking de liga) */
    if (sH.st != null && sA.st != null) {
      var stHLv = sH.stL != null ? sH.stL : sH.st, stAVv = sA.stV != null ? sA.stV : sA.st;
      var staHLv = sH.staL != null ? sH.staL : sH.sta, staAVv = sA.staV != null ? sA.staV : sA.sta;
      var rkStH = rankMetric(L, function (s) { return s.stL != null ? s.stL : s.st; }, m.H.n);
      var rkStaA = rankMetric(L, function (s) { return s.staV != null ? s.staV : s.sta; }, m.A.n);
      var adjSt = adjPair(stHLv, stAVv, staHLv, staAVv, lgMean('sta'), 0.88);
      var expSt = adjSt.h + adjSt.a;
      var lineSt = Math.max(4.5, Math.floor(expSt - 1.8) + 0.5);
      var pSt = poisGe(expSt, Math.ceil(lineSt)) * 100;
      var rkNoteSt = (rkStH && rkStaA) ? (' ' + m.H.n + ' es #' + rkStH.rank + '° al arco en casa y ' + m.A.n + ' es #' + rkStaA.rank + '° concediendo tiros al arco de visita.') : '';
      picks.push({
        cat: 'rem', tag: 'TIROS AL ARCO', title: 'Más de ' + lineSt.toFixed(1) + ' tiros al arco totales', pct: clampPct(pSt),
        why: 'Se proyectan ' + expSt.toFixed(1) + ' disparos al arco ajustados a la defensa rival (' + adjSt.h.toFixed(1) + ' + ' + adjSt.a.toFixed(1) + ').' + rkNoteSt + (adjSt.note ? ' ' + adjSt.note + '.' : ''),
        proofs: [rankTxt('stL', m.H.n, m.H.n + ' L') || (m.H.n + ' est.: ' + adjSt.h.toFixed(1)), rankTxt('staV', m.A.n, m.A.n + ' conc V') || (m.A.n + ' est.: ' + adjSt.a.toFixed(1)), 'Proy.: ' + expSt.toFixed(1) + ' arco']
      });
    }

    /* 8. Córners (ajustado por rival + ranking de liga) */
    if (sH.c != null && sA.c != null) {
      var cHL = sH.cL != null ? sH.cL : sH.c, cAV = sA.cV != null ? sA.cV : sA.c;
      var caHL = sH.caL != null ? sH.caL : sH.ca, caAV = sA.caV != null ? sA.caV : sA.ca;
      var rkCH = rankMetric(L, function (s) { return s.cL != null ? s.cL : s.c; }, m.H.n);
      var rkCaA = rankMetric(L, function (s) { return s.caV != null ? s.caV : s.ca; }, m.A.n);
      var adjC = adjPair(cHL, cAV, caHL, caAV, lgMean('ca'), 0.90);
      var expC = adjC.h + adjC.a;
      var lineC = expC >= 10.6 ? 8.5 : (expC >= 9.0 ? 7.5 : 6.5);
      var pC = poisGe(expC, Math.ceil(lineC)) * 100;
      var histP8 = (exH && exA && exH.cor && exA.cor && exH.cor.p8[1] != null && exA.cor.p8[2] != null) ? (exH.cor.p8[1] + exA.cor.p8[2]) / 2 : null;
      var blendC = (lineC === 7.5 && histP8 != null) ? (pC * 0.5 + histP8 * 0.5) : pC;
      var rkNoteC = (rkCH && rkCaA) ? (' ' + m.H.n + ' es #' + rkCH.rank + '° en córners de local y ' + m.A.n + ' es #' + rkCaA.rank + '° concediendo córners de visita.') : '';
      picks.push({
        cat: 'rem', tag: 'CÓRNERS', title: 'Más de ' + lineC.toFixed(1) + ' córners totales', pct: clampPct(blendC),
        why: 'Proyección ajustada por rival de ' + expC.toFixed(1) + ' córners totales (' + adjC.h.toFixed(1) + ' ' + m.H.n + ' + ' + adjC.a.toFixed(1) + ' ' + m.A.n + ').' + rkNoteC + (adjC.note ? ' ' + adjC.note + '.' : '') + (histP8 != null ? ' Ambos superan +8 córners en el ' + Math.round(histP8) + '% promedio.' : ''),
        proofs: [rankTxt('cL', m.H.n, m.H.n + ' L') || (m.H.n + ' est.: ' + adjC.h.toFixed(1)), rankTxt('caV', m.A.n, m.A.n + ' conc V') || (m.A.n + ' est.: ' + adjC.a.toFixed(1)), 'Proy.: ' + expC.toFixed(1) + ' córn.']
      });
    }

    /* 9. Tarjetas + % Amarillas y Árbitros de la Liga */
    if (sH.t != null && sA.t != null) {
      var tHL = sH.tL != null ? sH.tL : sH.t, tAV = sA.tV != null ? sA.tV : sA.t;
      var trHL = sH.trL != null ? sH.trL : sH.tr, trAV = sA.trV != null ? sA.trV : sA.tr;
      var expT = ((tHL + (trAV || tHL)) + (tAV + (trHL || tAV))) / 2;
      var refNote = '', refAvgY = null, refP3 = null;
      if (L && L.refs && L.refs.length) {
        refAvgY = L.refs.reduce(function (a, x) { return a + x.y; }, 0) / L.refs.length;
        refP3 = Math.round(L.refs.reduce(function (a, x) { return a + x.p3; }, 0) / L.refs.length);
        var topRef = L.refs[0];
        refNote = ' Árbitros de la liga promedian ' + refAvgY.toFixed(1) + ' amarillas/pdo (' + refP3 + '% con +2.5 amarillas; máx: ' + topRef.n + ' con ' + topRef.y.toFixed(1) + ' y ' + topRef.p3 + '% +2.5).';
        expT = expT * 0.75 + refAvgY * 0.25;
      }
      var lineT = expT >= 4.7 ? 3.5 : (expT >= 3.5 ? 2.5 : 1.5);
      var pT = poisGe(expT, Math.ceil(lineT)) * 100;
      var amaPct25 = Math.round(poisGe(expT, 3) * 100), amaPct35 = Math.round(poisGe(expT, 4) * 100);
      var p2H = exH && exH.ama ? exH.ama.p2[1] : null, p2A = exA && exA.ama ? exA.ama.p2[2] : null;
      picks.push({
        cat: 'tar', tag: 'TARJETAS · AMARILLAS', title: 'Más de ' + lineT.toFixed(1) + ' tarjetas (' + amaPct25 + '% +2.5 amar.)', pct: clampPct(pT),
        why: 'Proyección de ' + expT.toFixed(1) + ' tarjetas (' + amaPct25 + '% prob. +2.5 · ' + amaPct35 + '% prob. +3.5).' + (p2H != null && p2A != null ? ' ' + m.H.n + ' ve 2+ amarillas en el ' + p2H + '% en casa y ' + m.A.n + ' en el ' + p2A + '% de visita.' : '') + refNote,
        proofs: ['+2.5 Tarj: ' + amaPct25 + '%', '+3.5 Tarj: ' + amaPct35 + '%', refP3 != null ? 'Árbitros +2.5: ' + refP3 + '%' : ('Proy.: ' + expT.toFixed(1) + ' tarj')]
      });
    }

    /* 10. Faltas */
    if (sH.fa != null && sA.fa != null) {
      var fHL = sH.faL != null ? sH.faL : sH.fa, fAV = sA.faV != null ? sA.faV : sA.fa;
      var expF = fHL + fAV;
      var lineF = Math.max(15.5, Math.floor(expF - 3.5) + 0.5);
      var pF = poisGe(expF, Math.ceil(lineF)) * 100;
      picks.push({
        cat: 'tar', tag: 'FALTAS', title: 'Más de ' + lineF.toFixed(1) + ' faltas totales', pct: clampPct(pF),
        why: m.H.n + ' comete ' + fHL.toFixed(1) + ' faltas/pdo jugando en casa y ' + m.A.n + ' ' + fAV.toFixed(1) + ' de visita, proyectando un total combinado de ' + expF.toFixed(1) + ' infracciones.',
        proofs: ['Proyección: ' + expF.toFixed(1) + ' faltas', m.H.n + ' Local: ' + fHL.toFixed(1), m.A.n + ' Visita: ' + fAV.toFixed(1)]
      });
    }

    /* 11. Jugador Más Probable (desde datos_jugadores.json) */
    var jps = getMatchPlayers(m);
    if (jps.length) {
      var bestJ = null;
      jps.forEach(function (p) {
        if (p.pj < 4 || p.miss || !p.m || !p.m.length) return;
        var win = p.m.slice(-10);
        [
          { lbl: '1+ tiro al arco', idx: 3, line: 1 },
          { lbl: '2+ remates totales', idx: 2, line: 2 },
          { lbl: '1+ falta recibida', idx: 5, line: 1 }
        ].forEach(function (pr) {
          var hits = win.filter(function (row) { return row[pr.idx] >= pr.line; }).length;
          var pct = Math.round(100 * hits / win.length);
          var avg = (win.reduce(function (a, row) { return a + row[pr.idx]; }, 0) / win.length).toFixed(1);
          var racha = 0; for (var k = win.length - 1; k >= 0 && win[k][pr.idx] >= pr.line; k--) racha++;
          var score = pct + racha * 2 + (pr.idx === 3 ? 6 : 0);
          if (pct >= 65 && (!bestJ || score > bestJ.score)) {
            bestJ = { p: p, pr: pr, hits: hits, n: win.length, pct: pct, avg: avg, racha: racha, score: score };
          }
        });
      });
      if (bestJ) {
        picks.push({
          cat: 'jug', tag: 'JUGADOR DESTACADO', title: bestJ.p.n + ' (' + bestJ.p.t + ') · ' + bestJ.pr.lbl, pct: clampPct(bestJ.pct),
          why: bestJ.p.n + ' (' + bestJ.p.p + ') cumplió "' + bestJ.pr.lbl + '" en ' + bestJ.hits + ' de sus últimos ' + bestJ.n + ' partidos (' + bestJ.pct + '%), promediando ' + bestJ.avg + '/pdo' + (bestJ.racha >= 2 ? ' con una racha activa de ' + bestJ.racha + ' juegos seguidos.' : '.'),
          proofs: ['Aciertos: ' + bestJ.hits + '/' + bestJ.n, 'Promedio: ' + bestJ.avg + '/pdo', bestJ.racha ? ('Racha: 🔥 ' + bestJ.racha) : (bestJ.p.pj + ' PJ')]
        });
      }
    }

    picks.sort(function (a, b) { return b.pct - a.pct; });
    return picks;
  }

  function renderLoMasProbable(L, m) {
    var all = buildMostProbable(L, m);
    if (!all.length) return '';
    var top = all[0];
    var fairTop = (100 / top.pct).toFixed(2);
    var circ = 2 * Math.PI * 36;
    var dash = circ - (top.pct / 100) * circ;

    var cats = [
      ['all', 'Todas (' + all.length + ')'],
      ['hi', 'Alta 75%+ (' + all.filter(function (x) { return x.pct >= 75; }).length + ')'],
      ['res', 'Resultado y Goles'],
      ['rem', 'Remates y Córners'],
      ['tar', 'Tarjetas y Faltas'],
      ['jug', 'Jugadores']
    ];

    var list = all.filter(function (x) {
      if (state.probCat === 'all') return true;
      if (state.probCat === 'hi') return x.pct >= 75;
      return x.cat === state.probCat;
    });

    return '' +
      '<div class="mp-spot">' +
        '<div class="mp-ring"><svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="36" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="7"/><circle cx="44" cy="44" r="36" fill="none" stroke="#30d158" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + dash.toFixed(1) + '"/></svg><div class="mp-ring-txt"><b>' + top.pct + '%</b><small>PROB.</small></div></div>' +
        '<div>' +
          '<span class="mp-spot-ey">✨ PICK ESTADÍSTICO #1 · ' + esc(top.tag) + ' · CUOTA JUSTA ' + fairTop + '</span>' +
          '<h3>' + esc(top.title) + '</h3>' +
          '<p>' + esc(top.why) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="mp-filters">' +
        cats.map(function (c) {
          return '<button type="button" data-mpcat="' + c[0] + '"' + (state.probCat === c[0] ? ' class="on"' : '') + '>' + esc(c[1]) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="mp-list">' +
        (list.map(function (pk, idx) {
          var tier = pk.pct >= 75 ? 'hi' : (pk.pct >= 64 ? 'md' : 'lo');
          var fair = (100 / pk.pct).toFixed(2);
          return '<article class="mp-card">' +
            '<div class="mp-ctop">' +
              '<div><span class="mp-cat">#' + (idx + 1) + ' · ' + esc(pk.tag) + '</span><h4>' + esc(pk.title) + '</h4></div>' +
              '<div class="mp-pct-box"><span class="mp-pct ' + tier + '">' + pk.pct + '%</span><span class="mp-fair">Cuota justa ' + fair + '</span></div>' +
            '</div>' +
            '<div class="mp-bar"><i class="' + tier + '" style="width:' + pk.pct + '%"></i></div>' +
            '<div class="mp-why">' +
              '<div class="mp-why-lbl">💡 ¿Por qué es lo más probable?</div>' +
              '<p>' + esc(pk.why) + '</p>' +
              '<div class="mp-proofs">' + pk.proofs.map(function (pr) { return '<span>' + esc(pr) + '</span>'; }).join('') + '</div>' +
            '</div>' +
          '</article>';
        }).join('') || '<div class="box"><p class="sub" style="margin:0">No hay picks en esta categoría para este partido.</p></div>') +
      '</div>' +
      '<p class="ta-foot" style="margin-top:14px">Modelo transparente basado en datos reales (Poisson + promedios local/visita + boxscores). Los porcentajes históricos no garantizan resultados futuros.</p>';
  }

  /* ================== OTRAS PESTAÑAS DEL PARTIDO ================== */
  function getMatchPlayers(m) {
    var jLg = window.PMJ && window.PMJ.ligas && window.PMJ.ligas[state.lg];
    if (!jLg || !jLg.jugadores) return [];
    return jLg.jugadores.filter(function (p) { return p.t === m.H.n || p.t === m.A.n; });
  }

  function renderResumen(L, m) {
    var rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n);
    var stH = calcStats(getFinished(L, m.H.n, 5, null), m.H.n), stA = calcStats(getFinished(L, m.A.n, 5, null), m.A.n);
    var winner = m.h > m.a ? (m.H.n + ' se llevó la victoria en casa') : m.a > m.h ? (m.A.n + ' sumó los tres puntos de visitante') : 'Empate en el marcador final';
    var tot = m.h != null && m.a != null ? (m.h + m.a) : 0;
    return '<div class="box"><h3>Resumen PickMax <span class="pill">FINALIZADO</span></h3>' +
      '<p class="sub" style="margin:0 0 12px"><b>' + esc(winner) + '</b> con marcador final de <b>' + m.h + ' – ' + m.a + '</b> en la Jornada ' + m.md + ' de ' + esc((LEAGUES[state.lg] || {}).n || state.lg) + '.</p>' +
      '<div class="kpi8" style="margin-bottom:0">' +
        '<div><small>Total de goles</small><b>' + tot + '</b></div>' +
        '<div><small>Ambos marcan</small><b>' + (m.h > 0 && m.a > 0 ? 'SÍ' : 'NO') + '</b></div>' +
        '<div><small>Over 2.5 goles</small><b>' + (tot > 2 ? 'SÍ' : 'NO') + '</b></div>' +
        '<div><small>Posiciones</small><b>' + (rH ? '#' + rH.p : '-') + ' vs ' + (rA ? '#' + rA.p : '-') + '</b></div>' +
      '</div></div>' +
      '<div class="pm-m-grid">' +
        '<div class="box"><h3>' + tmImg(m.H) + esc(m.H.n) + ' · Últimos 5</h3><div class="pm-h-form" style="justify-content:flex-start">' + stH.badges.map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('') + '</div>' + (stH.gfp != null ? '<p class="ta-foot">' + stH.gfp.toFixed(2) + ' GF/pdo · ' + stH.gap.toFixed(2) + ' GC/pdo.</p>' : '') + '</div>' +
        '<div class="box"><h3>' + tmImg(m.A) + esc(m.A.n) + ' · Últimos 5</h3><div class="pm-h-form" style="justify-content:flex-start">' + stA.badges.map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('') + '</div>' + (stA.gfp != null ? '<p class="ta-foot">' + stA.gfp.toFixed(2) + ' GF/pdo · ' + stA.gap.toFixed(2) + ' GC/pdo.</p>' : '') + '</div>' +
      '</div>' + '<div style="margin-top:14px">' + renderH2H(L, m) + '</div>';
  }

  function rankMetric(L, fn, teamName) {
    if (!L || !L.stats) return null;
    var arr = Object.keys(L.stats).map(function (k) { return { k: k, v: fn(L.stats[k]) }; })
      .filter(function (x) { return x.v != null && isFinite(x.v); })
      .sort(function (a, b) { return b.v - a.v; });
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].k === teamName) return { rank: i + 1, total: arr.length, v: arr[i].v };
    }
    return null;
  }

  function streakCount(ms, teamName, pred) {
    var c = 0;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i], isH = m.H.n === teamName, gf = isH ? m.h : m.a, ga = isH ? m.a : m.h;
      if (pred(gf, ga, isH)) c++; else break;
    }
    return c;
  }

  function renderRachas(L, m) {
    var S = L && L.stats ? L.stats : {}, sH = S[m.H.n] || {}, sA = S[m.A.n] || {};
    var eH = findExtra(state.lg, m.H.n), eA = findExtra(state.lg, m.A.n);
    var cards = [];

    function addCard(ico, tags, title, desc, subTab, hot) {
      cards.push({ ico: ico, tags: tags, title: title, desc: desc, subTab: subTab, hot: !!hot });
    }

    /* 1. Cruces destacados en Remates, Tiros al Arco, Córners, Tarjetas y Faltas (Local vs Visita en la liga) */
    var rShH = rankMetric(L, function (s) { return s.sL != null ? s.sL : s.s; }, m.H.n);
    var rShA = rankMetric(L, function (s) { return s.sV != null ? s.sV : s.s; }, m.A.n);
    if (rShH && rShA && rShH.rank <= 6 && rShA.rank <= 6) {
      addCard('📊', ['DATO', 'LIGA', 'CRUCE'],
        'Partido de alto volumen — ambos en el top de remates en su condición',
        m.H.n + ' es top ' + rShH.rank + '° en remates de LOCAL (' + rShH.v.toFixed(1) + ' rem/p en casa) y ' + m.A.n + ' es top ' + rShA.rank + '° de VISITA (' + rShA.v.toFixed(1) + ' rem/p fuera). Alto volumen de remates esperado.',
        'Remates');
    }

    var rVolH = rankMetric(L, function (s) { return s.sL != null && s.saL != null ? s.sL + s.saL : null; }, m.H.n);
    var rVolA = rankMetric(L, function (s) { return s.sV != null && s.saV != null ? s.sV + s.saV : null; }, m.A.n);
    if (rVolH && rVolH.rank <= 5) {
      addCard('🔥', ['DATO', 'LIGA', 'LOCAL'],
        'Partidos de ' + m.H.n + ' en casa son de alto volumen',
        'Los partidos de ' + m.H.n + ' como local promedian ' + rVolH.v.toFixed(1) + ' remates totales (propios + rival), top ' + rVolH.rank + '° de la liga en volumen de local.',
        'Remates');
    } else if (rVolA && rVolA.rank <= 5) {
      addCard('🔥', ['DATO', 'LIGA', 'VISITA'],
        'Partidos de ' + m.A.n + ' fuera son de alto volumen',
        'Los partidos de ' + m.A.n + ' de visita promedian ' + rVolA.v.toFixed(1) + ' remates totales (propios + rival), top ' + rVolA.rank + '° de la liga.',
        'Remates');
    }

    var rStH = rankMetric(L, function (s) { return s.stL != null ? s.stL : s.st; }, m.H.n);
    var rStA = rankMetric(L, function (s) { return s.stV != null ? s.stV : s.st; }, m.A.n);
    if (rStH && rStH.rank <= 5) {
      addCard('🎯', ['DATO', 'LIGA', 'LOCAL'],
        m.H.n + ' destaca en tiros al arco en casa (top ' + rStH.rank + '°)',
        m.H.n + ' promedia ' + rStH.v.toFixed(1) + ' tiros al arco por partido como local.' + (sA.staV != null ? ' ' + m.A.n + ' concede ' + sA.staV.toFixed(1) + ' al arco de visita.' : ''),
        'Tiros al arco');
    } else if (rStA && rStA.rank <= 5) {
      addCard('🎯', ['DATO', 'LIGA', 'VISITA'],
        m.A.n + ' genera peligro al arco de visita (top ' + rStA.rank + '°)',
        m.A.n + ' promedia ' + rStA.v.toFixed(1) + ' tiros al arco por partido fuera de casa.',
        'Tiros al arco');
    }

    var rCorH = rankMetric(L, function (s) { return s.cL != null ? s.cL : s.c; }, m.H.n);
    var rCorA = rankMetric(L, function (s) { return s.cV != null ? s.cV : s.c; }, m.A.n);
    if (rCorH && rCorA && rCorH.rank <= 6 && rCorA.rank <= 6) {
      addCard('🚩', ['DATO', 'LIGA', 'CRUCE'],
        'Cruce muy favorable para córners — ambos en el top de la liga',
        m.H.n + ' es top ' + rCorH.rank + '° en córners de local (' + rCorH.v.toFixed(1) + '/p) y ' + m.A.n + ' es top ' + rCorA.rank + '° de visita (' + rCorA.v.toFixed(1) + '/p).',
        'Corners');
    } else if (rCorH && rCorH.rank <= 5) {
      addCard('🚩', ['DATO', 'LIGA', 'LOCAL'],
        m.H.n + ' lidera en córners jugando de local (top ' + rCorH.rank + '°)',
        'Promedia ' + rCorH.v.toFixed(1) + ' córners a favor en casa frente a ' + (sA.caV != null ? sA.caV.toFixed(1) + ' concedidos por ' + m.A.n + ' de visita.' : 'la media de la liga.'),
        'Corners');
    } else if (rCorA && rCorA.rank <= 5) {
      addCard('🚩', ['DATO', 'LIGA', 'VISITA'],
        m.A.n + ' saca muchos córners de visita (top ' + rCorA.rank + '°)',
        m.A.n + ' promedia ' + rCorA.v.toFixed(1) + ' córners propios por salida.',
        'Corners');
    }

    var rTarH = rankMetric(L, function (s) { return s.tL != null ? s.tL : s.t; }, m.H.n);
    var rTarA = rankMetric(L, function (s) { return s.tV != null ? s.tV : s.t; }, m.A.n);
    if ((rTarH && rTarH.rank <= 5) || (rTarA && rTarA.rank <= 5)) {
      var whoT = (!rTarA || (rTarH && rTarH.rank <= rTarA.rank)) ? { n: m.H.n, r: rTarH, c: 'LOCAL' } : { n: m.A.n, r: rTarA, c: 'VISITA' };
      addCard('🟨', ['DATO', 'LIGA', whoT.c],
        whoT.n + ' está entre los equipos más amonestados (top ' + whoT.r.rank + '°)',
        whoT.n + ' promedia ' + whoT.r.v.toFixed(1) + ' tarjetas propias por partido en condición de ' + whoT.c.toLowerCase() + '.',
        'Tarjetas', true);
    }

    var rFalH = rankMetric(L, function (s) { return s.faL != null ? s.faL : s.fa; }, m.H.n);
    var rFalA = rankMetric(L, function (s) { return s.faV != null ? s.faV : s.fa; }, m.A.n);
    if ((rFalH && rFalH.rank <= 5) || (rFalA && rFalA.rank <= 5)) {
      var whoF = (!rFalA || (rFalH && rFalH.rank <= rFalA.rank)) ? { n: m.H.n, r: rFalH, c: 'LOCAL' } : { n: m.A.n, r: rFalA, c: 'VISITA' };
      addCard('⚖️', ['DATO', 'LIGA', whoF.c],
        whoF.n + ' comete muchas faltas (top ' + whoF.r.rank + '° de ' + whoF.c.toLowerCase() + ')',
        'Promedia ' + whoF.r.v.toFixed(1) + ' faltas cometidas por partido jugando de ' + whoF.c.toLowerCase() + '.',
        'Faltas', true);
    }

    /* 2. Pisos históricos y líneas seguras desde datos_jugadores.json */
    if (eH && eH.rem && eH.rem.p10[1] >= 80) {
      addCard('📐', ['DATO', 'LIGA', 'LOCAL'],
        m.H.n + ' sostiene piso alto de remates en casa (' + eH.rem.p10[1] + '%)',
        'En ' + (eH.pj ? eH.pj[1] : 'sus') + ' partidos de local esta temporada, ' + m.H.n + ' superó 10+ remates el ' + eH.rem.p10[1] + '% de las veces (línea segura 80%: ' + eH.rem.l80[1] + '+ remates).',
        'Remates');
    }
    if (eA && eA.rem && eA.rem.p10[2] >= 80) {
      addCard('📐', ['DATO', 'LIGA', 'VISITA'],
        m.A.n + ' mantiene piso alto de remates de visita (' + eA.rem.p10[2] + '%)',
        'En ' + (eA.pj ? eA.pj[2] : 'sus') + ' salidas esta temporada, ' + m.A.n + ' superó 10+ remates el ' + eA.rem.p10[2] + '% de las veces (línea segura 80%: ' + eA.rem.l80[2] + '+ remates).',
        'Remates');
    }
    if (eH && eH.cor && eH.cor.p8[1] >= 75) {
      addCard('📐', ['DATO', 'LIGA', 'LOCAL'],
        'Piso de +7.5 córners totales en casa de ' + m.H.n + ' (' + eH.cor.p8[1] + '%)',
        'En el ' + eH.cor.p8[1] + '% de sus partidos de local hubo 8 o más córners totales (línea segura 80%: ' + eH.cor.l80[1] + '+ córners).',
        'Corners');
    }
    if (eA && eA.cor && eA.cor.p8[2] >= 75) {
      addCard('📐', ['DATO', 'LIGA', 'VISITA'],
        'Piso de +7.5 córners totales en salidas de ' + m.A.n + ' (' + eA.cor.p8[2] + '%)',
        'En el ' + eA.cor.p8[2] + '% de sus partidos como visitante se superaron los 7.5 córners totales (línea segura 80%: ' + eA.cor.l80[2] + '+ córners).',
        'Corners');
    }

    var rO25H = rankMetric(L, function (s) { return s.o25; }, m.H.n);
    var rO25A = rankMetric(L, function (s) { return s.o25; }, m.A.n);
    if ((rO25H && rO25H.rank <= 5) || (rO25A && rO25A.rank <= 5)) {
      var whoO = (!rO25A || (rO25H && rO25H.rank <= rO25A.rank)) ? { n: m.H.n, r: rO25H } : { n: m.A.n, r: rO25A };
      addCard('⚽', ['DATO', 'LIGA'],
        whoO.n + ' en el top ' + whoO.r.rank + '° de partidos con +2.5 goles',
        whoO.n + ' registra ' + whoO.r.v + '% de partidos con Over 2.5 goles en la temporada.',
        'Goles');
    }

    /* 3. Rachas activas de ambos equipos */
    function buildTeamStreaks(teamName, isHome) {
      var allMs = getFinished(L, teamName, 12, null);
      var condMs = getFinished(L, teamName, 8, isHome ? 'h' : 'a');
      var f5 = calcStats(allMs.slice(0, 5), teamName);
      var list = [];
      var wS = streakCount(allMs, teamName, function (gf, ga) { return gf > ga; });
      var uS = streakCount(allMs, teamName, function (gf, ga) { return gf >= ga; });
      var uCond = streakCount(condMs, teamName, function (gf, ga) { return gf >= ga; });
      var gS = streakCount(allMs, teamName, function (gf) { return gf > 0; });
      var o25S = streakCount(allMs, teamName, function (gf, ga) { return gf + ga >= 3; });
      var o15S = streakCount(allMs, teamName, function (gf, ga) { return gf + ga >= 2; });
      var btS = streakCount(allMs, teamName, function (gf, ga) { return gf > 0 && ga > 0; });
      var csS = streakCount(allMs, teamName, function (gf, ga) { return ga === 0; });
      if (wS >= 2) list.push('🔥 <b>' + wS + ' victorias seguidas</b> en la liga');
      else if (uS >= 3) list.push('🛡️ <b>' + uS + ' partidos seguidos sin perder</b>');
      if (uCond >= 3) list.push((isHome ? '🏠 ' : '✈️ ') + '<b>' + uCond + ' seguidos sin perder</b> ' + (isHome ? 'como local' : 'como visitante'));
      if (gS >= 3) list.push('⚽ Marcando gol en <b>' + gS + ' partidos consecutivos</b>');
      if (o25S >= 3) list.push('📈 <b>' + o25S + ' partidos seguidos</b> con Over 2.5 goles');
      else if (o15S >= 4) list.push('📊 <b>' + o15S + ' partidos seguidos</b> con +1.5 goles');
      if (btS >= 3) list.push('🔄 Ambos marcan en <b>' + btS + ' partidos seguidos</b>');
      if (csS >= 2) list.push('🧤 Portería a cero en <b>' + csS + ' partidos seguidos</b>');
      if (!list.length && f5.n) {
        list.push('📊 Últimos ' + f5.n + ': <b>' + f5.w + 'G ' + f5.d + 'E ' + f5.l + 'P</b> (' + f5.gfp.toFixed(1) + ' GF/p · ' + f5.gap.toFixed(1) + ' GC/p)');
      }
      return { f5: f5, list: list };
    }

    var stH = buildTeamStreaks(m.H.n, true), stA = buildTeamStreaks(m.A.n, false);
    if (stH.list.length && stH.list[0].indexOf('🔥') === 0) {
      addCard('🔥', ['RACHA', 'LOCAL'], m.H.n + ' llega en racha ganadora', stH.list[0].replace(/<[^>]+>/g, '') + '.', 'Goles');
    }
    if (stA.list.length && stA.list[0].indexOf('🔥') === 0) {
      addCard('🔥', ['RACHA', 'VISITA'], m.A.n + ' llega en racha ganadora', stA.list[0].replace(/<[^>]+>/g, '') + '.', 'Goles');
    }

    var ligaHtml = cards.length ? cards.map(function (c) {
      var tagsHtml = c.tags.map(function (t) {
        var cls = t === 'DATO' ? 'dato' : t === 'LIGA' ? 'liga' : t === 'RACHA' ? 'racha' : 'cond';
        return '<span class="rp-tag ' + cls + '">' + t + '</span>';
      }).join('');
      return '<div class="rp-card' + (c.hot ? ' hot' : '') + '">' +
        '<div class="rp-ico">' + c.ico + '</div>' +
        '<div>' +
          '<div class="rp-tags">' + tagsHtml + '</div>' +
          '<h4>' + esc(c.title) + '</h4>' +
          '<p>' + esc(c.desc) + '</p>' +
          '<div class="rp-foot"><button type="button" class="rp-link" data-pmjump="' + esc(c.subTab || 'General') + '">VER GRÁFICO DE LA LIGA →</button></div>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="box"><p class="sub" style="margin:0">No hay suficientes datos estadísticos acumulados aún para destacar extremos de liga en este cruce.</p></div>';

    var streakCard = function (tm, st, condTxt) {
      return '<div class="box"><h3>' + tmImg(tm) + '<span>' + esc(tm.n) + ' · ' + condTxt + '</span></h3>' +
        '<div class="pm-h-form" style="justify-content:flex-start;margin-bottom:8px">' + st.f5.badges.map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('') + '</div>' +
        '<ul class="rp-ul">' + st.list.map(function (li) { return '<li>' + li + '</li>'; }).join('') + '</ul></div>';
    };

    var picks = buildMostProbable(L, m).slice(0, 5);

    return '<div class="rp-sec-hd"><span class="rp-sec-pill">ANÁLISIS DE LIGA</span><span class="mono">EN QUÉ DESTACA CADA EQUIPO</span></div>' +
      '<div class="rp-list">' + ligaHtml + '</div>' +
      '<div class="rp-sec-hd"><span class="rp-sec-pill red">RACHAS ACTIVAS</span><span class="mono">ÚLTIMOS PARTIDOS DE AMBOS</span></div>' +
      '<div class="pm-m-grid" style="margin-top:0;margin-bottom:16px">' + streakCard(m.H, stH, 'Local') + streakCard(m.A, stA, 'Visita') + '</div>' +
      '<div class="box"><h3>Cruces Clave · Patrones del Partido <span class="pill">Análisis Automático</span></h3>' +
      '<div class="pm-prob-list">' + picks.map(function (p) {
        return '<div class="pm-prob"><div><h4>' + esc(p.title) + '</h4><p>' + esc(p.why) + '</p></div><span class="pm-badge ' + (p.pct >= 75 ? 'hi' : 'md') + '">' + p.pct + '%</span></div>';
      }).join('') + '</div></div>';
  }

  function renderAlineaciones(L, m) {
    var jps = getMatchPlayers(m);
    if (jps.length) {
      var posOrd = { ARQ: 0, DEF: 1, MED: 2, DEL: 3 };
      var byTeam = function (name) {
        var list = jps.filter(function (p) { return p.t === name; }).sort(function (a, b) { return (b.stN - a.stN) || (b.pj - a.pj); }).slice(0, 11)
          .sort(function (a, b) { return (posOrd[a.p] || 2) - (posOrd[b.p] || 2) || (b.stN - a.stN); });
        if (!list.length) return '<p class="sub" style="margin:0">Sin plantilla cargada.</p>';
        return list.map(function (p) {
          return '<div class="rk"><span><span class="pill" style="margin-right:6px">' + esc(p.p) + '</span><b>' + esc(p.n) + '</b> <small>' + p.stN + '/' + p.pj + ' tit.</small></span><b class="p">' + p.tot.g + 'G · ' + p.tot.a + 'A</b></div>';
        }).join('');
      };
      return '<div class="box"><h3>Alineación probable por titularidad <span class="pill">' + (STATUS_TXT[m.s] || m.s) + '</span></h3>' +
        '<p class="sub" style="margin:0">Basado en los jugadores con más titularidades reales en la temporada actual.</p></div>' +
        '<div class="pm-m-grid">' +
          '<div class="box"><h3>' + tmImg(m.H) + esc(m.H.n) + ' · Once más habitual</h3>' + byTeam(m.H.n) + '</div>' +
          '<div class="box"><h3>' + tmImg(m.A) + esc(m.A.n) + ' · Once más habitual</h3>' + byTeam(m.A.n) + '</div>' +
        '</div>';
    }
    return '<div class="box"><h3>Estado de alineaciones</h3><p class="sub" style="margin:0">Las alineaciones oficiales se confirman ~1 hora antes del partido.</p></div>';
  }

  function renderJugadores(L, m) {
    var jps = getMatchPlayers(m);
    if (!jps.length) return '<div class="pm-skel" style="height:160px"></div>';
    var mk = JMKT.filter(function (x) { return x.k === state.jmkt; })[0] || JMKT[0];
    var list = jps.filter(function (p) {
      if (state.jteam === 'h' && p.t !== m.H.n) return false;
      if (state.jteam === 'a' && p.t !== m.A.n) return false;
      if (state.jmkt === 'sv' && p.p !== 'ARQ') return false;
      return (p.m || []).length > 0;
    }).map(function (p) {
      var win = p.m.slice(-state.jult), vals = win.map(mk.fn);
      var hits = vals.filter(function (v) { return v >= state.jline; }).length;
      var pct = Math.round(100 * hits / win.length);
      var avg = (vals.reduce(function (a, b) { return a + b; }, 0) / win.length).toFixed(1);
      var racha = 0; for (var i = vals.length - 1; i >= 0 && vals[i] >= state.jline; i--) racha++;
      return Object.assign({}, p, { hits: hits, totN: win.length, pct: pct, avg: avg, racha: racha });
    }).filter(function (p) { return p.hits > 0; }).sort(function (a, b) { return b.pct - a.pct || b.racha - a.racha || b.hits - a.hits; });

    return '<div class="box" style="margin-bottom:14px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
        '<h3 style="margin:0">Antes del partido · Props de jugadores <span class="pill">' + list.length + ' jugadores</span></h3>' +
        '<div class="ta-pills">' +
          '<button type="button" data-pmjt="all" class="' + (state.jteam === 'all' ? 'on' : '') + '">Ambos</button>' +
          '<button type="button" data-pmjt="h" class="' + (state.jteam === 'h' ? 'on' : '') + '">' + esc(m.H.n) + '</button>' +
          '<button type="button" data-pmjt="a" class="' + (state.jteam === 'a' ? 'on' : '') + '">' + esc(m.A.n) + '</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
        '<select id="pmJMkt" style="font:inherit;font-size:.84rem;background:var(--bg2);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:7px 11px">' +
          JMKT.map(function (x) { return '<option value="' + x.k + '"' + (x.k === state.jmkt ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('') +
        '</select>' +
        '<div class="ta-pills"><button type="button" data-pmjl="-1">−</button><button type="button" class="on" style="pointer-events:none">Línea ' + state.jline + '+</button><button type="button" data-pmjl="1">+</button></div>' +
        '<div class="ta-pills">' + [5, 10, 20].map(function (u) { return '<button type="button" data-pmju="' + u + '" class="' + (state.jult === u ? 'on' : '') + '">Últ. ' + u + '</button>'; }).join('') + '</div>' +
      '</div></div>' +
      '<div class="box"><div class="tw"><table><tr><th>Jugador</th><th>Equipo</th><th>Pos</th><th>Prom.</th><th>Aciertos</th><th>% Acierto</th><th>Racha</th></tr>' +
        (list.slice(0, 25).map(function (p) {
          var tmObj = p.t === m.H.n ? m.H : m.A;
          return '<tr><td><b>' + esc(p.n) + '</b>' + (p.miss ? ' <small style="color:var(--am)">⚠️ No jugó últ.</small>' : '') + '</td><td>' + tmImg(tmObj) + esc(p.t) + '</td><td><span class="pill">' + esc(p.p) + '</span></td><td>' + p.avg + '</td><td>' + p.hits + '/' + p.totN + '</td><td class="p">' + p.pct + '%</td><td>' + (p.racha ? '🔥 ' + p.racha : '—') + '</td></tr>';
        }).join('') || '<tr><td colspan="7" style="color:var(--mut)">Ningún jugador cumple esta línea.</td></tr>') +
      '</table></div></div>';
  }

  function renderTabla(L, m) {
    if (!L || !L.table || !L.table.length) return '';
    var tot = L.table.length, isCup = tot >= 30, rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n);
    return '<div class="box"><h3>Tabla de posiciones · ' + esc((LEAGUES[state.lg] || {}).n || state.lg) + '</h3><div class="tw"><table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr>' +
      L.table.map(function (x) {
        var hl = (x.t.n === m.H.n || x.t.n === m.A.n) ? 'pm-hl-row' : '';
        var z = isCup ? (x.p <= 8 ? 'pm-z-ucl' : x.p <= 24 ? 'pm-z-uel' : 'pm-z-rel') : (x.p <= 4 ? 'pm-z-ucl' : x.p <= 6 ? 'pm-z-uel' : x.p > tot - 3 ? 'pm-z-rel' : '');
        return '<tr class="' + (hl + ' ' + z).trim() + '"><td>' + x.p + '</td><td>' + tmImg(x.t) + esc(x.t.n) + '</td><td>' + x.pj + '</td><td>' + x.w + '</td><td>' + x.d + '</td><td>' + x.l + '</td><td>' + (x.dg > 0 ? '+' : '') + x.dg + '</td><td class="p">' + x.pts + '</td></tr>';
      }).join('') + '</table></div>' +
      (rH && rA ? '<p class="ta-foot"><b>Contexto:</b> ' + esc(m.H.n) + ' (#' + rH.p + ', ' + rH.pts + ' pts) vs ' + esc(m.A.n) + ' (#' + rA.p + ', ' + rA.pts + ' pts), diferencia de ' + Math.abs(rH.pts - rA.pts) + ' puntos.</p>' : '') +
    '</div>';
  }

  function renderCopa(L, m) {
    var rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n), k = L && L.kpi ? L.kpi : {};
    return '<div class="box"><h3>Contexto de competición · ' + esc((LEAGUES[state.lg] || {}).n || state.lg) + '</h3>' +
      '<p class="sub" style="margin:0 0 14px">Jornada ' + m.md + ' de la temporada ' + (L && L.y ? L.y : 'actual') + '.</p>' +
      '<div class="kpi8" style="margin-bottom:0">' +
        (rH ? '<div><small>Posición Local</small><b>#' + rH.p + '</b></div>' : '') +
        (rA ? '<div><small>Posición Visita</small><b>#' + rA.p + '</b></div>' : '') +
        (k.c ? '<div><small>Córners / pdo liga</small><b>' + k.c.toFixed(1) + '</b></div>' : '') +
        (k.t ? '<div><small>Tarjetas / pdo liga</small><b>' + k.t.toFixed(1) + '</b></div>' : '') +
      '</div></div>';
  }

  function renderNoticias(L, m) {
    var rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n), S = L && L.stats ? L.stats : {}, sH = S[m.H.n] || {}, sA = S[m.A.n] || {};
    var notes = [];
    if (rH && rA) notes.push({ t: 'Duelo en la tabla: #' + rH.p + ' vs #' + rA.p, p: m.H.n + ' suma ' + rH.pts + ' puntos (' + rH.w + 'G ' + rH.d + 'E ' + rH.l + 'P) y ' + m.A.n + ' llega con ' + rA.pts + ' puntos (' + rA.w + 'G ' + rA.d + 'E ' + rA.l + 'P).' });
    if (sH.o25 != null && sA.o25 != null) notes.push({ t: 'Tendencia de goles en el cruce', p: 'Ambos clubes promedian ' + Math.round((sH.o25 + sA.o25) / 2) + '% de Over 2.5 goles y ' + Math.round((sH.bt + sA.bt) / 2) + '% de ambos marcan.' });
    return '<div class="pm-prob-list">' + notes.map(function (n) {
      return '<div class="pm-prob"><div><h4>' + esc(n.t) + '</h4><p>' + esc(n.p) + '</p></div><span class="pm-badge md">Previa</span></div>';
    }).join('') + '</div>';
  }

  function render() {
    var wrap = document.getElementById('pmMatchWrap');
    if (!state.open || !state.match || !wrap) return;
    var L = getLeague(state.lg), m = state.match;
    var lgInfo = LEAGUES[state.lg] || { n: state.lg, logo: '' };
    var rH = findTeamRow(L, m.H.n), rA = findTeamRow(L, m.A.n);
    var isFin = m.s === 'FINISHED' && m.h != null && m.a != null;
    var tabs = isFin ? ['Resumen'].concat(BASE_TABS) : BASE_TABS;
    if (tabs.indexOf(state.tab) === -1) state.tab = tabs[0];

    var fH = calcStats(getFinished(L, m.H.n, 5, null), m.H.n).badges.slice().reverse();
    var fA = calcStats(getFinished(L, m.A.n, 5, null), m.A.n).badges.slice().reverse();
    var scoreTxt = m.h != null ? (m.h + ' – ' + m.a) : fmtTime(m.d);
    var midSub = m.h != null ? (STATUS_TXT[m.s] || 'FINALIZADO') : 'VS';

    var tabsHtml = '<div class="pm-m-tabs">' + tabs.map(function (t) {
      var cls = (t === state.tab ? 'on ' : '') + (t === 'Rachas y Patrones' ? 'rachas-btn ' : '') + (t === '✨ Lo Más Probable' ? 'prob-btn' : '');
      return '<button type="button" data-pmtab="' + esc(t) + '" class="' + cls.trim() + '">' + esc(t) + '</button>';
    }).join('') + '</div>';

    var subHtml = '';
    if (state.tab === 'Estadísticas') {
      var S0 = L && L.stats ? L.stats : {}, hasOff = !!((S0[m.H.n] && S0[m.H.n].of != null) || (S0[m.A.n] && S0[m.A.n].of != null));
      var availSubs = STAT_SUBS.filter(function (s) { return s !== 'Offsides' || hasOff; });
      if (availSubs.indexOf(state.sub) === -1) state.sub = 'General';
      subHtml = '<div class="pm-m-subs">' + availSubs.map(function (s) {
        return '<button type="button" data-pmsub="' + esc(s) + '" class="' + (s === state.sub ? 'on' : '') + '">' + esc(s) + '</button>';
      }).join('') + '</div>';
    }

    var body = '';
    if (state.tab === 'Resumen') body = renderResumen(L, m);
    else if (state.tab === '✨ Lo Más Probable') body = renderLoMasProbable(L, m);
    else if (state.tab === 'Estadísticas') body = renderStats(L, m);
    else if (state.tab === 'Alineaciones') body = renderAlineaciones(L, m);
    else if (state.tab === 'Jugadores') body = renderJugadores(L, m);
    else if (state.tab === 'Tabla de Posiciones') body = renderTabla(L, m);
    else if (state.tab === 'Rachas y Patrones') body = renderRachas(L, m);
    else if (state.tab === 'Copa') body = renderCopa(L, m);
    else if (state.tab === 'Noticias') body = renderNoticias(L, m);

    wrap.innerHTML =
      '<div class="pm-hero-wrap">' +
        '<div class="pm-m-hero">' +
          '<div class="pm-h-top">' +
            '<button type="button" class="pm-h-back" id="pmMatchClose" aria-label="Volver">‹</button>' +
            '<div class="pm-h-lg">' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + '<span>' + esc(lgInfo.n) + '</span></div>' +
            '<span class="pm-h-md">Jornada ' + m.md + '</span>' +
          '</div>' +
          '<div class="pm-h-grid">' +
            '<div class="pm-m-team" data-pmgotm="' + esc(m.H.n) + '" title="Ver perfil de ' + esc(m.H.n) + '">' +
              '<div class="pm-crest-ring">' + tmImg(m.H) + '</div>' +
              '<strong>' + esc(m.H.n) + '</strong>' +
              '<div class="pm-h-form">' + fH.map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('') + '</div>' +
              '<small>Local' + (rH ? ' · #' + rH.p : '') + '</small>' +
            '</div>' +
            '<div class="pm-m-score"><b>' + scoreTxt + '</b><small>' + esc(midSub) + '</small></div>' +
            '<div class="pm-m-team" data-pmgotm="' + esc(m.A.n) + '" title="Ver perfil de ' + esc(m.A.n) + '">' +
              '<div class="pm-crest-ring">' + tmImg(m.A) + '</div>' +
              '<strong>' + esc(m.A.n) + '</strong>' +
              '<div class="pm-h-form">' + fA.map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('') + '</div>' +
              '<small>Visita' + (rA ? ' · #' + rA.p : '') + '</small>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pm-h-date">' + esc(fmtDate(m.d)) + ' · ' + fmtTime(m.d) + ' LIMA</div>' +
      '</div>' +
      tabsHtml + subHtml + '<div id="pmMatchBody">' + body + '</div>';
  }

  function openMatch(detail) {
    var L = getLeague(detail.lg);
    if (!L || !L.ms) return;
    var m = L.ms.filter(function (x) { return x.H.n === detail.h && x.A.n === detail.a && String(x.d) === String(detail.d); })[0];
    if (!m) return;
    state.open = true; state.lg = detail.lg; state.match = m;
    state.tab = (m.s === 'FINISHED' && m.h != null) ? 'Resumen' : 'Estadísticas';
    state.sub = 'General'; state.periodH = 'all'; state.periodA = 'all'; state.periodS = 'all';
    state.teamSw = 'h'; state.openHistH = false; state.openHistA = false; state.openStatLog = null; state.statLogFlt = 'all'; state.probCat = 'all';
    bg.classList.add('open');
    bg.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    render();
  }

  function closeMatch() {
    state.open = false;
    bg.classList.remove('open');
    document.body.style.overflow = '';
  }

  bg.addEventListener('click', function (e) {
    if (e.target === bg || e.target.closest('#pmMatchClose')) { closeMatch(); return; }
    var gt = e.target.closest('[data-pmgotm]');
    if (gt) { var lg = state.lg, tm = gt.dataset.pmgotm; closeMatch(); document.dispatchEvent(new CustomEvent('pm:openteam', { detail: { lg: lg, team: tm } })); return; }
    var tb = e.target.closest('[data-pmtab]');
    if (tb) { state.tab = tb.dataset.pmtab; render(); return; }
    var sb = e.target.closest('[data-pmsub]');
    if (sb) { state.sub = sb.dataset.pmsub; render(); return; }
    var jp = e.target.closest('[data-pmjump]');
    if (jp) { state.tab = 'Estadísticas'; state.sub = jp.dataset.pmjump; bg.scrollTop = 0; render(); return; }
    var per = e.target.closest('[data-pmper]');
    if (per) {
      var side = per.dataset.pmside;
      if (side === 'h') state.periodH = per.dataset.pmper;
      else if (side === 'a') state.periodA = per.dataset.pmper;
      else state.periodS = per.dataset.pmper;
      render(); return;
    }
    var sw = e.target.closest('[data-tsw]');
    if (sw) { var side = sw.dataset.tsw; state.teamSw = side; state.openStatLog = (state.openStatLog === side ? null : side); render(); return; }
    var slf = e.target.closest('[data-slflt]');
    if (slf) { state.statLogFlt = slf.dataset.slflt; render(); return; }
    var ht = e.target.closest('[data-histtog]');
    if (ht) { if (ht.dataset.histtog === 'h') state.openHistH = !state.openHistH; else state.openHistA = !state.openHistA; render(); return; }
    var hf = e.target.closest('[data-histflt]');
    if (hf) { if (hf.dataset.histflt === 'h') state.histFltH = hf.dataset.hfv; else state.histFltA = hf.dataset.hfv; render(); return; }
    var mpc = e.target.closest('[data-mpcat]');
    if (mpc) { state.probCat = mpc.dataset.mpcat; render(); return; }
    var jt = e.target.closest('[data-pmjt]');
    if (jt) { state.jteam = jt.dataset.pmjt; render(); return; }
    var jl = e.target.closest('[data-pmjl]');
    if (jl) { state.jline = Math.max(1, Math.min(10, state.jline + Number(jl.dataset.pmjl))); render(); return; }
    var ju = e.target.closest('[data-pmju]');
    if (ju) { state.jult = Number(ju.dataset.pmju); render(); return; }
  });

  bg.addEventListener('change', function (e) {
    if (e.target.id === 'pmJMkt') { state.jmkt = e.target.value; render(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) closeMatch(); });
  document.addEventListener('pm:openmatch', function (e) { if (e.detail) openMatch(e.detail); });
  document.addEventListener('pmjugadores', function () { if (state.open) render(); });
})();
