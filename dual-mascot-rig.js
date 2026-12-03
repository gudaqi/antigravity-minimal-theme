(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.__agDualMascotRig = api;
    root.__agPrismMascotArt = api.mascotArt;
    if (typeof window !== 'undefined' && window && window !== root) {
      window.__agPrismMascotArt = api.mascotArt;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  /**
   * 双宠像素骨架与物理引擎（Aligned to Official Claude Clawd Pixel Grammar）
   * - 主宠栅格 PX = 3 (每格 3 CSS px), 离散动画节拍 TICK = 100ms
   * - 主体与腿爪耳尾零黑描边、零眼高光噪点、纯方块几何、暗部色 's'、1x2 竖瞳 'o'
   * - 动作道具采用同色系柔和中间调渲染
   */
  const PX = 3;
  const TICK = 100;
  const { max, min, round, abs, floor, random, sin, cos, PI } = Math;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));
  const isFin = Number.isFinite;
  const isFn = (v) => typeof v === 'function';
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const nowMs = () => performance.now();

  const OFFICIAL_OPEN_REF = [
    '..############..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '################',
    '################',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];

  const decodePal = (s, base) => {
    const o = base ? { ...base } : {};
    for (const p of s.split(';')) o[p[0]] = p[1] === 'r' ? p.slice(1) : '#' + p.slice(1);
    return o;
  };
  const SHARED_PROP_PALETTE = decodePal(
    'k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);d9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;mrgba(120, 112, 104, 0.55);G7dff9b;trgba(125, 255, 155, 0.38);Nff6bd6;urgba(255, 107, 214, 0.38);Weffff3;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);Lff3b30;Hffd6d2;xb3312a;jrgba(255, 80, 60, 0.78);Jrgba(255, 80, 60, 0.32);Pd87e64;Mded6cc;Rff3b4f;ac6d9f7;v788eac;K9b72f2;S3f7f5c'
  );
  const PALETTES = {};
  for (const row of (
    'clawd:1:#d97757;sbf684c;o231915;Od97757;qe8a88e;Qf1cbbb;^ffe7d6;%f4a08c;$d97757;+f3b79a;~f6efe7;_c25934;=fff7ed|' +
    'cat:1:#38bdf8;s0284c7;o1e1b4b;ka89fc4;B38bdf8;O38bdf8;q8b5cf6;Qd9cff6;^fff0e6;%f9a8d4;$38bdf8;+a78bfa;~f8fafc;_93c5fd;=fde047|' +
    'dragon:1:#10b981;s059669;o18181b;O10b981;q34d399;Qd1fae5;Uedf1fc;T10b981;X34d399;^fdece0;%fca5a5;$27272a;+10b981;~f4f4f5;_3f3f46;=34d399|' +
    'whale:1:#4d6bfe;s3450cf;o172554;O4d6bfe;q7dd3fc;Qc7d6ff;Ueff6ff;T7dd3fc;X38bdf8;^ffefe3;%fda4af;$4d6bfe;+7dd3fc;~4d6bfe;_dbeafe;=ffffff|' +
    'doubao:1:#e11d48;sbe123c;o1c1917;Oe11d48;qfb7185;Qffe4e6;^ffe8dc;%fda4af;$e11d48;+fb7185;~27272a;_e11d48;=ffffff|' +
    'cowboy:0:#d97757;sbf684c;o141413;H8b5e3c;Ra6744e;hrgba(20, 20, 19, 0.18)|' +
    'shades:0:#e0896b;sc16f53;o141413;G141413;g6d778a;wffffff;hrgba(20, 20, 19, 0.18)|' +
    'wizard:0:#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)'
  ).split('|')) {
    const [name, sh, spec] = row.split(':');
    PALETTES[name] = decodePal(spec, sh === '1' ? SHARED_PROP_PALETTE : null);
  }

  const RIM_PALS = Object.fromEntries(
    'default:164,208,255;155,114,203;37,99,235;124,58,237|warm:255,220,176;240,163,126;194,89,52;217,119,6|cobalt:148,228,255;66,133,244;29,78,216;2,132,199|iris:221,214,254;165,138,248;91,33,182;139,92,246|amber:253,230,138;242,184,75;180,83,9;245,158,11|mono:236,242,248;148,163,184;51,65,85;100,116,139'
      .split('|').map((s) => { const [k, v] = s.split(':'); return [k, v.split(';')]; })
  );
  const HABITAT_LIGHT_STYLE_ID = 'ag-prism-habitat-light-css';
  const HABITAT_MODES = Object.freeze('lamp,lantern,candle,campfire,crystal,starjar,cactus,hourglass,coffee,books,vinyl'.split(','));
  const HABITAT_LIGHT_KIND = Object.freeze({ lamp: 'warm', lantern: 'warm', candle: 'warm', campfire: 'warm', crystal: 'prism', starjar: 'prism' });
  const HABITAT_POOLS = Object.freeze({
    night: HABITAT_MODES.slice(0, 6),
    morning: ['coffee', 'cactus', 'books'],
    afternoon: ['cactus', 'coffee', 'books', 'vinyl', 'crystal'],
    evening: ['lantern', 'lamp', 'starjar', 'candle', 'vinyl'],
  });
  const resolveHabitatModeForTime = (nowMsVal = Date.now(), seed = 0, scheduleUntil = 0) => {
    const t = isFin(nowMsVal) ? nowMsVal : Date.now();
    if (t < scheduleUntil) return 'hourglass';
    const h = new Date(t).getHours();
    const pool = h >= 21 || h < 6 ? HABITAT_POOLS.night : h < 11 ? HABITAT_POOLS.morning : h < 17 ? HABITAT_POOLS.afternoon : HABITAT_POOLS.evening;
    return pool[abs(floor(t / 864e5) * 7 + h + floor(Number(seed) || 0)) % pool.length];
  };
  const HABITAT_LIGHT_CSS = (() => {
    const H = '.ag-v2-habitat-prop', L = H + '[data-habitat-light]', W = H + '[data-habitat-light="warm"]', P = H + '[data-habitat-light="prism"]';
    const LT = 'html[data-ag-cs-theme="light"]', Z = 'html:is([data-ag-cs-perf-mode="performance"],[data-ag-cs-perf-mode="eco"],[data-ag-cs-motion="off"],[data-ag-cs-win-blur="1"],[data-ag-pp-open="1"])';
    const cv = (k, o = 0) => '--ag-prism-hc0:' + RIM_PALS[k][o] + ';--ag-prism-hc1:' + RIM_PALS[k][o + 1];
    const rg = (c, a) => 'rgba(var(--ag-prism-hc' + c + '),' + (a === 0 ? '0' : 'var(--ag-prism-' + a + ')') + ')';
    return (
      H + '{position:absolute;overflow:visible;pointer-events:none!important}' +
      L + '{--ag-prism-ha0:.32;--ag-prism-ha1:.15;--ag-prism-ha2:.048;--ag-prism-ga0:.26;--ag-prism-ga1:.1;--ag-prism-hd:4.8s}' +
      L + '::before,' + L + '::after{content:"";position:absolute;left:50%;pointer-events:none!important;z-index:-1;will-change:opacity;animation:ag-prism-hab-breath var(--ag-prism-hd) ease-in-out infinite}' +
      L + '::before{top:38%;width:48px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle closest-side at 50% 50%,' + rg(0, 'ha0') + ' 0%,' + rg(0, 'ha1') + ' 34%,' + rg(1, 'ha2') + ' 62%,' + rg(1, 0) + ' 90%)}' +
      L + '::after{bottom:3px;width:58px;height:8px;transform:translateX(-50%);background:radial-gradient(ellipse closest-side at 50% 50%,' + rg(0, 'ga0') + ' 0%,' + rg(1, 'ga1') + ' 44%,' + rg(1, 0) + ' 82%)}' +
      W + '{' + cv('amber') + '}' + H + ':is([data-habitat-mode="candle"],[data-habitat-mode="campfire"]){--ag-prism-hd:4.3s}' +
      P + '{' + cv('default') + ';--ag-prism-hd:5.2s}' +
      'cobalt,iris,amber,mono'.split(',').map((k) => 'html[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k) + '}' + LT + '[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k, 2) + '}').join('') +
      'html:is([data-ag-cs-palette="warm"],[data-ag-cs-palette="claude"]):not([data-ag-cs-accent="cobalt"],[data-ag-cs-accent="iris"],[data-ag-cs-accent="amber"],[data-ag-cs-accent="mono"]) ' + P + '{' + cv('warm') + '}' +
      LT + ' ' + L + '{--ag-prism-ha0:.16;--ag-prism-ha1:.065;--ag-prism-ha2:.02;--ag-prism-ga0:.12;--ag-prism-ga1:.04}' + LT + ' ' + W + '{' + cv('amber', 2) + '}' + LT + ' ' + P + '{' + cv('default', 2) + '}' +
      '@keyframes ag-prism-hab-breath{0%,100%{opacity:.78}50%{opacity:1}}' +
      Z + ' ' + L + '::before,' + Z + ' ' + L + '::after{animation:none!important;opacity:.86}' +
      '@media (prefers-reduced-motion:reduce){html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::before,html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::after{animation:none!important;opacity:.86}}'
    );
  })();
  const habStyleRefs = new WeakMap();
  const rmStyleEl = (el) => { try { if (el) (isFn(el.remove) ? el.remove() : el.parentNode?.removeChild?.(el)); } catch {} };
  const findHabStyle = (d) => { try { return isFn(d?.getElementById) ? d.getElementById(HABITAT_LIGHT_STYLE_ID) : isFn(d?.querySelector) ? d.querySelector('#' + HABITAT_LIGHT_STYLE_ID) : null; } catch { return null; } };
  const ensureHabitatStyle = (d, tok) => {
    if (!d || !isFn(d.createElement)) return null;
    let rec = habStyleRefs.get(d);
    if (!rec) { rec = { toks: new Set(), el: null }; habStyleRefs.set(d, rec); }
    if (tok) rec.toks.add(tok);
    try {
      const ex = findHabStyle(d) || (rec.el && rec.el.parentNode ? rec.el : null);
      if (ex) { if (ex.textContent !== HABITAT_LIGHT_CSS) ex.textContent = HABITAT_LIGHT_CSS; return (rec.el = ex); }
      const st = d.createElement('style');
      st.id = HABITAT_LIGHT_STYLE_ID; st.setAttribute?.('id', HABITAT_LIGHT_STYLE_ID); st.setAttribute?.('data-ag-owned', '1');
      st.textContent = HABITAT_LIGHT_CSS;
      (d.head || d.documentElement || d.body)?.appendChild?.(st);
      return (rec.el = st);
    } catch { return null; }
  };
  const releaseHabitatStyle = (d, tok) => {
    if (!d) return;
    const rec = habStyleRefs.get(d);
    if (rec && tok) rec.toks.delete(tok);
    if (!rec || rec.toks.size === 0) { rmStyleEl(rec?.el); rmStyleEl(findHabStyle(d)); habStyleRefs.delete(d); }
  };
  const disposeHabitatStyle = (d) => {
    const ref = d || (typeof document !== 'undefined' ? document : null);
    if (!ref) return;
    const rec = habStyleRefs.get(ref);
    if (rec) rec.toks.clear();
    releaseHabitatStyle(ref, null);
  };

  const F = (rows, ox = 0, oy = 0, extra = null) =>
    extra ? { rows, ox, oy, ...extra } : { rows, ox, oy };
  const rep = (s, n) => Array(n).fill(s);

  function mirrorFrame(fr, partW) {
    const w = max(...fr.rows.map((r) => r.length));
    const rows = fr.rows.map((r) => r.padEnd(w, '.').split('').reverse().join(''));
    return F(rows, partW - (fr.ox + w), fr.oy, fr.grounded ? { grounded: true } : null);
  }

  function recolorFrame(fr, map) {
    return {
      ...fr,
      rows: fr.rows.map((r) => r.replace(/./g, (ch) => map[ch] || ch)),
    };
  }

  const SPRITE_ATLAS_RAW =
    'c.shadow!w12=2,10,g:12h;w14=1,10,g:14h;w10=3,10,g:10h|c.body!stand=2,0:12#*8;tall=2,-1:12#*9;squash=1,2:.12s./14#*6;squash2=1,4:.12s./14#*4;flat=2,7:12s/12#*2;turnL=2,0:11#s*8;turnR=~turnL;leanR=2,0:.12#*4/12#.*4;leanL=~leanR;peek=2,2:12#*6|c.eyes!open=4,2:o6.o*2;openL=@open,3,2;openR=@open,5,2;half=4,3:o6.o;shut=3,3:oo6.oo;happy=3,2:.o6.o./o.o4.o.o;squint=4,2:o6.o/.o4.o./o6.o;wide=3,2:oo6.oo*2;peekOpen=@open,4,4;peekHalf=@half,4,5;flatEyes=4,8:oo4.oo;blink=3,3:ss6.ss;upL=@open,3,1;up=@open,4,1;upR=@open,5,1|c.mouth!small=6,5:.ss.;yawn=6,5:4s/.ss.|c.legs!stand=2,8:.#.#4.#.#.*2;crouch=2,9:.#.#4.#.#.;tuck=2,8:..#.#..#.#..*2;walkA=2,8:.#.s4.#.s./.#6.#3.;walkB=~walkA;dangle=2,8:.#.#4.#.#./.#.#8.*2;dangle2=~dangle;flailA=2,8:#3.#..#3.#/#10.#;flailB=2,8:..#.#..#.#../4.#..#4.;flailC=2,8:#..#4.#..#/3.#4.#..#|c.clawL!stub=0,5:##*2;front=0,5:ss*2;up=0,-2:##*2/#.;peekGrip=1,7:ss;flatLeft=@peekGrip,0,8;open=0,4:##/.#/##|c.clawR!stub=14,5:##*2;front=14,5:ss*2;up=14,-2:##*2/.#;low=14,8:3#*2;reach1=14,4:3.##/5#;write1=@front,13,6;write2=@front;peekGrip=13,7:ss;flatRight=@peekGrip,14,8;open=14,4:##/#./##;waveOut=14,-1:.##*2/#..|k.ears!stand=2,-1:#10.#/##8.##;nod=@stand,2,0;loaf=@stand,2,2;airplane=0,0:##12.##/3#10.3#;peek=@stand,2,1;flat=1,6:#12.#;twitchL=2,-1:11.#/##8.##;twitchR=~twitchL|k.body!stand=2,1:12#*7;loaf=1,4:.12s./14#*5;stretch=2,0:s11#/12#*2/.11#*2/..10#/12#*2;turnL=2,1:11#s*7;turnR=~turnL;leanR=2,1:.12#*4/12#.*3;leanL=~leanR|k.eyes!loafShut=3,6:oo6.oo;loafHalf=4,6:o6.o|k.paws!none=0,0:;groom1=12,4:ss*2;groom2=@groom1,12,3;cheer=0,2:#14.#*2;up=0,-1:##12.##*2;peekGrip=1,7:ss10.ss;write1=@groom1,13,5;write2=@groom1,14,6;upR=14,0:##*2|' +
    'k.tail!up=14,3:.s/.#*2/##;sway=14,3:.#*2/s#/#.;curl=14,4:##/.#/s#;loaf=14,6:.#*2/s#;puff=14,2:.#/##*2/s#/#.|' +
    'd.ears!stand=1,-1:.T12.T./..XT8.TX..;nod=@stand,1,0;loaf=@stand,1,0;airplane=1,-1:T14.T/.XT10.TX.;peek=@stand,1,1;flat=1,6:.T12.T.;twitchL=1,-1:.E12.T./..XT8.TX..;twitchR=~twitchL,1,-1|' +
    'd.body!stand=2,1:12#*4/3#6U3#/3#6q3#/3#6U3#;squash=1,2:.12s./14#*2/4#6U4#/4#6q4#/4#6U4#;loaf=@squash;stretch=2,0:s11#/12#*2/.11#*2/..3#6U#/3#6q3#/3#6U3#;flat=2,7:12s/12#/3#6U3#;turnL=2,1:11#s*4/##6U3#s/##6q3#s/##6U3#s;turnR=~turnL;leanR=2,1:.12#*4/3#6U3#./3#6q3#./3#6U3#.;leanL=~leanR;peek=2,2:12#*4/3#6U3#/3#6q3#|' +
    'd.legs!stand=2,8:.##6.##.*2;crouch=2,9:.##6.##.;tuck=2,8:..##4.##..*2;walkA=2,8:.##6.ss./.##9.;walkB=~walkA;dangle=2,8:.##6.##./.##9.*2;dangle2=~dangle;flailA=2,8:##8.##*2;flailB=2,8:..##4.##../3.##..##3.;flailC=2,8:##..##4.##/3.##4.##.|' +
    'd.paws!none=0,2:X14.X/Xq12.qX/.X12.X.;cheer=0,0:X14.X/Xq12.qX/.XX10.XX.;up=-1,1:XX14.XX/Xqq12.qqX/.XX12.XX.;upR=0,0:14.XX/13.qX/13.X.;groom1=0,2:X14.X/Xq11.ss/.X11.ss;groom2=@groom1,0,1;write1=0,3:X14./Xq11.ss/.X11.ss;write2=0,3:X14./Xq12.ss/.X12.ss;peekGrip=1,7:ss10.ss;tuck=1,4:X12.X*2|' +
    'd.tail!up=14,4:3.T/..XT/.##./##s.;sway=14,5:3.T/.##T/##s.;curl=14,6:.##T/##s.;loaf=@curl;puff=14,3:3.T/..#T/.##./##s.|' +
    'w.body!stand=2,1:.10#./12#*4/##8U##/#10U#/.#8U#./..8T..;squash=1,3:..10s../.12#./14#*2/##10U##/.#10U#./..10T..;loaf=2,4:.10s./12#*2/##8U##/#10U#/.10T.;stretch=2,0:.s9#./12#*4/##8U##/#10U#/.#8U#./..8T..;flat=2,7:.10s./12#/#10U#;turnL=2,1:.9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..;turnR=~turnL;leanR=2,1:..10#/.12#*4/.##8U##/#10U#./.#8U#../..8T..;leanL=1,1:.10#../12#.*4/##8U##./.#10U#/..#8U#./..8T..;peek=2,2:.10#./12#*4/##8T##|' +
    'w.paws!none=0,6:.s/ss;flap=0,5:ss/.s;cheer=0,4:ss12.ss/.s12.s.;up=@cheer,0,2;upR=14,4:ss/.s;groom1=0,5:.s11.ss/ss11.ss;groom2=@groom1,0,4;write1=@groom1,0,5;write2=0,6:.s12.ss/ss12.ss;peekGrip=1,7:ss10.ss;tuck=1,7:s|' +
    'w.tail!up=13,1:..#..#/..4#/3.##./..3#./.3#../##s3.;sway=13,2:3.#..#/..4#./..3#../.3#3./##s4.;curl=13,3:..#.#./..3#./.3#../##s3.;loaf=13,5:..#.#./.3#../##s3.;puff=13,0:..#..#/..4#/..3#./.3#../3#3./##s3.|' +
    'p!dragonFlame0=14,4:.f./YVf/.f.;dragonFlame1=14,3:..fF./.YVfF/VYYfF/.fF..;dragonFlame2=14,3:3.fF./.fYVfF/VYYfF./..fF..;whaleSpout0=5,-3:.B..B./..AA../..BA../..AA..;whaleSpout1=4,-5:.B4.B./B.A..A.B/..AB.BA./3.AA3./3.BA3./3.AA3.;whaleSpout2=3,-5:..B4.B../.A6.A./B3.BB3.B/4.AA4./.B..BA..B./4.AA4.;quill1=15,3:..B/.B./k..;quill2=@quill1,16,4;sheet=12,8:6c/ckk3c/6g;mug=13,4:..4D/3DbwD/D.DbbD/3DbbD/..4D;cloth1=13,2:cw../w3c/.cwc/..c.;cloth2=14,3:..cw/3cw/.cwc/..c.;bowl=12,7:5w/DBwBD/.3D.;bowlEmpty=12,8:D3gD/.3D.;chop1=12,4:3.n/..n./.n../n3.;chop2=12,3:3.n/..n./.n../w3.;fishDish=11,7:.PPsPP./7D/.5D.;fishBone=11,7:.M.M.M./7D/.5D.;envS=12,5:6d/ddwwdd/dwddwd/d4wd/6d;envSOpen=12,4:..dd../.dwwd./6d/d4wd*2/6d;letter=14,1:7d/d5cd/d3gccd/d5cd/d4gcd/d5cd/dggccrd/7d;seed=15,8,g:On/nO;p1=16,7,g:O/l*2;p2=16,6,g:O/l*3;p3=14,5,g:..O../..l../O.l.O/.3l./..l..;p4=14,3,g:..O../O.l.O/.3l./O.l.O/.3l./..l..*2;d1=13,0,g:3.O3./O5.O/.O3.O./7./O5.O/7.*2/3.O3.;d2=13,-2,g:.q3.q./3.q3./q5.q/7./.q3.q./7./3.q3.;wilt1=14,3,g:..q../q.l.q/.3l./q.l.q/.3l./..l..*2;wilt2=14,4,g:q4./.q.q./..ll./.q.l./..ll./..l..;wilt3=15,6,g:Q.Q/.l./Ql./.l.;bfUp=13,-4:B3.B/BB.BB/.BkB./..k..;bfDn=13,-4:5.*2/BBkBB/.BkB.;bfLeftUp=@bfUp,1,-5;bfLeftDn=@bfDn,1,-5;bfRest=7,-3:..B../.BB../..k..;stickUp=14,-9:WW/GG*6;stickLT=9,-9:5.tt/WG3.tt/.GG..tt/..GG.tt/3.GGtt/4.GGt/5.GG;stickRT=~stickLT,14,-9;sirenDim=5,-4:..LL../.4x.*2/6l;sirenL=5,-4:..Lx../.HLxx./.LLxx./6l;sirenF=5,-4:..HH../.LHHL./.4L./6l;sirenR=~sirenL;beamL=-1,-7:J5./.j4./..j3./6./J3j../6./.Jjj..;beamF=4,-7:J..JJ..J/.j.jj.j.;micStand=1,4,g:6.ZZ6./6.Zz6./6.ZZ6./6.Z7.*2/5.4Z5.;micSink1=1,6,g:6.ZZ6./6.Zz6./6.ZZ6./5.4Z5.;micSink2=1,8,g:6.ZZ6./5.4Z5.;smoke=6,-4:.m./mm./.mm/.m.;iceCrystal=5,-6:..av../.aavv./3a3v/.aavv./..av..;iceCrystalHi=@iceCrystal,5,-7;laser0=16,7,g:.p./pRp/.p.;laser1=18,8,g:.R./RpR;laser2=15,8,g:pRp/.R.;blueprint=12,2:7B/B4EBB/BE3BEB/B4EBB/BE3BEB/7B;headband=1,1:.12L.L/..10H..L;goalFlame0=4,-7,g:3.Y3./..fYf../.FfYfF./FfYVYfF;goalFlame1=4,-7,g:..Y4./.fYf..Y/FfYVYf./.FfYfF.;goggles=3,0:gAAg..gAAg/gEAg..gEAg;iceCrystalSpin=6,-7:.av./aavv*2/.av.;flag0=14,-6:l4A./lAAyA./l4A./l5.*4;flag1=14,-6:l..3A/lAAyAA/l3A../l5.*4;shadesProp=3,2:4Z..4Z/ZEZZ..ZEZZ;surfboard=1,8,g:..10A../.A10EA.;waveSplash0=-3,6,g:..E./E.A./.AA.;waveSplash1=-3,6,g:E3./.EA./AA..;cloudBig=12,2:..3w../.w3Ew./5wbw/.5b.;cloudMid=13,3:.3w./wEEbw/.3b.;cubeGlow=13,3:.y.y./A3EA/AEyEA/5A;hourglass0=13,1:5n/.byb./..y../.b.b./5n;hourglass1=13,1:5n/.b.b./..y../.byb./5n;pocketWatch=12,4:..y../.ywy./ywnwy/.3y.;micHand=13,2:.ZZ./ZwZZ/.gg./..g.*2;spotlight=5,-9:..VV../.VyyV./V.yy.V;book0=12,4:5B/B3wB/BwgwB/B3wB/5B;book1=12,4:BB.BB/BwBwB/BwgwB/BwBwB/BB.BB;bulbOff=5,-8:..gg../.g..g.*2/..cc..;bulbOn=5,-9:y.yy.y/.yVVy./y4Vy/..yy../..cc..;hotCup0=12,3:.m..m./m..m../5D./D3nDD/D3nD./.3D..;hotCup1=12,3:m..m../.m..m./5D./D3nDD/D3nD./.3D..;donut0=12,4:.3p./pywpp/pp.pn/5n/.3n.;donut1=12,4:.pp../pyw../pp.pn/5n/.3n.;habCactus=0,0,g:3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n..;habLamp=0,0,g:3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl.;habLantern=0,0,g:3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n.;habCandle=0,0,g:3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn..;habCampfire=0,0,g:5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz.;habCrystal=0,0,g:4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z.;habStarjar=0,0,g:3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b..;habHourglass=0,0,g:.5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n.;habCoffee=0,0,g:..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg.;habBooks=0,0,g:..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S;habVinyl=0,0,g:6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn|s!heart=5,-7:.r.r./5r/.3r./..r..;spark=5,-8:..y..*2/5y/..y..*2;z1=10,-6:4k/..k./.k../4k;z2=12,-9:3k/.k./3k;vein=5,-7:.r.r./rr.rr/5./rr.rr/.r.r.;bang=6,-8:.r.*3/3./.r.;q=5,-9:.3k./k3.k/3.k./..k../5./..k..;note=5,-8:..kk./..k.k/..k../3k../kk3.;sweat=13,-4:.B./BbB*2/.B.;tilde=5,-7:.k3./k.k.k/3.k.;dozeZ0=@z2,12,-3;dozeZ1=@z1,13,-7;dozeZ2=14,-12:5k/3.k./..k../.k3./5k;fireSpark0=5,-8:..Y../f3.V/..f..;fireSpark1=5,-9:.V..f/..Y../f4.;fireSpark2=5,-8:f..Y./4.V/.f3.;sleepBubble0=12,4:.b./bEb/.b.;sleepBubble1=12,3:.bb./bEwb/bEEb/.bb.|m!cowboy=0,-2:5.6H5./3.10H3./..12R../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.;shades=0,0:..12#../..4Gg##g4G../..12G../16#/..12#../3.#.#4.#.#3.;wizard=0,-3:7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.|ma.cowboy!trick=0,-2:4.6H6./..10H4./.12R3./..12#../..##o6#o##../16#/..12#../..#..#4.#..#..|ma.shades!trick=0,0:..12#../..GwGGw##GwGGw../..12G../16#/..12#../3.#.#4.#.#3.|ma.wizard!trick=0,-3:5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y.';

  function decodeSpriteAtlas(raw) {
    const out = { c: {}, k: {}, d: {}, w: {}, p: {}, s: {}, m: {}, ma: {} };
    for (const sec of raw.split('|')) {
      const bi = sec.indexOf('!');
      const pk = sec.slice(0, bi).split('.');
      const grp = {};
      for (const item of sec.slice(bi + 1).split(';')) {
        const eq = item.indexOf('=');
        const name = item.slice(0, eq);
        const rhs = item.slice(eq + 1);
        const c0 = rhs[0];
        if (c0 === '@' || c0 === '~') {
          const [ref, ox, oy] = rhs.slice(1).split(',');
          const src = c0 === '~' ? mirrorFrame(grp[ref], 16) : grp[ref];
          grp[name] = ox !== undefined ? { ...src, ox: +ox, oy: +oy } : c0 === '~' ? src : { ...src };
          continue;
        }
        const co = rhs.indexOf(':');
        const [ox, oy, fl] = rhs.slice(0, co).split(',');
        const body = rhs.slice(co + 1);
        const rows = [];
        if (body) {
          for (const seg of body.split('/')) {
            const st = seg.indexOf('*');
            const rRaw = st >= 0 ? seg.slice(0, st) : seg;
            const n = st >= 0 ? +seg.slice(st + 1) : 1;
            const row = rRaw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(+cnt));
            for (let i = 0; i < n; i++) rows.push(row);
          }
        }
        grp[name] = fl === 'g' ? { ox: +ox, oy: +oy, grounded: true, rows } : { ox: +ox, oy: +oy, rows };
      }
      if (pk.length === 1) out[pk[0]] = grp;
      else out[pk[0]][pk[1]] = grp;
    }
    return out;
  }

  const _A = decodeSpriteAtlas(SPRITE_ATLAS_RAW);
  const CLAWD_PARTS = _A.c;
  const CAT_PARTS = { shadow: CLAWD_PARTS.shadow, ..._A.k, mouth: CLAWD_PARTS.mouth, legs: CLAWD_PARTS.legs };
  CAT_PARTS.body.squash = CLAWD_PARTS.body.squash;
  CAT_PARTS.body.flat = CLAWD_PARTS.body.flat;
  CAT_PARTS.body.peek = CLAWD_PARTS.body.peek;
  for (const [ek, ef] of Object.entries(CLAWD_PARTS.eyes)) {
    if (ek === 'peekHalf') continue;
    CAT_PARTS.eyes[ek] = ek === 'peekOpen' || ek === 'flatEyes' ? ef : { ...ef, oy: ef.oy + 1 };
  }
  const DRAGON_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.d,
    eyes: CAT_PARTS.eyes,
    mouth: CLAWD_PARTS.mouth,
  };
  const WHALE_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.w,
    ears: {},
    legs: {},
    eyes: {
      ...CAT_PARTS.eyes,
      loafShut: { ...CAT_PARTS.eyes.loafShut, oy: 5 },
      loafHalf: { ...CAT_PARTS.eyes.loafHalf, oy: 5 },
    },
    mouth: CLAWD_PARTS.mouth,
  };

  /**
   * 构造一套对齐 Q 版二头身人脸（y=3..4，眼距 x=5 & x=10）的表情眼睛与嘴型帧表。
   * 兼容引擎全部眨眼、东张西望、开心眯眼、睡觉、趴地与偷看状态，避免五官偏移。
   *
   * @returns {{ eyes: Object<string, object>, mouth: Object<string, object> }} 统一对齐的 Q 版五官帧表
   */
  function createChibiFaceFrames() {
    const open = F(['o....o', 'o....o'], 5, 3);
    const half = F(['o....o'], 5, 4);
    const eyes = {
      open,
      openL: F(open.rows, 4, 3),
      openR: F(open.rows, 6, 3),
      half,
      shut: F(['oo..oo'], 5, 4),
      happy: F(['.o....o.', 'o.o..o.o'], 4, 3),
      squint: F(['o....o', '.o..o.', 'o....o'], 5, 3),
      wide: F(['oo..oo', 'oo..oo'], 5, 3),
      peekOpen: F(open.rows, 5, 5),
      peekHalf: F(half.rows, 5, 6),
      flatEyes: F(['oo..oo'], 5, 8),
      blink: F(['ss..ss'], 5, 4),
      upL: F(open.rows, 4, 2),
      up: F(open.rows, 5, 2),
      upR: F(open.rows, 6, 2),
      loafShut: F(['oo..oo'], 5, 6),
      loafHalf: F(['o....o'], 5, 6),
    };
    const mouth = {
      small: F(['.%.'], 6, 5),
      yawn: F(['.%%.', '%%%%'], 6, 5),
    };
    return { eyes, mouth };
  }

  /**
   * 根据单角色专属的“站立身体像素行”快速派生完整姿势族（stand/tall/squash/loaf/stretch/flat/turn/lean/peek），
   * 确保每个 Q 版 AI 人物在压扁、睡觉、转身、倾斜、偷看时都保持圆润比例与标志性发色服装。
   *
   * @param {string[]} standRows - 16 列宽、从 y=0 到 y=7 的标准站立身体像素行
   * @param {object} [opts] - 可选参数（如头部额外向上延伸的 oy 偏移）
   * @param {number} [opts.oy=0] - standRows 第一行对应的网格 Y 坐标
   * @returns {Object<string, object>} 完整身体姿势帧集合
   */
  function createChibiBodyPoses(standRows, opts = {}) {
    const oy = Number.isFinite(opts.oy) ? opts.oy : 0;
    const stand = F(standRows, 0, oy);
    const tall = F(standRows, 0, oy - 1);
    const squash = F(standRows.slice(1), 0, oy + 2);
    const squash2 = F(standRows.slice(2), 0, oy + 3);
    const loaf = F(standRows.slice(1), 0, oy + 3);
    const stretch = F(standRows, 0, oy - 1);
    const flat = F(standRows.slice(0, 3), 0, 7);
    const turnR = F(standRows.map((r) => '.' + r.slice(0, 15)), 0, oy);
    const turnL = F(standRows.map((r) => r.slice(1) + '.'), 0, oy);
    const leanR = F(standRows.map((r, i) => (i < Math.ceil(standRows.length / 2) ? '.' + r.slice(0, 15) : r)), 0, oy);
    const leanL = F(standRows.map((r, i) => (i < Math.ceil(standRows.length / 2) ? r.slice(1) + '.' : r)), 0, oy);
    const peek = F(standRows.slice(0, standRows.length - 2), 0, oy + 2);
    return { stand, tall, squash, squash2, loaf, stretch, flat, turnL, turnR, leanR, leanL, peek };
  }

  /**
   * 构造一套通用 Q 版小短腿迈步与踢脚动画帧（支持站立、蹲下、迈步、悬空蹬腿与收脚）。
   *
   * @param {string} pantsCh - 裤子/腿部色板字符
   * @param {string} shoeCh - 鞋子色板字符
   * @param {string} [shoeChR] - 右脚鞋子色板字符（用于 Gemini 蓝紫撞色小鞋）
   * @returns {Object<string, object>} 腿部姿势帧集合
   */
  function createChibiLegs(pantsCh, shoeCh, shoeChR = shoeCh) {
    const p = pantsCh;
    const a = shoeCh;
    const b = shoeChR;
    const stand = F([`....${p}${p}....${p}${p}....`, `....${a}${a}....${b}${b}....`], 0, 8);
    const crouch = F([`....${a}${a}....${b}${b}....`], 0, 9);
    const tuck = F([`.....${a}${a}..${b}${b}.....`], 0, 9);
    const walkA = F([`...${p}${p}......${p}${p}...`, `..${a}${a}........${b}${b}..`], 0, 8);
    const walkB = F([`.....${p}${p}..${p}${p}.....`, `....${a}${a}....${b}${b}....`], 0, 8);
    const dangle = F([`....${p}${p}....${p}${p}....`, `...${a}${a}......${b}${b}...`], 0, 8);
    const dangle2 = F([`....${p}${p}....${p}${p}....`, `.....${a}${a}..${b}${b}.....`], 0, 8);
    const flailA = F([`..${a}${a}........${b}${b}..`, `...${p}${p}......${p}${p}...`], 0, 8);
    const flailB = F([`....${p}${p}....${p}${p}....`, `..${a}${a}........${b}${b}..`], 0, 8);
    const flailC = F([`...${p}${p}......${p}${p}...`, `....${a}${a}....${b}${b}....`], 0, 8);
    return { stand, crouch, tuck, walkA, walkB, dangle, dangle2, flailA, flailB, flailC };
  }

  /**
   * 构造一套 Q 版小短手帧集（供 Gemini / Codex / DeepSeek 三位使用 paws 槽位的角色复用）。
   *
   * @param {string} sleeveCh - 衣袖色板字符
   * @returns {Object<string, object>} 手部姿势帧集合
   */
  function createChibiPaws(sleeveCh) {
    const t = sleeveCh;
    const none = F([`..${t}..........${t}..`, `.^^..........^^.`], 0, 6);
    const flap = F([`.^^..........^^.`, `..${t}..........${t}..`], 0, 5);
    const cheer = F([`.^^..........^^.`, `..${t}..........${t}..`], 0, 3);
    const up = F([`.^^..........^^.`, `..${t}..........${t}..`], 0, 2);
    const upR = F([`.............^^.`, `............${t}${t}..`], 0, 2);
    const groom1 = F([`..${t}..........^^.`, `.^^.........${t}...`], 0, 5);
    const groom2 = F([`..${t}.........^^..`, `.^^..........${t}..`], 0, 4);
    const write1 = F([`..${t}..........${t}..`, `.^^.........^^..`], 0, 6);
    const write2 = F([`..${t}..........${t}..`, `.^^..........^^.`], 0, 6);
    const peekGrip = F([`..^^........^^..`], 0, 7);
    const tuck = F([`..${t}..........${t}..`], 0, 6);
    return { none, flap, cheer, up, upR, groom1, groom2, write1, write2, peekGrip, tuck };
  }

  /**
   * 构造头顶发饰/呆毛/耳机帧集（复用 ears 槽位，支持点头、趴下、风吹抖动等弹性动画）。
   *
   * @param {string[]} standRows - 16 列宽的头饰像素行
   * @param {number} oy - 头饰基准网格 Y 坐标
   * @param {string[]} [twitchRows] - 轻微晃动时的替代像素行
   * @returns {Object<string, object>} 头饰姿势帧集合
   */
  function createChibiHeadgear(standRows, oy, twitchRows = null) {
    const stand = F(standRows, 0, oy);
    const alt = twitchRows ? F(twitchRows, 0, oy) : F(standRows.map((r) => '.' + r.slice(0, 15)), 0, oy);
    return {
      stand,
      nod: F(standRows, 0, oy + 1),
      loaf: F(standRows, 0, oy + 2),
      airplane: F(standRows, 0, oy + 1),
      peek: F(standRows, 0, oy + 2),
      flat: F(standRows.slice(-1), 0, 6),
      twitchL: alt,
      twitchR: mirrorFrame(alt, 16),
    };
  }

  /**
   * 构造小飘带/小围巾/鲸鱼尾帧集（复用 tail 槽位，随走路与待机轻轻摆动）。
   *
   * @param {string} c1 - 主色板字符
   * @param {string} c2 - 点缀色板字符
   * @param {boolean} [isWhaleTail=false] - 是否采用 DeepSeek 经典小鲸鱼分叉尾造型
   * @returns {Object<string, object>} 尾部/飘带姿势帧集合
   */
  function createChibiAccessoryTail(c1, c2, isWhaleTail = false) {
    if (isWhaleTail) {
      return {
        up: F([`.${c1}.${c1}`, `${c1}${c2}${c1}.`, `.${c1}${c1}.`, `${c1}${c1}..`], 13, 4),
        sway: F([`..${c1}.${c1}`, `.${c1}${c2}${c1}.`, `${c1}${c1}..`], 13, 5),
        curl: F([`.${c1}${c2}.`, `${c1}${c1}..`], 13, 6),
        loaf: F([`${c1}${c2}.`], 13, 7),
        puff: F([`.${c1}.${c1}`, `${c1}${c2}${c1}.`, `.${c1}${c1}.`, `${c1}${c1}..`], 13, 3),
      };
    }
    return {
      up: F([`..${c2}`, `.${c1}${c2}`, `${c1}${c1}.`], 13, 5),
      sway: F([`..${c1}`, `.${c2}${c1}`, `${c1}..`], 13, 6),
      curl: F([`.${c1}${c2}`, `${c1}..`], 13, 6),
      loaf: F([`${c1}${c2}`], 13, 7),
      puff: F([`..${c2}`, `.${c1}${c2}`, `${c1}${c1}.`], 13, 4),
    };
  }

  /**
   * 将四只默认像素桌宠替换为辨识度鲜明的四位 Q 版 AI 人物：
   * - clawd  -> Claude（暖陶土橙呆毛 + 白色星芒发卡 + 暖米毛衣与陶土领结）
   * - cat    -> Gemini（晴空冰蓝 × 星紫双色发 + 金色四芒星发饰 + 冰雪白斗篷）
   * - dragon -> Codex（酷黑短发 + 翡翠终端绿头戴耳机 + 纯白极客卫衣）
   * - whale  -> DeepSeek（湛蓝鲸鱼连帽衫 + 小鲸鱼眼与喷水发饰 + 浅冰蓝肚兜与鲸鱼尾）
   *
   * @returns {void}
   */
  function applyAiChibiMascots() {
    const { eyes: chibiEyes, mouth: chibiMouth } = createChibiFaceFrames();

    // 1. Claude Q 版小人（clawd 槽位）
    const claudeRows = [
      '......$$+.......',
      '....$$$$$$+.....',
      '...$$$==$$$$$...',
      '..$$+$$$$$$+$...',
      '..$$^^^^^^^^$$..',
      '..$$^^^^^^^^$$..',
      '..$^%^^^^^^%^$..',
      '...$^^^^^^^^$...',
      '...~~~_==_~~~...',
      '...~~~~~~~~~~...',
    ];
    Object.assign(CLAWD_PARTS.body, createChibiBodyPoses(claudeRows, { oy: -2 }));
    Object.assign(CLAWD_PARTS.eyes, chibiEyes);
    Object.assign(CLAWD_PARTS.mouth, chibiMouth);
    Object.assign(CLAWD_PARTS.legs, createChibiLegs('_', 's'));
    Object.assign(CLAWD_PARTS.clawL, {
      stub: F(['.~', '^^'], 1, 6),
      front: F(['.~', '^^'], 1, 6),
      up: F(['^^', '.~'], 1, 2),
      peekGrip: F(['^^'], 2, 7),
      flatLeft: F(['^^'], 1, 8),
      open: F(['^^', '.~'], 1, 4),
    });
    Object.assign(CLAWD_PARTS.clawR, {
      stub: F(['~.', '^^'], 13, 6),
      front: F(['~.', '^^'], 13, 6),
      up: F(['^^', '~.'], 13, 2),
      low: F(['~.', '^^'], 13, 7),
      reach1: F(['~^^', '~~.'], 13, 4),
      write1: F(['~.', '^^'], 12, 6),
      write2: F(['~.', '^^'], 13, 6),
      peekGrip: F(['^^'], 12, 7),
      flatRight: F(['^^'], 13, 8),
      open: F(['^^', '~.'], 13, 4),
      waveOut: F(['.^^', '~..'], 13, 1),
    });

    // 2. Gemini Q 版小人（cat 槽位）
    const geminiRows = [
      '...$$$$+++++$...',
      '..$$$++++++$$...',
      '..$$^^^^^^^^++..',
      '..$$^^^^^^^^++..',
      '..$^%^^^^^^%^+..',
      '...$^^^^^^^^+...',
      '...~~~$=+~~~~...',
      '.._~~~~~~~~~~_..',
    ];
    const geminiHead = [
      '.......=........',
      '......===.......',
      '....$$$=+++.....',
    ];
    const geminiHeadTwitch = [
      '........=.......',
      '.......===......',
      '....$$$=+++.....',
    ];
    CAT_PARTS.ears = createChibiHeadgear(geminiHead, -3, geminiHeadTwitch);
    CAT_PARTS.body = createChibiBodyPoses(geminiRows, { oy: 0 });
    CAT_PARTS.eyes = chibiEyes;
    CAT_PARTS.mouth = chibiMouth;
    CAT_PARTS.legs = createChibiLegs('_', '$', '+');
    CAT_PARTS.paws = createChibiPaws('~');
    CAT_PARTS.tail = createChibiAccessoryTail('$', '+');

    // 3. Codex (OpenAI) Q 版小人（dragon 槽位）
    const codexRows = [
      '..+=$$$$$$$$=+..',
      '..$$$$$$$$$$$$..',
      '..+$^^^^^^^^$+..',
      '..$$^^^^^^^^$$..',
      '..$^%^^^^^^%^$..',
      '...$^^^^^^^^$...',
      '...~~~+==+~~~...',
      '...~~~~~~~~~~...',
    ];
    const codexHead = [
      '....++++++++....',
      '...+$$$$$$$$+...',
    ];
    const codexHeadTwitch = [
      '....++=++=++....',
      '...+$$$$$$$$+...',
    ];
    DRAGON_PARTS.ears = createChibiHeadgear(codexHead, -2, codexHeadTwitch);
    DRAGON_PARTS.body = createChibiBodyPoses(codexRows, { oy: 0 });
    DRAGON_PARTS.eyes = chibiEyes;
    DRAGON_PARTS.mouth = chibiMouth;
    DRAGON_PARTS.legs = createChibiLegs('_', '+');
    DRAGON_PARTS.paws = createChibiPaws('~');
    DRAGON_PARTS.tail = createChibiAccessoryTail('+', '~');

    // 4. DeepSeek Q 版小人（whale 槽位）
    const deepseekRows = [
      '..$$=$$$$$$=$$..',
      '..$$$++++++$$$..',
      '..$$^^^^^^^^$$..',
      '..$$^^^^^^^^$$..',
      '..$^%^^^^^^%^$..',
      '...$^^^^^^^^$...',
      '...~~______~~...',
      '...~~______~~...',
    ];
    const deepseekHead = [
      '......+..+......',
      '.....$$$$$$.....',
      '...$$$$$$$$$$...',
    ];
    const deepseekHeadTwitch = [
      '.....+....+.....',
      '.....$$$$$$.....',
      '...$$$$$$$$$$...',
    ];
    WHALE_PARTS.ears = createChibiHeadgear(deepseekHead, -3, deepseekHeadTwitch);
    WHALE_PARTS.body = createChibiBodyPoses(deepseekRows, { oy: 0 });
    WHALE_PARTS.eyes = chibiEyes;
    WHALE_PARTS.mouth = chibiMouth;
    WHALE_PARTS.legs = createChibiLegs('$', '+');
    WHALE_PARTS.paws = createChibiPaws('~');
    WHALE_PARTS.tail = createChibiAccessoryTail('$', '+', true);
  }
  applyAiChibiMascots();
  const PROPS = _A.p;
  const SYMS = _A.s;
  const MINI_SPRITES = _A.m;
  const MINI_ANIM_FRAMES = _A.ma;
  for (const id of ['cowboy', 'shades', 'wizard']) {
    const b = MINI_SPRITES[id];
    MINI_ANIM_FRAMES[id].walkB = { ox: b.ox, oy: b.oy, rows: [...b.rows.slice(0, -1), '..s#.#....#.#s..'] };
  }

  ['stickUp', 'stickLT', 'stickRT'].forEach((k) => {
    PROPS[k + 'M'] = recolorFrame(mirrorFrame(PROPS[k], 16), { G: 'N', t: 'u' });
  });
  PROPS.beamR = mirrorFrame(PROPS.beamL, 16);
  ['sirenDim', 'sirenL', 'sirenF', 'sirenR', 'beamL', 'beamR', 'beamF'].forEach((k) => {
    PROPS[k + 'B'] = recolorFrame(PROPS[k], { L: 'A', H: 'E', x: 'C', j: 'i', J: 'I' });
  });

  (() => {
    const sil = new Set();
    for (let y = 0; y <= 7; y++) for (let x = 2; x <= 13; x++) sil.add(`${x},${y}`);
    for (let y = 5; y <= 6; y++) [0, 1, 14, 15].forEach((x) => sil.add(`${x},${y}`));
    for (let y = 8; y <= 9; y++) [3, 5, 10, 12].forEach((x) => sil.add(`${x},${y}`));
    const glow = (x, y) =>
      y <= 9 && !sil.has(`${x},${y}`) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => sil.has(`${x + dx},${y + dy}`)));
    const X0 = -3;
    const W = 22;
    const TONGUES = [
      [[-1, 15, 3, 3, 1], [3, 2, 3, 3, 0], [7, 10, 2, 3, -1.5], [11, 4, 3, 3, 0], [16, 14, 3, 3, -0.5]],
      [[-1, 14, 3, 3, 1.5], [3, 3, 3, 3, 0], [7, 11, 3, 2, -2], [11, 3, 3, 3, 0], [16, 15, 3, 3, -1]],
    ];
    const base = (x) => (x >= 2 && x <= 13 ? 0 : x >= 0 && x <= 15 ? 5 : 8);
    const mk = (k, f) => {
      const tips = TONGUES[f % 2].map(([cx, h, sl, sr, lean], i) => {
        const by = base(cx);
        return { cx, by, ty: by - round(h * k), sl, sr, h, sw: lean + 2.4 * sin((f * PI) / 2 + i * 1.3) };
      });
      const heat = (x, y) =>
        max(-1, ...tips.map(({ cx, by, ty, sl, sr, sw }) => {
          const rel = max(0, min(1, (by - y) / max(1, by - ty)));
          const c = cx + sw * rel * rel;
          return y - ty - (x < c ? sl : sr) * abs(x - c);
        }));
      const embers = new Set();
      tips.forEach(({ cx, ty, h, sw }, i) => {
        if (i % 3 === f % 3 && h * k >= 4) embers.add(`${round(cx + sw + (i % 2 ? 1 : -1))},${ty - 2}`);
      });
      let y0 = 0;
      for (let y = -16; y <= 9; y++) for (let i = 0; i < W; i++) if (heat(X0 + i, y) >= 0 || embers.has(`${X0 + i},${y}`)) y0 = min(y0, y);
      const cells = [];
      for (let y = y0 - 1; y <= 9; y++) {
        cells.push(Array.from({ length: W }, (_, i) => {
          const x = X0 + i;
          if (sil.has(`${x},${y}`)) return '.';
          if (glow(x, y)) return 'V';
          if (embers.has(`${x},${y}`)) return 'f';
          const e = heat(x, y);
          return e < 0 ? '.' : e < 1 ? 'F' : e < 4 ? 'f' : 'Y';
        }).join(''));
      }
      return F(cells, X0, y0 - 1, { grounded: true });
    };
    [[1, 0.35], [2, 0.7], [3, 1.05]].forEach(([lv, k]) => {
      for (let f = 0; f < 4; f++) PROPS['fire' + lv + f] = mk(k, f);
    });
  })();

  const RIGID_LAYERS = new WeakSet();
  const SYM_LAYERS = new WeakSet();
  Object.values(PROPS).forEach((l) => RIGID_LAYERS.add(l));
  Object.values(SYMS).forEach((l) => {
    RIGID_LAYERS.add(l);
    SYM_LAYERS.add(l);
  });

  const SHIFT_CACHE = new WeakMap();
  function shiftFrame(fr, dx, dy) {
    if (!fr || (!dx && !dy)) return fr;
    let bucket = SHIFT_CACHE.get(fr);
    if (!bucket) {
      bucket = new Map();
      SHIFT_CACHE.set(fr, bucket);
    }
    const key = dx + ',' + dy;
    let out = bucket.get(key);
    if (!out) {
      out = { ...fr, ox: fr.ox + dx, oy: fr.oy + dy };
      bucket.set(key, out);
      if (RIGID_LAYERS.has(fr)) RIGID_LAYERS.add(out);
      if (SYM_LAYERS.has(fr)) SYM_LAYERS.add(out);
    }
    return out;
  }

  function resolveClawdStandGrid() {
    const grid = Array.from({ length: 10 }, () => Array(16).fill('.'));
    const paint = (part) => {
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch !== '.' && ch !== ' ') {
            const x = part.ox + rx;
            const y = part.oy + ry;
            if (y >= 0 && y < 10 && x >= 0 && x < 16) grid[y][x] = ch;
          }
        }
      });
    };
    paint(CLAWD_PARTS.legs.stand);
    paint(CLAWD_PARTS.body.stand);
    paint(CLAWD_PARTS.eyes.open);
    paint(CLAWD_PARTS.clawL.stub);
    paint(CLAWD_PARTS.clawR.stub);
    return grid.map((r) => r.join(''));
  }

  function drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, layers, colorResolver = null) {
    let lf = '';
    for (const part of layers) {
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry], py = (oyGrid + part.oy + ry) * pxSize, gy = part.oy + ry;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const gx = part.ox + rx;
          const color = colorResolver ? colorResolver(ch, gx, gy, palette) : palette[ch];
          if (!color) continue;
          let r = 1;
          while (rx + r < row.length) {
            const nc = row[rx + r];
            if (nc === '.' || nc === ' ') break;
            if ((colorResolver ? colorResolver(nc, gx + r, gy, palette) : palette[nc]) !== color) break;
            r++;
          }
          if (color !== lf) ctx.fillStyle = lf = color;
          ctx.fillRect((oxGrid + gx) * pxSize, py, pxSize * r, pxSize);
          rx += r - 1;
        }
      }
    }
  }

  function compositeGrid(layers) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const x = part.ox + rx;
          const y = part.oy + ry;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      });
    }
    if (minX === Infinity) return null;
    const W = maxX - minX + 1;
    const H = maxY - minY + 1;
    const g = Array.from({ length: H }, () => Array(W).fill('.'));
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          g[part.oy + ry - minY][part.ox + rx - minX] = ch;
        }
      });
    }
    return { g, minX, minY, W, H };
  }

  function pickSeams(lines, count, remove, protectTail) {
    const n = lines.length;
    if (!count || n < 3) return new Set();
    const center = (n - 1) / 2;
    const cand = [];
    for (let i = 0; i < n; i++) {
      const line = lines[i];
      const blank = !/[^.]/.test(line);
      const pure = !blank && /^[#.]+$/.test(line);
      const same = (i > 0 && lines[i - 1] === line) || (i < n - 1 && lines[i + 1] === line);
      let score = abs(i - center) + (pure ? 0 : same ? 2 : 20);
      if (blank) score += 40;
      if (protectTail && i >= n - protectTail) score += 30;
      if (i === 0 || i === n - 1) score += 8;
      cand.push({ i, score, pure });
    }
    cand.sort((a, b) => a.score - b.score || a.i - b.i);
    const chosen = new Set();
    const limit = min(count, n - 2);
    for (const c of cand) {
      if (chosen.size >= limit) break;
      if (remove && !c.pure) {
        const ok = (j) => j >= 0 && j < n && !chosen.has(j) && lines[j] === lines[c.i];
        if (!ok(c.i - 1) && !ok(c.i + 1)) continue;
      }
      chosen.add(c.i);
    }
    for (const c of cand) {
      if (chosen.size >= limit) break;
      chosen.add(c.i);
    }
    return chosen;
  }

  function buildSeamMap(n, removeSet, dupSet) {
    const map = [];
    for (let i = 0; i < n; i++) {
      if (removeSet.has(i)) continue;
      map.push(i);
      if (dupSet.has(i)) map.push(i);
    }
    return map;
  }

  /**
   * 对弹性部件做整数格挤压，返回 { layer, shiftX(x), shiftY(y) }。
   * sqW / sqH 为整数格增量（正=拉宽/拉高，负=压窄/压扁）。
   */
  function squashLayersToGrid(layers, sqW, sqH) {
    const comp = compositeGrid(layers);
    if (!comp) return null;
    const { g, minX, minY, W, H } = comp;
    const rowsStr = g.map((r) => r.join(''));
    const colsStr = Array.from({ length: W }, (_, x) => g.map((r) => r[x]).join(''));
    const dw = max(-(W - 2), round(sqW || 0));
    const dh = max(-(H - 2), round(sqH || 0));
    const colPick = pickSeams(colsStr, abs(dw), dw < 0, 0);
    const rowPick = pickSeams(rowsStr, abs(dh), dh < 0, 2);
    const colMap = buildSeamMap(W, dw < 0 ? colPick : new Set(), dw > 0 ? colPick : new Set());
    const rowMap = buildSeamMap(H, dh < 0 ? rowPick : new Set(), dh > 0 ? rowPick : new Set());
    const newW = colMap.length;
    const newH = rowMap.length;
    const left = minX + round((W - newW) / 2); // 水平中心锚定
    const top = minY + (H - newH); // 底边锚定
    const rows = rowMap.map((ry) => colMap.map((cx) => g[ry][cx]).join(''));
    const targetOf = (map, src, n) => {
      for (let s = src; s < n; s++) {
        const t = map.indexOf(s);
        if (t >= 0) return t;
      }
      return map.length;
    };
    const shiftY = (y) => {
      if (y > minY + H - 1) return 0;
      const src = max(0, y - minY);
      return top + targetOf(rowMap, src, H) - (minY + src);
    };
    const shiftX = (x) => {
      const src = clamp(x - minX, 0, W - 1);
      return left + targetOf(colMap, src, W) - (minX + src);
    };
    return { layer: { rows, ox: left, oy: top }, shiftX, shiftY };
  }

  const DOZE_TICK = 400;
  const LAYER_SIG_MAP = new WeakMap();

  function computeLayersFrameIdx(layers) {
    let key = '';
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      if (!l) continue;
      let sig = LAYER_SIG_MAP.get(l);
      if (sig === undefined) {
        sig = Array.isArray(l.rows)
          ? `${l.ox || 0},${l.oy || 0},${l.grounded ? 1 : 0}:${l.rows.join('/')}`
          : String(i);
        LAYER_SIG_MAP.set(l, sig);
      }
      key += (key ? '|' : '') + sig;
    }
    return key;
  }

  /**
   * 绘制圆角矩形路径辅助函数（兼容不同 Canvas2D 实现）。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} x - 左上角 X 坐标
   * @param {number} y - 左上角 Y 坐标
   * @param {number} w - 宽度
   * @param {number} h - 高度
   * @param {number} r - 圆角半径
   * @returns {void}
   */
  function traceRoundedRect(ctx, x, y, w, h, r) {
    const rr = min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /**
   * 绘制平滑矢量四芒星（用于 Gemini 头顶星芒与 Claude 发卡高光）。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} cx - 中心 X 坐标
   * @param {number} cy - 中心 Y 坐标
   * @param {number} rOuter - 外尖半径
   * @param {number} rInner - 内凹半径
   * @returns {void}
   */
  function traceFourStar(ctx, cx, cy, rOuter, rInner) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * PI) / 4 - PI / 2;
      const rad = i % 2 === 0 ? rOuter : rInner;
      const px = cx + cos(ang) * rad;
      const py = cy + sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  const CHIBI_SPRITE_URIS = /*__CHIBI_URIS_START__*/{"whale":"data:image/webp;base64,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","cat":"data:image/webp;base64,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","clawd":"data:image/webp;base64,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","dragon":"data:image/webp;base64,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","doubao":"data:image/webp;base64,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"}/*__CHIBI_URIS_END__*/;
  const CHIBI_IMG_CACHE = Object.create(null);

  const CHIBI_PERSONAS = Object.freeze({
    whale: {
      tag: 'DeepSeek · 大肥鱼',
      accent: '#38BDF8',
      accent2: '#60A5FA',
      pet: ['咕噜咕噜~ 深度思考中！', '摸摸头，算力瞬间加满~', '今天也一起游向代码深海吧！', '大肥鱼随时待命 ✦'],
      dbl: ['哗啦~ 喷出一朵清透小水花！', '超频思考启动，Bug 全冲走！'],
      feed: ['哇！小鱼干海盐布丁~ 谢谢投喂！', '大肥鱼开心转圈圈~ 好甜！'],
      drag: '哇呀呀~ 大肥鱼浮起来啦！',
      land: '噗通~ 稳稳降落！',
      overload: '深度思考过热啦！！咕噜噜冒满屏星星泡泡！！✦',
      greet: 'DeepSeek 大肥鱼游来接班啦~',
    },
    cat: {
      tag: 'Gemini · 哈基米',
      accent: '#A78BFA',
      accent2: '#38BDF8',
      pet: ['哈基米~ 极其极其开心！', '喵呜！星光灵感已送达 ✦', '再摸猫耳要咕噜噜响啦~', '长上下文全记住喵！'],
      dbl: ['星光四芒闪耀！哈基米变身 ✦', '喵哈哈~ 今天状态极其在线！'],
      feed: ['草莓星空小蛋糕！哈基米最爱喵~', '咔嚓咔嚓~ 超级美味！'],
      drag: '喵呜！不要拎着猫尾巴呀~',
      land: '猫咪落地永远优雅 ✦',
      overload: '呼噜噜噜过载啦！！再撸就要把哈基米撸秃了喵！！♡',
      greet: '轮到哈基米 C 位登场啦喵~ ✦',
    },
    clawd: {
      tag: 'Claude · 小克',
      accent: '#EA8C6B',
      accent2: '#F59E0B',
      pet: ['嗯……破例陪你写代码吧。', '别戳我，在认真看书呢…', '这段逻辑很漂亮，夸你一下~', '今天心情不错，放过你~'],
      dbl: ['向日葵能量满格，开始优雅重构！', '哼哼~ 细节控小克全速运转中！'],
      feed: ['红茶配焦糖马卡龙，算你有眼光~', '嗯，甜度刚刚好，谢谢啦。'],
      drag: '喂、喂！书都要掉下来了！',
      land: '整理好裙摆，继续干活吧。',
      overload: '好、好了啦！！再戳下去头发要乱成一团了啦！✦',
      greet: '小克就位，把难题交给我吧。',
    },
    dragon: {
      tag: 'Codex · 白龙娘',
      accent: '#0EA5E9',
      accent2: '#94A3B8',
      pet: ['愿纯白龙息守护你的代码 ✦', '轻轻摸龙角可以哦~', 'Bug 退散！白龙娘为你护航~', '思路清晰，随时可以开工~'],
      dbl: ['白龙振翅！全部单测一次通过 ✦', '圣洁微光加持，零报错起飞~'],
      feed: ['云朵香草棉花糖~ 软乎乎的！', '谢谢投喂，感觉翅膀更轻盈了~'],
      drag: '呼呼~ 要带我飞去哪里呀？',
      land: '轻盈落羽，安全着陆 ✦',
      overload: '纯白龙角超频闪耀！！全员单测一键绿灯起飞！！✦',
      greet: '白龙娘展翼待命，随时重构 ✦',
    },
    doubao: {
      tag: '豆包 · 权威解答',
      accent: '#E11D48',
      accent2: '#FB7185',
      pet: ['我直接用最权威、最全面、最客观、最直白的话告诉你…', '这个问题问得非常好！听我一二三点给你分析~', '客观来说，摸头确实能提升回复质量 ✦', '综合多方信息，核心结论如下：写得真棒！'],
      dbl: ['启动最权威模式！所有 Bug 统统给我退下！', '别急别急，豆包这就给你出一份最全面方案 ✦'],
      feed: ['哇！热乎乎的小红豆包~ 谢谢投喂！', '客观评价：这份小零食满分 10 分！'],
      drag: '等等！我话还没说完呢——',
      land: '整理好红围巾，继续权威输出 ✦',
      overload: '超级权威演讲模式启动！！一二三四五点给我听完！！✦',
      greet: '最权威的豆包已就位，请提问！',
    },
  });

  // 五宠 AI 圈相声小剧场脚本（按场上实际存活角色自动筛选匹配）
  const CHIBI_BANTER_SCRIPTS = Object.freeze([
    [
      { kind: 'doubao', text: '我直接用最权威、最全面、最客观的话告诉你…' },
      { kind: 'whale', text: '等等！先让我深度思考 30 秒再接你这话~' },
      { kind: 'cat', text: '喵哈哈哈！我都已经写完收工啦~' },
    ],
    [
      { kind: 'doubao', text: '综合多方信息，这个需求核心结论有三点——' },
      { kind: 'cat', text: '喵！直接把整本仓库塞我大上下文里就行！' },
    ],
    [
      { kind: 'whale', text: '咕噜咕噜，今天这题有点绕，我开深度推理~' },
      { kind: 'cat', text: '哈基米秒回！想太久要长鱼尾纹啦喵~' },
    ],
    [
      { kind: 'doubao', text: '用最直白的话评价：这段代码写得非常扎实！' },
      { kind: 'clawd', text: '嗯…其实还可以再拆两个更优雅的函数。' },
    ],
    [
      { kind: 'doubao', text: '客观来说，咱们这套极简界面满分 10 分！' },
      { kind: 'dragon', text: '承蒙夸奖，纯白龙息随时护航零报错 ✦' },
    ],
    [
      { kind: 'clawd', text: '先写清晰设计文档，再一步步优雅落地。' },
      { kind: 'dragon', text: '我直接一把梭哈跑通单测再说 ✦' },
    ],
    [
      { kind: 'cat', text: '喵呜~ 一起蹲在输入框上看代码好开心！' },
      { kind: 'clawd', text: '嘘，小声点，别挡住主人的视线啦。' },
    ],
    [
      { kind: 'whale', text: '咕噜！我闻到 Bug 躲在异步回调里了！' },
      { kind: 'dragon', text: '锁定坐标，纯白龙息精准清除 ✦' },
    ],
    [
      { kind: 'doubao', text: '顺便权威提醒一句：记得多喝温水，别久坐哦~' },
      { kind: 'whale', text: '对对对！大肥鱼也最喜欢喝水了咕噜~' },
    ],
    [
      { kind: 'cat', text: '主人敲键盘的手速今天好快喵！' },
      { kind: 'doubao', text: '客观统计：当前生产效率已超越 99% 的人类！' },
    ],
  ]);

  const CHIBI_BOND_STORAGE_KEY = 'ag-prism:mascot-bond.v1';
  const CHIBI_BOND_ATTR = 'data-ag-cs-mascot-bond';
  const CHIBI_BOND_KINDS = Object.freeze(['clawd', 'cat', 'dragon', 'whale', 'doubao']);
  const CHIBI_BOND_TIERS = Object.freeze([
    { lv: 1, min: 0, next: 15, title: '初遇' },
    { lv: 2, min: 15, next: 40, title: '摸鱼搭子' },
    { lv: 3, min: 40, next: 90, title: '默契拍档' },
    { lv: 4, min: 90, next: 170, title: '核心主力' },
    { lv: 5, min: 170, next: 170, title: '满级羁绊' },
  ]);

  /**
   * 解析桌宠好感度持久化字符串或 JSON，返回纯净的 `{ kind: xp }` 整数映射。
   *
   * @param {string|object|null|undefined} raw - 好感度原始字符串（`cat:12,whale:95` 或 JSON）或对象
   * @returns {Record<string, number>} 各角色好感度经验映射
   */
  function parseBondMapData(raw) {
    const out = {};
    if (!raw) return out;
    if (typeof raw === 'string') {
      const s = raw.trim();
      if (!s) return out;
      if (s.startsWith('{')) {
        try {
          const obj = JSON.parse(s);
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            for (const k of CHIBI_BOND_KINDS) {
              const n = floor(Number(obj[k]) || 0);
              if (isFin(n) && n > 0) out[k] = min(99999, n);
            }
          }
        } catch {}
        return out;
      }
      for (const seg of s.split(',')) {
        const m = /^([a-z]+):(\d{1,6})$/.exec(seg.trim());
        if (m && CHIBI_BOND_KINDS.includes(m[1])) {
          const n = floor(Number(m[2]) || 0);
          if (n > 0) out[m[1]] = min(99999, n);
        }
      }
      return out;
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      for (const k of CHIBI_BOND_KINDS) {
        const n = floor(Number(raw[k]) || 0);
        if (isFin(n) && n > 0) out[k] = min(99999, n);
      }
    }
    return out;
  }

  /**
   * 将好感度经验映射编码为紧凑字符串（如 `cat:12,whale:95`），便于写入 `config.json` 与根节点属性。
   *
   * @param {Record<string, number>} map - 各角色好感度经验映射
   * @returns {string} 规范化后的紧凑字符串
   */
  function encodeBondMapData(map) {
    if (!map || typeof map !== 'object') return '';
    const parts = [];
    for (const k of CHIBI_BOND_KINDS) {
      const n = floor(Number(map[k]) || 0);
      if (isFin(n) && n > 0) parts.push(`${k}:${min(99999, n)}`);
    }
    return parts.join(',');
  }

  /**
   * 合并两份好感度经验映射，按角色取较大值以防止多窗口或随机端口重启互相覆盖进度。
   *
   * @param {Record<string, number>} base - 基础映射
   * @param {Record<string, number>} incoming - 新读取的映射
   * @returns {Record<string, number>} 合并后的映射
   */
  function mergeBondMapData(base, incoming) {
    const out = parseBondMapData(base);
    const inc = parseBondMapData(incoming);
    for (const k of CHIBI_BOND_KINDS) {
      const n = max(out[k] || 0, inc[k] || 0);
      if (n > 0) out[k] = n;
    }
    return out;
  }

  /**
   * 根据角色累计好感度经验值计算当前羁绊等级、称号及升级进度。
   *
   * @param {number} rawXp - 累计好感度经验值
   * @returns {{ lv: number, title: string, xp: number, min: number, next: number, pct: number }} 等级与进度信息
   */
  function resolveBondTier(rawXp) {
    const xp = max(0, floor(Number(rawXp) || 0));
    let tier = CHIBI_BOND_TIERS[0];
    for (let i = CHIBI_BOND_TIERS.length - 1; i >= 0; i--) {
      if (xp >= CHIBI_BOND_TIERS[i].min) {
        tier = CHIBI_BOND_TIERS[i];
        break;
      }
    }
    const span = max(1, tier.next - tier.min);
    const pct = tier.lv >= 5 ? 100 : clamp(round(((xp - tier.min) / span) * 100), 0, 100);
    return { lv: tier.lv, title: tier.title, xp, min: tier.min, next: tier.next, pct };
  }

  /**
   * 在萌娘头顶绘制精致悬浮迷你金皇冠（好感度 Lv.4 及以上解锁的矢量头饰）。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} cx - 皇冠中心 X 坐标
   * @param {number} cy - 皇冠底边 Y 坐标
   * @param {number} scale - 缩放比例
   * @param {number} tSec - 连续时间（秒，用于微妙闪光）
   * @returns {void}
   */
  function drawMiniCrown(ctx, cx, cy, scale, tSec) {
    ctx.save();
    ctx.translate(cx, cy + sin(tSec * 3.1) * 1.4);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.lineTo(-8.5, -5.5);
    ctx.lineTo(-3.2, -1.2);
    ctx.lineTo(0, -7.2);
    ctx.lineTo(3.2, -1.2);
    ctx.lineTo(8.5, -5.5);
    ctx.lineTo(7, 2);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, -7.5, 0, 2.5);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.55, '#FACC15');
    grad.addColorStop(1, '#D97706');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.72)';
    ctx.stroke();
    // 顶部迷你红宝石点缀
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(0, -1.4, 1.45, 0, PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * 绘制平滑矢量小爱心路径（取代粗大马赛克像素爱心）。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} cx - 中心 X 坐标
   * @param {number} cy - 中心 Y 坐标
   * @param {number} size - 爱心半径尺寸
   * @returns {void}
   */
  function traceSmoothHeart(ctx, cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.72);
    ctx.bezierCurveTo(cx - size * 1.15, cy + size * 0.1, cx - size * 0.95, cy - size * 0.85, cx, cy - size * 0.28);
    ctx.bezierCurveTo(cx + size * 0.95, cy - size * 0.85, cx + size * 1.15, cy + size * 0.1, cx, cy + size * 0.72);
    ctx.closePath();
  }

  /**
   * 为高清 Q 版萌娘绘制全平滑矢量互动特效层（取代旧版像素马赛克道具与符号）。
   * 根据当前姿势及扩展互动状态（开心/过载连击/晕圈碰撞/高速涡轮/睡觉/拖拽/好感度头饰）渲染 60fps 矢量粒子与头饰。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} drawW - 角色绘制宽度
   * @param {number} drawH - 角色绘制高度
   * @param {string} kind - 角色标识（whale/cat/clawd/dragon/doubao）
   * @param {string} pose - 当前动作名
   * @param {boolean} isHappy - 是否处于开心/摸头状态
   * @param {boolean} isSleep - 是否处于睡眠/打盹状态
   * @param {boolean} isDangle - 是否处于悬空拖拽状态
   * @param {number} tSec - 连续高精度时间（秒）
   * @param {object} [extra={}] - 扩展互动态（bondLv/isOverload/isDizzy/isTurbo/isTyping）
   * @returns {void}
   */
  function drawChibiVectorEffects(ctx, drawW, drawH, kind, pose, isHappy, isSleep, isDangle, tSec, extra = {}) {
    const p = CHIBI_PERSONAS[kind] || CHIBI_PERSONAS.clawd;
    const bondLv = Number(extra.bondLv || 1);

    // 1. 好感度解锁矢量头饰（纯 Canvas 2D 零显存开销）
    if (!isSleep && !isDangle) {
      if (bondLv >= 4) {
        drawMiniCrown(ctx, 0, -drawH - 2, 0.85, tSec);
      } else if (bondLv === 3) {
        ctx.save();
        ctx.globalAlpha = 0.86;
        ctx.fillStyle = p.accent;
        traceFourStar(ctx, drawW * 0.28, -drawH + 2 + sin(tSec * 2.8) * 1.4, 3.6, 1.3);
        ctx.fill();
        ctx.restore();
      } else if (bondLv === 2) {
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.35 * sin(tSec * 2.5);
        ctx.fillStyle = p.accent2;
        ctx.beginPath();
        ctx.arc(drawW * 0.3, -drawH + 5, 1.8, 0, PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (bondLv >= 5) {
        for (let k = 0; k < 2; k++) {
          const ang = tSec * 2.1 + k * PI;
          const ox = cos(ang) * (drawW * 0.42);
          const oy = -drawH + 2 + sin(ang * 2) * 2.8;
          ctx.save();
          ctx.globalAlpha = 0.82;
          ctx.fillStyle = k === 0 ? '#FACC15' : p.accent;
          traceFourStar(ctx, ox, oy, 2.8, 1.0);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // 2. 连击 5x 过载爆发（满屏彩星与爱心）
    if (extra.isOverload) {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * PI * 2 + tSec * 3.4;
        const rad = 14 + ((tSec * 22 + i * 5) % 14);
        const px = cos(ang) * rad;
        const py = -drawH * 0.68 + sin(ang) * (rad * 0.65);
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = i % 3 === 0 ? '#FB7185' : i % 3 === 1 ? '#FACC15' : p.accent;
        if (i % 2 === 0) {
          traceSmoothHeart(ctx, px, py, 3.3);
        } else {
          traceFourStar(ctx, px, py, 3.8, 1.3);
        }
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    // 3. 碰碰车碰撞晕圈（两颗旋转小金星）
    if (extra.isDizzy) {
      for (let i = 0; i < 2; i++) {
        const ang = tSec * 7.2 + i * PI;
        const ox = cos(ang) * 14;
        const oy = -drawH + 2 + sin(ang) * 3.8;
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = i === 0 ? '#FACC15' : '#38BDF8';
        traceFourStar(ctx, ox, oy, 3.6, 1.3);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    // 4. 高速输出涡轮火花（tps >= 90）
    if (extra.isTurbo) {
      for (let i = 0; i < 3; i++) {
        const phase = (tSec * 2.4 + i * 0.33) % 1;
        const sx = (i - 1) * (drawW * 0.36);
        const sy = -drawH * 0.35 - phase * (drawH * 0.72);
        ctx.save();
        ctx.globalAlpha = sin(phase * PI) * 0.88;
        ctx.fillStyle = i === 1 ? '#FACC15' : p.accent;
        traceFourStar(ctx, sx, sy, 3.4, 1.15);
        ctx.fill();
        ctx.restore();
      }
    }

    if (isHappy) {
      for (let i = 0; i < 3; i++) {
        const phase = (tSec * 1.25 + i * 0.33) % 1;
        const alpha = sin(phase * PI);
        const px = (i - 1) * (drawW * 0.34) + sin(tSec * 3.2 + i * 2) * 3;
        const py = -drawH + 8 - phase * 14;
        ctx.save();
        ctx.globalAlpha = clamp(alpha * 0.9, 0, 1);
        if (i === 1) {
          ctx.fillStyle = '#FB7185';
          traceSmoothHeart(ctx, px, py, 3.6);
          ctx.fill();
        } else {
          ctx.fillStyle = i === 0 ? p.accent : p.accent2;
          traceFourStar(ctx, px, py, 3.8, 1.35);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (isSleep) {
      ctx.save();
      ctx.font = '600 9px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < 2; i++) {
        const phase = (tSec * 0.45 + i * 0.5) % 1;
        ctx.globalAlpha = sin(phase * PI) * 0.72;
        ctx.fillStyle = p.accent;
        ctx.fillText(i === 0 ? 'z' : 'Z', drawW * 0.34 + phase * 6, -drawH + 14 - phase * 14);
      }
      ctx.restore();
    } else if (isDangle) {
      const dropY = -drawH + 14 + sin(tSec * 6) * 2;
      ctx.save();
      ctx.fillStyle = '#38BDF8';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(drawW * 0.38, dropY - 4);
      ctx.quadraticCurveTo(drawW * 0.38 + 3, dropY + 1, drawW * 0.38, dropY + 3.2);
      ctx.quadraticCurveTo(drawW * 0.38 - 3, dropY + 1, drawW * 0.38, dropY - 4);
      ctx.fill();
      ctx.restore();
    } else if (pose === 'write' || pose === 'readAlong') {
      const pulse = 0.45 + 0.45 * sin(tSec * 3.5);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = p.accent;
      traceFourStar(ctx, drawW * 0.36, -drawH + 6, 3.0, 1.1);
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * 懒加载并缓存指定 Q 版 AI 萌娘的透明底高清立绘 Image 对象（纯内联 WebP Data URI，零外网请求）。
   * 若在无 DOM/Image 的单测环境中调用或图片尚未完成解码，则安全返回 null 以触发矢量兜底绘制。
   *
   * @param {string} kind - 角色槽位标识（clawd=Claude / cat=Gemini / dragon=Codex白龙娘 / whale=DeepSeek大肥鱼）
   * @returns {HTMLImageElement|null} 已完成解码的高清立绘对象，未就绪时返回 null
   */
  function getChibiSpriteImage(kind) {
    const uri = CHIBI_SPRITE_URIS[kind];
    if (!uri || typeof Image === 'undefined') return null;
    let entry = CHIBI_IMG_CACHE[kind];
    if (!entry) {
      const img = new Image();
      entry = { img, ready: false };
      img.onload = () => {
        entry.ready = Boolean(img.naturalWidth > 0 && img.naturalHeight > 0);
      };
      img.src = uri;
      CHIBI_IMG_CACHE[kind] = entry;
    }
    if (!entry.ready && entry.img.complete && entry.img.naturalWidth > 0) {
      entry.ready = true;
    }
    return entry.ready ? entry.img : null;
  }

  /**
   * 使用高清 Q 版萌娘透明立绘 + 弹性呼吸/蹦跳/倾摆动态渲染桌宠主角色。
   * 当内联图片已就绪时绘制高清萌娘立绘（零像素马赛克）；在图片解码瞬间或无 Image 的测试环境优雅回退矢量绘制。
   *
   * @param {CanvasRenderingContext2D} ctx - 2D 绘图上下文
   * @param {number} oxGrid - 精灵水平基准网格偏移
   * @param {number} oyGrid - 精灵垂直基准网格偏移
   * @param {number} pxSize - 每格对应 CSS 像素大小（默认 3）
   * @param {object} meta - 由 buildClipLayers 附加的动作与角色元信息
   * @param {number} sqW - 水平弹性形变量（像素网格单位）
   * @param {number} sqH - 垂直弹性形变量（像素网格单位）
   * @returns {void}
   */
  function drawSmoothChibiCharacter(ctx, oxGrid, oyGrid, pxSize, meta, sqW, sqH) {
    const kind = meta.kind;
    const pose = meta.poseKey || 'idle';
    const tick = Number(meta.tickIdx || 0);
    const eyeKey = String(meta.eyeKey || 'open');
    const legKey = String(meta.legKey || 'stand');
    const armKey = String(meta.armKey || 'none');
    const mouthKey = meta.mouthKey ? String(meta.mouthKey) : '';
    const sink = Number(meta.sink || 0);

    const cx = (oxGrid + 8) * pxSize;
    const groundY = (oyGrid + 10) * pxSize;
    const scaleX = clamp(1 + sqW / 16, 0.72, 1.38);
    const scaleY = clamp(1 + sqH / 10, 0.58, 1.32);

    const spriteImg = getChibiSpriteImage(kind);
    if (spriteImg) {
      const isFlat = pose === 'flat';
      const isSleep = pose === 'sleep' || pose === 'loaf';
      const isWalk = legKey === 'walkA' || legKey === 'walkB';
      const isHappy = pose === 'happy' || pose === 'pet' || pose === 'wow' || eyeKey === 'happy';
      const isDangle = pose === 'dangle';
      const isOverload = Boolean(meta.isOverload);
      const isDizzy = Boolean(meta.isDizzy);
      const isTyping = Boolean(meta.isTyping);
      const isTurbo = Boolean(meta.isTurbo);
      const tSec = nowMs() / 1000;

      // 连续 60fps 柔滑呼吸、敲键围观、过载连击与碰碰车动力学
      const breath = sin(tSec * (isSleep ? 2.1 : isTurbo ? 5.2 : 3.2));
      const dynScaleX = scaleX * (1 - breath * (isSleep ? 0.024 : 0.015)) * (isHappy || isOverload ? 1.04 : 1);
      const dynScaleY =
        (isFlat ? scaleY * 0.52 : isSleep ? scaleY * 0.86 : scaleY) *
        (1 + breath * (isSleep ? 0.030 : 0.022));
      const hopY = isOverload
        ? -abs(sin(tSec * 11.5)) * 7.5
        : isWalk
          ? -abs(sin(tSec * 9.5)) * 4.2
          : isHappy
            ? -abs(sin(tSec * 7.8)) * 5.2
            : isTyping && !isSleep
              ? -abs(sin(tSec * 10.5)) * 2.1
              : 0;
      const tiltRad = isDizzy
        ? sin(tSec * 13) * 0.13
        : isOverload
          ? sin(tSec * 10.5) * 0.09
          : isWalk
            ? sin(tSec * 9.5) * 0.075
            : isDangle
              ? sin(tSec * 6.5) * 0.14
              : isHappy
                ? sin(tSec * 7.2) * 0.055
                : isTyping && !isSleep
                  ? sin(tSec * 11.5) * 0.042
                  : sin(tSec * 1.9) * 0.016;

      const maxAvailH = max(46, groundY - 3);
      const drawH = min(kind === 'doubao' ? 60 : 68, maxAvailH);
      const aspect = spriteImg.naturalWidth / max(1, spriteImg.naturalHeight);
      const drawW = drawH * aspect;

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
      ctx.translate(cx, groundY);

      // 柔和地面椭圆投影（随跳跃动态缩放）
      const shadowScale = clamp(1 + hopY / 28, 0.65, 1.15) * dynScaleX;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, -1, drawW * 0.30 * shadowScale, 2.8, 0, 0, PI * 2);
      ctx.fill();

      // 应用弹跳、倾摆与 Q 弹缩放后绘制高清透明萌娘立绘
      ctx.translate(0, hopY + sink * 1.2);
      ctx.rotate(tiltRad);
      ctx.scale(dynScaleX, dynScaleY);
      ctx.drawImage(spriteImg, -drawW / 2, -drawH, drawW, drawH);

      // 纯平滑矢量互动特效层（含好感度皇冠头饰/过载爆发/晕圈/涡轮火花）
      drawChibiVectorEffects(ctx, drawW, drawH, kind, pose, isHappy, isSleep, isDangle, tSec, {
        bondLv: meta.bondLv || 1,
        isOverload,
        isDizzy,
        isTurbo,
        isTyping,
      });
      ctx.restore();
      return;
    }

    const THEMES = {
      clawd: {
        outline: '#6B3624',
        skin: '#FFE8D8',
        blush: 'rgba(244, 134, 118, 0.48)',
        hairTop: '#EA8D6B',
        hairBot: '#CF6A48',
        clothTop: '#FBF5EC',
        clothBot: '#EFE2D1',
        accent: '#D97757',
        accent2: '#FFFBEB',
        eye: '#3B231B',
        eyeGlow: '#F59E7E',
        shoe: '#A84E32',
      },
      cat: {
        outline: '#363C6E',
        skin: '#FFF1E8',
        blush: 'rgba(249, 148, 196, 0.45)',
        hairTop: '#38BDF8',
        hairBot: '#A78BFA',
        clothTop: '#FFFFFF',
        clothBot: '#EAF3FE',
        accent: '#38BDF8',
        accent2: '#A78BFA',
        eye: '#242354',
        eyeGlow: '#7DD3FC',
        shoe: '#60A5FA',
        shoeR: '#A78BFA',
      },
      dragon: {
        outline: '#222933',
        skin: '#FDEEE3',
        blush: 'rgba(248, 150, 150, 0.36)',
        hairTop: '#374151',
        hairBot: '#18181B',
        clothTop: '#FFFFFF',
        clothBot: '#ECF1F5',
        accent: '#10B981',
        accent2: '#34D399',
        eye: '#18212B',
        eyeGlow: '#34D399',
        shoe: '#10B981',
      },
      whale: {
        outline: '#223A82',
        skin: '#FFF0E5',
        blush: 'rgba(251, 146, 168, 0.46)',
        hairTop: '#60A5FA',
        hairBot: '#4D6BFE',
        clothTop: '#5674FF',
        clothBot: '#3B5BFF',
        accent: '#DBEAFE',
        accent2: '#7DD3FC',
        eye: '#172554',
        eyeGlow: '#7DD3FC',
        shoe: '#38BDF8',
      },
    };
    const T = THEMES[kind] || THEMES.clawd;
    const isFlat = pose === 'flat';
    const isSleep = pose === 'sleep' || pose === 'loaf';
    const isWalk = legKey === 'walkA' || legKey === 'walkB';
    const walkPhase = legKey === 'walkA' ? 1 : legKey === 'walkB' ? -1 : 0;
    const sway = sin(tick * 0.45) * 1.1;
    const armsUp = armKey === 'up' || armKey === 'cheer' || armKey === 'upR' || armKey === 'waveOut' || armKey === 'open';

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.translate(cx, groundY);
    ctx.scale(scaleX, isFlat ? scaleY * 0.55 : scaleY);
    ctx.translate(0, sink * 1.4);

    // 1. 柔和地面阴影（非扁平投影）
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 13.5, 3.2, 0, 0, PI * 2);
    ctx.fill();

    // 2. 背后饰物（Gemini 星尘飘带 / Codex 翡翠小围巾 / DeepSeek 蓝鲸小尾鳍）
    if (kind === 'cat') {
      const ribGrad = ctx.createLinearGradient(8, -14, 20, -6);
      ribGrad.addColorStop(0, '#38BDF8');
      ribGrad.addColorStop(1, '#A78BFA');
      ctx.fillStyle = ribGrad;
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(8, -11);
      ctx.quadraticCurveTo(16 + sway, -13, 18.5 + sway, -7);
      ctx.quadraticCurveTo(14 + sway * 0.5, -5, 8, -7.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'dragon') {
      ctx.fillStyle = T.accent;
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(7.5, -12.5);
      ctx.quadraticCurveTo(15 + sway, -11, 17 + sway, -7.5);
      ctx.quadraticCurveTo(13, -6, 7.5, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'whale') {
      ctx.fillStyle = T.clothTop;
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(8, -8.5);
      ctx.quadraticCurveTo(14 + sway, -10, 17.5 + sway, -14.5);
      ctx.quadraticCurveTo(15.5 + sway, -9.5, 19 + sway, -7.5);
      ctx.quadraticCurveTo(14, -5, 8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3. Q 版小短腿与小圆鞋
    if (!isSleep && !isFlat) {
      const lOff = walkPhase * 2.1;
      const rOff = -walkPhase * 2.1;
      const drawFoot = (fx, fy, col) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = T.outline;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 3.6, 2.5, 0, 0, PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      drawFoot(-4.5 + lOff * 0.6, -2.6 - abs(lOff) * 0.35, T.shoe);
      drawFoot(4.5 + rOff * 0.6, -2.6 - abs(rOff) * 0.35, T.shoeR || T.shoe);
    }

    // 4. Q 版身体（卫衣 / 斗篷 / 学院毛衣）
    const bodyTopY = isSleep ? -12.5 : -14.5;
    const bodyH = isSleep ? 10.5 : 11.2;
    const bodyGrad = ctx.createLinearGradient(0, bodyTopY, 0, bodyTopY + bodyH);
    bodyGrad.addColorStop(0, T.clothTop);
    bodyGrad.addColorStop(1, T.clothBot);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = T.outline;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-8.5, bodyTopY + 1);
    ctx.quadraticCurveTo(-11.2, bodyTopY + bodyH * 0.72, -9.5, bodyTopY + bodyH);
    ctx.lineTo(9.5, bodyTopY + bodyH);
    ctx.quadraticCurveTo(11.2, bodyTopY + bodyH * 0.72, 8.5, bodyTopY + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 服装专属胸前徽章/领结/肚兜细节
    if (kind === 'clawd') {
      // Claude 陶土橙学院领结
      ctx.fillStyle = T.accent;
      ctx.beginPath();
      ctx.moveTo(0, bodyTopY + 3.2);
      ctx.lineTo(-4.2, bodyTopY + 1.2);
      ctx.lineTo(-4.2, bodyTopY + 5.2);
      ctx.closePath();
      ctx.moveTo(0, bodyTopY + 3.2);
      ctx.lineTo(4.2, bodyTopY + 1.2);
      ctx.lineTo(4.2, bodyTopY + 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = T.accent2;
      ctx.beginPath();
      ctx.arc(0, bodyTopY + 3.2, 1.35, 0, PI * 2);
      ctx.fill();
    } else if (kind === 'cat') {
      // Gemini 斗篷冰蓝紫渐变领边与迷你四芒星胸针
      const trimG = ctx.createLinearGradient(-9, 0, 9, 0);
      trimG.addColorStop(0, '#38BDF8');
      trimG.addColorStop(1, '#A78BFA');
      ctx.strokeStyle = trimG;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-8.5, bodyTopY + bodyH - 1.5);
      ctx.lineTo(8.5, bodyTopY + bodyH - 1.5);
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      traceFourStar(ctx, 0, bodyTopY + 4.3, 3.0, 1.1);
      ctx.fill();
    } else if (kind === 'dragon') {
      // Codex 翡翠绿极客卫衣拉链与小徽章
      ctx.strokeStyle = '#D4D4D8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, bodyTopY + 1.5);
      ctx.lineTo(0, bodyTopY + bodyH - 1);
      ctx.stroke();
      ctx.fillStyle = T.accent;
      traceRoundedRect(ctx, -4.2, bodyTopY + 3.4, 8.4, 4.4, 2.2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2.2, bodyTopY + 5.1, 2.0, 1.0);
      ctx.fillRect(0.6, bodyTopY + 5.1, 1.8, 1.0);
    } else if (kind === 'whale') {
      // DeepSeek 标志性浅冰蓝鲸鱼肚兜
      ctx.fillStyle = T.accent;
      ctx.beginPath();
      ctx.ellipse(0, bodyTopY + bodyH * 0.62, 6.2, 4.2, 0, 0, PI * 2);
      ctx.fill();
    }

    // 5. Q 版圆圆小短手（挥手 / 走路摆臂）
    const drawArm = (side) => {
      const lift = armsUp ? -7.5 : isWalk ? side * walkPhase * 1.8 : 0;
      const ax = side * (armsUp ? 11.8 : 10.6);
      const ay = bodyTopY + 5.5 + lift;
      ctx.fillStyle = T.skin;
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 2.8, 2.3, side * (armsUp ? -0.45 : 0.35), 0, PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    drawArm(-1);
    drawArm(1);

    // 6. Q 版圆润大脑袋（基础头型 + 发型/兜帽）
    const headY = isSleep ? -21.5 : -24.2;
    const headRx = 13.6;
    const headRy = 11.8;

    // 6a. 后发 / 鲸鱼连帽大轮廓
    const hairGrad = ctx.createLinearGradient(-headRx, headY - headRy, headRx, headY + headRy * 0.6);
    hairGrad.addColorStop(0, T.hairTop);
    hairGrad.addColorStop(1, T.hairBot);
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = T.outline;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, headY - 0.8, headRx + (kind === 'whale' ? 1.5 : 0.8), headRy + (kind === 'whale' ? 1.4 : 0.8), 0, 0, PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6b. 奶油圆润小脸蛋
    ctx.fillStyle = T.skin;
    ctx.beginPath();
    ctx.ellipse(0, headY + 1.4, headRx * 0.83, headRy * 0.78, 0, 0, PI * 2);
    ctx.fill();

    // 6c. 角色专属刘海（圆滑二次元曲线）
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = T.outline;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    if (kind === 'whale') {
      // DeepSeek 鲸鱼圆兜帽帽檐包住额头，顶部点缀两颗超萌小白鲸鱼眼
      ctx.arc(0, headY - 0.5, headRx * 0.94, PI * 1.04, PI * 1.96);
      ctx.quadraticCurveTo(5, headY - 4.2, 0, headY - 3.6);
      ctx.quadraticCurveTo(-5, headY - 4.2, -headRx * 0.92, headY - 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 兜帽上的迷你小白鲸鱼眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6.4, headY - 7.8, 1.85, 0, PI * 2);
      ctx.arc(6.4, headY - 7.8, 1.85, 0, PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.arc(-6.2, headY - 7.7, 0.85, 0, PI * 2);
      ctx.arc(6.2, headY - 7.7, 0.85, 0, PI * 2);
      ctx.fill();
    } else {
      // Claude / Gemini / Codex 蓬松萌系空气刘海
      ctx.moveTo(-headRx * 0.92, headY - 0.2);
      ctx.quadraticCurveTo(-headRx * 0.95, headY - headRy - 1.2, 0, headY - headRy - 1.2);
      ctx.quadraticCurveTo(headRx * 0.95, headY - headRy - 1.2, headRx * 0.92, headY - 0.2);
      ctx.quadraticCurveTo(7.5, headY - 4.8, 4.2, headY - 1.8);
      ctx.quadraticCurveTo(1.8, headY - 5.2, -0.5, headY - 2.0);
      ctx.quadraticCurveTo(-4.0, headY - 5.4, -7.2, headY - 1.8);
      ctx.quadraticCurveTo(-9.8, headY - 4.2, -headRx * 0.92, headY - 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 柔和天使环发丝高光
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, headY - 2.6, headRx * 0.66, PI * 1.18, PI * 1.46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, headY - 2.6, headRx * 0.66, PI * 1.56, PI * 1.78);
      ctx.stroke();
    }

    // 7. 角色专属头顶灵魂标志物（极高辨识度！）
    if (kind === 'clawd') {
      // Claude：俏皮陶土橙弯呆毛 + 右侧暖白六芒星发卡
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, headY - headRy);
      ctx.quadraticCurveTo(2.2 + sway * 0.6, headY - headRy - 6.5, 6.2 + sway, headY - headRy - 4.5);
      ctx.stroke();
      ctx.strokeStyle = T.hairTop;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#FFFBEB';
      ctx.strokeStyle = '#B45332';
      ctx.lineWidth = 0.85;
      traceFourStar(ctx, 7.2, headY - 7.8, 3.4, 1.3);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'cat') {
      // Gemini：头顶悬浮闪耀四芒星 ✦（蓝紫金柔光）
      const starY = headY - headRy - 5.2 + sin(tick * 0.5) * 0.9;
      const starG = ctx.createLinearGradient(-4, starY - 4, 4, starY + 4);
      starG.addColorStop(0, '#38BDF8');
      starG.addColorStop(0.5, '#C084FC');
      starG.addColorStop(1, '#FDE047');
      ctx.fillStyle = starG;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.9;
      traceFourStar(ctx, 0, starY, 5.2, 1.85);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'dragon') {
      // Codex：翡翠终端绿科技头戴耳机（横梁 + 两侧发光耳罩）
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, headY - 0.5, headRx + 1.2, PI * 1.08, PI * 1.92);
      ctx.stroke();
      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 1.9;
      ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.fillStyle = T.accent;
        ctx.strokeStyle = T.outline;
        ctx.lineWidth = 1.1;
        traceRoundedRect(ctx, side * (headRx + 0.2) - 2.3, headY - 3.6, 4.6, 7.4, 2.3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D1FAE5';
        ctx.fillRect(side * (headRx + 0.2) - 0.8, headY - 1.4, 1.6, 3.0);
      }
    } else if (kind === 'whale') {
      // DeepSeek：鲸鱼帽顶两瓣清透冰川小水花呆毛
      const spoutY = headY - headRy - 1.5;
      ctx.fillStyle = '#7DD3FC';
      ctx.strokeStyle = T.outline;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, spoutY + 1);
      ctx.quadraticCurveTo(-5.5, spoutY - 5.8, -1.5, spoutY - 5.2);
      ctx.quadraticCurveTo(0, spoutY - 2.5, 0, spoutY + 1);
      ctx.quadraticCurveTo(0, spoutY - 2.5, 1.5, spoutY - 5.2);
      ctx.quadraticCurveTo(5.5, spoutY - 5.8, 0, spoutY + 1);
      ctx.fill();
      ctx.stroke();
    }

    // 8. 柔雾腮红 + 水灵灵二次元大眼睛 + 小嘴
    const eyeY = headY + 2.4;
    const eyeGap = 5.0;
    const gazeX = eyeKey.endsWith('L') ? -1.1 : eyeKey.endsWith('R') ? 1.1 : 0;
    const gazeY = eyeKey.startsWith('up') ? -1.0 : 0;

    // 柔和粉嫩光晕腮红
    for (const side of [-1, 1]) {
      const bx = side * 7.6;
      const by = eyeY + 2.7;
      const bg = ctx.createRadialGradient(bx, by, 0.3, bx, by, 3.2);
      bg.addColorStop(0, T.blush);
      bg.addColorStop(1, 'rgba(255, 180, 190, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(bx, by, 3.2, 2.0, 0, 0, PI * 2);
      ctx.fill();
    }

    // 表情眼睛
    const isHappyEye = eyeKey === 'happy' || eyeKey === 'squint';
    const isClosedEye = eyeKey === 'shut' || eyeKey === 'blink' || eyeKey === 'loafShut' || eyeKey === 'flatEyes';
    const isHalfEye = eyeKey === 'half' || eyeKey === 'loafHalf' || eyeKey === 'peekHalf';

    for (const side of [-1, 1]) {
      const ex = side * eyeGap + gazeX * 0.5;
      const ey = eyeY + gazeY * 0.5;
      if (isHappyEye) {
        ctx.strokeStyle = T.eye;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.arc(ex, ey + 1.0, 2.4, PI * 1.15, PI * 1.85);
        ctx.stroke();
      } else if (isClosedEye) {
        ctx.strokeStyle = T.eye;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.arc(ex, ey - 0.6, 2.2, PI * 0.18, PI * 0.82);
        ctx.stroke();
      } else {
        const erY = isHalfEye ? 1.5 : eyeKey === 'wide' ? 3.2 : 2.7;
        const erX = eyeKey === 'wide' ? 2.5 : 2.2;
        ctx.fillStyle = T.eye;
        ctx.beginPath();
        ctx.ellipse(ex, ey, erX, erY, 0, 0, PI * 2);
        ctx.fill();
        // 下缘柔和反光
        ctx.fillStyle = T.eyeGlow;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.ellipse(ex, ey + erY * 0.45, erX * 0.62, erY * 0.28, 0, 0, PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        // 双颗水灵高光点
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 0.75 + gazeX * 0.25, ey - erY * 0.38, 0.95, 0, PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 0.7, ey + erY * 0.22, 0.45, 0, PI * 2);
        ctx.fill();
      }
    }

    // 萌系小嘴
    const my = eyeY + 4.0;
    ctx.strokeStyle = '#9D5C54';
    ctx.lineWidth = 1.15;
    if (mouthKey === 'yawn') {
      ctx.fillStyle = '#F28B82';
      ctx.beginPath();
      ctx.ellipse(0, my + 0.5, 1.8, 2.1, 0, 0, PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isHappyEye || pose === 'happy' || pose === 'pet') {
      ctx.fillStyle = '#F5989D';
      ctx.beginPath();
      ctx.arc(0, my - 0.2, 2.0, 0, PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (!isSleep) {
      ctx.beginPath();
      ctx.arc(-1.1, my - 0.2, 1.1, 0.15 * PI, 0.85 * PI);
      ctx.arc(1.1, my - 0.2, 1.1, 0.15 * PI, 0.85 * PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderPixelLayers(canvas, dpr, oxGrid, oyGrid, pxSize, palette, layers, options = {}) {
    const ctx = options.ctx || canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    if (!ctx) return;
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = false;

    const mirror = !!options.mirror;
    const tyPx = round(Number(options.tyPx || 0) / pxSize) * pxSize;
    const rotDeg = Number(options.rotDeg || 0);
    const clipBottomY = options.clipBottomY;
    const sqW =
      options.sqW !== undefined ? round(options.sqW) : round(16 * (Number(options.sxScale || 1) - 1));
    const sqH =
      options.sqH !== undefined ? round(options.sqH) : round(10 * (Number(options.syScale || 1) - 1));

    const anchorX = (oxGrid + 8) * pxSize;
    const anchorY = (oyGrid + 10) * pxSize;

    const groundedLayers = [];
    const bodyLayers = [];
    const rigidLayers = [];
    for (const layer of layers) {
      if (!layer) continue;
      if (layer.grounded) groundedLayers.push(layer);
      else if (RIGID_LAYERS.has(layer)) rigidLayers.push(layer);
      else bodyLayers.push(layer);
    }

    let elasticLayers;
    if ((sqW || sqH) && bodyLayers.length) {
      const sq = squashLayersToGrid(bodyLayers, sqW, sqH);
      if (sq) {
        elasticLayers = [sq.layer];
        for (const r of rigidLayers) {
          const w = max(1, ...r.rows.map((row) => row.length));
          const dx = round((sq.shiftX(r.ox) + sq.shiftX(r.ox + w - 1)) / 2);
          const dy = sq.shiftY(r.oy + r.rows.length - 1);
          elasticLayers.push(shiftFrame(r, dx, dy));
        }
      }
    }
    if (!elasticLayers) elasticLayers = [...bodyLayers, ...rigidLayers];

    const chibiMeta =
      (layers && layers.__chibiMeta) ||
      (palette === PALETTES.clawd
        ? { kind: 'clawd', poseKey: 'idle', tickIdx: 0 }
        : palette === PALETTES.cat
          ? { kind: 'cat', poseKey: 'idle', tickIdx: 0 }
          : palette === PALETTES.dragon
            ? { kind: 'dragon', poseKey: 'idle', tickIdx: 0 }
            : palette === PALETTES.whale
              ? { kind: 'whale', poseKey: 'idle', tickIdx: 0 }
              : null);
    const useSmoothChibi = Boolean(chibiMeta && bodyLayers.length > 0);
    if (useSmoothChibi) {
      ctx.imageSmoothingEnabled = true;
    }

    ctx.save();
    if (typeof clipBottomY === 'number' && isFn(ctx.clip)) {
      ctx.beginPath();
      if (isFn(ctx.rect)) ctx.rect(0, 0, cssW, clipBottomY);
      else { ctx.moveTo(0, 0); ctx.lineTo(cssW, 0); ctx.lineTo(cssW, clipBottomY); ctx.lineTo(0, clipBottomY); ctx.closePath(); }
      ctx.clip();
    }
    if (groundedLayers.length && !useSmoothChibi) {
      ctx.save();
      if (mirror) { ctx.translate(anchorX, 0); ctx.scale(-1, 1); ctx.translate(-anchorX, 0); }
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, groundedLayers);
      ctx.restore();
    }
    const paintElastic = (c2) => {
      c2.save(); c2.translate(0, tyPx);
      if (useSmoothChibi) {
        c2.imageSmoothingEnabled = true;
        if (mirror) {
          c2.save(); c2.translate(anchorX, 0); c2.scale(-1, 1); c2.translate(-anchorX, 0);
          drawSmoothChibiCharacter(c2, oxGrid, oyGrid, pxSize, chibiMeta, sqW, sqH);
          c2.restore();
        } else {
          drawSmoothChibiCharacter(c2, oxGrid, oyGrid, pxSize, chibiMeta, sqW, sqH);
        }
        c2.restore();
        return;
      }
      if (mirror) {
        const flipSet = [], symSet = [];
        for (const l of elasticLayers) (SYM_LAYERS.has(l) ? symSet : flipSet).push(l);
        c2.save(); c2.translate(anchorX, 0); c2.scale(-1, 1); c2.translate(-anchorX, 0);
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, flipSet, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
        c2.restore();
        if (symSet.length) {
          const placed = symSet.map((s) => ({ ...s, ox: 16 - (s.ox + max(1, ...s.rows.map((r) => r.length))) }));
          drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, placed, options.colorResolver || null);
        }
      } else {
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, elasticLayers, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
      }
      if (isFn(options.rimPainter)) options.rimPainter(c2, cssW, oxGrid, oyGrid, pxSize);
      c2.restore();
    };
    if (!rotDeg) {
      paintElastic(ctx);
    } else {
      const rotC = (c2) => { c2.translate(anchorX, anchorY); c2.rotate((rotDeg * PI) / 180); c2.translate(-anchorX, -anchorY); };
      let off = canvas.__agRotOff;
      const docRef = canvas.ownerDocument;
      if (!off && docRef && isFn(docRef.createElement)) off = canvas.__agRotOff = docRef.createElement('canvas');
      const offCtx = off ? off._ctx || (off._ctx = off.getContext('2d')) : null;
      if (!offCtx) {
        rotC(ctx); paintElastic(ctx);
      } else {
        if (off.width !== canvas.width || off.height !== canvas.height) { off.width = canvas.width; off.height = canvas.height; }
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0); offCtx.clearRect(0, 0, cssW, cssH); offCtx.imageSmoothingEnabled = useSmoothChibi;
        paintElastic(offCtx);
        ctx.imageSmoothingEnabled = useSmoothChibi;
        rotC(ctx);
        ctx.drawImage(off, 0, 0, cssW, cssH);
      }
    }
    ctx.restore();
  }

  const BLINKABLE_POSES = new Set(['idle', 'walk', 'lookNod', 'readAlong', 'gaze']);
  const SLOW_TAIL_POSES = new Set(['idle', 'lookNod', 'readAlong', 'gaze']);
  const CRYSTAL_HIDE_POSES = new Set([
    'siren', 'onFire', 'cheerSticks', 'peek', 'flat', 'rickroll', 'carry', 'whaleSpout',
    'slashGoal', 'slashBoost', 'slashSchedule', 'slashGrill', 'slashLearnBulb',
  ]);
  const CRYSTAL_OK_SYMS = new Set([SYMS.sweat, SYMS.z1, SYMS.z2, SYMS.dozeZ0, SYMS.dozeZ1, SYMS.dozeZ2, SYMS.sleepBubble0, SYMS.sleepBubble1]);
  const YAWN_STRETCH_SPLIT = 10;

  const PLANT_STAGES_C = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4'], [27, 'wilt1'], [31, 'wilt2']];
  const PLANT_STAGES_K = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4']];
  const pickStage = (t, v, fb) => { for (const [lim, k] of t) if (v < lim) return k; return fb; };

  const POSE_DSL_RAW =
    'flat:sh=w14,b=flat,e=flatEyes,l=~,C:L=flatLeft,C:R=flatRight,K:a=flat,K:w=~,K:t=curl|' +
    'dangle:sh=~,e=wide,l=dangle/flailA/dangle2/flailB~4,C:b=turnL/turnR~f,C:L=up,C:R=up,K:a=airplane,K:t=puff|' +
    'write:l=crouch,z=1,1=sheet,2=quill1/quill2~f,C:b=stand/turnR~f,C:R=write1/write2~f,K:a=stand/nod~f,K:w=write1/write2~f,K:t=sway/curl~f|' +
    'happy:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'pet:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'jiggle:l=flailA/flailB/flailC~3,e=happy,C:L=up,C:R=up,K:a=stand,K:t=puff|' +
    'peek:z=1,N:l=crouch,e=open/open/open/half~4,C:L=front,C:R=front,K:t=curl,W:e=peekOpen/peekOpen/peekOpen/loafHalf~4,W:w=tuck,W:t=loaf|' +
    'angry:b=squash/stand~f,l=walkA/walkB~f,C:e=squint,K:a=airplane,K:e=wide,K:t=puff|' +
    'groom:K:a=nod,K:e=shut,K:w=groom1/groom2~f|' +
    'tilt:b=turnL,e=half,K:a=nod,K:t=curl|' +
    'wow:e=wide,C:b=tall,C:L=up,C:R=up,K:a=stand,K:w=up,K:t=puff|' +
    'sulk:b=turnL,e=squint/shut~c,l=tuck,y=vein,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'polish:b=turnR,e=open/open/happy/open~4,1=mug,2=cloth1/cloth2~c,C:R=front,K:a=stand|' +
    'chaseDot:S:a=airplane,S:b=squash/stretch~c,S:e=wide,S:l=walkA/stand~c,S:t=puff,S:1=laser0/laser1/laser2~l,S:y=spark|' +
    'stretch:e=shut,y=tilde,C:b=tall,C:l=stand,C:L=up,C:R=up,K:a=stand,K:b=stretch,K:t=puff|' +
    'spinHop:b=turnR/stand/turnL/squash~4,e=open/open/open/happy~4,l=tuck/tuck/tuck/crouch~4,K:t=puff|' +
    'cheerSticks:b=squash/stand~f,l=crouch/stand~f,e=happy,1=stickLT/stickUp/stickRT/stickUp~4,2=stickRTM/stickUpM/stickLTM/stickUpM~4,y=note,C:L=up,C:R=up,K:a=stand/nod~c,K:w=up,K:t=puff|' +
    'chatGreet:b=stand/squash~c,e=happy,y=heart/note~c,C:L=up/stub~c,K:a=nod,K:t=up/puff~c|' +
    'balance:e=wide,C:L=open,C:R=open,K:a=airplane,K:w=cheer,K:t=puff|' +
    'worry:e=half/squint~c,l=tuck,y=sweat,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'salute:e=happy,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=up|' +
    'carry:C:e=up,C:L=open,C:R=open|' +
    'eat:C:b=stand/squash~23-,K:b=stand/squash~21-,C:l=stand/crouch~23-,K:l=stand/crouch~21-,C:e=half/open~c,C:e=happy/~23-,K:e=happy/half~21-,C:1=bowlEmpty/bowl~21-,K:1=bowlEmpty/bowl~19-,2=chop2/chop1~c,C:2=~/~21-,K:2=~/~19-,C:Y=heart/~23-,K:Y=heart/~21-,K:a=nod|' +
    'eatFish:b=stand/squash~21-,l=stand/crouch~21-,C:e=half,K:e=half/open~c,e=happy/~21-,1=fishBone/fishDish~19-,Y=heart/~21-,K:a=stand/nod~21-,K:t=sway/up~c|' +
    'catStretch:S:a=loaf/nod~18-,S:b=loaf/stretch~18-,S:e=loafHalf/shut~18-,S:l=~/~18-,S:t=loaf/up~18-,S:Y=z1/tilde~18-|' +
    'dragonFlame:b=turnR,e=happy/happy/happy/happy/squint/squint~l,m=small,1=dragonFlame0/dragonFlame1/dragonFlame2~l,y=fireSpark0/fireSpark1/fireSpark2~l,K:a=airplane,K:w=up/cheer~c,K:t=puff,C:L=up,C:R=front|' +
    'whaleSpout:b=squash/stand~c,N:l=crouch/stand~c,W:l=~,e=happy,1=whaleSpout0/whaleSpout1/whaleSpout2~l,K:a=nod/stand~c,K:w=cheer/up~c,K:t=puff,C:L=up,C:R=up|' +
    'letter:b=turnR,e=open,e=half/~10-19,e=happy/~19-,1=envS/letter~0-6,1=envSOpen/~6-11,Y=heart/~19-,K:a=nod|' +
    'rickroll:b=leanR/squash/leanL/stand~4,e=happy/open~c,1=micStand/micSink1~0-31,1=micSink2/~34-,y=note,K:a=stand/nod~c,K:w=cheer,C:L=up/stub~c,C:R=stub/up~c|' +
    'readAlong:e=open/open/half/half~l,e=open/~0-2,e=open/~14-,z=0/0/1/1~l,z=0/~0-2,z=0/~14-,N:l=stand/stand/crouch/crouch~l,N:l=stand/~0-2,N:l=stand/~14-,C:y=note|' +
    'yawn:e=half,e=shut/~2-9,m=small/~0-2,m=yawn/~2-9,y=tilde/~4-9,K:a=nod/~0-9,K:t=puff/~2-9,K:t=curl/~9-,C:b=tall/~2-9,C:L=up/~2-9,C:R=up/~2-9|' +
    'wave:e=happy,K:a=nod,K:w=upR/upR/none/none~l,K:w=none/~12-,K:y=note,C:R=up/up/waveOut/waveOut~l,C:R=stub/~12-,C:y=note/heart~0-12|' +
    'slashPlan:b=turnR,1=blueprint,e=happy/open~14-,z=1/~8-11,l=crouch/~8-11,y=spark/note~14-,K:a=nod,K:w=write1,K:t=sway,C:R=front|' +
    'slashGoal:0=goalFlame1/goalFlame0~c,b=squash/stand~0-8,l=crouch/stand~0-8,e=happy/squint~14-,1=headband,y=spark,K:a=nod/stand~0-8,K:w=cheer/up~0-8,K:t=puff,C:L=front/up~0-8,C:R=front/up~0-8|' +
    'slashBoost:e=wide,1=goggles,2=iceCrystal/iceCrystalSpin/iceCrystalHi/iceCrystalSpin~4,y=spark,K:a=stand,K:w=up,K:t=puff,C:L=up,C:R=up|' +
    'slashTeam:e=happy,1=flag0/flag1~c,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=puff|' +
    'slashBrowser:0=waveSplash1/waveSplash0~c,b=leanR/turnR~c,1=shadesProp,2=surfboard,y=spark,K:a=airplane,K:t=puff|' +
    'slashCompact:b=squash/leanR~c,b=stand/~16-,l=crouch/stand~c,l=stand/~16-,e=happy/squint~16-,1=cloudBig/cubeGlow~0-9,1=cloudMid/~9-16,y=spark/~16-,K:a=stand/nod~16-,K:w=up/cheer~16-,K:t=puff/sway~16-,C:L=up/front~16-,C:R=up/front~16-|' +
    'slashSchedule:1=hourglass1/hourglass0~c,2=pocketWatch,e=half/open~c,e=happy/~10-14,z=1/~10-14,l=crouch/~10-14,y=note,K:a=nod,K:t=sway,C:R=front|' +
    'slashGrill:e=squint,1=spotlight,2=micHand,y=q,C:R=front,K:a=nod,K:w=write1,K:t=curl|' +
    'slashLearnBook:e=half/open~c,1=book0/book1~c,y=note,C:R=front,K:a=nod,K:w=write1,K:t=sway|' +
    'slashLearnBulb:1=bulbOn/bulbOff~9-,e=happy/half~9-,y=spark/q~9-,K:a=stand/nod~9-,K:t=puff/curl~9-,C:R=up/~9-|' +
    'nightSip:e=half/happy~c,1=hotCup0/hotCup1~c,y=tilde,C:R=front,K:a=nod,K:t=curl|' +
    'feedCoffee:e=happy,1=hotCup0/hotCup1~c,y=heart,C:R=front,K:a=nod/stand~f,K:t=up/puff~f|' +
    'feedDonut:b=squash/stand~c,l=crouch/stand~c,e=happy,1=donut0/donut1~0-10,y=heart,K:a=nod/stand~c,K:t=up/puff~c,C:R=front';

  const DSL_KEY_MAP = { 0: 'backProp', sh: 'shadow', b: 'body', e: 'eyes', l: 'legs', L: 'clawL', R: 'clawR', a: 'ears', w: 'paws', t: 'tail', m: 'mouth', 1: 'prop1', 2: 'prop2', y: 'extraSym', Y: 'forceSym', z: 'sink' };
  const POSE_DSL = Object.create(null);
  for (const seg of POSE_DSL_RAW.split('|')) {
    const idx = seg.indexOf(':');
    POSE_DSL[seg.slice(0, idx)] = seg.slice(idx + 1).split(',').map((kv) => {
      let scope = '';
      let rest = kv;
      if (rest[1] === ':') { scope = rest[0]; rest = rest.slice(2); }
      const eq = rest.indexOf('=');
      const prop = DSL_KEY_MAP[rest.slice(0, eq)];
      const rawV = rest.slice(eq + 1);
      if (rawV === '~') return [scope, prop, 0, null];
      const tIdx = rawV.lastIndexOf('~');
      if (tIdx >= 0) {
        const m = rawV.slice(tIdx + 1);
        const parts = rawV.slice(0, tIdx).split('/').map((x) => (x === '~' ? null : x));
        const di = m.indexOf('-');
        return [scope, prop, di >= 0 ? [+m.slice(0, di), m.slice(di + 1) ? +m.slice(di + 1) : 1e9] : m, parts];
      }
      return [scope, prop, 0, prop === 'sink' ? +rawV : rawV];
    });
  }

  function applyDslPose(s, rules, c) {
    for (const [sc, prop, mode, val] of rules) {
      if (sc && (sc === 'C' ? c.isFelineRig : sc === 'K' ? !c.isFelineRig : sc === 'S' ? !c.isCat : sc === 'W' ? !c.isWhale : c.isWhale)) continue;
      let v = val;
      if (mode) {
        if (Array.isArray(mode)) v = val[c.lt >= mode[0] && c.lt < mode[1] ? 0 : 1];
        else if (mode === 'f') v = val[c.frameMod ? 0 : 1];
        else if (mode === 'c') v = val[c.clipMod ? 0 : 1];
        else if (mode === '4') v = val[c.phase4];
        else if (mode === '3') v = val[c.tickIdx % 3];
        else if (mode === 'l') v = val[c.lt % val.length];
        if (v === '') continue;
      }
      if (prop === 'extraSym') { if (!c.sym) s.extraSym = v; }
      else if (prop === 'forceSym') s.extraSym = v;
      else s[prop] = prop === 'sink' && v !== null ? +v : v;
    }
  }

  const POSE_RECIPES = {
    idle: null,
    squash(s, { isFelineRig, isWhale, p }) {
      s.shadow = 'w14'; s.body = 'squash'; s.legs = 'crouch';
      if (isFelineRig) { s.ears = 'nod'; s.eyes = 'half'; if (isWhale) s.paws = 'tuck'; } else s.eyes = shiftFrame(p.eyes.squint, 0, 1);
    },
    loaf(s, { isCat, isWhale, poseKey, tickIdx }) {
      if (!isCat && !isWhale) return;
      s.shadow = 'w14'; s.ears = 'loaf'; s.body = 'loaf'; s.legs = null;
      if (isWhale) s.paws = 'tuck';
      s.eyes = 'loafShut';
      s.tail = poseKey === 'sleep' || isWhale ? 'loaf' : floor(tickIdx / 4) % 2 ? 'loaf' : 'curl';
    },
    sleep(s, c) {
      if (c.isCat || c.isWhale) POSE_RECIPES.loaf(s, c);
      else if (c.isDragon) { s.shadow = 'w14'; s.body = 'squash'; s.ears = 'loaf'; s.eyes = 'shut'; s.legs = 'tuck'; s.paws = 'tuck'; s.tail = 'curl'; }
      else { s.body = 'squash'; s.eyes = 'shut'; s.legs = 'tuck'; }
    },
    walk(s, { isCat, isDragon, isWhale, tickIdx, opts }) {
      const b = floor(tickIdx / 2) % 4;
      s.legs = ['walkA', 'stand', 'walkB', 'stand'][b];
      if (b % 2 === 0) s.sink = 1;
      if (isWhale) {
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b < 2 ? 'flap' : 'none';
        s.tail = b < 2 ? 'puff' : 'sway';
        return;
      }
      if (isCat) s.tail = b < 2 ? 'up' : 'sway';
      else if (isDragon) {
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b % 2 === 0 ? 'cheer' : 'none';
        s.tail = b < 2 ? 'up' : 'sway';
      } else s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
    },
    plant(s, { isFelineRig, lt, sym, p }) {
      s.legs = lt < 8 ? 'crouch' : 'stand';
      if (isFelineRig) {
        s.ears = 'nod'; s.body = lt < 8 ? 'squash' : 'stand'; s.eyes = lt >= 16 && lt <= 24 ? 'happy' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_K, lt, 'wilt2'); s.prop2 = lt >= 17 && lt < 21 ? 'd1' : null;
      } else {
        s.body = lt < 8 ? 'squash2' : 'stand'; s.clawR = lt < 8 ? 'low' : 'stub';
        s.eyes = lt < 8 ? shiftFrame(p.eyes.open, 0, 3) : lt >= 16 && lt <= 24 ? 'happy' : lt > 24 ? 'half' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_C, lt, 'wilt3');
        s.prop2 = lt >= 17 && lt < 21 ? 'd1' : lt >= 21 && lt < 23 ? 'd2' : null;
        s.extraSym = lt > 28 ? SYMS.sweat : sym;
      }
    },
    butterfly(s, { isFelineRig, lt, clipMod, sym }) {
      const lp = lt % 16 >= 8, r = lt >= 24 && lt <= 30;
      s.eyes = r ? 'happy' : lp ? 'openL' : 'openR';
      s.prop1 = r ? 'bfRest' : lp ? (clipMod ? 'bfLeftUp' : 'bfLeftDn') : clipMod ? 'bfUp' : 'bfDn';
      s.extraSym = r ? SYMS.spark : sym;
      if (isFelineRig) { s.ears = r ? 'nod' : 'stand'; s.tail = clipMod ? 'sway' : 'puff'; } else s.clawR = lt % 10 < 5 ? 'reach1' : 'stub';
    },
    onFire(s, { lt }) {
      const cool = lt >= 30;
      s.backProp = cool ? null : 'fire' + (lt < 5 ? 1 : lt < 10 ? 2 : 3) + (lt % 4);
      s.prop1 = 'mug'; s.eyes = 'open'; s.extraSym = cool ? PROPS.smoke : SYMS['fireSpark' + (lt % 3)];
    },
    siren(s, { isFelineRig, lt, clipMod }) {
      const x = floor(lt / 6) % 2 ? 'B' : '', i = lt % 4, bn = ['beamL', 'beamF', 'beamR', null][i];
      s.body = clipMod ? 'squash' : 'stand'; s.eyes = 'wide';
      s.prop1 = ['sirenL', 'sirenF', 'sirenR', 'sirenDim'][i] + x; s.prop2 = bn ? bn + x : null;
      s.extraSym = clipMod ? SYMS.bang : SYMS.sweat; if (isFelineRig) s.ears = 'airplane';
    },
    lookNod(s, { isFelineRig, lt, opts, sym }) {
      const fL = opts.dir === 'left', at = Number(opts.clipParam ?? (isFelineRig ? 9 : 5)), nod = lt >= at && lt < at + 2;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = nod ? 'happy' : fL ? 'openL' : 'openR';
      if (nod) { s.sink = 1; s.legs = 'crouch'; }
      s.extraSym = sym || (lt >= at + 2 && lt < at + 8 ? (isFelineRig ? SYMS.heart : SYMS.note) : null);
    },
    gaze(s, { isCat, isDragon, opts }) {
      const fL = opts.dir === 'left', up = opts.clipParam === 1;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = up ? (fL ? 'upL' : 'upR') : fL ? 'openL' : 'openR';
      if ((isCat || isDragon) && (opts.earTwitch === 'L' || opts.earTwitch === 'R')) s.ears = opts.earTwitch === 'L' ? 'twitchL' : 'twitchR';
    },
  };

  const ALL_POSE_KEYS = Array.from(new Set([...Object.keys(POSE_DSL), ...Object.keys(POSE_RECIPES), 'yawnStretch']));

  function resolvePart(dict, val) {
    return typeof val === 'string' ? dict[val] || null : val || null;
  }

  function buildClipLayers(kind, poseKey, tickIdx, opts = {}) {
    if (poseKey === 'yawnStretch') {
      const lt = Number(opts.clipTick ?? tickIdx);
      const first = lt < YAWN_STRETCH_SPLIT;
      return buildClipLayers(kind, first ? 'yawn' : 'stretch', tickIdx, {
        ...opts,
        clipTick: first ? lt : lt - YAWN_STRETCH_SPLIT,
      });
    }
    const isCat = kind === 'cat';
    const isDragon = kind === 'dragon';
    const isWhale = kind === 'whale';
    const isFelineRig = isCat || isDragon || isWhale;
    const p = isCat ? CAT_PARTS : isDragon ? DRAGON_PARTS : isWhale ? WHALE_PARTS : CLAWD_PARTS;
    const frameMod = tickIdx % 2;
    const phase4 = tickIdx % 4;
    const sym = opts.sym ? SYMS[opts.sym] : null;
    const lt = Number(opts.clipTick ?? tickIdx);
    const clipMod = lt % 2;
    const blinkStage = opts.blinkStage || (opts.blink ? 'closed' : null);

    const s = {
      backProp: null,
      shadow: opts.noShadow ? null : 'w12',
      body: 'stand',
      eyes: opts.eyeScan === -1 ? 'openL' : opts.eyeScan === 1 ? 'openR' : 'open',
      legs: 'stand',
      mouth: null,
      prop1: null,
      prop2: null,
      extraSym: sym,
      sink: 0,
      clawL: isFelineRig ? null : 'stub',
      clawR: isFelineRig ? null : 'stub',
      ears: isFelineRig ? 'stand' : null,
      paws: isFelineRig ? 'none' : null,
      tail: isFelineRig ? ['up', 'sway', 'curl', 'up'][phase4] : null,
    };

    const ctx = { isCat, isDragon, isWhale, isFelineRig, p, poseKey, tickIdx, lt, frameMod, clipMod, phase4, opts, sym };
    if (hasOwn(POSE_RECIPES, poseKey)) {
      if (POSE_RECIPES[poseKey]) POSE_RECIPES[poseKey](s, ctx);
    } else if (POSE_DSL[poseKey]) {
      applyDslPose(s, POSE_DSL[poseKey], ctx);
    }

    if (isFelineRig && s.body === 'squash' && s.ears === 'stand') s.ears = 'nod';
    if (isDragon && (poseKey === 'happy' || poseKey === 'pet')) s.paws = frameMod ? 'up' : 'cheer';
    if (isDragon && poseKey === 'peek') s.paws = 'tuck';
    if (isWhale && (poseKey === 'happy' || poseKey === 'pet') && !s.prop1) s.prop1 = frameMod ? 'whaleSpout1' : 'whaleSpout0';
    if (isWhale && poseKey === 'flat') s.tail = 'loaf';
    if (isFelineRig && SLOW_TAIL_POSES.has(poseKey)) {
      s.tail = opts.reduced ? 'up' : floor(tickIdx / 3) % 2 ? 'sway' : 'up';
    }
    if (poseKey === 'idle') {
      if (isCat) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
      } else if (isDragon) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
        if (opts.clawSnap) s.paws = 'cheer';
      } else if (isWhale) {
        if (opts.earTwitch) s.tail = 'puff';
        if (opts.clawSnap) s.paws = 'flap';
      } else {
        if (opts.clawSnap === 'L') s.clawL = 'open';
        else if (opts.clawSnap === 'R') s.clawR = 'open';
      }
      if (opts.breath) {
        s.sink = 1;
        if (!isWhale) s.legs = 'crouch';
        if (s.shadow) s.shadow = 'w14';
      }
    }
    if (isWhale && s.sink > 0) {
      if (s.body === 'stand') s.body = 'squash';
      s.sink = 0;
    }

    let backProp = resolvePart(PROPS, s.backProp);
    let shadow = resolvePart(p.shadow, s.shadow);
    let legs = resolvePart(p.legs, s.legs);
    let body = resolvePart(p.body, s.body);
    let mouth = resolvePart(p.mouth, s.mouth);
    let eyes = resolvePart(p.eyes, s.eyes);
    let prop1 = resolvePart(PROPS, s.prop1);
    let prop2 = resolvePart(PROPS, s.prop2);
    let extraSym = resolvePart(SYMS, s.extraSym) || (typeof s.extraSym === 'object' ? s.extraSym : null);

    if (blinkStage && BLINKABLE_POSES.has(poseKey)) {
      const eyeDx = eyes === p.eyes.open ? 0 : eyes === p.eyes.openL ? -1 : eyes === p.eyes.openR ? 1 : null;
      if (eyeDx !== null) eyes = shiftFrame(blinkStage === 'half' ? p.eyes.half : p.eyes.blink, eyeDx, 0);
    }

    const sh = (f) => (s.sink ? shiftFrame(f, 0, s.sink) : f);
    if (!isFelineRig) {
      let clawL = resolvePart(p.clawL, s.clawL), clawR = resolvePart(p.clawR, s.clawR);
      if (s.body === 'squash') {
        if (clawL === p.clawL.up) clawL = shiftFrame(clawL, 0, 2);
        if (clawR === p.clawR.up) clawR = shiftFrame(clawR, 0, 2);
      }
      let crystal = null;
      if (opts.crystal && !CRYSTAL_HIDE_POSES.has(poseKey) && !(extraSym && !CRYSTAL_OK_SYMS.has(extraSym))) {
        crystal = opts.crystalBob ? PROPS.iceCrystalHi : PROPS.iceCrystal;
      }
      const chibiMeta = {
        kind,
        poseKey,
        tickIdx,
        eyeKey: blinkStage && BLINKABLE_POSES.has(poseKey) ? (blinkStage === 'half' ? 'half' : 'blink') : (typeof s.eyes === 'string' ? s.eyes : 'open'),
        legKey: typeof s.legs === 'string' ? s.legs : 'stand',
        armKey: typeof s.clawR === 'string' ? s.clawR : 'stub',
        mouthKey: typeof s.mouth === 'string' ? s.mouth : '',
        sink: s.sink || 0,
      };
      const out = [backProp, shadow, legs, sh(body), sh(mouth), sh(eyes), sh(clawL), sh(clawR), prop1, prop2, crystal, extraSym].filter(Boolean);
      out.__chibiMeta = chibiMeta;
      return out;
    }

    const ears = resolvePart(p.ears, s.ears), paws = resolvePart(p.paws, s.paws), tail = resolvePart(p.tail, s.tail);
    const out = [backProp, shadow, sh(tail), legs, sh(body), sh(mouth), sh(ears), sh(eyes), sh(paws), prop1, prop2, extraSym].filter(Boolean);
    out.__chibiMeta = {
      kind,
      poseKey,
      tickIdx,
      eyeKey: blinkStage && BLINKABLE_POSES.has(poseKey) ? (blinkStage === 'half' ? 'half' : 'blink') : (typeof s.eyes === 'string' ? s.eyes : 'open'),
      legKey: typeof s.legs === 'string' ? s.legs : 'stand',
      armKey: typeof s.paws === 'string' ? s.paws : 'none',
      mouthKey: typeof s.mouth === 'string' ? s.mouth : '',
      sink: s.sink || 0,
    };
    return out;
  }

  const BLINK_SINGLE = ['half', 'closed', 'half'];
  const BLINK_DOUBLE = ['half', 'closed', 'half', 'closed', 'half'];
  // 迷你蟹眨眼帧缓存：把竖瞳 o 替换为暗面色 s
  const MINI_BLINK_CACHE = new WeakMap();
  function miniBlinkFrame(fr) {
    let out = MINI_BLINK_CACHE.get(fr);
    if (!out) {
      out = recolorFrame(fr, { o: 's' });
      MINI_BLINK_CACHE.set(fr, out);
    }
    return out;
  }

  // ── 纯几何碰撞与擦肩经过判定（供主宠自主散步 / 拖拽 / 单元契约共测） ──
  const CRAB_ENCOUNTER_SEQ = new WeakMap();

  function classifyPairEncounter(opts = {}) {
    const {
      xA = 0,
      yA = 0,
      walkingA = false,
      dirA = 1,
      xB = 0,
      yB = 0,
      walkingB = false,
      dirB = -1,
      contactDist = 42,
      verticalTol = 22,
    } = opts;
    if (abs(yA - yB) > verticalTol) return null;
    const dx = xB - xA;
    if (abs(dx) >= contactDist) return null;
    if (!walkingA && !walkingB) return null;
    const sign = dx >= 0 ? 1 : -1;
    const dA = dirA >= 0 ? 1 : -1;
    const dB = dirB >= 0 ? 1 : -1;

    // 1. 双向相向逼近 → 迎面轻撞 (bump)
    if (walkingA && walkingB && dA * sign > 0 && dB * sign < 0) {
      return { kind: 'bump', sign };
    }
    // 2. 单方朝静止伙伴靠近且尚未完全跨过 → 擦肩经过 (passBy)
    if (walkingA && !walkingB && dA * sign > 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'A', stationary: 'B', dir: dA };
    }
    if (walkingB && !walkingA && dB * sign < 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'B', stationary: 'A', dir: dB };
    }
    // 3. 同向行走且后方追上前车 → 超车擦肩经过 (passBy)
    if (walkingA && walkingB && dA === dB && abs(dx) >= 8) {
      const rearIsA = dA > 0 ? xA < xB : xA > xB;
      return {
        kind: 'passBy',
        mover: rearIsA ? 'A' : 'B',
        stationary: rearIsA ? 'B' : 'A',
        dir: dA,
      };
    }
    return null;
  }

  // ── 迷你三蟹舞台走廊漫步与碰钳/翻越经过逻辑 ─────────────────────────────
  function stepMiniCrabCorridor(crabs, opts = {}) {
    const minX = isFin(opts.minX) ? opts.minX : 2;
    const maxX = max(minX + 16, isFin(opts.maxX) ? opts.maxX : 220);
    const contactDist = isFin(opts.contactDist) ? opts.contactDist : 26;
    const nowTick = isFin(opts.nowTick) ? opts.nowTick : 0;
    const events = [];
    if (!Array.isArray(crabs) || crabs.length === 0) return events;

    let pairCounts = CRAB_ENCOUNTER_SEQ.get(crabs);
    if (!pairCounts) {
      pairCounts = new Map();
      CRAB_ENCOUNTER_SEQ.set(crabs, pairCounts);
    }

    // 1. 自由状态下的迷你蟹匀速漫步 + 走廊边界折返
    for (const mc of crabs) {
      if (!mc || mc.act) continue;
      if (!isFin(mc.px)) mc.px = isFin(mc.x) ? mc.x : minX;
      if ((mc.bumpUntilTick || -1) > nowTick) {
        mc.px = clamp(mc.px, minX, maxX);
        continue;
      }
      const spd = isFin(mc.speed) ? mc.speed : 1.0;
      mc.dir = mc.dir >= 0 ? 1 : -1;
      let next = mc.px + mc.dir * spd;
      if (next <= minX) {
        next = minX;
        mc.dir = 1;
      } else if (next >= maxX) {
        next = maxX;
        mc.dir = -1;
      }
      mc.px = next;
    }

    // 2. 两两检测接触：迎面交替触发 crabBump / crabPass；同向追及触发 crabPass
    for (let i = 0; i < crabs.length; i++) {
      const a = crabs[i];
      if (!a || a.act || (a.cooldownTick || -99) > nowTick) continue;
      for (let j = i + 1; j < crabs.length; j++) {
        const b = crabs[j];
        if (!b || b.act || (b.cooldownTick || -99) > nowTick) continue;
        const dx = b.px - a.px;
        if (abs(dx) >= contactDist) continue;
        const sign = dx >= 0 ? 1 : -1;
        const dA = a.dir >= 0 ? 1 : -1;
        const dB = b.dir >= 0 ? 1 : -1;
        const headOn = dA * sign > 0 && dB * sign < 0;
        const sameDirChase = dA === dB && abs(dx) >= 4;
        if (!headOn && !sameDirChase) continue;

        const doPass = (vaulter, yielded) => {
          vaulter.px = clamp(vaulter.px + vaulter.dir * 8, minX, maxX);
          vaulter.passHopUntilTick = nowTick + 4;
          yielded.blinkAt = nowTick;
          a.cooldownTick = b.cooldownTick = nowTick + 9;
          events.push({ type: 'crabPass', pair: `${vaulter.id}-${yielded.id}` });
        };
        if (headOn) {
          const pairKey = [a.id, b.id].sort().join('-');
          const count = pairCounts.get(pairKey) || 0;
          pairCounts.set(pairKey, count + 1);
          if (count % 2 === 0) {
            a.px = clamp(a.px - sign * 3, minX, maxX);
            b.px = clamp(b.px + sign * 3, minX, maxX);
            a.dir = -sign;
            b.dir = sign;
            a.bumpUntilTick = b.bumpUntilTick = nowTick + 3;
            a.cooldownTick = b.cooldownTick = nowTick + 8;
            events.push({ type: 'crabBump', pair: `${a.id}-${b.id}` });
          } else {
            doPass(a, b);
          }
        } else {
          const rearIsA = dA > 0 ? a.px < b.px : a.px > b.px;
          doPass(rearIsA ? a : b, rearIsA ? b : a);
        }
        break;
      }
    }
    return events;
  }

  // ── Google 四色全息棱镜虹彩光谱插值 & 5 宠一维刚体防重叠 & 遇障决策纯函数 ──────
  const CHROMA_STOPS = [
    [0x42, 0x85, 0xf4], // #4285F4 Cobalt Blue
    [0x9b, 0x72, 0xcb], // #9B72CB Amethyst Iris
    [0xea, 0x43, 0x35], // #EA4335 Coral Red
    [0xfb, 0xbc, 0x04], // #FBBC04 Warm Amber
    [0x5c, 0xc6, 0xfc], // #5CC6FC Sky Cyan
  ];
  const CHROMA_HEX = ['#4285F4', '#9B72CB', '#EA4335', '#FBBC04', '#5CC6FC'];

  const CHROMA_CACHE = Object.create(null);

  function evalChromaColorAt(gx, gy, phase = 0, isShadow = false) {
    const sum = gx + gy;
    const pNorm = ((phase % 1) + 1) % 1;
    const pStep = round(pNorm * 12);
    const cacheable = Number.isInteger(sum) && sum >= -64 && sum <= 128 && abs(pNorm * 12 - pStep) < 1e-5;
    let cKey = 0;
    if (cacheable) {
      cKey = ((pStep % 12) << 9) | ((sum + 64) << 1) | (isShadow ? 1 : 0);
      const hit = CHROMA_CACHE[cKey];
      if (hit) return hit;
    }
    const raw = (sum * 0.068 - (cacheable ? (pStep % 12) / 12 : phase)) % 1;
    const u = (raw < 0 ? raw + 1 : raw) * CHROMA_STOPS.length;
    const i0 = floor(u) % CHROMA_STOPS.length;
    const i1 = (i0 + 1) % CHROMA_STOPS.length;
    const t = u - floor(u);
    const s = t * t * (3 - 2 * t);
    const c0 = CHROMA_STOPS[i0];
    const c1 = CHROMA_STOPS[i1];
    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (isShadow) {
      r = r * 0.68 + 18 * 0.14;
      g = g * 0.68 + 22 * 0.14;
      b = b * 0.72 + 40 * 0.14;
    }
    const hex = (v) => clamp(round(v), 0, 255).toString(16).padStart(2, '0');
    const out = `#${hex(r)}${hex(g)}${hex(b)}`;
    if (cacheable) CHROMA_CACHE[cKey] = out;
    return out;
  }

  /**
   * 一维地面刚体防重叠与向空旷侧推挤分离求解器
   * 输入 bodies: Array<{ id: string, cx: number, halfW: number, locked?: boolean }>
   * 原地更新每个非 locked 角色的 cx，保证净间距 >= minGap（默认 6px）
   */
  function resolveGroundSeparation(bodies, stageMinX = 12, stageMaxX = 708, minGap = 6) {
    const clampB = (b) => { if (!b.locked) b.cx = clamp(b.cx, stageMinX + b.halfW, stageMaxX - b.halfW); };
    if (!Array.isArray(bodies) || bodies.length < 2) {
      if (Array.isArray(bodies) && bodies.length === 1) clampB(bodies[0]);
      return bodies;
    }
    const span = max(40, stageMaxX - stageMinX);
    const totalHalfW = bodies.reduce((s, b) => s + b.halfW * 2, 0);
    const maxFeasibleGap = bodies.length > 1 ? max(0, (span - totalHalfW) / (bodies.length - 1)) : minGap;
    const effGap = min(minGap, maxFeasibleGap);

    const ordered = bodies
      .map((b, idx) => ({ b, idx }))
      .sort((a, z) => (abs(a.b.cx - z.b.cx) > 0.01 ? a.b.cx - z.b.cx : a.idx - z.idx))
      .map((x) => x.b);

    for (const b of ordered) clampB(b);

    for (let iter = 0; iter < 6; iter++) {
      let moved = false;
      for (let i = 0; i < ordered.length - 1; i++) {
        const left = ordered[i], right = ordered[i + 1], req = left.halfW + right.halfW + effGap, dist = right.cx - left.cx;
        if (dist >= req - 0.01) continue;
        const overlap = req - dist;
        moved = true;
        if (left.locked && right.locked) continue;
        if (left.locked) right.cx += overlap;
        else if (right.locked) left.cx -= overlap;
        else {
          const leftRoom = max(0, left.cx - left.halfW - stageMinX);
          const rightRoom = max(0, stageMaxX - (right.cx + right.halfW));
          const sumRoom = leftRoom + rightRoom;
          const wRight = sumRoom > 1 ? rightRoom / sumRoom : 0.5;
          left.cx -= overlap * (1 - wRight);
          right.cx += overlap * wRight;
        }
        clampB(left); clampB(right);
      }
      // 二次单向扫掠消除靠墙挤压残余
      for (let i = 0; i < ordered.length - 1; i++) {
        const l = ordered[i];
        const r = ordered[i + 1];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !r.locked) {
          r.cx = min(stageMaxX - r.halfW, l.cx + req);
        }
      }
      for (let i = ordered.length - 1; i > 0; i--) {
        const l = ordered[i - 1];
        const r = ordered[i];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !l.locked) {
          l.cx = max(stageMinX + l.halfW, r.cx - req);
        }
      }
      if (!moved) break;
    }
    return bodies;
  }

  /**
   * 散步遇障三种灵动越障决策器：
   * - 'leapfrog': 抛物线撑跳越过对方头顶（峰值 ~26px）落到另一侧继续走
   * - 'autoPerch': 顺势轻跳坐上对方（或塔顶）头顶搭便车
   * - 'greetTurn': 驻足眨眼/拉墨镜偷瞄/挥魔杖闪星后礼貌转身
   */
  function chooseObstacleAction(opts = {}) {
    const canLeap = opts.canLeap !== false;
    const canPerch = !!opts.canPerch;
    const roll = isFin(opts.roll) ? opts.roll : random();
    if (canLeap && canPerch) {
      if (roll < 0.42) return 'leapfrog';
      if (roll < 0.74) return 'autoPerch';
      return 'greetTurn';
    }
    if (canLeap) return roll < 0.58 ? 'leapfrog' : 'greetTurn';
    if (canPerch) return roll < 0.52 ? 'autoPerch' : 'greetTurn';
    return 'greetTurn';
  }

  // ── 自由点选桌宠阵容编解码（支持 5 位高清 Q 版角色 c/k/d/w/b，单物种纯开关 0/1，主宠总数 <= 5）──
  const MASCOT_SPECIES_ORDER = ['c', 'k', 'd', 'w', 'b'];
  const MASCOT_MAX_PER_SPECIES = 1;
  const MASCOT_MAX_TOTAL = 5;
  const MASCOT_PRESET_MAP = {
    off: { c: 0, k: 0, d: 0, w: 0, b: 0, minis: false },
    crab: { c: 1, k: 1, d: 0, w: 0, b: 0, minis: false },
    dual: { c: 1, k: 1, d: 0, w: 0, b: 0, minis: false },
    minis: { c: 1, k: 1, d: 0, w: 0, b: 0, minis: false },
    quad: { c: 1, k: 1, d: 1, w: 1, b: 0, minis: false },
    'quad-minis': { c: 1, k: 1, d: 1, w: 1, b: 0, minis: false },
    penta: { c: 1, k: 1, d: 1, w: 1, b: 1, minis: false },
  };

  function parseMascotSpec(raw) {
    if (raw === false) return { c: 0, k: 0, d: 0, w: 0, b: 0, minis: false };
    if (typeof raw !== 'string') return null;
    if (hasOwn(MASCOT_PRESET_MAP, raw)) return { ...MASCOT_PRESET_MAP[raw] };
    if (!raw.startsWith('r:') || raw.length <= 2) return null;
    const m = /^r:(?:([ckdwb][0-5](?:,[ckdwb][0-5])*)?(\+m)?)$/.exec(raw);
    if (!m) return null;
    const out = { c: 0, k: 0, d: 0, w: 0, b: 0, minis: false };
    const seen = new Set();
    let rawTotal = 0;
    let total = 0;
    if (m[1]) {
      for (const tok of m[1].split(',')) {
        const sp = tok[0];
        const cnt = Number(tok.slice(1));
        if (seen.has(sp) || !Number.isInteger(cnt) || cnt < 0 || cnt > 5) return null;
        seen.add(sp);
        rawTotal += cnt;
        const clamped = cnt > 0 ? 1 : 0;
        out[sp] = clamped;
        total += clamped;
      }
    }
    if (rawTotal > 7 || total > MASCOT_MAX_TOTAL) return null;
    return out;
  }

  function encodeMascotSpec(spec) {
    const src = spec && typeof spec === 'object' ? spec : {};
    const counts = { c: 0, k: 0, d: 0, w: 0, b: 0 };
    let rem = MASCOT_MAX_TOTAL;
    for (const sp of MASCOT_SPECIES_ORDER) {
      const n = clamp(Number(src[sp]) > 0 ? 1 : 0, 0, min(MASCOT_MAX_PER_SPECIES, rem));
      counts[sp] = n;
      rem -= n;
    }
    const total = counts.c + counts.k + counts.d + counts.w + counts.b;
    if (total === 0) return 'off';
    if (counts.c === 1 && counts.k === 1 && counts.d === 0 && counts.w === 0 && counts.b === 0) return 'crab';
    if (counts.c === 1 && counts.k === 1 && counts.d === 1 && counts.w === 1 && counts.b === 0) return 'quad';
    if (counts.c === 1 && counts.k === 1 && counts.d === 1 && counts.w === 1 && counts.b === 1) return 'penta';
    const parts = [];
    for (const sp of MASCOT_SPECIES_ORDER) {
      if (counts[sp] > 0) parts.push(sp + counts[sp]);
    }
    return 'r:' + parts.join(',');
  }

  function normalizeMascotValue(raw, fallback = 'crab') {
    const parsed = parseMascotSpec(raw);
    return parsed ? encodeMascotSpec(parsed) : fallback;
  }

  function isValidMascotValue(raw) {
    return typeof raw === 'string' && parseMascotSpec(raw) !== null;
  }

  function mountDualMascotStage(hostEl, options = {}) {
    if (!hostEl) return null;
    const doc = hostEl.ownerDocument;
    const win = (doc?.defaultView) || (typeof window !== 'undefined' ? window : null);
    let hostSleep = false;
    let inspectState = null;
    let wb = false;
    const WB = 'data-ag-cs-win-blur';
    const PM = 'data-ag-prism-mode';
    const PP_OPEN = 'data-ag-pp-open';
    const PERF_M = 'data-ag-cs-perf-mode';
    const isDocHidden = () => !!(doc?.hidden);
    const isPerf = () => {
      const r = doc?.documentElement, pm = String(r?.dataset?.agCsPerfMode || r?.getAttribute?.(PERF_M) || '').trim().toLowerCase();
      return pm === 'performance' || pm === 'eco';
    };
    const isPpOpen = () => doc?.documentElement?.getAttribute?.(PP_OPEN) === '1' && isPerf();
    const isAttrB = () => {
      const root = doc?.documentElement;
      if (!root) return false;
      const val = isFn(root.getAttribute) ? root.getAttribute(WB) : null;
      if (val === '1') return true;
      if (val === '0') return false;
      return Boolean(isFn(root.hasAttribute) && root.hasAttribute(WB));
    };
    const isWindowBlurred = () => Boolean(isDocHidden() || isAttrB() || wb);
    const isHostSleeping = () => {
      if (hostSleep) return true;
      const root = doc?.documentElement;
      if (!root) return false;
      return isFn(root.getAttribute) && root.getAttribute(PM) === 'chat';
    };
    const readDpr = () => min((win?.devicePixelRatio) || 1, isPerf() ? 1 : 2);
    let dpr = readDpr();
    const rand = (a, b) => a + random() * (b - a);
    const ticksIn = (minMs, maxMs) => max(1, round(rand(minMs, maxMs) / TICK));

    let tickIdx = 0;
    let disposed = false;
    let parked = false;
    let vramReclaimed = false;
    const isHostDetached = () => !!(hostEl?.isConnected === false);
    const isVramSleepState = () => Boolean(disposed || parked || isDocHidden() || isHostSleeping() || isHostDetached());
    const NO_TR_ATTRS = 'translate=no,data-no-translate=true,data-ag-localization-skip=true,data-agy-no-translate=true,data-antigravity-zh-skip=1,data-ag-no-i18n=,data-ag-owned=1'.split(',').map((s) => s.split('='));
    const markNoTrOwned = (el) => {
      if (el?.setAttribute) for (const [k, v] of NO_TR_ATTRS) el.setAttribute(k, v);
      return el;
    };

    // prefers-reduced-motion（协同 data-ag-cs-ignore-rm 契约；无 matchMedia 安全降级 false）
    const IGN_RM = 'data-ag-cs-ignore-rm', MOT_A = 'data-ag-cs-motion';
    const getHopApi = () => win?.__agPrismMascotHop || G?.__agPrismMascotHop || null;
    const resolveRm = (v) => {
      const r = doc?.documentElement;
      return r?.getAttribute?.(MOT_A) === 'off' ? true : r?.getAttribute?.(IGN_RM) === '1' ? false : !!v;
    };
    let reducedMotion = false, reducedMq = null;
    const onReducedChange = (e) => {
      reducedMotion = resolveRm((e || reducedMq)?.matches);
      if (reducedMotion) freezeMotion(); else lastActivityAt = nowMs();
      syncHeartbeat();
    };
    try {
      if (win && isFn(win.matchMedia)) {
        reducedMq = win.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion = resolveRm(reducedMq?.matches);
        if (isFn(reducedMq?.addEventListener)) reducedMq.addEventListener('change', onReducedChange);
        else if (isFn(reducedMq?.addListener)) reducedMq.addListener(onReducedChange);
      }
    } catch { reducedMotion = false; reducedMq = null; }
    if (options.reducedMotion !== undefined) reducedMotion = resolveRm(options.reducedMotion);

    // 统一托管的延时器（剧目分镜 / 起跳预备），dispose 时全部清理
    const pendingTimers = new Set();
    const later = (ms, fn) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        if (!disposed) fn();
      }, ms);
      pendingTimers.add(id);
      return id;
    };

    const fillKeys = (o, keys, val) => { for (const k of keys.split(',')) o[k] = val; return o; };
    const createActorState = (id, kind, label, phaseTicks, phaseOff = 0) => {
      const a = {
        id, kind, label, pose: 'idle', phaseOff,
        nextBlinkTick: phaseTicks + ticksIn(2400, 6000),
        nextBreathTick: phaseTicks + ticksIn(2800, 4200),
        nextTwitchTick: phaseTicks + ticksIn(6000, 10000),
        nextSnapTick: phaseTicks + ticksIn(8000, 12000),
        nextGlanceAt: nowMs() + phaseTicks * TICK + rand(3000, 7000),
        walkStepTick: -1,
        lastRender: fillKeys({ cw: 0, ch: 0 }, 'poseKey,frameIdx,flip,tintState,tyPx,sqW,sqH,lastRot,clipBottomY', null),
      };
      fillKeys(a, 'x,y,vx,vy,rot,overrideUntil,overrideRot,clipStartTick,symUntil,flying,throws,lastThrowAt,pokeCount,lastPokeAt,nodY,nodUntil,eyeScan,seqStartTick,glanceDir,glanceUntil,balRot,passBoostUntil,lastDomRot,awakeUntil,typeWriteUntil', 0);
      fillKeys(a, 'sqx,sqy,patrolDir,twitchLen', 1);
      fillKeys(a, 'blinkTick,breathTick,twitchTick,snapTick,forceTwitchStart,typeWriteTick', -99);
      fillKeys(a, 'overridePose,sym,stackedOn,el,canvas,seq,seqThen,faceDir,clipParam,prevX,lastFx,lastSq,lastDomX,lastDomY,lastDomZ', null);
      fillKeys(a, 'dragging,ballisticActive,mirror,blinkDouble,glanceSecond', false);
      fillKeys(a, 'twitchSide,snapSide,forceTwitchSide', 'R');
      return a;
    };

    // 物种挂载顺序保持 k(cat) -> c(clawd) -> d(dragon) -> w(whale)，100% 兼容原有 ['cat','clawd'] / ['cat','clawd','dragon','whale'] 断言
    const SPECIES_DEF = [
      { key: 'k', kind: 'cat', label: 'Gemini Cat', basePhase: 14 },
      { key: 'c', kind: 'clawd', label: 'Claude Clawd', basePhase: 0 },
      { key: 'd', kind: 'dragon', label: 'GPT Dragon', basePhase: 23 },
      { key: 'w', kind: 'whale', label: 'DeepSeek Whale', basePhase: 31 },
      { key: 'b', kind: 'doubao', label: 'Doubao', basePhase: 42 },
    ];
    const buildRosterSpecs = (r) => {
      const specs = [];
      for (const sd of SPECIES_DEF) {
        if (!(Number(r[sd.key]) > 0)) continue;
        specs.push({
          id: sd.kind,
          kind: sd.kind,
          label: sd.label,
          phaseTicks: sd.basePhase,
          phaseOff: specs.length * 4 + (sd.key === 'k' ? 4 : sd.key === 'd' ? 7 : sd.key === 'w' ? 10 : sd.key === 'b' ? 13 : 0),
        });
      }
      return specs;
    };
    const resolveInitialRoster = (opts) => {
      if (opts.mascot !== undefined) {
        const parsed = parseMascotSpec(opts.mascot);
        if (parsed) return parsed;
      }
      const q = !!opts.quadEnabled;
      return { c: 1, k: 1, d: q ? 1 : 0, w: q ? 1 : 0, b: 0, minis: false };
    };
    let roster = resolveInitialRoster(options);
    let mascotSpec = encodeMascotSpec(roster);
    const actors = Object.create(null);
    let activeIds = [];
    for (const sp of buildRosterSpecs(roster)) {
      actors[sp.id] = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
      activeIds.push(sp.id);
    }

    const miniCrabs = [
      { id: 'cowboy', x: 16, dir: 1 },
      { id: 'shades', x: 76, dir: -1 },
      { id: 'wizard', x: 136, dir: 1 },
    ];
    miniCrabs.forEach((mc, idx) => {
      mc.kind = 'mini';
      mc.blinkAt = -99;
      mc.nextBlink = ticksIn(1500, 6000);
      mc.lastX = mc.px = mc.x;
      mc.speed = [1.05, 0.86, 1.18][idx] || 1.0;
      fillKeys(mc, 'y,vx,vy,rot,balRot,flying,perchUntil,lastDomRot', 0);
      fillKeys(mc, 'bumpUntilTick,passHopUntilTick,cooldownTick', -1);
      fillKeys(mc, 'dragging,ballisticActive,mirror', false);
      fillKeys(mc, 'stackedOn,leap,act,lastDomX,lastDomY,lastDomZ,lastFrameKey', null);
    });

    const rAF =
      (win && isFn(win.requestAnimationFrame) && win.requestAnimationFrame.bind(win)) ||
      (typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (fn) => later(16, () => fn(nowMs())));

    const CHROMA_STORE_KEY = '__op_chroma_v1';
    const getStorage = () => {
      try {
        return options.storage || (win?.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      } catch {
        return null;
      }
    };
    const readChromaSaved = () => {
      try {
        const st = getStorage();
        return Boolean(st?.getItem(CHROMA_STORE_KEY) === '1');
      } catch {
        return false;
      }
    };
    const writeChromaSaved = (on) => {
      try {
        const st = getStorage();
        if (!st) return;
        if (on) st.setItem(CHROMA_STORE_KEY, '1');
        else if (isFn(st.removeItem)) st.removeItem(CHROMA_STORE_KEY);
        else st.setItem(CHROMA_STORE_KEY, '0');
      } catch {
        /* 忽略存储受限环境 */
      }
    };

    const normalizeCamp = (c) => (c === 'claude' || c === 'gemini' || c === 'gpt' || c === 'deepseek' || c === 'doubao' ? c : 'gemini');
    let camp = normalizeCamp(options.camp);
    let quadEnabled = roster.d > 0 || roster.w > 0 || roster.b > 0;
    const activeMainIds = () => activeIds;
    const activeMainActors = () => activeIds.map((id) => actors[id]).filter(Boolean);
    const CAMP_TO_KIND = { claude: 'clawd', gemini: 'cat', gpt: 'dragon', deepseek: 'whale', doubao: 'doubao' };
    const campActors = (targetCamp = camp) => {
      const k = CAMP_TO_KIND[targetCamp] || 'cat';
      return activeMainActors().filter((a) => a.kind === k);
    };
    const workingActors = () => {
      const matched = campActors(camp);
      if (matched.length) return matched;
      const all = activeMainActors();
      return all.length ? [all[0]] : [];
    };
    const isWorkingActor = (a) => Boolean(a && workingActors().includes(a));
    const leaderActor = () => workingActors()[0] || null;
    const partnerActor = () => {
      const list = activeMainActors();
      if (!list.length) return null;
      const ws = workingActors();
      const nonWorker = list.find((a) => !ws.includes(a));
      if (nonWorker) return nonWorker;
      const lead = ws[0] || list[0];
      return list.find((a) => a !== lead) || lead;
    };
    let streaming = !!options.streaming;
    let streamTier = Number(options.streamTier || 2);
    let hasError = !!options.hasError;
    let yieldMode = options.yieldMode || 'none';
    let leapOffsetY = Number(options.leapOffsetY || 0);
    const nR = (v) => (isFin(Number(v)) ? max(0, Number(v)) : 0);
    let popoverRightWidth = nR(options.popoverRightWidth), leftReserveWidth = nR(options.leftReserveWidth), rightReserveWidth = nR(options.rightReserveWidth);
    let miniPileEnabled = !!roster.minis;
    let orchestrator = !!options.orchestrator;
    let prismaticCoat = readChromaSaved();
    const sharedSessionGates =
      !options.storage && hostEl && typeof hostEl === 'object'
        ? (hostEl.__opChromaGates || (hostEl.__opChromaGates = { tuned: false, forged: false }))
        : { tuned: false, forged: false };
    const chromaGates = sharedSessionGates;
    const chromaTapTimes = [];
    let chromaPhase = 0;
    const chromaSparks = [];
    let fxCanvasCleared = true;

    // 打盹生态：45s（深夜 30s）无用户操作 → 哈欠 → 打盹；安稳入睡超静默阈值后 0Hz 停表转事件唤醒
    const DOZE_AFTER_MS = 45000;
    const DOZE_AFTER_NIGHT_MS = 30000;
    const qMs = isFin(options.quietAfterMs) ? max(0, Number(options.quietAfterMs)) : 12000;
    let dozing = false, dAt = 0;
    let lastActivityAt = nowMs();
    let lastHandoffAt = 0;
    let duetUntil = 0;
    let lastCrabStepTick = -1;
    const pairCooldowns = new Map();
    const canTriggerPair = (key, now, cdMs) => {
      const until = pairCooldowns.get(key) || 0;
      if (now < until) return false;
      pairCooldowns.set(key, now + cdMs);
      return true;
    };
    let lastInteraction = { type: null, pair: null, at: 0, tick: -1 };
    const recordInteraction = (type, pair, now = nowMs()) => {
      lastInteraction = { type, pair, at: now, tick: tickIdx };
    };
    let pauseTimer = 0;
    let theaterTimer = 0;
    let theaterCursor = 0;
    let tickTimer = null;
    let currentTickMs = 0;
    let lastMiniDisplay = null;
    const rim = { on: false, x: -9999, s: 0, t: 'default', d: true };
    let rimSig = '0';
    const perfStats = { canvasDraws: 0, canvasSkips: 0, evalSkips: 0, domTransformWrites: 0, domTransformSkips: 0 };

    const CANVAS_W = 96, CANVAS_H = 84, OX = 8, OY = 17, PEEK_Y = 7, MINI_PEEK_Y = 2;
    if (isFn(hostEl.replaceChildren)) hostEl.replaceChildren();
    else if (isFn(hostEl.removeChild)) { let c; while ((c = hostEl.firstChild || hostEl.children?.[0])) hostEl.removeChild(c); }
    else if (Array.isArray(hostEl.children)) hostEl.children.length = 0;

    const zeroCv = (cv, drop) => {
      if (!cv) return;
      cv.width = cv.height = 0;
      if (drop) {
        cv._ctx = null;
        if (cv.__agRotOff) { zeroCv(cv.__agRotOff, 1); cv.__agRotOff = null; }
      }
    };
    const rmNode = (n) => {
      if (!n) return;
      if (isFn(n.remove)) n.remove();
      else if (n.parentNode?.removeChild) n.parentNode.removeChild(n);
      else if (hostEl?.removeChild) try { hostEl.removeChild(n); } catch {}
    };

    const miniGroupEl = markNoTrOwned(doc.createElement('div'));
    miniGroupEl.className = 'ag-v2-mini-pile';
    if (miniGroupEl.style) miniGroupEl.style.zIndex = 'auto';
    hostEl.appendChild(miniGroupEl);
    const mountMiniDom = (mc) => {
      if (mc.canvas) return;
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mini-crab-canvas';
      cv.width = round(40 * dpr); cv.height = round(32 * dpr);
      cv.dataset.miniCrab = mc.id;
      if (cv.style) Object.assign(cv.style, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', transformOrigin: '20px 26px' });
      miniGroupEl.appendChild(cv);
      mc.canvas = mc.el = cv;
      mc._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      mc.lastFrameKey = null;
    };
    const cleanups = [];
    const dropPtrCleanup = (e) => {
      if (!isFn(e._pointerCleanup)) return;
      const idx = cleanups.indexOf(e._pointerCleanup);
      if (idx >= 0) cleanups.splice(idx, 1);
      try { e._pointerCleanup(); } catch {}
      e._pointerCleanup = null;
    };
    const clrDomRef = (e) => {
      e._ctx = e.el = e.canvas = e.lastDomX = e.lastDomY = e.lastDomZ = null;
      e.lastDomRot = 0; e.lastDomDirect = e.lastDomDrag = undefined;
    };
    const unmountMiniDom = (mc) => {
      if (!mc.canvas && !mc.el) return;
      dropPtrCleanup(mc);
      zeroCv(mc.canvas, true); rmNode(mc.canvas || mc.el);
      mc.lastFrameKey = null; clrDomRef(mc);
    };
    const syncMiniDom = (bindPtr = true) => {
      for (const mc of miniCrabs) {
        if (miniPileEnabled) {
          const had = !!mc.canvas;
          mountMiniDom(mc);
          if (!had && (vramReclaimed || isVramSleepState())) zeroCv(mc.canvas);
          if (bindPtr && !mc._pointerCleanup && mc.el) bindEntityPointer(mc);
        } else unmountMiniDom(mc);
      }
    };
    if (miniPileEnabled) miniCrabs.forEach(mountMiniDom);

    /**
     * 在指定 Q 版萌娘头顶展示毛玻璃互动台词或悬停名牌气泡，并在到期后平滑淡出。
     *
     * @param {object} actor - 桌宠实体对象
     * @param {string} text - 要展示的中文台词或名牌文案
     * @param {'tag'|'say'} [mode='say'] - 气泡样式模式（tag=悬停名牌，say=互动台词）
     * @param {number} [durationMs=2400] - 自动隐藏时长（毫秒），传 0 表示常驻直到主动关闭
     * @returns {void}
     */
    const showChibiBubble = (actor, text, mode = 'say', durationMs = 2400) => {
      if (!actor || !actor._bubbleEl || !text) return;
      const b = actor._bubbleEl;
      if (actor._bubbleTimer) {
        clearTimeout(actor._bubbleTimer);
        actor._bubbleTimer = null;
      }
      b.textContent = text;
      b.setAttribute('data-mode', mode);
      b.setAttribute('data-show', '1');
      actor._bubbleMode = mode;
      if (durationMs > 0) {
        actor._bubbleTimer = setTimeout(() => {
          actor._bubbleTimer = null;
          if (actor._bubbleEl) {
            actor._bubbleEl.removeAttribute('data-show');
            actor._bubbleMode = '';
          }
        }, durationMs);
      }
    };

    /**
     * 隐藏指定萌娘的悬停名牌（若当前正在播放互动台词则不打断）。
     *
     * @param {object} actor - 桌宠实体对象
     * @returns {void}
     */
    const hideChibiHoverTag = (actor) => {
      if (!actor || !actor._bubbleEl || actor._bubbleMode !== 'tag') return;
      actor._bubbleEl.removeAttribute('data-show');
      actor._bubbleMode = '';
    };

    /**
     * 为指定萌娘触发一次性 CSS 弹簧动画（jelly=Q弹果冻摸头，spin=元气转圈跳）。
     *
     * @param {object} actor - 桌宠实体对象
     * @param {'jelly'|'spin'} animName - 动画名称
     * @returns {void}
     */
    const triggerChibiAnim = (actor, animName) => {
      if (!actor || !actor.el) return;
      if (actor._animTimer) {
        clearTimeout(actor._animTimer);
        actor._animTimer = null;
      }
      actor.el.removeAttribute('data-chibi-anim');
      void actor.el.offsetWidth;
      actor.el.setAttribute('data-chibi-anim', animName);
      actor._animTimer = setTimeout(() => {
        actor._animTimer = null;
        if (actor.el) actor.el.removeAttribute('data-chibi-anim');
      }, animName === 'spin' ? 660 : 520);
    };

    // ── 五宠全套互动玩法系统（相声小剧场 / 工作流联动 / Combo & 碰碰车 & 追光标 / 右键效率菜单 / 好感度养成）──
    let lastTypingAt = 0;
    let lastQuotaAlertAt = 0;
    let lastCodeCopyBubbleAt = 0;
    let lastBanterAt = 0;
    let banterSeqTimers = [];
    let banterScheduleTimer = null;
    let cursorChaseOn = false;
    let chasePtrClientX = null;
    let reminderTimer = null;
    let reminderEndAt = 0;
    let reminderKind = '';
    let menuEl = null;
    let menuActor = null;
    let menuOutsideOff = null;

    /**
     * 判断当前是否处于「全套互动」玩法模式（在设置中切为「安静陪伴」时关闭扩展玩法）。
     *
     * @returns {boolean} 是否启用全套互动玩法
     */
    const isPlayFull = () => doc?.documentElement?.getAttribute?.('data-ag-cs-mascot-play') !== 'quiet';

    let bondFlushTimer = null;
    let lastDiskBondSynced = '';

    /**
     * 读取并合并「磁盘 config.json 属性 (`data-ag-cs-mascot-bond`) + 当前窗口 localStorage」中的五宠好感度经验。
     * 防止因 Antigravity 重启切换随机端口导致 localStorage 隔离丢失进度。
     *
     * @returns {Record<string, number>} 合并后的各角色累计好感度经验映射
     */
    const readBondMap = () => {
      const diskAttr = doc?.documentElement?.getAttribute?.(CHIBI_BOND_ATTR) || '';
      const diskMap = parseBondMapData(diskAttr);
      lastDiskBondSynced = encodeBondMapData(diskMap);
      let lsMap = {};
      try {
        const raw = win?.localStorage?.getItem?.(CHIBI_BOND_STORAGE_KEY);
        lsMap = parseBondMapData(raw);
      } catch {}
      return mergeBondMapData(diskMap, lsMap);
    };

    let bondMap = readBondMap();

    /**
     * 立即将当前好感度同步写入节点属性与宿主 `config.json`（通过 `__agPrism.saveSettingsBatch` 或 `__agPrismSetting`）。
     *
     * @returns {void}
     */
    const flushBondToDiskNow = () => {
      if (bondFlushTimer) {
        clearTimeout(bondFlushTimer);
        bondFlushTimer = null;
      }
      const latestDisk = parseBondMapData(doc?.documentElement?.getAttribute?.(CHIBI_BOND_ATTR) || '');
      bondMap = mergeBondMapData(latestDisk, bondMap);
      const encoded = encodeBondMapData(bondMap);
      if (encoded === lastDiskBondSynced) return;
      lastDiskBondSynced = encoded;
      try {
        doc?.documentElement?.setAttribute?.(CHIBI_BOND_ATTR, encoded);
      } catch {}
      try {
        win?.localStorage?.setItem?.(CHIBI_BOND_STORAGE_KEY, JSON.stringify(bondMap));
      } catch {}
      try {
        const runtime = win?.__agPrism;
        if (typeof runtime?.saveSettingsBatch === 'function') {
          runtime.saveSettingsBatch({ mascotBond: encoded });
        } else if (typeof win?.__agPrismSetting === 'function') {
          win.__agPrismSetting(JSON.stringify({ key: 'mascotBond', value: encoded }));
        }
      } catch {}
    };

    /**
     * 将好感度经验表同时写入 localStorage 与磁盘 `config.json`（高频轻点默认 900ms 防抖，升级/投喂/退场立即落盘）。
     *
     * @param {boolean} [immediate=false] - 是否跳过防抖立即落盘
     * @returns {void}
     */
    const saveBondMap = (immediate = false) => {
      try {
        win?.localStorage?.setItem?.(CHIBI_BOND_STORAGE_KEY, JSON.stringify(bondMap));
      } catch {}
      const encoded = encodeBondMapData(bondMap);
      try {
        doc?.documentElement?.setAttribute?.(CHIBI_BOND_ATTR, encoded);
      } catch {}
      if (immediate) {
        flushBondToDiskNow();
        return;
      }
      if (bondFlushTimer) clearTimeout(bondFlushTimer);
      bondFlushTimer = setTimeout(() => {
        bondFlushTimer = null;
        if (!disposed) flushBondToDiskNow();
      }, 900);
    };

    // 若本地 localStorage 有高于磁盘的新鲜经验（旧版迁移），立即补写回磁盘 config.json
    if (encodeBondMapData(bondMap) !== lastDiskBondSynced) {
      saveBondMap(true);
    }

    /**
     * 从根节点 `data-ag-cs-mascot-bond` 属性同步其他窗口或磁盘刷新的更高好感度经验值。
     *
     * @returns {boolean} 是否有经验变化并需要重绘
     */
    const syncBondFromRoot = () => {
      const diskAttr = doc?.documentElement?.getAttribute?.(CHIBI_BOND_ATTR) || '';
      const diskMap = parseBondMapData(diskAttr);
      const diskEnc = encodeBondMapData(diskMap);
      lastDiskBondSynced = diskEnc;
      const merged = mergeBondMapData(bondMap, diskMap);
      if (encodeBondMapData(merged) === encodeBondMapData(bondMap)) return false;
      bondMap = merged;
      try {
        win?.localStorage?.setItem?.(CHIBI_BOND_STORAGE_KEY, JSON.stringify(bondMap));
      } catch {}
      return true;
    };

    /**
     * 获取指定角色的当前好感度等级与进度信息。
     *
     * @param {string} kind - 角色种类（clawd/cat/dragon/whale/doubao）
     * @returns {{ lv: number, title: string, xp: number, min: number, next: number, pct: number }} 当前羁绊状态
     */
    const getKindBond = (kind) => resolveBondTier(bondMap[kind] || 0);

    /**
     * 为指定角色增加好感度经验值；若触发升级则播放金光欢呼并弹出解锁提示气泡。
     *
     * @param {object} actor - 桌宠实体对象
     * @param {number} delta - 新增经验值
     * @param {boolean} [silent=false] - 是否静默累加不打断当前台词
     * @returns {{ lv: number, leveledUp: boolean }} 更新后的等级与是否升级标志
     */
    const addBondXp = (actor, delta, silent = false) => {
      if (!actor || !actor.kind || !isPlayFull()) return { lv: 1, leveledUp: false };
      const latestDisk = parseBondMapData(doc?.documentElement?.getAttribute?.(CHIBI_BOND_ATTR) || '');
      bondMap = mergeBondMapData(bondMap, latestDisk);
      const prev = getKindBond(actor.kind);
      bondMap[actor.kind] = max(0, floor((Number(bondMap[actor.kind]) || 0) + delta));
      const next = getKindBond(actor.kind);
      const leveledUp = next.lv > prev.lv;
      saveBondMap(leveledUp || delta >= 4);
      if (leveledUp && !silent) {
        triggerChibiAnim(actor, 'spin');
        const rewardHint = next.lv === 4 ? '解锁迷你金皇冠 👑' : next.lv === 5 ? '解锁星环满级皇冠 ✦' : `升级「${next.title}」✦`;
        showChibiBubble(actor, `好感度升至 Lv.${next.lv}！${rewardHint}`, 'say', 3200);
        startClip(actor, 'happy', 2200, { sym: 'spark' });
      }
      return { lv: next.lv, leveledUp };
    };

    /**
     * 读取缓存的最新吞吐速率（零额外轮询），用于触发高速输出涡轮火花。
     *
     * @returns {number} 最近一次有效 TPS 数值，无数据时返回 0
     */
    const readLatestTps = () => {
      try {
        const m = win?.__agPrismMetricsLast;
        if (!m || typeof m.values !== 'function') return 0;
        let best = 0;
        for (const rec of m.values()) {
          const t = Number(rec?.snap?.speed?.latestTps ?? rec?.snap?.speed?.tps ?? 0);
          if (isFin(t) && t > best) best = t;
        }
        return best;
      } catch {
        return 0;
      }
    };

    /**
     * 清理当前正在排队的相声小剧场定时器。
     *
     * @returns {void}
     */
    const clearBanterSeq = () => {
      while (banterSeqTimers.length) clearTimeout(banterSeqTimers.pop());
    };

    /**
     * 触发一场五宠 AI 圈相声小剧场（自动匹配场上已出场的角色，若仅 1 位则说单口金句）。
     *
     * @param {boolean} [manual=false] - 是否由用户主动点击菜单触发
     * @returns {boolean} 是否成功触发小剧场
     */
    const triggerChibiBanter = (manual = false) => {
      if (disposed || (!manual && !isPlayFull())) return false;
      const mains = activeMainActors().filter((a) => !a.dragging && a.el);
      if (!mains.length) return false;
      const byKind = new Map();
      for (const a of mains) byKind.set(a.kind, a);
      const eligible = CHIBI_BANTER_SCRIPTS.filter((sc) => sc.every((line) => byKind.has(line.kind)));
      clearBanterSeq();
      lastBanterAt = nowMs();
      if (!eligible.length) {
        const solo = mains[floor(random() * mains.length)];
        const p = CHIBI_PERSONAS[solo.kind];
        if (!p) return false;
        triggerChibiAnim(solo, 'jelly');
        showChibiBubble(solo, p.pet[floor(random() * p.pet.length)], 'say', 2600);
        return true;
      }
      const script = eligible[floor(random() * eligible.length)];
      script.forEach((step, idx) => {
        const tid = setTimeout(() => {
          if (disposed) return;
          const target = byKind.get(step.kind);
          if (!target || target.dragging) return;
          triggerChibiAnim(target, idx === script.length - 1 ? 'jelly' : 'jelly');
          showChibiBubble(target, step.text, 'say', 2800);
          startClip(target, 'happy', 1100, { sym: idx === 0 ? 'note' : 'spark' });
          if (idx === script.length - 1) addBondXp(target, 1, true);
        }, idx * 2350);
        banterSeqTimers.push(tid);
      });
      return true;
    };

    /**
     * 安排下一次自然空闲相声小剧场（间隔 46–74 秒，窗口失焦/打盹/流式输出时自动顺延）。
     *
     * @returns {void}
     */
    const scheduleBanterTimer = () => {
      if (banterScheduleTimer) { clearTimeout(banterScheduleTimer); banterScheduleTimer = null; }
      if (disposed) return;
      const delay = 46000 + floor(random() * 28000);
      banterScheduleTimer = setTimeout(() => {
        banterScheduleTimer = null;
        if (disposed) return;
        const canChat =
          isPlayFull() &&
          !reducedMotion &&
          !dozing &&
          !streaming &&
          !isWindowBlurred() &&
          !isHostSleeping() &&
          !isDocHidden() &&
          yieldMode !== 'peek' &&
          !menuEl &&
          activeMainActors().length >= 2 &&
          nowMs() - lastBanterAt > 35000;
        if (canChat) triggerChibiBanter(false);
        scheduleBanterTimer();
      }, delay);
    };
    scheduleBanterTimer();

    /**
     * 安全将 `/compact` 指令填入当前对话输入框并同步复制到剪贴板。
     *
     * @param {object} actor - 触发该操作的桌宠实体（用于气泡反馈）
     * @returns {void}
     */
    const triggerCompactInsert = (actor) => {
      const sel = '[data-testid="lexical-editor"],[contenteditable="true"],textarea';
      const ed = doc?.querySelector?.(sel);
      let ok = false;
      if (ed) {
        try {
          ed.focus?.();
          if (/TEXTAREA|INPUT/.test(ed.tagName)) {
            ed.value = '/compact';
            ed.dispatchEvent?.(new (win?.Event || Event)('input', { bubbles: true }));
            ok = true;
          } else if (doc?.execCommand?.('insertText', false, '/compact')) {
            ok = true;
          } else {
            ed.textContent = '/compact';
            ok = true;
          }
        } catch {}
      }
      try { win?.navigator?.clipboard?.writeText?.('/compact'); } catch {}
      if (actor) {
        triggerChibiAnim(actor, 'jelly');
        showChibiBubble(actor, ok ? '已帮你填入 /compact，回车即可瘦身 ✦' : '已复制 /compact 到剪贴板啦 ✦', 'say', 2600);
      }
    };

    /**
     * 取消当前正在运行的番茄钟 / 喝水倒计时提醒。
     *
     * @returns {void}
     */
    const cancelChibiReminder = () => {
      if (reminderTimer) { clearTimeout(reminderTimer); reminderTimer = null; }
      reminderEndAt = 0;
      reminderKind = '';
    };

    /**
     * 启动轻量番茄钟或久坐喝水倒计时提醒（单个 setTimeout，等待期间 0% CPU）。
     *
     * @param {'pomodoro'|'water'} kind - 提醒类型（pomodoro=25分钟番茄钟，water=45分钟喝水）
     * @param {object} actor - 发起提醒的桌宠实体
     * @returns {void}
     */
    const startChibiReminder = (kind, actor) => {
      cancelChibiReminder();
      const mins = kind === 'water' ? 45 : 25;
      reminderKind = kind;
      reminderEndAt = Date.now() + mins * 60 * 1000;
      if (actor) {
        triggerChibiAnim(actor, 'jelly');
        showChibiBubble(actor, kind === 'water' ? '💧 45 分钟喝水提醒已开启，到点叫你~' : '🍅 25 分钟专注番茄钟已启动，一起冲！', 'say', 2600);
      }
      reminderTimer = setTimeout(() => {
        reminderTimer = null;
        const doneKind = reminderKind;
        reminderEndAt = 0;
        reminderKind = '';
        if (disposed) return;
        const mains = activeMainActors();
        mains.forEach((a, i) => {
          triggerChibiAnim(a, 'spin');
          startClip(a, 'happy', 2600, { sym: 'spark' });
          if (i === 0) {
            showChibiBubble(
              a,
              doneKind === 'water' ? '💧 写代码 45 分钟啦！快喝口温水伸个懒腰~' : '🍅 25 分钟番茄时间到！休息 5 分钟犒劳一下自己~',
              'say',
              5200
            );
          }
        });
      }, mins * 60 * 1000);
    };

    /**
     * 关闭当前打开的桌宠右键快捷菜单并移除外部点击监听。
     *
     * @returns {void}
     */
    const closeChibiMenu = () => {
      if (menuOutsideOff) { try { menuOutsideOff(); } catch {} menuOutsideOff = null; }
      if (menuEl) { try { menuEl.remove(); } catch {} menuEl = null; }
      menuActor = null;
    };

    /**
     * 在指定桌宠上方打开精致的毛玻璃右键效率快捷菜单（展示好感度等级与 5 项快捷动作）。
     *
     * @param {object} actor - 被右键点击的桌宠实体
     * @returns {void}
     */
    const openChibiMenu = (actor) => {
      if (!actor || !actor.el || !hostEl) return;
      if (menuActor === actor && menuEl) { closeChibiMenu(); return; }
      closeChibiMenu();
      syncBondFromRoot();
      const persona = CHIBI_PERSONAS[actor.kind] || CHIBI_PERSONAS.clawd;
      const bond = getKindBond(actor.kind);

      const menu = markNoTrOwned(doc.createElement('div'));
      menu.className = 'ag-chibi-menu';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('data-mascot-kind', actor.kind);
      menu.addEventListener('pointerdown', (e) => e.stopPropagation());
      menu.addEventListener('click', (e) => e.stopPropagation());

      // 顶部好感度名片栏
      const head = markNoTrOwned(doc.createElement('div'));
      head.className = 'ag-chibi-menu-head';
      const titleRow = markNoTrOwned(doc.createElement('div'));
      titleRow.className = 'ag-chibi-menu-title';
      const nameSpan = markNoTrOwned(doc.createElement('span'));
      nameSpan.textContent = persona.tag;
      const lvBadge = markNoTrOwned(doc.createElement('span'));
      lvBadge.className = 'ag-chibi-menu-lv';
      lvBadge.textContent = `Lv.${bond.lv} ${bond.title}`;
      titleRow.appendChild(nameSpan);
      titleRow.appendChild(lvBadge);

      const barWrap = markNoTrOwned(doc.createElement('div'));
      barWrap.className = 'ag-chibi-menu-xpbar';
      const barFill = markNoTrOwned(doc.createElement('i'));
      barFill.style.width = `${bond.pct}%`;
      barFill.style.background = `linear-gradient(90deg, ${persona.accent}, ${persona.accent2})`;
      barWrap.appendChild(barFill);

      const xpSub = markNoTrOwned(doc.createElement('div'));
      xpSub.className = 'ag-chibi-menu-xpsub';
      const remMins = reminderEndAt > Date.now() ? max(1, ceil((reminderEndAt - Date.now()) / 60000)) : 0;
      xpSub.textContent = remMins
        ? `好感 ${bond.xp}${bond.lv < 5 ? '/' + bond.next : ' MAX'} · ${reminderKind === 'water' ? '💧' : '🍅'} 剩 ${remMins}m`
        : `好感 ${bond.xp}${bond.lv < 5 ? ' / ' + bond.next : ' (满级皇冠已解锁 👑)'}`;
      head.appendChild(titleRow);
      head.appendChild(barWrap);
      head.appendChild(xpSub);
      menu.appendChild(head);

      const addItem = (label, onClick, active = false) => {
        const b = markNoTrOwned(doc.createElement('button'));
        b.type = 'button';
        b.className = 'ag-chibi-menu-item';
        if (active) b.setAttribute('data-active', '1');
        b.textContent = label;
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeChibiMenu();
          onClick();
        });
        menu.appendChild(b);
      };

      addItem('🍖 投喂小零食 (+4 好感)', () => {
        const feedLine = persona.feed[floor(random() * persona.feed.length)];
        triggerChibiAnim(actor, 'jelly');
        showChibiBubble(actor, feedLine, 'say', 2600);
        startClip(actor, 'happy', 1800, { sym: 'heart' });
        addBondXp(actor, 4);
      });
      addItem('🎭 来段五宠相声小剧场', () => { triggerChibiBanter(true); });
      addItem(cursorChaseOn ? '🎯 追光标玩耍：已开启（点击关闭）' : '🎯 追光标玩耍：已关闭（点击开启）', () => {
        cursorChaseOn = !cursorChaseOn;
        triggerChibiAnim(actor, 'jelly');
        showChibiBubble(actor, cursorChaseOn ? '逗猫棒模式开启！晃晃鼠标来追我呀~' : '好哒，乖乖回原位陪你写代码~', 'say', 2200);
        if (!cursorChaseOn) resetHomePositions(true);
      }, cursorChaseOn);
      if (reminderEndAt > Date.now()) {
        addItem(`⏹ 取消${reminderKind === 'water' ? '喝水' : '番茄钟'}提醒（剩 ${remMins}m）`, () => {
          cancelChibiReminder();
          showChibiBubble(actor, '已取消定时提醒~', 'say', 1800);
        }, true);
      } else {
        addItem('🍅 开启 25 分钟番茄钟', () => startChibiReminder('pomodoro', actor));
        addItem('💧 开启 45 分钟喝水提醒', () => startChibiReminder('water', actor));
      }
      addItem('🧹 一键填入 /compact', () => triggerCompactInsert(actor));

      // 定位在当前角色正上方，并夹紧在舞台水平范围内防止出界
      const stageW = max(240, hostEl.clientWidth || 640);
      const anchorX = clamp(actor.x + 48, 108, max(108, stageW - 108));
      menu.style.left = `${round(anchorX)}px`;
      hostEl.appendChild(menu);
      menuEl = menu;
      menuActor = actor;

      const onOutside = (ev) => { if (menuEl && !menuEl.contains(ev.target)) closeChibiMenu(); };
      const onKey = (ev) => { if (ev.key === 'Escape') closeChibiMenu(); };
      doc.addEventListener('pointerdown', onOutside, true);
      doc.addEventListener('keydown', onKey, true);
      menuOutsideOff = () => {
        doc.removeEventListener('pointerdown', onOutside, true);
        doc.removeEventListener('keydown', onKey, true);
      };
    };

    /**
     * 追光标模式下在主心跳中平滑引导桌宠沿输入框顶部排成一队追随指针。
     *
     * @param {number} now - 当前高精度时间戳
     * @returns {void}
     */
    const stepCursorChase = (now) => {
      if (!cursorChaseOn || !isPlayFull() || chasePtrClientX == null || !hostEl || dozing || reducedMotion) return;
      const hr = hostEl.getBoundingClientRect?.();
      if (!hr || hr.width <= 0) return;
      const localTarget = chasePtrClientX - hr.left - 48;
      const mains = activeMainActors();
      const { minAx, maxAx } = actorBoundsX();
      let movedAny = false;
      mains.forEach((a, idx) => {
        if (a.dragging || a.ballisticActive || a.stackedOn || a.y < -1) return;
        const offset = (idx - (mains.length - 1) * 0.5) * 44;
        const goal = clamp(localTarget + offset, minAx, maxAx);
        const diff = goal - a.x;
        if (abs(diff) > 3) {
          const step = clamp(diff * 0.22, -7.5, 7.5);
          a.x = clamp(a.x + step, minAx, maxAx);
          a.mirror = diff < 0;
          a.faceDir = diff < 0 ? 'left' : 'right';
          applyActorTransform(a, now);
          movedAny = true;
        }
      });
      if (movedAny) renderAllFrames(now);
    };

    // 轻量敲键围观监听（被动 + 280ms 节流，零 DOM 写入）与追光标指针追踪
    const onPlayKeyDown = (ev) => {
      if (disposed || !isPlayFull() || reducedMotion) return;
      const t = ev?.target;
      if (!t || (!t.isContentEditable && t.tagName !== 'TEXTAREA' && !t.closest?.('[contenteditable="true"]'))) return;
      const n = nowMs();
      if (n - lastTypingAt > 280) {
        lastTypingAt = n;
        if (dozing) wakeUp();
      }
    };
    const onChasePointerMove = (ev) => {
      if (!cursorChaseOn || !isPlayFull()) return;
      chasePtrClientX = ev.clientX;
    };
    if (win?.addEventListener) {
      const onPageFlushBond = () => flushBondToDiskNow();
      win.addEventListener('pagehide', onPageFlushBond, { passive: true });
      win.addEventListener('beforeunload', onPageFlushBond, { passive: true });
      cleanups.push(() => {
        win.removeEventListener('pagehide', onPageFlushBond);
        win.removeEventListener('beforeunload', onPageFlushBond);
        flushBondToDiskNow();
      });
    }
    if (doc?.addEventListener) {
      doc.addEventListener('keydown', onPlayKeyDown, { passive: true, capture: true });
      doc.addEventListener('pointermove', onChasePointerMove, { passive: true });
      cleanups.push(() => {
        doc.removeEventListener('keydown', onPlayKeyDown, true);
        doc.removeEventListener('pointermove', onChasePointerMove);
        clearBanterSeq();
        if (banterScheduleTimer) { clearTimeout(banterScheduleTimer); banterScheduleTimer = null; }
        if (bondFlushTimer) { clearTimeout(bondFlushTimer); bondFlushTimer = null; }
        cancelChibiReminder();
        closeChibiMenu();
      });
    }

    const createActorDom = (actor, beforeNode = null) => {
      if (actor.el) return;
      const btn = markNoTrOwned(doc.createElement('div'));
      btn.className = 'ag-v2-mascot-actor';
      const persona = CHIBI_PERSONAS[actor.kind];
      const displayLabel = persona ? persona.tag : actor.label;
      for (const [k, v] of [['data-mascot-id', actor.id], ['data-no-press-spring', '1'], ['role', 'button'], ['tabindex', '-1'], ['aria-label', displayLabel]]) btn.setAttribute(k, v);
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mascot-canvas';
      cv.width = round(CANVAS_W * dpr);
      cv.height = round(CANVAS_H * dpr);
      if (cv.style) cv.style.transformOrigin = `${(OX + 8) * PX}px ${(OY + 10) * PX}px`;
      btn.appendChild(cv);
      const bubble = markNoTrOwned(doc.createElement('div'));
      bubble.className = 'ag-chibi-bubble';
      bubble.setAttribute('aria-hidden', 'true');
      btn.appendChild(bubble);
      actor.el = btn;
      actor.canvas = cv;
      actor._bubbleEl = bubble;
      actor._bubbleTimer = null;
      actor._bubbleMode = '';
      actor._animTimer = null;
      actor._lineIdx = 0;
      actor._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      if (beforeNode?.parentNode === hostEl && isFn(hostEl.insertBefore)) hostEl.insertBefore(btn, beforeNode);
      else hostEl.appendChild(btn);
    };

    for (const a of activeMainActors()) createActorDom(a);

    const fxCanvas = markNoTrOwned(doc.createElement('canvas'));
    fxCanvas.className = 'ag-v2-chroma-fx';
    const releaseFxCanvas = () => {
      fxCanvas.width = fxCanvas.height = 0;
      if (fxCanvas.style) { fxCanvas.style.width = fxCanvas.style.height = '0px'; fxCanvas.style.display = 'none'; }
      fxCanvasCleared = true;
    };
    if (fxCanvas.style) Object.assign(fxCanvas.style, { position: 'absolute', left: '0', bottom: '0', pointerEvents: 'none', zIndex: '42', imageRendering: 'pixelated' });
    releaseFxCanvas();
    hostEl.appendChild(fxCanvas);

    // 右侧角落微缩像素栖息地摆件（11 款 crispEdges SVG + 纯 GPU 三层氛围光，0 Canvas 0 innerHTML）
    const habStyleTok = {};
    ensureHabitatStyle(doc, habStyleTok);
    const habitatEl = markNoTrOwned(doc.createElement('div'));
    habitatEl.className = 'ag-v2-habitat-prop';
    habitatEl.setAttribute('aria-hidden', 'true');
    if (habitatEl.style) Object.assign(habitatEl.style, { position: 'absolute', right: '28px', bottom: '2px', width: '24px', height: '30px', pointerEvents: 'none', overflow: 'visible', zIndex: '14', imageRendering: 'pixelated', backgroundRepeat: 'no-repeat', backgroundSize: '24px 30px' });
    hostEl.appendChild(habitatEl);
    let habitatPreview = 'auto', scheduleWatchUntil = 0, lastHabitatKey = '', habModeC = '', habModeAt = -1, habCheckTick = -10;
    const habitatSeed = isFin(options.habitatSeed) ? floor(Number(options.habitatSeed)) : floor(random() * 60);
    const getWallNow = isFn(options.getNow) ? options.getNow : () => Date.now();
    const habSvgCache = {};
    const resolveHabitatMode = (force = false) => {
      if (habitatPreview !== 'auto') return habitatPreview;
      const wNow = getWallNow();
      if (!force && habModeC && abs(wNow - habModeAt) < 1000) return habModeC;
      habModeAt = wNow;
      return (habModeC = resolveHabitatModeForTime(wNow, habitatSeed, scheduleWatchUntil));
    };
    const isLightTheme = () => doc?.documentElement?.getAttribute?.('data-ag-cs-theme') === 'light';
    const resolveHabitatToneKey = (lightKind, dark) => {
      if (lightKind === 'warm') return 'amber';
      const r = doc?.documentElement, acc = r?.getAttribute?.('data-ag-cs-accent') || 'follow';
      if (acc === 'cobalt' || acc === 'iris' || acc === 'amber' || acc === 'mono') return acc;
      const pal = r?.getAttribute?.('data-ag-cs-palette') || 'obsidian';
      return pal === 'warm' || pal === 'claude' || (!dark && pal === 'obsidian' && r?.getAttribute?.('data-ag-cs-light-preset') === 'alabaster') ? 'warm' : 'default';
    };
    const evalActorHabLight = (a, mode = resolveHabitatMode(), save = false) => {
      const lk = HABITAT_LIGHT_KIND[mode] || null;
      if (!a || !lk) return { lv: 0, dir: 0, tone: 'amber', dark: true, strength: 0 };
      const sw = readStageWidth(), cx = entCx(a), fy = a.stackedOn ? footYOf(a) : (a.y || 0), dk = !isLightTheme();
      const tn = resolveHabitatToneKey(lk, dk), k = `${mode}|${sw}|${round(cx)}|${round(fy)}|${tn}|${dk ? 1 : 0}`;
      if (save && a._habK === k && a._habL) return a._habL;
      const dxH = cx - max(24, sw - 40), dist = max(0, 1 - abs(dxH) / 240), vert = max(0, 1 - abs(fy) / 56);
      const str = dist * (0.45 + 0.55 * dist) * vert * (dk ? 1 : 0.55), lv = round(str * 10);
      const res = { lv, dir: lv > 0 ? clamp(round(-dxH / 42), -2, 2) : 0, tone: tn, dark: dk, strength: round(str * 100) / 100 };
      if (save) { a._habK = k; a._habL = res; }
      return res;
    };
    const buildHabitatSvgUri = (mode) => {
      if (habSvgCache[mode]) return habSvgCache[mode];
      const spr = PROPS[HABITAT_MODES.includes(mode) ? 'hab' + mode[0].toUpperCase() + mode.slice(1) : 'habCactus'];
      if (!spr || !spr.rows) return '';
      const cell = 3, oy = max(0, floor(30 / cell) - spr.rows.length), pal = PALETTES.clawd, rects = [];
      for (let ry = 0; ry < spr.rows.length; ry++) {
        const row = spr.rows[ry], py = (oy + spr.oy + ry) * cell;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx], col = ch !== '.' && ch !== ' ' ? pal[ch] : '';
          if (!col) continue;
          let r = 1;
          while (rx + r < row.length && row[rx + r] === ch) r++;
          rects.push(`<rect x="${(spr.ox + rx) * cell}" y="${py}" width="${cell * r}" height="${cell}" fill="${col}"/>`);
          rx += r - 1;
        }
      }
      return (habSvgCache[mode] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30" viewBox="0 0 24 30" shape-rendering="crispEdges">${rects.join('')}</svg>`)}")`);
    };
    const renderHabitatProp = (force = false) => {
      if (isVramSleepState()) return;
      if (!force && tickIdx - habCheckTick < 10 && lastHabitatKey) return;
      habCheckTick = tickIdx;
      const mode = resolveHabitatMode(force);
      if (!force && mode === lastHabitatKey) return;
      lastHabitatKey = mode;
      const uri = buildHabitatSvgUri(mode);
      if (uri && habitatEl.style) habitatEl.style.backgroundImage = uri;
      habitatEl.setAttribute('data-habitat-mode', mode);
      const lk = HABITAT_LIGHT_KIND[mode] || '';
      if (lk) habitatEl.setAttribute('data-habitat-light', lk);
      else habitatEl.removeAttribute?.('data-habitat-light');
    };
    renderHabitatProp(true);

    const resizeStageCvs = () => {
      for (const a of activeMainActors()) {
        if (a?.canvas) { a.canvas.width = round(CANVAS_W * dpr); a.canvas.height = round(CANVAS_H * dpr); }
        if (a?.lastRender) a.lastRender.poseKey = null;
      }
      for (const mc of miniCrabs) {
        if (mc.canvas) { mc.canvas.width = round(40 * dpr); mc.canvas.height = round(32 * dpr); }
        mc.lastFrameKey = null;
      }
    };

    // ── A1 VRAM 0x0 回收与唤醒恢复（document.hidden / park / hostSleep / detached） ──
    const reclaimStageVram = () => {
      if (vramReclaimed) return;
      vramReclaimed = true;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        zeroCv(a?.canvas);
        if (a?.lastRender) { a.lastRender.poseKey = null; a.lastRender.cw = a.lastRender.ch = 0; }
      }
      for (const mc of miniCrabs) { zeroCv(mc.canvas); mc.lastFrameKey = null; }
    };

    const restoreStageVram = () => {
      const mains = activeMainActors();
      const mainsOk = mains.every((a) => a.canvas && a.canvas.width > 0);
      const minisOk = !miniPileEnabled || miniCrabs.every((mc) => mc.canvas && mc.canvas.width > 0);
      if (!vramReclaimed && mainsOk && minisOk) return false;
      dpr = readDpr();
      vramReclaimed = false;
      resizeStageCvs();
      lastHabitatKey = '';
      return true;
    };

    // ── 多宠统一图腾塔拓扑、抽底重力补位与地面刚体防重叠核心 ─────────────────
    const miniById = new Map(miniCrabs.map((m) => [m.id, m]));
    const getEnt = (id) => (hasOwn(actors, id) ? actors[id] : miniById.get(id) || null);
    const isMiniEnt = (ent) => Boolean(ent?.kind === 'mini');
    const entHalfW = (ent) => (isMiniEnt(ent) ? 13 : 22);
    const mountStepH = (hid, r = null) => { const h = getEnt(hid); return !h || isMiniEnt(h) ? 16 : isMiniEnt(r) ? (h.kind === 'whale' ? 13 : 16) : (h.kind === 'whale' ? 22 : 25); };
    const allActiveEnts = () => (miniPileEnabled ? [...activeMainActors(), ...miniCrabs] : activeMainActors());
    const maxTowerDepthAllowed = () => activeMainActors().length + (miniPileEnabled ? miniCrabs.length : 0);

    const syncStageDpr = () => {
      const nextDpr = readDpr();
      if (nextDpr === dpr) return false;
      dpr = nextDpr;
      resizeStageCvs();
      return true;
    };

    const MASCOT_DRAG_ATTR = 'data-ag-cs-mascot-drag';
    const RESIZE_ATTR = 'data-ag-cs-resizing';
    let rootMascotDragAttr = false;
    const syncMascotDragRootAttr = () => {
      const anyDragging =
        !disposed &&
        (activeMainActors().some((a) => !!a.dragging) ||
          miniCrabs.some((mc) => !!mc.dragging));
      if (rootMascotDragAttr === anyDragging) return;
      rootMascotDragAttr = anyDragging;
      const htmlEl = doc?.documentElement;
      if (!htmlEl) return;
      try {
        if (anyDragging) htmlEl.setAttribute?.(MASCOT_DRAG_ATTR, '1');
        else htmlEl.removeAttribute?.(MASCOT_DRAG_ATTR);
      } catch {}
    };
    const initHostW = hostEl.clientWidth;
    let hasMeasuredHostWidth = typeof initHostW === 'number' && initHostW > 0;
    let cachedHostWidth = hasMeasuredHostWidth ? initHostW : 0;
    const isMockHostWidth = hasOwn(hostEl, 'clientWidth');
    let pdOn = false, reboundTm = null, resizeRaf = 0, pendPrevW = 0, pendNextW = 0;
    const isStageResizing = () =>
      Boolean(pdOn || (doc?.documentElement && doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1'));
    const snapRot = (deg) => {
      const v = Number(deg) || 0;
      return abs(v) < 0.05 ? 0 : round(v * 100) / 100;
    };
    const applyMiniTransform = (mc, tx, ty, tz, rot = 0) => {
      const dom = mc.canvas || mc.el;
      if (!dom || !dom.style) return;
      const nextRot = snapRot(rot);
      if (mc.lastDomX !== tx || mc.lastDomY !== ty || mc.lastDomRot !== nextRot) {
        mc.lastDomX = tx;
        mc.lastDomY = ty;
        mc.lastDomRot = nextRot;
        dom.style.transform = nextRot
          ? `translate3d(${tx}px, ${ty}px, 0) rotate(${nextRot}deg)`
          : `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      if (tz != null && mc.lastDomZ !== tz) {
        mc.lastDomZ = tz;
        dom.style.zIndex = tz;
      }
    };
    const clearReboundTm = () => { if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; } };
    if (win && isFn(win.addEventListener)) {
      const onPd = () => { pdOn = true; }, onPu = () => { pdOn = false; }, pOpt = { capture: true, passive: true };
      const winEvs = [['pointerdown', onPd, pOpt], ['pointerup', onPu, pOpt], ['pointercancel', onPu, pOpt], ['blur', onPu]];
      for (const [ev, fn, op] of winEvs) win.addEventListener(ev, fn, op);
      cleanups.push(() => {
        clearReboundTm();
        if (resizeRaf) { try { win.cancelAnimationFrame?.(resizeRaf); } catch {} resizeRaf = 0; }
        for (const [ev, fn, op] of winEvs) win.removeEventListener(ev, fn, op);
      });
    }
    const maxXFor = (w) => actorBoundsX(w).maxAx;
    const miniZ = (m) => (yieldMode === 'peek' ? '8' : m.dragging ? '39' : m.stackedOn ? String(25 + getStackDepth(m.id) * 2) : '25');
    const syncMiniNode = (m, rawX, rawY, rot = 0) => {
      const dom = m.canvas || m.el;
      if (!dom) return;
      const d = syncDirectMotionDomAttr(m, dom), tx = snapCoord(rawX, d), ty = snapCoord(rawY, d);
      if (m.stackedOn) { m.px = tx; m.lastX = round(tx); }
      applyMiniTransform(m, tx, ty, miniZ(m), rot);
    };
    const syncTower = (a, now = nowMs()) => {
      if (isMiniEnt(a)) syncMiniNode(a, isFin(a.px) ? a.px : a.x, (a.y || 0) + (yieldMode === 'peek' && !a.dragging ? MINI_PEEK_Y : 0), a.dragging || a.ballisticActive ? a.rot : 0);
      else applyActorTransform(a, now);
      for (const cid of getTowerMembers(a.id)) {
        if (cid === a.id) continue;
        const r = getEnt(cid);
        if (!r) continue;
        if (isMiniEnt(r)) syncMiniNode(r, entCx(a) - 32, footYOf(r) + (yieldMode === 'peek' && !r.dragging ? PEEK_Y : 0));
        else applyActorTransform(r, now);
      }
    };
    const freeMain = (a) => !!(a?.el && !a.dragging && !a.stackedOn);
    const applyReboundGlide = (a) => {
      if (reducedMotion) return;
      const now = nowMs();
      for (const cid of getTowerMembers(a.id)) {
        const ent = getEnt(cid);
        if (ent?.el?.style) {
          const seq = (ent.glideSeq = (ent.glideSeq || 0) + 1);
          ent.glideUntil = now + 320;
          ent.el.style.transition = 'transform 320ms cubic-bezier(.22,1,.36,1)';
          later(340, () => {
            if (!disposed && ent.glideSeq === seq && ent.el?.style && !ent.lastDomDirect && ent.el.style.transition.includes('320ms')) {
              ent.el.style.transition = '';
              ent.glideUntil = 0;
            }
          });
        }
      }
    };
    const launchRebound = (a, targetCapX) => {
      if (disposed || !freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) return;
      const ox = a.sidePushOriginX;
      const { minAx, maxAx: fm } = actorBoundsX(max(readStageWidth(), cachedHostWidth));
      const tx = max(minAx, min(ox, targetCapX, fm));
      const dist = tx - a.x;
      a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; a.sideEdgeDirectUntil = 0;
      if (dist >= 28 && !reducedMotion && !findDirectRider(a.id)) {
        const vy0 = -clamp(4.4 + dist / 220, 4.6, 8.2);
        let svy = vy0, sy = 0, sb = 0, sGain = 0, sMul = 1;
        for (let t = 0; t < 160; t++) {
          svy = (svy + 0.44) * 0.988; sMul *= 0.988; sy += svy; sGain += sMul;
          if (sy >= 0) {
            sy = 0;
            if (abs(svy) > 2.4 && sb < 2) { svy *= -0.36; sMul *= 0.82; sb += 1; } else break;
          }
        }
        startBallistic(a, dist / max(1, sGain), vy0, { noSnap: true, reboundTargetX: tx, reboundNoBump: true });
        renderAllFrames();
      } else if (tx > a.x + 1) { a.x = tx; syncTower(a); applyReboundGlide(a); }
      else syncTower(a);
    };
    const planReboundTargets = () => {
      const { minAx, maxAx } = actorBoundsX(max(readStageWidth(), cachedHostWidth));
      let capX = maxAx;
      return activeMainActors()
        .filter((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)
        .sort((u, v) => v.sidePushOriginX - u.sidePushOriginX)
        .map((a) => { const tx = clamp(capX, minAx, a.sidePushOriginX); capX = max(minAx, tx - 56); return { a, tx }; });
    };
    const scheduleRebound = () => {
      clearReboundTm();
      reboundTm = later(120, () => {
        reboundTm = null;
        if (!isStageResizing()) planReboundTargets().forEach(({ a, tx }, idx) => (idx ? later(55 * idx, () => launchRebound(a, tx)) : launchRebound(a, tx)));
      });
    };
    const onStageResizeReleased = () => {
      if (disposed || isStageResizing()) return;
      const plan = planReboundTargets();
      if (!plan.length) return;
      if (plan.some(({ a, tx }) => tx > a.x + 2)) scheduleRebound();
      else plan.forEach(({ a }) => { a.sideEdgeDirectUntil = 0; syncDirectMotionDomAttr(a, a.el); });
    };
    const handleStageWidthResize = (prevW, nw) => {
      if (disposed || !isFin(nw) || nw <= 0 || nw === prevW) return;
      const now = nowMs(), { minAx, maxAx: nextMaxX } = actorBoundsX(nw), mains = activeMainActors(), resizingNow = isStageResizing();
      if (nw < prevW) {
        clearReboundTm();
        if (!mains.some((a) => freeMain(a) && a.x >= nextMaxX - 96)) return;
        const beforeX = mains.map((a) => (a ? a.x : 0)), order = mains.map((_, i) => i).sort((i, j) => beforeX[j] - beforeX[i]);
        let capX = nextMaxX;
        for (const i of order) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x > capX) { a.x = capX; capX = max(minAx, capX - 1); } else capX = clamp(a.x - 1, minAx, capX);
        }
        enforceGroundSeparation();
        for (let i = 0; i < mains.length; i++) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x < beforeX[i] - 0.5 || a.x >= nextMaxX - 4) {
            if (a.sidePushOriginX == null) a.sidePushOriginX = beforeX[i];
            a.sideEdgeSnap = true; a.sideEdgeOffset = max(0, nextMaxX - a.x);
            a.sideEdgeDirectUntil = now + (resizingNow ? 220 : 180); syncTower(a, now);
          }
        }
        return;
      }
      if (!mains.some((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)) return;
      let needReb = false;
      const prevMaxX = maxXFor(prevW);
      for (const a of mains) {
        if (!freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) continue;
        const off = a.sideEdgeOffset || 0;
        if (!reboundTm && a.x < prevMaxX - off - 64) { a.sideEdgeSnap = false; a.sidePushOriginX = null; continue; }
        const tx = clamp(nextMaxX - off, minAx, a.sidePushOriginX);
        if (resizingNow) {
          clearReboundTm();
          a.sideEdgeDirectUntil = now + 220; a.x = tx; syncTower(a, now);
          if (tx >= a.sidePushOriginX - 1) { a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; }
        } else needReb = true;
      }
      if (needReb) scheduleRebound();
    };
    const schedStageResize = (prevW, nw) => {
      if (!pendPrevW) pendPrevW = prevW;
      pendNextW = nw;
      if (resizeRaf) return;
      const flush = () => {
        if (disposed) return;
        resizeRaf = 0;
        const p = pendPrevW, n = pendNextW;
        pendPrevW = pendNextW = 0;
        handleStageWidthResize(p, n);
      };
      if (win && isFn(win.requestAnimationFrame)) resizeRaf = win.requestAnimationFrame(flush);
      else flush();
    };
    if (!isMockHostWidth && typeof ResizeObserver === 'function' && hostEl?.nodeType === 1) {
      try {
        const hostRo = new ResizeObserver((entries) => {
          if (disposed) return;
          const lastEntry = entries?.length ? entries[entries.length - 1] : null;
          const cr = lastEntry?.contentRect;
          // 仅读取 contentRect.width，杜绝折叠/空帧回退读 hostEl.clientWidth 触发同步回流
          const nw = cr && typeof cr.width === 'number' ? round(cr.width) : 0;
          const dprChanged = syncStageDpr();
          if (nw > 0) {
            const prevW = cachedHostWidth || 720;
            hasMeasuredHostWidth = true;
            cachedHostWidth = nw;
            if (nw !== prevW) schedStageResize(prevW, nw);
          }
          if (dprChanged) renderAllFrames();
        });
        hostRo.observe(hostEl);
        cleanups.push(() => hostRo.disconnect());
      } catch {}
    }
    const readStageWidth = () => {
      if (isMockHostWidth) return hostEl.clientWidth || 720;
      if (!hasMeasuredHostWidth) {
        const w = hostEl.clientWidth;
        if (typeof w === 'number' && w > 0) {
          cachedHostWidth = w;
          hasMeasuredHostWidth = true;
        }
      }
      return cachedHostWidth || 720;
    };

    const stageBoundsX = (w = readStageWidth()) => {
      const r = max(14 + (popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0), rightReserveWidth > 0 ? min(max(14, w - 96), rightReserveWidth) : 14);
      const minX = max(14, leftReserveWidth > 0 ? min(max(14, w - r - 82), leftReserveWidth) : 14);
      return { minX, maxX: max(minX + 82, w - r) };
    };
    const entBounds = (mini, w = readStageWidth()) => {
      const { minX, maxX } = stageBoundsX(w), hw = mini ? 13 : 22, off = mini ? 32 : 48, lo = minX + hw - off;
      return { lo, hi: max(lo, maxX - hw - off) };
    };
    const actorBoundsX = (w) => { const b = entBounds(false, w); return { minAx: b.lo, maxAx: b.hi }; };
    const crabBoundsPx = (w) => { const b = entBounds(true, w); return { minPx: b.lo, maxPx: b.hi }; };
    const clampActorX = (x) => { const b = entBounds(false); return clamp(x, b.lo, b.hi); };
    const entCx = (ent) => (isMiniEnt(ent) ? 12 + (isFin(ent.px) ? ent.px : ent.x) + 20 : ent.x + 48);
    const setCx = (ent, cx) => {
      const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent), c = clamp(cx, minX + hw, maxX - hw);
      if (isMiniEnt(ent)) { ent.px = c - 32; ent.lastX = round(ent.px); } else ent.x = c - 48;
    };

    const findDirectRider = (holderId) => {
      for (const e of [...activeMainActors(), ...miniCrabs]) {
        if (e.stackedOn === holderId) return e;
      }
      return null;
    };

    const walkStack = (id) => {
      let d = 0, cur = getEnt(id);
      const seen = new Set();
      while (cur?.stackedOn && !seen.has(cur.id)) {
        seen.add(cur.id);
        const base = getEnt(cur.stackedOn);
        if (!base) break;
        d += 1; cur = base;
      }
      return { root: cur, depth: d };
    };
    const getStackDepth = (id) => walkStack(id).depth;
    const getTowerRoot = (id) => walkStack(id).root;

    const getTowerMembers = (anyId) => {
      const root = getTowerRoot(anyId);
      if (!root) return [];
      const chain = [root.id];
      const seen = new Set(chain);
      let curId = root.id;
      while (true) {
        const next = findDirectRider(curId);
        if (!next || seen.has(next.id)) break;
        seen.add(next.id);
        chain.push(next.id);
        curId = next.id;
      }
      return chain;
    };

    const getStackTop = (anyId) => {
      const chain = getTowerMembers(anyId);
      return chain.length ? getEnt(chain[chain.length - 1]) : getEnt(anyId);
    };

    const listAllTowers = () => {
      const out = [];
      const visited = new Set();
      for (const e of allActiveEnts()) {
        if (visited.has(e.id)) continue;
        const chain = getTowerMembers(e.id);
        chain.forEach((cid) => visited.add(cid));
        if (chain.length >= 2) out.push(chain);
      }
      return out;
    };

    const footYOf = (ent) => {
      if (!ent) return 0;
      if (ent.stackedOn) {
        const seen = new Set([ent.id]);
        let cur = ent;
        let yAcc = 0;
        while (cur?.stackedOn && !seen.has(cur.stackedOn)) {
          seen.add(cur.stackedOn);
          const base = getEnt(cur.stackedOn);
          if (!base) break;
          yAcc -= mountStepH(base.id, cur);
          cur = base;
        }
        return (cur ? cur.y || 0 : 0) + yAcc;
      }
      return ent.y || 0;
    };

    const syncStack = () => {
      for (const root of allActiveEnts()) {
        if (root.stackedOn) continue;
        const chain = getTowerMembers(root.id);
        if (chain.length < 2) continue;
        const rootCx = entCx(root);
        let yCursor = root.y || 0;
        for (let i = 1; i < chain.length; i++) {
          const prev = getEnt(chain[i - 1]);
          const rider = getEnt(chain[i]);
          if (!rider || rider.dragging) break;
          yCursor -= mountStepH(prev.id, rider);
          setCx(rider, rootCx);
          rider.y = yCursor;
        }
      }
    };

    const enforceGroundSeparation = (lockedId = null) => {
      const { minX, maxX } = stageBoundsX();
      const groundList = [];
      for (const e of allActiveEnts()) {
        if (e.stackedOn || e.dragging || e.ballisticActive) continue;
        if ((e.y || 0) < -3 || e.leap) continue;
        if (isMiniEnt(e) && e.act && (e.act.type === 'ride' || e.act.type === 'leap' || e.act.type === 'chase' || e.act.type === 'scatter')) continue;
        groundList.push({
          id: e.id,
          ent: e,
          cx: entCx(e),
          halfW: entHalfW(e),
          locked: e.id === lockedId,
        });
      }
      if (groundList.length >= 2) {
        resolveGroundSeparation(groundList, minX, maxX, 6);
        for (const item of groundList) {
          if (!item.locked) setCx(item.ent, item.cx);
        }
      }
      syncStack();
    };

    const spawnChromaBurst = (cx, cy, count = 12, gentle = false) => {
      for (let i = 0; i < count; i++) {
        if (chromaSparks.length >= 48) chromaSparks.shift();
        const ang = gentle
          ? -PI * (0.25 + random() * 0.5)
          : (i / max(1, count)) * PI * 2 + (random() - 0.5) * 0.18;
        const spd = gentle ? 0.6 + random() * 0.9 : 2.2 + (i % 2) * 1.15 + random() * 0.6;
        chromaSparks.push({
          x: cx + (gentle ? (random() - 0.5) * 14 : 0),
          y: cy + (gentle ? -4 - random() * 8 : 0),
          vx: cos(ang) * spd,
          vy: sin(ang) * spd - (gentle ? 0.8 : 1.1),
          life: 0,
          maxLife: gentle ? 6 : 11,
          color: CHROMA_HEX[i % CHROMA_HEX.length],
          size: gentle ? 3 : i % 3 === 0 ? 4 : 3,
        });
      }
    };

    const clampMinis = () => {
      const { minPx, maxPx } = crabBoundsPx();
      for (const m of miniCrabs) if (!m.dragging && !m.stackedOn && !m.act && !m.leap) { const c = isFin(m.px) ? m.px : m.x; if (c < minPx || c > maxPx) m.px = m.lastX = round(clamp(c, minPx, maxPx)); }
    };

    const getRestPositions = () => {
      const mains = activeMainActors();
      const n = mains.length;
      if (n === 0) return {};
      const w = readStageWidth(), { maxX } = stageBoundsX(w), { minAx } = actorBoundsX(w);
      const safeRight = popoverRightWidth > 0 ? max(185, w - popoverRightWidth - 18) : rightReserveWidth > 0 ? maxX + 2 : w - 12;
      const leaderX = clampActorX(safeRight - 82);
      if (n === 1) return { [mains[0].id]: leaderX };
      if (n === 2 && roster.c === 1 && roster.k === 1 && !roster.d && !roster.w && !roster.b) {
        const partnerX = clampActorX(leaderX - 66);
        return camp === 'claude' ? { clawd: leaderX, cat: partnerX } : { cat: leaderX, clawd: partnerX };
      }
      const lead = leaderActor() || mains[0];
      const step = min(62, max(28, floor((leaderX - max(16, minAx)) / max(1, n - 1))));
      const restOrder = mains.filter((a) => a !== lead);
      const pos = { [lead.id]: leaderX };
      restOrder.forEach((a, idx) => {
        pos[a.id] = clampActorX(leaderX - step * (idx + 1));
      });
      return pos;
    };

    const resetHomePositions = (animateWalk = false) => {
      const pos = getRestPositions();
      for (const id of activeMainIds()) {
        const a = actors[id];
        if (a.dragging || a.stackedOn) continue;
        a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = a.sideEdgeDirectUntil = 0;
        const target = pos[id];
        if (animateWalk && !reducedMotion && abs(a.x - target) > 6 && a.y === 0) {
          a.overridePose = 'walk'; a.overrideUntil = nowMs() + 380; a.overrideRot = 0;
        }
        a.x = target;
        if (a.y > 0) a.y = 0;
      }
      clampMinis();
      enforceGroundSeparation();
    };

    resetHomePositions(false);

    const playSeq = (a, steps, then) => { a.seq = steps.map(([pose, ticks, sqW = 0, sqH = 0, lift = 0]) => ({ pose, ticks, sqW, sqH, lift })); a.seqStartTick = tickIdx + 1; a.seqThen = then || null; };
    const seqStep = (a) => {
      if (!a.seq) return null;
      let k = max(0, tickIdx - a.seqStartTick);
      for (const st of a.seq) { if (k < st.ticks) return st; k -= st.ticks; }
      a.seq = null; const then = a.seqThen; a.seqThen = null; if (then) then(); return null;
    };
    const seqTotalMs = (steps) => steps.reduce((s, st) => s + st[1] * TICK, 0) + TICK;
    const landingSteps = (ft) => [['flat', ft, 2, 0], ['idle', 1, -2, 1], ['idle', 1, 2, -1]];
    const hopSteps = (ap) => [['squash', 1, 2, -1, 0], [ap, 1, -1, 1, -2], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -2], ['idle', 1, 2, -1, 0]];

    const resolvePoseFor = (actor, now) => {
      if (actor.dragging) return 'dangle';
      if (yieldMode === 'peek') return 'peek';
      const st = seqStep(actor);
      if (st) return st.pose;
      if (actor.overridePose && now < actor.overrideUntil) return actor.overridePose;
      if (actor.overridePose && now >= actor.overrideUntil) {
        actor.overridePose = null;
        actor.overrideRot = 0;
        actor.mirror = false;
        actor.faceDir = null;
        actor.clipParam = null;
      }
      const isWorker = isWorkingActor(actor);
      const clickedAwake = now < (actor.awakeUntil || 0);
      if (hasError && isWorker) return 'angry';
      if (streaming) {
        if (isWorker) return 'write';
        if (clickedAwake) return actor.pose || 'idle';
        return actor.kind === 'cat' || actor.kind === 'whale' ? 'loaf' : 'sleep';
      }
      if (dozing) return 'sleep';
      if (!isWorker && !clickedAwake && (actor.kind === 'cat' || actor.kind === 'whale') && floor(now / 9000) % 2 === 1) return 'loaf';
      return actor.pose || 'idle';
    };

    const effectiveRot = (a, now) => {
      if (a.stackedOn && a.balRot && !a.dragging) return a.balRot;
      return now < a.overrideUntil && a.overrideRot ? a.overrideRot : a.rot;
    };

    const isEntDirectMotion = (ent) => {
      if (!ent) return false;
      const now = nowMs(), rz = isStageResizing();
      const chk = (e, ckY) => e.dragging || e.ballisticActive || e.leap || (e.sideEdgeSnap && rz) || (e.sideEdgeDirectUntil > 0 && now < e.sideEdgeDirectUntil) || (ckY && (e.y || 0) < -0.4);
      if (chk(ent, !ent.stackedOn)) return true;
      const root = ent.stackedOn ? getTowerRoot(ent.id) : null;
      return Boolean(root && root !== ent && chk(root, true));
    };

    const setDomFlag = (el, k, on, prop, a, b) => { if (on) el.setAttribute?.(k, '1'); else el.removeAttribute?.(k); el.style[prop] = on ? a : b; };
    const syncDirectMotionDomAttr = (ent, domEl) => {
      if (!domEl || !domEl.style) return false;
      const direct = isEntDirectMotion(ent), dragNow = !!(ent?.dragging);
      if (ent.lastDomDirect !== direct) { ent.lastDomDirect = direct; setDomFlag(domEl, 'data-direct', direct, 'transition', 'none', ''); }
      if (ent.lastDomDrag !== dragNow) { ent.lastDomDrag = dragNow; setDomFlag(domEl, 'data-dragging', dragNow, 'cursor', 'grabbing', 'grab'); }
      syncMascotDragRootAttr();
      return direct;
    };

    const snapCoord = (v, direct) => (direct ? round(v * 100) / 100 : round(v));

    const applyActorTransform = (actor, now = nowMs()) => {
      if (!actor.el) return;
      let yPx = actor.y;
      if (actor.stackedOn) {
        const root = getTowerRoot(actor.id);
        const worldCx = entCx(root || actor);
        actor.x = clampActorX(worldCx - 48);
        yPx = footYOf(actor) + (yieldMode === 'leap' ? -leapOffsetY : yieldMode === 'peek' && !actor.dragging ? PEEK_Y : 0);
      } else if (yieldMode === 'leap' && !actor.dragging && actor.y === 0) {
        yPx -= leapOffsetY;
      } else if (yieldMode === 'peek' && !actor.dragging) {
        yPx += PEEK_Y;
      }
      const direct = syncDirectMotionDomAttr(actor, actor.el);
      const depth = actor.stackedOn ? getStackDepth(actor.id) : 0;
      const tx = snapCoord(actor.x, direct);
      const ty = snapCoord(yPx + (now < actor.nodUntil ? actor.nodY : 0), direct);
      const tz = yieldMode === 'peek' ? '8' : actor.dragging ? '38' : depth > 0 ? String(24 + depth * 2) : '24';
      if (actor.lastDomX !== tx || actor.lastDomY !== ty) {
        actor.lastDomX = tx;
        actor.lastDomY = ty;
        actor.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      // 60fps GPU rot on inner canvas
      const nextRot = snapRot(inspectState ? 0 : effectiveRot(actor, now));
      if (actor.lastDomRot !== nextRot) {
        actor.lastDomRot = nextRot;
        actor.lastRender.lastRot = nextRot;
        if (actor.canvas?.style) actor.canvas.style.transform = nextRot ? `rotate(${nextRot}deg)` : '';
        perfStats.domTransformWrites += 1;
      }
      if (actor.lastDomZ !== tz) {
        actor.lastDomZ = tz;
        actor.el.style.zIndex = tz;
      }
    };

    // ── 待机微动作：随机眨眼 / 呼吸下沉 / 耳尖抖动 / 单钳开合 / 左顾右盼 ──
    const updateIdleFx = (a, pose, now) => {
      // 眨眼计时在任何姿态下推进，仅在可眨眼姿态生效；减少动态时依旧保留
      if (tickIdx >= a.nextBlinkTick) {
        a.blinkTick = tickIdx;
        a.blinkDouble = random() < 0.15;
        a.nextBlinkTick = tickIdx + ticksIn(2400, 6000) + (a.blinkDouble ? 5 : 3);
      }
      const bk = tickIdx - a.blinkTick;
      const blinkSeq = a.blinkDouble ? BLINK_DOUBLE : BLINK_SINGLE;
      const fx = {
        blinkStage: bk >= 0 && bk < blinkSeq.length ? blinkSeq[bk] : null,
        breath: false,
        earTwitch: null,
        clawSnap: null,
        glance: 0,
      };
      const idleNow = pose === 'idle' && !a.seq && !a.dragging;
      if (reducedMotion || !idleNow) {
        // 非待机期间把到期的微动作顺延，避免回到待机瞬间扎堆触发
        if (tickIdx >= a.nextBreathTick) a.nextBreathTick = tickIdx + ticksIn(800, 1800);
        if (tickIdx >= a.nextTwitchTick) a.nextTwitchTick = tickIdx + ticksIn(1500, 4000);
        if (tickIdx >= a.nextSnapTick) a.nextSnapTick = tickIdx + ticksIn(1500, 4000);
        a.glanceDir = 0;
        if (now >= a.nextGlanceAt) a.nextGlanceAt = now + rand(1500, 4000);
        return fx;
      }
      // 呼吸：每 2.8~4.2s 下沉 1 格持续 2 拍
      if (tickIdx >= a.nextBreathTick) {
        a.breathTick = tickIdx;
        a.nextBreathTick = tickIdx + ticksIn(2800, 4200);
      }
      const brk = tickIdx - a.breathTick;
      fx.breath = brk >= 0 && brk < 2;
      if (a.kind === 'cat' || a.kind === 'dragon' || a.kind === 'whale') {
        // 耳尖抖动 / 龙角闪光 / 鲸尾拍浪：6~10s 一次，1~2 拍
        if (tickIdx >= a.nextTwitchTick) {
          a.twitchTick = tickIdx;
          a.twitchLen = random() < 0.5 ? 1 : 2;
          a.twitchSide = random() < 0.5 ? 'L' : 'R';
          a.nextTwitchTick = tickIdx + ticksIn(6000, 10000);
        }
        const tk = tickIdx - a.twitchTick;
        if (tk >= 0 && tk < a.twitchLen) fx.earTwitch = a.twitchSide;
      }
      if (a.kind === 'clawd' || a.kind === 'dragon' || a.kind === 'whale') {
        // 单钳开合 / 龙翼微振 / 鲸鳍轻摆：8~12s 一次，开-合-开-合 共 4 拍
        if (tickIdx >= a.nextSnapTick) {
          a.snapTick = tickIdx;
          a.snapSide = random() < 0.5 ? 'L' : 'R';
          a.nextSnapTick = tickIdx + ticksIn(8000, 12000);
        }
        const sk = tickIdx - a.snapTick;
        if (sk >= 0 && sk < 4 && sk % 2 === 0) fx.clawSnap = a.snapSide;
      }
      // 左顾右盼：随机方向 + 随机驻留，30% 概率回看另一侧
      if (!a.glanceDir && now >= a.nextGlanceAt) {
        a.glanceDir = random() < 0.5 ? -1 : 1;
        a.glanceUntil = now + rand(600, 1800);
        a.glanceSecond = random() < 0.3;
      }
      if (a.glanceDir && now >= a.glanceUntil) {
        if (a.glanceSecond) {
          a.glanceDir = -a.glanceDir;
          a.glanceUntil = now + rand(500, 1400);
          a.glanceSecond = false;
        } else {
          a.glanceDir = 0;
          a.nextGlanceAt = now + rand(4000, 9000);
        }
      }
      fx.glance = a.glanceDir;
      return fx;
    };

    const updateBalance = () => {
      for (const id of activeMainIds()) {
        const top = actors[id], base = top.stackedOn ? getEnt(top.stackedOn) : null;
        const target = base && !reducedMotion && base.prevCx != null ? max(-8, min(8, -(entCx(base) - base.prevCx) * 4)) : 0;
        top.balRot = abs(target) >= abs(top.balRot) ? target : top.balRot * 0.55 + target * 0.45;
        if (abs(top.balRot) < 0.4) top.balRot = 0;
      }
      for (const e of allActiveEnts()) e.prevCx = entCx(e);
    };
    const dozeSymFor = (a) => {
      const offNight = Number(a.phaseOff) || 0, offDay = (offNight * 2 + (a.kind === 'cat' ? 1 : a.kind === 'whale' ? 3 : 0)) % 18;
      if (isLateNight()) return reducedMotion ? 'sleepBubble0' : (tickIdx + offNight) % 12 < 6 ? 'sleepBubble0' : 'sleepBubble1';
      if (reducedMotion) return 'dozeZ1';
      const ph = (tickIdx + offDay) % 18;
      return ph < 4 ? 'dozeZ0' : ph < 8 ? 'dozeZ1' : ph < 12 ? 'dozeZ2' : null;
    };
    const crabRiding = () => miniPileEnabled && miniCrabs.some((mc) => mc.act && mc.act.type === 'ride' && tickIdx >= mc.act.start);
    const miniActPose = (mc, baseSprite, anim) => {
      const act = mc.act;
      if (!act) return null;
      const t = tickIdx - act.start;
      if (t < 0) return null;
      let k0 = t, segIdx = -1;
      for (let i = 0; i < act.segs.length; i++) {
        if (k0 < act.segs[i].ticks) { segIdx = i; break; }
        k0 -= act.segs[i].ticks;
      }
      if (segIdx < 0) { mc.act = null; return null; }
      const seg = act.segs[segIdx], k = (k0 + 1) / seg.ticks;
      const x = seg.x0 + (seg.x1 - seg.x0) * k, y = seg.y0 + (seg.y1 - seg.y0) * k - (seg.arc || 0) * sin(PI * k);
      if (act.abort && act.abort(segIdx)) {
        mc.px = mc.lastX = crabSafeX(x);
        const cy = round(y / 2) * 2;
        mc.y = cy < 0 ? cy : 0;
        mc.act = null;
        if (act.onAbort) act.onAbort();
        if (mc.y < 0) startMiniBallistic(mc, 0, 0, { noSnap: true });
        return null;
      }
      if (seg.x1 !== seg.x0) mc.mirror = seg.x1 < seg.x0;
      else if (seg.face) mc.mirror = seg.face < 0;
      const still = MINI_SPRITES[mc.id], blinking = tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2;
      let sprite;
      if (seg.sprite === 'walk') sprite = tickIdx % 2 ? anim.walkB : still;
      else if (seg.sprite === 'trick') sprite = anim.trick;
      else if (seg.sprite === 'wave') sprite = reducedMotion || k0 % 4 < 2 ? anim.trick : still;
      else if (seg.sprite === 'sit') sprite = k0 >= 8 && k0 < 14 && k0 % 4 < 2 ? anim.trick : blinking ? miniBlinkFrame(still) : still;
      else sprite = blinking ? miniBlinkFrame(still) : still;
      return { x: round(x), y: round(y / 2) * 2, sprite: sprite || baseSprite, mirror: mc.mirror, hopPx: seg.hop && !reducedMotion && k0 % 4 < 2 ? -2 : 0 };
    };
    const crabHostCenter = (mc) => 12 + mc.lastX + 20;
    const crabSafeX = (x) => {
      const { minPx, maxPx } = crabBoundsPx();
      return clamp(round(x), minPx, maxPx);
    };
    const crabMaxX = () => crabBoundsPx().maxPx;
    const nearestFreeCrab = (hx) => miniCrabs.filter((mc) => !mc.act || tickIdx - mc.act.start < 0).sort((m1, m2) => abs(crabHostCenter(m1) - hx) - abs(crabHostCenter(m2) - hx))[0] || null;
    const actorFree = (a, now) => !a.dragging && !a.ballisticActive && !a.stackedOn && !a.seq && a.y === 0 && !(a.overridePose === 'dangle' && now < a.overrideUntil);
    const mkSeg = (ticks, x0, x1, sprite, ex) => ({ ticks, x0, x1, y0: 0, y1: 0, sprite, ...ex });
    const crabsWave = () => {
      if (!miniPileEnabled) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const x = crabSafeX(mc.lastX);
        mc.act = { type: 'wave', start: tickIdx + 1 + idx * 2, segs: [mkSeg(14, x, x, 'wave', { hop: true })] };
      });
    };
    const scatterCrabsNear = (hx) => {
      if (!miniPileEnabled || reducedMotion) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const d = crabHostCenter(mc) - hx;
        if (abs(d) >= 64) return;
        const dir = d >= 0 ? 1 : -1, x0 = crabSafeX(mc.lastX), far = crabSafeX(x0 + dir * 26);
        mc.act = {
          type: 'scatter', start: tickIdx + (idx % 2),
          segs: [mkSeg(5, x0, far, 'walk', { arc: 6 }), mkSeg(4, far, far, 'still', { face: -dir }), mkSeg(9, far, x0, 'walk')],
        };
      });
    };
    let crabSerial = 0;
    const runCrabChase = (force) => {
      const now = nowMs(), cat = actors.cat || activeMainActors().find((a) => a.kind === 'cat') || activeMainActors()[0];
      if (!cat || !miniPileEnabled || reducedMotion || dozing || !actorFree(cat, now) || (!force && stageBusy())) return false;
      const mc = nearestFreeCrab(cat.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX), crabLeft = x0 + 32 < cat.x + 48, tx = crabSafeX(crabLeft ? cat.x - 26 : cat.x + 58), catDir = crabLeft ? -1 : 1;
      const dist = abs(tx - x0), approach = clamp(round(dist / 7), 3, 36), flee = clamp(round(dist / 10), 4, 28);
      mc.act = {
        type: 'chase', start: tickIdx + 1,
        segs: [mkSeg(approach, x0, tx, 'walk'), mkSeg(6, tx, tx, 'wave', { face: -catDir }), mkSeg(flee, tx, x0, 'walk', { hop: true })],
      };
      const serial = (crabSerial += 1), t0 = (approach + 1) * TICK;
      const alive = () => serial === crabSerial && !disposed && !reducedMotion && actors[cat.id] === cat && !cat.dragging && !cat.stackedOn && !dozing;
      later(t0, () => { if (alive()) { startClip(cat, 'wow', 500, { sym: 'bang' }); renderAllFrames(); } });
      later(t0 + 500, () => { if (alive()) startClip(cat, 'walk', 1200, { patrolDir: catDir, mirror: catDir > 0, sym: 'spark', symDurationMs: 600 }); });
      later(t0 + 1750, () => { if (alive()) { startClip(cat, 'tilt', 900, { rot: -9, sym: 'q' }); renderAllFrames(); } });
      later(t0 + 2750, () => {
        if (alive() && !stageBusy()) resetHomePositions(true);
      });
      return true;
    };

    // 迷你蟹骑头：走到 Clawd（或任意在场主宠）脚边 → 整格弧线跳上头顶坐一会儿（中途挥手）→ 跳下走回
    const runCrabRide = (force) => {
      const now = nowMs();
      const clawd = actors.clawd || activeMainActors().find((a) => a.kind === 'clawd') || activeMainActors()[0];
      if (!clawd || !miniPileEnabled || reducedMotion || dozing || yieldMode !== 'none') return false;
      if (!actorFree(clawd, now) || findDirectRider(clawd.id)) return false;
      if (!force && stageBusy()) return false;
      const mc = nearestFreeCrab(clawd.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX);
      const clawdX0 = clawd.x;
      // 宿主头顶（Clawd 33px，cat/dragon/whale 30px）减去迷你蟹脚底距宿主底 11px → -22px / -19px
      const headX = crabSafeX(round(clawd.x + 16));
      const headY = clawd.kind === 'clawd' ? -22 : -19;
      const side = x0 + 32 < clawd.x + 48 ? -1 : 1;
      const sideX = crabSafeX(headX + side * 36);
      const approach = max(1, min(36, round(abs(sideX - x0) / 7)));
      const SIT = 22;
      const act = {
        type: 'ride',
        start: tickIdx + 1,
        segs: [
          mkSeg(approach, x0, sideX, 'walk'),
          mkSeg(4, sideX, headX, 'trick', { y1: headY, arc: 10 }),
          mkSeg(SIT, headX, headX, 'sit', { y0: headY, y1: headY, face: -side }),
          mkSeg(4, headX, sideX, 'trick', { y0: headY, arc: 8 }),
          mkSeg(max(2, approach), sideX, x0, 'walk'),
        ],
        // 宿主被拖走 / 移除 / 起飞 / 位移 / 叠叠乐时，蟹立即放弃骑头回到原位
        abort: (segIdx) =>
          segIdx >= 1 &&
          segIdx <= 3 &&
          (actors[clawd.id] !== clawd ||
            clawd.dragging ||
            clawd.stackedOn ||
            findDirectRider(clawd.id) ||
            clawd.y !== 0 ||
            abs(clawd.x - clawdX0) > 2 ||
            yieldMode !== 'none' ||
            dozing),
        onAbort: () => {
          if (clawd.overridePose === 'carry') clawd.overrideUntil = 0;
        },
      };
      mc.act = act;
      const tLand = (1 + approach + 4) * TICK;
      later(tLand, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'carry', SIT * TICK + 60);
        renderAllFrames();
      });
      later(tLand + (SIT + 4) * TICK, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'happy', 700, { sym: 'spark' });
        renderAllFrames();
      });
      return true;
    };

    // 舞台棱镜像素星屑渲染器（无粒子时自动缩回 0×0 释放 GPU 显存纹理，0 常驻开销）
    const stepAndPaintChromaFx = () => {
      if (!chromaSparks.length) {
        if (!fxCanvasCleared || fxCanvas.width || fxCanvas.height) releaseFxCanvas();
        return;
      }
      fxCanvasCleared = false;
      const wCss = max(240, readStageWidth());
      const hCss = 160;
      const tw = round(wCss * dpr);
      const th = round(hCss * dpr);
      if (fxCanvas.style?.display === 'none') fxCanvas.style.display = '';
      if (fxCanvas.width !== tw || fxCanvas.height !== th) {
        fxCanvas.width = tw;
        fxCanvas.height = th;
        if (fxCanvas.style) { fxCanvas.style.width = `${wCss}px`; fxCanvas.style.height = `${hCss}px`; }
      }
      const ctx = fxCanvas._ctx || (fxCanvas._ctx = fxCanvas.getContext('2d'));
      if (!ctx) { chromaSparks.length = 0; releaseFxCanvas(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wCss, hCss);
      ctx.imageSmoothingEnabled = false;
      for (let i = chromaSparks.length - 1; i >= 0; i--) {
        const sp = chromaSparks[i];
        sp.life += 1;
        if (sp.life > sp.maxLife) { chromaSparks.splice(i, 1); continue; }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.28;
        ctx.fillStyle = sp.life % 3 === 1 ? '#FFFFFF' : sp.color;
        ctx.fillRect(round(sp.x / PX) * PX, round((hCss - 8 + sp.y) / PX) * PX, sp.size, sp.size);
      }
      if (!chromaSparks.length) releaseFxCanvas();
    };

    let lastChromaStepTick = -1;
    const evalRimQ = (a) => {
      if (!rim.on || !a) return [0, 0];
      const dx = entCx(a) - rim.x, fy = a.stackedOn ? footYOf(a) : (a.y || 0);
      const lv = round(rim.s * max(0, 1 - abs(dx) / 240) * max(0, 1 - abs(fy) / 48) * 5);
      return [lv, lv > 0 ? clamp(round(-dx / 75), -2, 2) : 0];
    };
    const renderAllFrames = (now = nowMs()) => {
      if (isVramSleepState()) { reclaimStageVram(); return; }
      restoreStageVram();
      syncStageDpr();
      renderHabitatProp(false);
      const curHabMode = resolveHabitatMode(false);
      const habLk = HABITAT_LIGHT_KIND[curHabMode] || '';
      const eSig = habLk ? `${curHabMode}|${readStageWidth()}|${isLightTheme() ? 1 : 0}|${resolveHabitatToneKey(habLk, !isLightTheme())}` : curHabMode;
      if (prismaticCoat && !reducedMotion && !dozing && lastChromaStepTick !== tickIdx) {
        lastChromaStepTick = tickIdx;
        if (tickIdx % 3 === 0) chromaPhase = (chromaPhase + 1 / 12) % 1;
      }
      const mains = activeMainActors();
      const hasStack = mains.some((e) => e.stackedOn) || (miniPileEnabled && miniCrabs.some((e) => e.stackedOn));
      if (hasStack) syncStack();
      let movedAny = false;

      for (const id of activeMainIds()) {
        const a = actors[id];
        if (!a || !a.canvas) continue;
        if (a.typeWriteUntil > 0 && tickIdx !== a.typeWriteTick) {
          const twRem = a.typeWriteUntil - now;
          a.typeWriteUntil = 0;
          if (twRem > 0 && !reducedMotion && !dozing && !a.dragging && !a.stackedOn && !(a.overridePose && now < a.overrideUntil)) {
            startClip(a, 'write', twRem, { face: 'left', sym: 'note' });
          }
        }
        let pose = resolvePoseFor(a, now);
        const st = seqStep(a);

        // 待机巡逻位移（每拍定步推进，底下散步时稳稳驮着头顶整串伙伴同步移动）
        if (pose === 'walk' && !a.dragging && !a.stackedOn && !a.leap && now < a.overrideUntil && !reducedMotion && a.walkStepTick !== tickIdx) {
          a.walkStepTick = tickIdx; movedAny = true;
          const { minAx, maxAx } = actorBoundsX();
          const stepPx = now < a.passBoostUntil ? 1.4 * 1.55 : 1.4;
          a.x = clampActorX(a.x + a.patrolDir * stepPx);
          if (a.x <= minAx + 2 || a.x >= maxAx - 2) a.patrolDir *= -1;
          if (hasStack) syncStack();
        }

        // 自动搭便车超时后轻巧侧跳落地
        if (a.stackedOn && a.perchUntil > 0 && now >= a.perchUntil && !a.dragging) {
          a.perchUntil = 0;
          const prevY = footYOf(a);
          const jumpDir = a.kind === 'cat' ? 1 : -1;
          a.stackedOn = null;
          rstEnt(a, { keepFly: true });
          a.y = prevY;
          startBallistic(a, jumpDir * 2.8, -3.6, { noSnap: true });
        }

        // 主动抛物线撑跳越过 / 搭便车跃上（Leapfrog / AutoPerch，峰值 ~26px）
        if (a.leap && !a.dragging) {
          const lp = a.leap;
          const k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
          const cx = lp.cx0 + (lp.cx1 - lp.cx0) * k;
          setCx(a, cx);
          a.y = -round(lp.peak * sin(PI * k));
          pose = k < 1 ? 'spinHop' : 'idle';
          if (k >= 1) {
            a.leap = null;
            a.y = 0;
            if (lp.landOnto) {
              const holder = getEnt(lp.landOnto);
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                a.stackedOn = holder.id;
                a.perchUntil = now + 7600;
                a.sym = 'heart';
                a.symUntil = now + 1000;
                playSeq(a, [['happy', 1, 2, -1, 0]]);
                syncStack();
              } else {
                playSeq(a, [['idle', 1, 2, -1, 0]]);
                enforceGroundSeparation();
              }
            } else {
              playSeq(a, [['idle', 1, 2, -1, 0]]);
              enforceGroundSeparation();
            }
          }
          syncStack();
        }

        // 叠叠乐上层失衡：张钳/张爪
        if (a.stackedOn && pose === 'idle' && abs(a.balRot) > 1.5) pose = 'balance';

        const sym =
          inspectState
            ? inspectState.sym || null
            : a.sym && now < a.symUntil
              ? a.sym
              : dozing && pose === 'sleep'
                ? dozeSymFor(a)
                : pose === 'sleep' || pose === 'loaf'
                  ? tickIdx % 8 < 4
                    ? 'z1'
                    : 'z2'
                  : pose === 'angry'
                    ? 'vein'
                    : null;
        const localTick = inspectState
          ? inspectState.tick
          : pose === 'write'
            ? streamTier >= 3
              ? tickIdx
              : floor(tickIdx / 2)
            : tickIdx;
        const fx = updateIdleFx(a, pose, now);
        a.lastFx = fx;
        const hasRider = Boolean(findDirectRider(id));
        const effectivePose = inspectState ? inspectState.pose : hasRider && pose === 'idle' ? 'squash' : pose;
        const sulkJitter = effectivePose === 'sulk' && !reducedMotion && !inspectState ? (tickIdx % 4 < 2 ? 0 : -PX) : 0;
        const liftPx = st?.lift && !reducedMotion ? st.lift * PX : 0;
        const nodOffset = sulkJitter + liftPx;
        let sqW = inspectState ? inspectState.sqW : st ? st.sqW : 0;
        let sqH = inspectState ? inspectState.sqH : st ? st.sqH : 0;
        if (!inspectState && !st && hasRider && pose !== 'idle') sqH = -1;
        a.lastSq = { w: sqW, h: sqH };
        const ftk = tickIdx - a.forceTwitchStart;
        const forcedTwitch = ftk >= 0 && ftk < 4 && ftk !== 2 ? a.forceTwitchSide : null;

        const crystalActive = id === 'clawd' && orchestrator && !hasRider && !crabRiding();
        const cBob = !reducedMotion && floor(tickIdx / 6) % 2 === 1;
        const noSh = a.dragging || a.y < -2 || !!a.stackedOn;
        const blinkStage = inspectState ? null : fx.blinkStage;
        const breath = inspectState ? false : fx.breath;
        const earTwitch = inspectState ? null : forcedTwitch || fx.earTwitch;
        const clawSnap = inspectState ? null : fx.clawSnap;
        const eyeScan = inspectState ? 0 : a.eyeScan || fx.glance;
        const isChromaCat = a.kind === 'cat' && prismaticCoat;
        const phaseBucket = isChromaCat ? round(chromaPhase * 12) : 0;
        const earSparkPhase = isChromaCat ? floor(tickIdx / 2) % 10 : -1;
        const flip = inspectState ? inspectState.mirror : !!a.mirror;
        const snappedTy = round(Number(nodOffset || 0) / PX) * PX;
        const playFull = isPlayFull();
        const bondLv = playFull ? getKindBond(a.kind).lv : 1;
        const isOverload = playFull && Boolean(a._overloadUntil && now < a._overloadUntil);
        const isDizzy = playFull && Boolean(a._dizzyUntil && now < a._dizzyUntil);
        const isTyping = playFull && !reducedMotion && !dozing && (now - lastTypingAt < 1200);
        const isTurbo = playFull && !reducedMotion && streaming && readLatestTps() >= 90;
        const playActiveFx = isOverload || isDizzy || isTyping || isTurbo;
        const rc = a.lastRender, cw = a.canvas.width, ch = a.canvas.height;
        const ek = !inspectState && !st && !playActiveFx && !a.dragging && !a.ballisticActive && !a.leap && !(a.y < -3) && (effectivePose === 'idle' || effectivePose === 'sleep' || effectivePose === 'loaf')
          ? [effectivePose, effectivePose === 'idle' ? (a.kind === 'clawd' || reducedMotion ? 0 : floor(localTick / 3) & 1) : effectivePose === 'loaf' && a.kind === 'cat' ? (floor(localTick / 4) & 1) : 0, sym, blinkStage, breath, earTwitch, clawSnap, eyeScan, crystalActive && (cBob ? 2 : 1), noSh, flip, hasRider, isChromaCat && `${phaseBucket}_${earSparkPhase}`, bondLv >= 2 && !reducedMotion && !dozing ? `${bondLv}_${localTick & 3}` : bondLv, rimSig, eSig, round(a.x), round(a.stackedOn ? footYOf(a) : (a.y || 0))].join('|')
          : null;
        if (ek && rc.poseKey === effectivePose && rc.ek === ek && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1; perfStats.evalSkips += 1; continue;
        }
        const layers = buildClipLayers(a.kind, effectivePose, localTick, {
          clipTick: inspectState ? inspectState.tick : max(0, tickIdx - a.clipStartTick),
          sym, blinkStage, breath, earTwitch, clawSnap,
          clipParam: a.clipParam, reduced: reducedMotion,
          crystal: crystalActive, crystalBob: cBob, eyeScan, noShadow: noSh,
          dir: a.faceDir || (a.vx < 0 || a.patrolDir < 0 ? 'left' : 'right'),
        });
        if (layers && layers.__chibiMeta) {
          Object.assign(layers.__chibiMeta, { bondLv, isOverload, isDizzy, isTyping, isTurbo });
        }

        if (
          isChromaCat &&
          !reducedMotion &&
          (a.dragging || a.leap || a.y < -3 || (st?.lift) || (effectivePose === 'walk' && now < a.overrideUntil))
        ) {
          spawnChromaBurst(entCx(a), footYOf(a) - 6, 1, true);
        }

        const rulerOn = !!(inspectState?.ruler);
        const [bLv, bDir] = inspectState ? [0, 0] : evalRimQ(a);
        const hL = inspectState ? null : a.dragging || a.ballisticActive ? (a._habL || null) : evalActorHabLight(a, curHabMode, true);
        const hLv = hL ? hL.lv : 0, hDir = hL ? hL.dir : 0, hTone = hL ? hL.tone : 'amber', hDark = hL ? hL.dark : true;
        const playTint = playActiveFx
          ? `:pf${tickIdx & 7}_${isOverload ? 1 : 0}${isDizzy ? 1 : 0}${isTyping ? 1 : 0}${isTurbo ? 1 : 0}`
          : bondLv >= 2
            ? `:pb${bondLv}_${!reducedMotion && !dozing ? (tickIdx & 3) : 0}`
            : '';
        const tintState = `${a.kind}:${crystalActive ? 1 : 0}:${rulerOn ? 1 : 0}:${isChromaCat ? `p${phaseBucket}_${earSparkPhase}` : '0'}${bLv ? `:r${bLv}_${bDir}_${rim.t}_${rim.d ? 1 : 0}` : ''}${hLv ? `:h${hLv}_${hDir}_${hTone}_${hDark ? 1 : 0}` : ''}${playTint}`;
        const frameIdx = computeLayersFrameIdx(layers);
        rc.ek = ek;
        if (rc.poseKey === effectivePose && rc.frameIdx === frameIdx && rc.flip === flip && rc.tintState === tintState && rc.tyPx === snappedTy && rc.sqW === sqW && rc.sqH === sqH && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1;
        } else {
          Object.assign(rc, { poseKey: effectivePose, frameIdx, flip, tintState, tyPx: snappedTy, sqW, sqH, cw, ch });
          const colorResolver = isChromaCat
            ? (ch, gx, gy, pal) => (ch === '#' ? evalChromaColorAt(gx, gy, chromaPhase, false) : ch === 's' ? evalChromaColorAt(gx, gy, chromaPhase, true) : pal[ch])
            : null;
          const overlayPainter =
            rulerOn || (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8)))
              ? (c2, oxG, oyG, pxS) => {
                  if (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8))) {
                    const leftEar = earSparkPhase < 3, sx = (oxG + (leftEar ? 2 : 13)) * pxS, sy = (oyG - 3) * pxS;
                    c2.fillStyle = '#FFFFFF';
                    c2.fillRect(sx, sy, pxS, pxS);
                    if (earSparkPhase === 1 || earSparkPhase === 6) {
                      c2.fillRect(sx - pxS, sy, pxS, pxS); c2.fillRect(sx + pxS, sy, pxS, pxS);
                      c2.fillRect(sx, sy - pxS, pxS, pxS); c2.fillRect(sx, sy + pxS, pxS, pxS);
                    }
                  }
                  if (rulerOn) { c2.fillStyle = 'rgba(234,67,53,0.92)'; c2.fillRect(0, (oyG + 10) * pxS - 1, (oxG + 20) * pxS, 1); }
                }
              : null;
          const rimPainter = bLv > 0 || hLv > 0
            ? (c2, cw, oxG, oyG, pxS) => {
                if (typeof c2.createRadialGradient !== 'function') return;
                const by = (oyG + 10) * pxS;
                c2.save();
                c2.globalCompositeOperation = 'source-atop';
                const paintG = (gx, gy, r, rx, ry, rw, rh, c0, a0, c1, a1, st1) => {
                  const g = c2.createRadialGradient(gx, gy, 0, gx, gy, r);
                  g.addColorStop(0, `rgba(${c0},${a0.toFixed(3)})`);
                  if (c1) g.addColorStop(st1, `rgba(${c1},${a1.toFixed(3)})`);
                  g.addColorStop(1, `rgba(${c1 || c0},0)`);
                  c2.fillStyle = g; c2.fillRect(rx, max(0, ry), rw, rh);
                };
                if (bLv > 0) {
                  const p = RIM_PALS[rim.t] || RIM_PALS.default, o = rim.d ? 0 : 2, lv = (bLv / 5) * (rim.d ? 1 : 0.65), gx = (oxG + 8) * pxS + bDir * 9;
                  paintG(gx, by + 2, 34, 0, by - 30, cw, 30, p[o], 0.36 * lv, p[o + 1], 0.16 * lv, 0.5);
                  paintG(gx, by, 26, 0, by - pxS, cw, pxS, p[o], 0.3 * lv);
                }
                if (hLv > 0) {
                  const p = RIM_PALS[hTone] || RIM_PALS.amber, o = hDark ? 0 : 2, lv = (hLv / 10) * (bLv > 0 ? 0.85 : 1);
                  const gx = (oxG + 8) * pxS + hDir * 12, gy = (oyG + 6) * pxS;
                  paintG(gx, gy, 32, 0, (oyG - 2) * pxS, cw, 13 * pxS, p[o], 0.42 * lv, p[o + 1], 0.18 * lv, 0.52);
                  if (hDir !== 0) {
                    const ex = (oxG + (hDir > 0 ? 14 : 1)) * pxS;
                    paintG(ex + pxS * 0.5, gy, 20, ex - pxS, (oyG - 1) * pxS, pxS * 3, 11 * pxS, p[o], 0.34 * lv);
                  }
                }
                c2.restore();
              }
            : null;
          renderPixelLayers(a.canvas, dpr, OX, OY, PX, PALETTES[a.kind], layers, {
            ctx: a._ctx, mirror: flip, tyPx: snappedTy, sqW, sqH, rotDeg: 0, colorResolver, overlayPainter, rimPainter,
          });
          perfStats.canvasDraws += 1;
        }
      }

      const nextMiniDisplay = miniPileEnabled ? 'flex' : 'none';
      if (lastMiniDisplay !== nextMiniDisplay) {
        lastMiniDisplay = nextMiniDisplay;
        miniGroupEl.style.display = nextMiniDisplay;
      }
      if (miniPileEnabled) {
        syncMiniDom(true);
        const { minPx: crabMinX, maxPx: crabMaxPx } = crabBoundsPx();
        if (!reducedMotion && !dozing && yieldMode !== 'peek' && lastCrabStepTick !== tickIdx) {
          lastCrabStepTick = tickIdx;
          const freeCorridorCrabs = miniCrabs.filter((mc) => !mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.leap && mc.y === 0);
          const crabEvs = stepMiniCrabCorridor(freeCorridorCrabs, {
            minX: crabMinX,
            maxX: crabMaxPx,
            contactDist: 26,
            nowTick: tickIdx,
          });
          if (crabEvs.length) {
            recordInteraction(crabEvs[0].type, crabEvs[0].pair, now);
          }
        }
        syncStack();
        miniCrabs.forEach((mc, idx) => {
          const anim = MINI_ANIM_FRAMES[mc.id];
          const moving = !reducedMotion && !dozing && yieldMode !== 'peek';

          if (mc.stackedOn && mc.perchUntil > 0 && now >= mc.perchUntil && !mc.dragging) {
            mc.perchUntil = 0; const prevY = footYOf(mc), jumpDir = idx % 2 === 0 ? -1 : 1;
            mc.stackedOn = null; mc.y = prevY;
            startMiniBallistic(mc, jumpDir * 2.8, -3.6, { noSnap: true });
          }
          if (mc.leap && !mc.dragging) {
            const lp = mc.leap, k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
            setCx(mc, lp.cx0 + (lp.cx1 - lp.cx0) * k);
            mc.y = -round(lp.peak * sin(PI * k));
            if (k >= 1) {
              mc.leap = null; mc.y = 0;
              const holder = lp.landOnto ? getEnt(lp.landOnto) : null;
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                mc.stackedOn = holder.id; mc.perchUntil = now + 7200; syncStack();
              } else enforceGroundSeparation();
            }
          }
          const cycle = (tickIdx + idx * 7) % 24, isTrick = moving && !mc.stackedOn && cycle >= 18;
          const inBump = moving && tickIdx < mc.bumpUntilTick, inPassHop = moving && tickIdx < mc.passHopUntilTick;
          let sprite = mc.dragging ? (tickIdx % 2 === 0 ? anim.walkB : MINI_SPRITES[mc.id])
            : mc.leap || inBump || (isTrick && !inPassHop) || (mc.stackedOn && cycle >= 20) ? anim.trick
            : !mc.stackedOn && moving && tickIdx % 4 >= 2 ? anim.walkB : MINI_SPRITES[mc.id];
          if (tickIdx >= mc.nextBlink) { mc.blinkAt = tickIdx; mc.nextBlink = tickIdx + ticksIn(2600, 6500); }
          if (!mc.dragging && tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2 && !isTrick && !inBump) sprite = miniBlinkFrame(sprite);
          const tc = cycle - 18;
          let hopPx = 0;
          if (!mc.dragging && !mc.stackedOn && !mc.leap) {
            if (inPassHop) { const rem = mc.passHopUntilTick - tickIdx; hopPx = rem === 2 || rem === 3 ? -4 : -2; }
            else if (inBump) hopPx = -2;
            else if (moving) hopPx = (isTrick ? (tc === 1 || tc === 2 ? -1 : 0) : (tickIdx + idx * 3) % 14 === 0 ? -1 : 0) * 2;
          }
          const actPos = !mc.dragging && !mc.stackedOn && !mc.leap ? miniActPose(mc, sprite, anim) : null;
          const targetSprite = actPos ? actPos.sprite : sprite, targetMirror = actPos ? !!actPos.mirror : !!(moving && mc.dir < 0);
          const targetTy = actPos ? actPos.hopPx : hopPx, mcDirect = syncDirectMotionDomAttr(mc, mc.canvas);
          let targetX, targetY;
          if (mc.stackedOn && !mc.dragging) {
            targetX = snapCoord(entCx(getTowerRoot(mc.id) || mc) - 32, mcDirect);
            targetY = snapCoord(footYOf(mc) + (yieldMode === 'peek' ? PEEK_Y : 0), mcDirect);
            mc.px = targetX; mc.lastX = round(targetX);
          } else if (actPos) {
            targetX = actPos.x; targetY = actPos.y;
            if (actPos.y === 0) mc.px = mc.lastX = clamp(actPos.x, crabMinX, crabMaxPx);
          } else {
            const rawX = mc.dragging ? mc.px : clamp(moving ? mc.px : (mc.px ?? mc.x), crabMinX, crabMaxPx);
            targetX = snapCoord(rawX, mcDirect);
            targetY = snapCoord((mc.y || 0) + (yieldMode === 'peek' && !mc.dragging && !mc.stackedOn && !mc.leap ? MINI_PEEK_Y : 0), mcDirect);
            mc.lastX = round(targetX);
          }
          const mz = miniZ(mc);
          if (!mc.canvas) return;
          const mKey = `${computeLayersFrameIdx([targetSprite])}|${targetMirror ? 1 : 0}|${targetTy}|${mc.canvas.width}`;
          if (mc.lastFrameKey !== mKey) {
            mc.lastFrameKey = mKey;
            renderPixelLayers(mc.canvas, dpr, 2, 5, 2, PALETTES[mc.id], [targetSprite], { ctx: mc._ctx, mirror: targetMirror, tyPx: targetTy });
          }
          applyMiniTransform(mc, targetX, targetY, mz, mc.dragging || mc.ballisticActive ? mc.rot : 0);
        });
      } else {
        miniCrabs.forEach((mc) => { mc.act = mc.stackedOn = null; mc.dragging = mc.ballisticActive = false; mc.rot = mc.y = 0; });
        syncMascotDragRootAttr();
      }
      const draggingMain = mains.find((a) => a.dragging);
      if (movedAny || draggingMain || hasStack || miniPileEnabled || mains.some((a) => a.leap || a.ballisticActive)) {
        enforceGroundSeparation(draggingMain ? draggingMain.id : (miniCrabs.find((m) => m.dragging) || {}).id || null);
      }
      for (const a of mains) applyActorTransform(a, now);
      if (miniPileEnabled) {
        const miniPeekY = yieldMode === 'peek' ? MINI_PEEK_Y : 0;
        for (const mc of miniCrabs) {
          if (!mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.act && !mc.leap && mc.y === 0) {
            syncDirectMotionDomAttr(mc, mc.canvas);
            applyMiniTransform(mc, round(mc.px), miniPeekY, null, 0);
          }
        }
      }
      if (chromaSparks.length || !fxCanvasCleared) stepAndPaintChromaFx();
    };

    const startClip = (actor, pose, durationMs, opts = {}) => {
      const now = nowMs();
      actor.overridePose = pose;
      actor.overrideUntil = now + durationMs;
      actor.overrideRot = opts.rot || 0;
      actor.mirror = !!opts.mirror;
      actor.faceDir = opts.face || null;
      actor.clipParam = opts.param ?? null;
      actor.clipStartTick = tickIdx;
      if (opts.sym) {
        actor.sym = opts.sym;
        actor.symUntil = now + (opts.symDurationMs || durationMs);
      }
      if (opts.patrolDir) actor.patrolDir = opts.patrolDir;
    };

    // 统一清理角色瞬态姿态/物理状态，根治交叉打断导致的残余旋转/镜像/序列卡死
    const rstEnt = (ent, opts = {}) => {
      if (!ent) return;
      if (!opts.keepFly) ent.flying += 1;
      if (!opts.keepBallistic) ent.ballisticActive = false;
      ent.leap = null;
      if (!opts.keepVel) ent.vx = ent.vy = 0;
      ent.rot = 0;
      if (isMiniEnt(ent)) { if (!opts.keepAct) ent.act = null; return; }
      if (!opts.keepPose) { ent.overridePose = null; ent.overrideUntil = 0; }
      ent.typeWriteUntil = 0;
      ent.overrideRot = ent.balRot = 0;
      if (!opts.keepMirror) ent.mirror = false;
      ent.faceDir = ent.clipParam = null;
      if (!opts.keepSeq) ent.seq = ent.seqThen = null;
    };

    // 减少动态开启：中止抛掷/巡逻/序列与星屑，回到静态待机
    function freezeMotion() {
      chromaSparks.length = 0;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        const keepPose = a.overridePose && a.overridePose !== 'walk' && a.overridePose !== 'dangle';
        rstEnt(a, { keepPose });
        a.passBoostUntil = 0;
        if (!a.stackedOn) a.y = 0;
      }
      miniCrabs.forEach((mc) => {
        rstEnt(mc, { keepAct: Boolean(mc.act && mc.act.type === 'wave') });
        mc.bumpUntilTick = -1;
        mc.passHopUntilTick = -1;
        mc.cooldownTick = -1;
        if (!mc.stackedOn) {
          mc.y = 0;
          mc.px = mc.x;
          mc.lastX = mc.x;
        }
      });
      for (const a of activeMainActors()) {
        if (a.overridePose === 'carry') a.overrideUntil = 0;
      }
      resetHomePositions(false);
    }

    const toggleChromaResonance = (now, targetCat = null) => {
      prismaticCoat = !prismaticCoat;
      writeChromaSaved(prismaticCoat);
      const cat = targetCat || actors.cat || activeMainActors().find((a) => a.kind === 'cat') || leaderActor();
      if (!cat) return;
      rstEnt(cat);
      const catCx = entCx(cat);
      const catFootY = footYOf(cat);
      if (prismaticCoat) {
        spawnChromaBurst(catCx, catFootY - 18, 12, false);
        playSeq(cat, hopSteps('spinHop'));
        cat.sym = 'spark';
        cat.symUntil = now + 1500;
        recordInteraction('chromaAwaken', cat.id, now);
      } else {
        spawnChromaBurst(catCx, catFootY - 16, 6, true);
        startClip(cat, 'groom', 800, { sym: 'note' });
        recordInteraction('chromaRest', cat.id, now);
      }
    };

    const isActorSleepingPose = (a, now = nowMs()) => {
      if (!a || isMiniEnt(a)) return false;
      if (dozing) return true;
      const w = isWorkingActor(a);
      return !w && now >= (a.awakeUntil || 0) && (streaming || ((a.kind === 'cat' || a.kind === 'whale') && floor(now / 9000) % 2 === 1));
    };
    const triggerPoke = (actor, fromPointer) => {
      if (!actor) return;
      const now = nowMs(), woke = Boolean(actor._wokeOnDown || isActorSleepingPose(actor, now));
      actor._wokeOnDown = false;
      if (dozing && !isHostSleeping() && !isDocHidden()) { dozing = false; dAt = 0; lastActivityAt = now; }
      if (woke) actor.awakeUntil = now + 20000;
      markActivity();
      if (fromPointer && woke) {
        actor.flying += 1; actor.seq = null; actor.pokeCount = 0; actor.lastPokeAt = now;
        startClip(actor, 'sulk', 1100, { mirror: true, sym: 'vein' });
        recordInteraction('sleepWakeGrumpy', actor.id, now);
        renderAllFrames(now);
        return;
      }

      if (actor.kind === 'cat') {
        const towerLen = getTowerMembers(actor.id).length;
        if (towerLen >= 2 && (prismaticCoat || (chromaGates.tuned && chromaGates.forged))) {
          while (chromaTapTimes.length && now - chromaTapTimes[0] > 2600) chromaTapTimes.shift();
          chromaTapTimes.push(now);
          if (chromaTapTimes.length >= 4) {
            chromaTapTimes.length = 0;
            actor.pokeCount = 0;
            toggleChromaResonance(now, actor);
            renderAllFrames(now);
            return;
          }
          startClip(actor, 'happy', 550, { sym: 'spark' });
          renderAllFrames(now);
          return;
        }
      }

      if (now - actor.lastPokeAt > 4500) actor.pokeCount = 0;
      actor.pokeCount += 1;
      actor.lastPokeAt = now;
      const inTower = getTowerMembers(actor.id).length >= 2;

      if (actor.pokeCount === 1) {
        const firstPose =
          actor.kind === 'cat' && random() < 0.45
            ? 'groom'
            : actor.kind === 'dragon' && random() < 0.55
              ? 'dragonFlame'
              : actor.kind === 'whale' && random() < 0.55
                ? 'whaleSpout'
                : 'happy';
        startClip(actor, firstPose, firstPose === 'dragonFlame' || firstPose === 'whaleSpout' ? 1400 : 750, { sym: 'spark' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -4.4, { anticipate: true });
      } else if (actor.pokeCount === 2) {
        // 作废第 1 击可能挂起的 200ms 延迟弹射，防止 jiggle 被滞后弹飞打断
        actor.flying += 1;
        actor.seq = null;
        startClip(actor, 'jiggle', 950, { sym: 'note' });
      } else if (actor.pokeCount === 3) {
        actor.flying += 1;
        startClip(actor, 'tilt', 1100, { rot: -9, sym: 'q' });
      } else if (actor.pokeCount === 4) {
        startClip(actor, 'wow', 950, { sym: 'bang' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -3.2, { anticipate: true });
      } else {
        actor.flying += 1;
        actor.pokeCount = 0;
        startClip(actor, 'sulk', 3200, { mirror: true, sym: 'vein' });
      }
      renderAllFrames(now);
    };

    // ── 紧凑时间轴剧本表驱动：日常剧场 + 彩蛋 + 合演（Batch 2 Slash 剧场复用此执行器）──
    const DAILY_BASE = 'letter,plant,butterfly,walk'.split(',');
    const DAILY_POOL = {
      clawd: [...'polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      cat: [...'groom,eatFish,chaseDot,catStretch,yawnStretch'.split(','), ...DAILY_BASE],
      dragon: [...'dragonFlame,polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      whale: [...'whaleSpout,eatFish,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      doubao: [...'wave,spinHop,stretch,yawn'.split(','), ...DAILY_BASE],
    };
    const DAILY_WEIGHTS = { wave: 1.3, yawn: 0.6, yawnStretch: 1.1, dragonFlame: 2.2, whaleSpout: 2.2 };
    const NIGHT_BOOST = new Set(['yawn', 'yawnStretch', 'stretch', 'catStretch']);
    const CLIP_MS = { wave: 1500, yawn: 1300, yawnStretch: 2200, dragonFlame: 2400, whaleSpout: 2400 };
    const isLateNight = () => {
      const h = new Date().getHours();
      return h >= 23 || h < 5;
    };
    const pickDaily = (pool) => {
      const night = isLateNight();
      const ws = pool.map((k) => (DAILY_WEIGHTS[k] ?? 1) * (night && NIGHT_BOOST.has(k) ? 3 : 1));
      let r = random() * ws.reduce((s, w) => s + w, 0);
      for (let i = 0; i < pool.length; i++) {
        r -= ws[i];
        if (r < 0) return pool[i];
      }
      return pool[pool.length - 1];
    };
    const EGGS = ['onFire', 'cheerSticks', 'rickroll', 'siren'];
    const DUETS = [['chatGreet', 0.4], ['lookNod', 0.25], ['catRub', 0.2], ['readAlong', 0.15]];
    const pickDuet = () => {
      let r = random();
      for (const [k, w] of DUETS) if ((r -= w) < 0) return k;
      return 'chatGreet';
    };

    const stageBusy = () =>
      streaming ||
      hasError ||
      yieldMode !== 'none' ||
      activeMainActors().some((a) => a.dragging || a.stackedOn) ||
      miniCrabs.some((m) => m.dragging || m.stackedOn);

    let duetSerial = 0;
    const THEATER_SCRIPTS = {
      lookNod: (ctx) => {
        const mains = ctx.mains;
        const steps = [];
        for (let i = 0; i < mains.length; i += 2) {
          const a = mains[i];
          const b = mains[i + 1];
          if (b) {
            const f = faceToward(a, b);
            steps.push([0, a.id, 'lookNod', 2000, { face: f, param: 5 }]);
            steps.push([0, b.id, 'lookNod', 2000, { face: f === 'right' ? 'left' : 'right', param: 9 }]);
          } else {
            steps.push([0, a.id, 'lookNod', 2000, { face: 'left', param: 5 }]);
          }
        }
        return { dur: 2500, steps };
      },
      readAlong: (ctx) => ({
        dur: 2500,
        steps: ctx.mains.map((a, idx) => [0, a.id, 'readAlong', 1600, idx % 2 === 0 ? { sym: 'note' } : {}]),
      }),
      chatGreet: (ctx) => ({
        dur: 2500,
        steps: [
          ...ctx.mains.map((a) =>
            a.kind === 'dragon'
              ? [0, a.id, 'dragonFlame', 2200, { sym: 'spark' }]
              : a.kind === 'whale'
                ? [0, a.id, 'whaleSpout', 2200, { sym: 'heart' }]
                : a.kind === 'cat'
                  ? [0, a.id, 'chatGreet', 2400, { mirror: true, sym: 'note' }]
                  : [0, a.id, 'chatGreet', 2400, { sym: 'heart' }]
          ),
          [0, 'crabsWave'],
        ],
      }),
      catRub: (ctx) => {
        const cat = ctx.mains.find((a) => a.kind === 'cat');
        const buddy = ctx.mains.find((a) => a !== cat && a.kind === 'clawd') || ctx.mains.find((a) => a !== cat);
        if (!cat || !buddy) return THEATER_SCRIPTS.chatGreet(ctx);
        const dir = buddy.x < cat.x ? -1 : 1;
        const wt = min(16, round(max(0, abs(buddy.x - cat.x) - 46) / 1.4));
        const wm = wt * TICK;
        const steps = [];
        if (wt >= 2) steps.push([0, cat.id, 'walk', wm, { patrolDir: dir }]);
        steps.push([wm, cat.id, 'groom', 1600, { mirror: dir < 0 }]);
        steps.push([wm + 400, buddy.id, 'pet', 1300, { sym: 'heart' }]);
        if (wt >= 2) steps.push([wm + 1700, cat.id, 'walk', wm, { patrolDir: -dir }]);
        steps.push([wm * 2 + 1800, 'resetHome']);
        return { dur: wm * 2 + 2000, steps };
      },
    };

    const runDuet = (name) => {
      const now = nowMs();
      const mains = activeMainActors();
      if (!mains.length) {
        if (miniPileEnabled) { crabsWave(); renderAllFrames(now); }
        return;
      }
      const specFn = THEATER_SCRIPTS[name] || THEATER_SCRIPTS.chatGreet;
      const spec = specFn({ mains, now });
      const serial = (duetSerial += 1);
      duetUntil = now + (spec.dur || 2500);
      const alive = () => serial === duetSerial && !disposed && !stageBusy() && !reducedMotion && !isHostSleeping() && !isWindowBlurred();
      const exec = (step) => {
        const [, who, pose, dur, opts] = step;
        if (who === 'crabsWave') crabsWave();
        else if (who === 'resetHome') resetHomePositions(false);
        else if (isFn(who)) who();
        else if (hasOwn(actors, who) && actors[who]) startClip(actors[who], pose, dur, opts || {});
      };
      for (const st of spec.steps) {
        if (!st[0]) exec(st);
        else later(st[0], () => { if (alive()) { exec(st); renderAllFrames(); } });
      }
      renderAllFrames(now);
    };

    const canTheater = () => !disposed && !dozing && !parked && !isHostDetached() && !isDocHidden() && !isHostSleeping() && !isWindowBlurred() && !isPpOpen();
    const pickNextTheater = () => {
      if (disposed || isHostDetached() || parked) { theaterTimer = 0; return; }
      if (!stageBusy() && !reducedMotion && canTheater()) {
        const now = nowMs();
        const mains = activeMainActors();
        const allIdle = mains.every((a) => !a.overridePose || now >= a.overrideUntil);
        const crabBusy = miniCrabs.some((mc) => mc.act);

        if (!mains.length) {
          if (miniPileEnabled && !crabBusy && random() < 0.35) {
            crabsWave();
            renderAllFrames(now);
          }
        } else if (miniPileEnabled && allIdle && !crabBusy && random() < 0.18) {
          const r = random();
          if (r < 0.4 ? runCrabChase(false) : r < 0.8 ? runCrabRide(false) : (crabsWave(), true)) renderAllFrames(now);
        } else if (allIdle && random() < 0.3) {
          runDuet(pickDuet());
        } else {
          const target = mains[theaterCursor % mains.length];
          theaterCursor += 1;
          if (!target.overridePose || now >= target.overrideUntil) {
            if (random() < 0.06) {
              startClip(target, EGGS[floor(random() * EGGS.length)], 3800);
            } else {
              const clip = pickDaily(DAILY_POOL[target.kind] || DAILY_POOL.clawd);
              startClip(target, clip, CLIP_MS[clip] || 3600, { patrolDir: random() < 0.5 ? -1 : 1 });
              if (clip === 'walk') {
                const walker = target;
                const backOk = () => !stageBusy() && !reducedMotion && actors[walker.id] === walker && !walker.seq && walker.y === 0 && !isHostSleeping();
                later(3700, () => { if (backOk()) startClip(walker, 'walk', 3600, { patrolDir: -walker.patrolDir }); });
                later(7400, () => { if (backOk()) resetHomePositions(true); });
              }
            }
            renderAllFrames(now);
          }
        }
      }
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, 4600 + round(random() * 2600)) : 0;
    };
    const scheduleTheater = (delayMs) => {
      clearTimeout(theaterTimer);
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, delayMs ?? 4600 + round(random() * 2600)) : 0;
    };
    scheduleTheater(3800);

    const trySnapOntoTower = (mover, now = nowMs()) => {
      if (!mover || mover.dragging) return false;
      const moverChain = getTowerMembers(mover.id), maxDepth = maxTowerDepthAllowed(), moverCx = entCx(mover), moverFootY = mover.y || 0, seenRoots = new Set(moverChain);
      for (const cand of allActiveEnts()) {
        const root = getTowerRoot(cand.id);
        if (!root || seenRoots.has(root.id)) continue;
        seenRoots.add(root.id);
        if (root.dragging || root.ballisticActive || root.leap || (root.y || 0) < -4) continue;
        if (!isMiniEnt(root) && now < root.overrideUntil && ['onFire', 'siren', 'spinHop'].includes(root.overridePose)) continue;
        const baseChain = getTowerMembers(root.id);
        if (baseChain.length + moverChain.length > maxDepth) continue;
        const top = getEnt(baseChain[baseChain.length - 1]);
        if (!top || top.dragging || top.ballisticActive || top.leap || ((top.y || 0) < -2 && !top.stackedOn)) continue;
        const perchY = footYOf(top) - mountStepH(top.id, mover);
        if (abs(moverCx - entCx(top)) <= 28 && moverFootY >= perchY - 24 && moverFootY <= perchY + 20) {
          rstEnt(mover, { keepFly: true });
          mover.stackedOn = top.id; mover.y = mover.perchUntil = 0;
          if (!isMiniEnt(mover)) { mover.overridePose = 'happy'; mover.overrideUntil = now + 950; mover.sym = 'heart'; mover.symUntil = now + 1100; playSeq(mover, [['happy', 1, 2, -1]]); }
          syncStack(); renderAllFrames(now); return true;
        }
      }
      return false;
    };
    const startGravitySettle = (subRoot, targetHolderId) => {
      if (!subRoot) return;
      const subLen = getTowerMembers(subRoot.id).length;
      const landSettle = (holder, playAnim) => {
        subRoot.ballisticActive = false; subRoot.vx = subRoot.vy = subRoot.rot = subRoot.y = 0;
        if (holder) {
          subRoot.stackedOn = holder.id;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, [['idle', 1, 2, -1]]);
          syncStack();
        } else {
          subRoot.stackedOn = null;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, landingSteps(1));
          enforceGroundSeparation();
        }
      };
      if (reducedMotion) {
        subRoot.flying += 1;
        const holder = targetHolderId ? getEnt(targetHolderId) : null;
        landSettle(holder && !holder.dragging && getTowerMembers(holder.id).length + subLen <= maxTowerDepthAllowed() ? holder : null, false);
        renderAllFrames(); return;
      }
      const settleId = (subRoot.flying += 1);
      subRoot.ballisticActive = true;
      syncDirectMotionDomAttr(subRoot, isMiniEnt(subRoot) ? subRoot.canvas : subRoot.el);
      let vy = 0.65, prev = nowMs();
      const step = (now) => {
        if (disposed || settleId !== subRoot.flying || subRoot.dragging) { if (disposed || subRoot.dragging) subRoot.ballisticActive = false; return; }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        let holder = targetHolderId ? getEnt(targetHolderId) : null;
        if (holder && (holder.dragging || getTowerMembers(holder.id).includes(subRoot.id) || getTowerMembers(holder.id).length + subLen > maxTowerDepthAllowed())) holder = null;
        const goalY = holder ? footYOf(holder) - mountStepH(holder.id, subRoot) : 0;
        if (isDocHidden() || isHostSleeping() || parked) { landSettle(holder, false); syncTower(subRoot, now); reclaimStageVram(); return; }
        if (holder) { const curCx = entCx(subRoot); setCx(subRoot, curCx + (entCx(holder) - curCx) * min(1, 0.35 * k)); }
        vy = min(14, vy + 0.54 * k); subRoot.y += vy * k; subRoot.vy = vy;
        if (subRoot.y >= goalY) { landSettle(holder, true); syncTower(subRoot, now); renderAllFrames(now); return; }
        syncStack(); syncTower(subRoot, now); rAF(step);
      };
      rAF(step);
    };
    const detachWithGravitySettle = (pulledId) => {
      const pulled = getEnt(pulledId);
      if (!pulled) return;
      const lowerHolderId = pulled.stackedOn || null, upperRider = findDirectRider(pulledId);
      if (upperRider) {
        const riderStartFootY = footYOf(upperRider), riderStartCx = entCx(upperRider);
        upperRider.stackedOn = null; upperRider.perchUntil = 0;
        rstEnt(upperRider, { keepFly: true });
        setCx(upperRider, riderStartCx); upperRider.y = riderStartFootY;
      }
      pulled.stackedOn = null; pulled.perchUntil = 0;
      if (upperRider) startGravitySettle(upperRider, lowerHolderId);
    };
    const dismountRidersSideHop = (baseId) => {
      const chain = getTowerMembers(baseId), idx = chain.indexOf(baseId);
      if (idx < 0 || idx >= chain.length - 1) return false;
      const snapshots = chain.slice(idx + 1).map((id) => getEnt(id)).filter(Boolean).map((r) => ({ r, footY: footYOf(r), cx: entCx(r) }));
      for (const s of snapshots) { s.r.stackedOn = null; s.r.perchUntil = 0; rstEnt(s.r, { keepFly: true }); s.r.y = s.footY; setCx(s.r, s.cx); }
      snapshots.forEach((s, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        if (reducedMotion) { setCx(s.r, s.cx + dir * (28 + i * 18)); s.r.y = 0; }
        else { const isM = isMiniEnt(s.r); startEntityBallistic(s.r, dir * ((isM ? 2.6 : 2.8) + i * 0.6), (isM ? -3.5 : -3.8) - i * 0.4, { noSnap: true }); }
      });
      if (reducedMotion) { enforceGroundSeparation(); renderAllFrames(); }
      return true;
    };
    const triggerObstacleEncounter = (moverId, obstacleId, forcedAction = null) => {
      const mover = getEnt(moverId), obs = getEnt(obstacleId);
      if (!mover || !obs || mover.id === obs.id) return null;
      const now = nowMs(), obsRoot = getTowerRoot(obs.id) || obs;
      if (obsRoot.id === mover.id) return null;
      const moverCx = entCx(mover), obsCx = entCx(obsRoot), dir = moverCx <= obsCx ? 1 : -1;
      const landCx = obsCx + dir * (entHalfW(obsRoot) + entHalfW(mover) + 12), { minX, maxX } = stageBoundsX(), mHw = entHalfW(mover);
      const canLeap = landCx >= minX + mHw + 2 && landCx <= maxX - mHw - 2, obsTowerLen = getTowerMembers(obsRoot.id).length;
      const canPerch = getTowerMembers(mover.id).length === 1 && obsTowerLen < maxTowerDepthAllowed();
      let action = forcedAction || chooseObstacleAction({ canLeap, canPerch });
      if (action === 'autoPerch' && !canPerch) action = canLeap ? 'leapfrog' : 'greetTurn';
      if (action === 'leapfrog' && !canLeap) action = canPerch ? 'autoPerch' : 'greetTurn';
      if (action === 'leapfrog') {
        const peak = min(62, 26 + max(0, obsTowerLen - 1) * 14);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { setCx(mover, landCx); mover.y = 0; enforceGroundSeparation(); }
        else {
          mover.leap = { cx0: moverCx, cx1: landCx, peak, startTick: tickIdx, ticks: 6, landOnto: null };
          if (!isMiniEnt(mover)) { mover.faceDir = dir > 0 ? 'right' : 'left'; mover.sym = 'spark'; mover.symUntil = now + 750; }
        }
      } else if (action === 'autoPerch') {
        const top = getStackTop(obsRoot.id);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { mover.stackedOn = top.id; mover.y = 0; mover.perchUntil = now + 7200; syncStack(); }
        else {
          mover.leap = { cx0: moverCx, cx1: entCx(top), peak: max(26, abs(footYOf(top) - mountStepH(top.id, mover)) + 10), startTick: tickIdx, ticks: 5, landOnto: top.id };
          if (!isMiniEnt(obsRoot) && !obsRoot.dragging && !obsRoot.stackedOn) startClip(obsRoot, 'walk', 2800, { patrolDir: dir });
        }
      } else {
        action = 'greetTurn';
        if (isMiniEnt(mover)) { mover.act = null; mover.bumpUntilTick = tickIdx + 6; mover.blinkAt = tickIdx; mover.dir = -dir; setCx(mover, moverCx - dir * 4); }
        else {
          mover.nextBlinkTick = tickIdx; mover.patrolDir = -dir;
          startClip(mover, mover.kind === 'clawd' ? 'wave' : 'tilt', 560, { face: dir > 0 ? 'right' : 'left', sym: 'note', rot: mover.kind === 'cat' ? -8 : 0 });
          later(520, () => { if (!disposed && !stageBusy() && !reducedMotion && !dozing && !mover.dragging && !mover.stackedOn) startClip(mover, 'walk', 2000, { patrolDir: -dir }); });
        }
        if (isMiniEnt(obsRoot)) { obsRoot.bumpUntilTick = tickIdx + 5; obsRoot.blinkAt = tickIdx; }
        else { obsRoot.nextBlinkTick = tickIdx; obsRoot.nodY = PX; obsRoot.nodUntil = now + 180; }
      }
      recordInteraction(action, `${mover.id}->${obsRoot.id}`, now); renderAllFrames(now);
      return action;
    };

    // 统一主宠 + 迷你蟹弹道物理循环
    const launchEntity = (ent, vx0, vy0, bopts = {}) => {
      const mini = isMiniEnt(ent), flightId = (ent.flying += 1);
      const hasReboundTarget = !mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX);
      const vLim = mini ? 14 : 18, maxVx = hasReboundTarget ? 64 : vLim;
      let vx = clamp(vx0, -maxVx, maxVx), vy = clamp(vy0, -vLim, vLim), bounces = 0, scattered = false;
      rstEnt(ent, { keepFly: true, keepVel: true, keepBallistic: true });
      ent.ballisticActive = true;
      if (!mini) { ent.reboundNoBump = !!bopts.reboundNoBump; ent.overridePose = 'dangle'; ent.overrideUntil = nowMs() + 3000; }
      syncDirectMotionDomAttr(ent, mini ? ent.canvas : ent.el);
      let prev = nowMs();
      const step = (now) => {
        if (disposed || flightId !== ent.flying || ent.dragging) { if (disposed || ent.dragging) ent.ballisticActive = false; return; }
        if (isDocHidden() || isHostSleeping() || parked) {
          if (hasReboundTarget) {
            const { minAx, maxAx } = actorBoundsX();
            ent.x = clamp(bopts.reboundTargetX, minAx, maxAx);
          }
          if (!mini) ent.reboundNoBump = false;
          rstEnt(ent, { keepFly: true }); ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
          reclaimStageVram();
          return;
        }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        vy += (mini ? 0.46 : 0.44) * k;
        const drag = Math.pow(mini ? 0.985 : 0.988, k); vx *= drag; vy *= drag;
        const { minAx: mainMinX, maxAx: mainMaxX } = actorBoundsX();
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          let cx = entCx(ent) + vx * k;
          if (cx < minX + hw) { cx = minX + hw; vx = -0.45 * vx; }
          else if (cx > maxX - hw) { cx = maxX - hw; vx = -0.45 * vx; }
          setCx(ent, cx); ent.y = max(-180, (ent.y || 0) + vy * k);
        } else {
          ent.x += vx * k; ent.y += vy * k;
          if (hasReboundTarget) {
            const targetX = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if ((vx >= 0 && ent.x > targetX) || (vx < 0 && ent.x < targetX)) { ent.x = targetX; vx = 0; }
          }
          if (ent.x < mainMinX) { ent.x = mainMinX; vx = -0.45 * vx; }
          else if (ent.x > mainMaxX) { ent.x = mainMaxX; vx = -0.45 * vx; }
          if (ent.y < -180) { ent.y = -180; vy = -0.45 * vy; }
        }
        ent.vx = vx; ent.vy = vy;
        if (!bopts.noSnap && vy >= 0 && trySnapOntoTower(ent, now)) return;
        if (!mini && !bopts.reboundNoBump) {
          for (const other of activeMainActors()) {
            if (other === ent) continue;
            if (!other.reboundNoBump && !other.dragging && !other.stackedOn && !ent.stackedOn && abs(ent.x - other.x) < 42 && abs(ent.y - other.y) < 22 && ((ent.x < other.x && vx > 0.35) || (ent.x >= other.x && vx < -0.35)) && canTriggerPair('ballistic', now, 650)) {
              const sign = ent.x < other.x ? -1 : 1, incomingVx = vx;
              ent.x = clampActorX(other.x + sign * 42);
              vx = -incomingVx * 0.46; if (abs(vx) < 1.6) vx = sign * 1.8;
              ent.sym = 'sweat'; ent.symUntil = now + 750;
              startClip(other, 'wow', 800, { sym: 'bang', face: sign < 0 ? 'left' : 'right' });
              startEntityBallistic(other, clamp(incomingVx * 0.62 || -sign * 2.6, -7.2, 7.2), -2.7);
              recordInteraction('ballisticBump', `${ent.id}->${other.id}`, now);
              renderAllFrames(now);
              break;
            }
          }
        }
        if (ent.y >= 0) {
          ent.y = 0;
          if (!mini && !scattered) { scattered = true; scatterCrabsNear(ent.x + 48); }
          if (abs(vy) > (mini ? 2.6 : 2.4) && bounces < (mini ? 1 : 2)) {
            vy = -vy * (mini ? 0.32 : 0.36); vx *= mini ? 0.78 : 0.82; bounces += 1;
            if (!mini) playSeq(ent, [['flat', 1, 2, 0]]);
          } else {
            const impact = abs(vy);
            if (hasReboundTarget) ent.x = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if (!mini) ent.reboundNoBump = false;
            rstEnt(ent, { keepFly: true });
            if (!mini) {
              const steps = landingSteps(impact > 1.2 || bounces > 0 ? 2 : 1);
              playSeq(ent, steps);
              if (ent.throws >= 3) { ent.throws = 0; startClip(ent, 'angry', 1400 + seqTotalMs(steps), { sym: 'vein' }); }
            }
            enforceGroundSeparation();
            if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
            renderAllFrames(now);
            return;
          }
        }
        ent.rot = clamp(-vx * 0.65, -14, 14); ent.vx = vx; ent.vy = vy;
        syncStack();
        if (mini) syncTower(ent, now);
        else { applyActorTransform(ent, now); if (resolvePoseFor(ent, now) !== ent.lastRender.poseKey) renderAllFrames(now); }
        rAF(step);
      };
      rAF(step);
    };
    const startEntityBallistic = (ent, vx0, vy0, bopts = {}) => {
      if (!ent) return;
      const mini = isMiniEnt(ent);
      if (!mini && Math.hypot(vx0, vy0) > 2.2) dismountRidersSideHop(ent.id);
      if (reducedMotion) {
        rstEnt(ent, { keepPose: !mini && ent.overridePose !== 'dangle' });
        if (!mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX)) ent.x = clampActorX(bopts.reboundTargetX);
        if (bopts.noSnap || !trySnapOntoTower(ent, nowMs())) {
          ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent); else syncTower(ent);
          renderAllFrames();
        }
        return;
      }
      if (!mini && bopts.anticipate && ent.y === 0 && !ent.stackedOn) {
        const prepId = (ent.flying += 1);
        ent.ballisticActive = false;
        playSeq(ent, [['squash', 2, 2, -1]]);
        later(TICK * 2, () => { if (ent.flying === prepId && !ent.dragging) launchEntity(ent, vx0, vy0, bopts); });
        return;
      }
      launchEntity(ent, vx0, vy0, bopts);
    };
    const startBallistic = startEntityBallistic, startMiniBallistic = startEntityBallistic;

    const dragReleaseHooks = [];
    let dragRafPending = false, dragRafId = 0, typeRaf = 0;
    const schedTypeRender = () => { if (!disposed && !typeRaf) typeRaf = rAF(() => { typeRaf = 0; if (!disposed) renderAllFrames(); }); };
    const cAF =
      (win && isFn(win.cancelAnimationFrame) && win.cancelAnimationFrame.bind(win)) ||
      (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
    const scheduleDragRender = () => {
      if (dragRafPending || disposed) return;
      dragRafPending = true;
      dragRafId = rAF((frameNow) => {
        dragRafId = 0;
        dragRafPending = false;
        if (!disposed) renderAllFrames(frameNow);
      });
    };

    // ── 投喂彩蛋（右键=甜甜圈 / Alt+左键=热咖啡）：立即消气清 pokeCount 并解除 sulk ──
    const feedActor = (actor, item = 'donut') => {
      if (!actor || isMiniEnt(actor) || disposed) return false;
      const now = nowMs();
      markActivity();
      actor.pokeCount = 0;
      actor.lastPokeAt = 0;
      if (actor.overridePose === 'sulk' || actor.overridePose === 'angry') {
        rstEnt(actor);
      }
      const pose = item === 'coffee' ? 'feedCoffee' : 'feedDonut';
      startClip(actor, pose, 2200, { sym: 'heart' });
      recordInteraction(pose, actor.id, now);
      renderAllFrames(now);
      return true;
    };

    // 统一主宠 + 迷你蟹指针拖拽绑定（主宠附带右键甜甜圈 & Alt+左键热咖啡投喂）
    const bindEntityPointer = (ent) => {
      const mini = isMiniEnt(ent), domNode = mini ? ent.canvas : ent.el, dragThreshold = mini ? 2.5 : 7;
      let downX = 0, downY = 0, startX = 0, startY = 0, cachedA = 720, cachedB = 680;
      let lastMoveX = 0, lastMoveY = 0, lastMoveT = 0, moved = false, petTimer = 0, petTriggered = false;
      const onDown = (evt) => {
        if (yieldMode === 'peek' || evt.button !== 0 || (mini && !miniPileEnabled)) return;
        evt.preventDefault(); evt.stopPropagation();
        if (!mini && evt.altKey) { feedActor(ent, 'coffee'); return; }
        try { ent.el.setPointerCapture?.(evt.pointerId); } catch {}
        const downNow = nowMs();
        if (ent.glideUntil && downNow < ent.glideUntil) {
          ent.glideSeq = (ent.glideSeq || 0) + 1; ent.glideUntil = 0;
          try {
            const er = ent.el?.getBoundingClientRect?.(), hr = hostEl?.getBoundingClientRect?.();
            if (er && hr && isFin(er.left) && isFin(hr.left) && ((isFin(er.width) && er.width > 0) || (isFin(er.right) && er.right > er.left))) {
              if (mini) setCx(ent, er.left - hr.left + 20);
              else ent.x = clampActorX(er.left - hr.left);
            }
          } catch {}
          if (mini) { if (ent.el?.style) ent.el.style.transition = ''; }
          else {
            for (const cid of getTowerMembers(ent.id)) {
              const member = getEnt(cid);
              if (!member) continue;
              member.glideSeq = (member.glideSeq || 0) + 1; member.glideUntil = 0;
              if (member.el?.style) member.el.style.transition = '';
            }
            syncTower(ent);
          }
        }
        if (!mini) ent.reboundNoBump = false;
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          cachedA = minX + hw; cachedB = maxX - hw; startX = entCx(ent);
        } else { cachedA = readStageWidth(); startX = ent.x; }
        downX = lastMoveX = evt.clientX; downY = lastMoveY = evt.clientY;
        startY = ent.stackedOn ? footYOf(ent) : ent.y || 0;
        lastMoveT = downNow; moved = petTriggered = false;
        if (!mini) {
          ent._wokeOnDown = isActorSleepingPose(ent, downNow);
          if (ent._wokeOnDown) ent.awakeUntil = downNow + 20000;
          if (dozing && !isHostSleeping() && !isDocHidden()) {
            dozing = false;
            dAt = 0;
            lastActivityAt = downNow;
          }
        }
        markActivity(); rstEnt(ent);
        if (!mini) {
          clearTimeout(petTimer);
          petTimer = setTimeout(() => { if (!moved && !disposed) { petTriggered = true; startClip(ent, 'pet', 1100, { sym: 'heart' }); renderAllFrames(); } }, 360);
        }
      };
      const onMove = (evt) => {
        if (lastMoveT === 0) return;
        const dxTotal = evt.clientX - downX, dyTotal = evt.clientY - downY;
        let justStarted = false;
        if (!moved && Math.hypot(dxTotal, dyTotal) > dragThreshold) {
          moved = justStarted = true; clearTimeout(petTimer); detachWithGravitySettle(ent.id);
          if (!mini) { ent.sideEdgeSnap = false; ent.sidePushOriginX = null; ent.sideEdgeDirectUntil = 0; }
          ent.ballisticActive = false; ent.dragging = true;
          syncDirectMotionDomAttr(ent, domNode); syncMascotDragRootAttr();
          if (!mini && CHIBI_PERSONAS[ent.kind]) {
            showChibiBubble(ent, CHIBI_PERSONAS[ent.kind].drag, 'say', 1600);
          }
        }
        if (!moved) return;
        evt.stopPropagation?.();
        const now = nowMs(), dt = max(4, now - lastMoveT);
        ent.vx = ent.vx * 0.4 + (((evt.clientX - lastMoveX) / dt) * 16) * 0.6;
        ent.vy = ent.vy * 0.4 + (((evt.clientY - lastMoveY) / dt) * 16) * 0.6;
        ent.rot = clamp(-ent.vx * 0.7, -14, 14);
        lastMoveX = evt.clientX; lastMoveY = evt.clientY; lastMoveT = now;
        const nextY = clamp(startY + dyTotal, -180, 0);
        if (mini) {
          const nextPx = clamp(startX + dxTotal, cachedA, cachedB) - 32;
          ent.px = nextPx; ent.lastX = round(nextPx); ent.y = nextY;
          applyMiniTransform(ent, snapCoord(nextPx, true), snapCoord(nextY, true), '39', ent.rot);
        } else {
          const { minAx, maxAx } = actorBoundsX(cachedA);
          ent.x = clamp(startX + dxTotal, minAx, maxAx); ent.y = nextY;
          applyActorTransform(ent, now);
        }
        if (justStarted) renderAllFrames(now); else scheduleDragRender();
        if (!mini && !reducedMotion && ent.dragging && ent.y > -22) {
          for (const other of activeMainActors()) {
            if (other === ent || other.dragging || other.stackedOn || other.y !== 0 || abs(ent.x - other.x) >= 38) continue;
            if (abs(ent.vx) >= 2.0 && canTriggerPair('dragBump', now, 750)) {
              const pushDir = ent.vx >= 0 ? 1 : -1;
              startClip(other, 'wow', 750, { sym: 'bang', face: pushDir > 0 ? 'left' : 'right' });
              startEntityBallistic(other, pushDir * min(5.2, abs(ent.vx) * 0.58), -2.5);
              recordInteraction('dragBump', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            } else if (abs(ent.vx) < 2.0 && canTriggerPair('dragPass', now, 1400)) {
              gaze(other, ent.x < other.x ? 'left' : 'right', 750, false, 'note'); hop(other, 'wave');
              recordInteraction('dragPass', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            }
          }
          if (miniPileEnabled && ent.y > -16 && abs(ent.vx) > 1.4 && canTriggerPair('dragCrab', now, 800) && miniCrabs.some((mc) => !mc.act && !mc.stackedOn && abs(crabHostCenter(mc) - (ent.x + 48)) < 32)) {
            scatterCrabsNear(ent.x + 48); recordInteraction('crabScatter', ent.id, now); scheduleDragRender();
          }
        }
      };
      const onUp = (evt) => {
        if (lastMoveT === 0) return;
        clearTimeout(petTimer); ent.el.releasePointerCapture?.(evt.pointerId);
        const prevMoveT = lastMoveT; lastMoveT = 0;
        const persona = !mini ? CHIBI_PERSONAS[ent.kind] : null;
        if (moved) {
          if (!mini) ent._wokeOnDown = false;
          ent.dragging = false; syncMascotDragRootAttr();
          const pNow = nowMs();
          if (pNow - prevMoveT > 35) ent.vx = ent.vy = 0;
          // 物理微交互：拖放碰碰车碰撞反弹 + 头晕星星 + 吐槽双人气泡
          if (!mini && isPlayFull()) {
            const bumped = activeMainActors().find(
              (o) => o !== ent && !o.dragging && !o.stackedOn && abs(ent.x - o.x) < 54 && abs(ent.y - o.y) < 38
            );
            if (bumped) {
              const sign = ent.x <= bumped.x ? -1 : 1;
              ent._dizzyUntil = bumped._dizzyUntil = pNow + 1450;
              triggerChibiAnim(ent, 'jelly');
              triggerChibiAnim(bumped, 'jelly');
              showChibiBubble(ent, '哎哟撞到啦！', 'say', 1900);
              later(520, () => {
                if (!disposed && actors[bumped.id] === bumped) {
                  showChibiBubble(bumped, '喂！走路看路呀你！', 'say', 2000);
                }
              });
              startClip(bumped, 'wow', 1200, { sym: 'bang', face: sign < 0 ? 'left' : 'right' });
              startEntityBallistic(bumped, -sign * 4.4, -3.2, { noSnap: true });
              startEntityBallistic(ent, sign * 3.8, -2.8, { noSnap: true });
              addBondXp(ent, 1, true);
              renderAllFrames(pNow);
              moved = false;
              return;
            }
          }
          if (persona) {
            triggerChibiAnim(ent, 'jelly');
            showChibiBubble(ent, persona.land, 'say', 1800);
          }
          if (Math.hypot(ent.vx, ent.vy) < 4.5 && trySnapOntoTower(ent, pNow)) { syncDirectMotionDomAttr(ent, domNode); moved = false; return; }
          if (!mini) { const wallNow = Date.now(); if (wallNow - ent.lastThrowAt > 8000) ent.throws = 0; ent.throws += 1; ent.lastThrowAt = wallNow; }
          const mul = mini ? 0.78 : 0.85;
          startEntityBallistic(ent, ent.vx * mul, ent.vy * mul); moved = false; return;
        }
        if (mini) { ent.bumpUntilTick = tickIdx + 6; ent.passHopUntilTick = tickIdx + 4; renderAllFrames(); }
        else if (!petTriggered) {
          if (persona) {
            const pNow = nowMs();
            if (isPlayFull()) {
              ent._comboCnt = pNow - (ent._lastPetAt || 0) < 1400 ? (ent._comboCnt || 0) + 1 : 1;
              ent._lastPetAt = pNow;
              if (ent._comboCnt >= 5) {
                ent._comboCnt = 0;
                ent._overloadUntil = pNow + 2600;
                triggerChibiAnim(ent, 'spin');
                showChibiBubble(ent, persona.overload || '呜哇——好感过载啦！！', 'say', 3000);
                startClip(ent, 'happy', 2600, { sym: 'heart' });
                addBondXp(ent, 5, true);
                renderAllFrames(pNow);
                return;
              }
            }
            const lines = persona.pet;
            const baseLine = lines[(ent._lineIdx = ((ent._lineIdx || 0) + 1) % lines.length)];
            const comboSuffix = isPlayFull() && ent._comboCnt === 3 ? ' ✨×3' : '';
            triggerChibiAnim(ent, 'jelly');
            showChibiBubble(ent, baseLine + comboSuffix, 'say', 2400);
            startClip(ent, 'pet', 1400, { sym: 'heart' });
            addBondXp(ent, 1);
          } else {
            triggerPoke(ent, true);
          }
        }
      };
      const cancelDragOnBlur = () => {
        if (lastMoveT === 0 && !ent.dragging) return;
        clearTimeout(petTimer); lastMoveT = 0;
        if (moved || ent.dragging) {
          moved = ent.dragging = ent.ballisticActive = false; ent.vx = ent.vy = ent.rot = 0;
          syncMascotDragRootAttr(); syncDirectMotionDomAttr(ent, domNode);
          if (!disposed) startEntityBallistic(ent, 0, 0, { noSnap: true });
        }
      };
      dragReleaseHooks.push(cancelDragOnBlur);
      const onContextMenu = (evt) => {
        if (!mini && yieldMode !== 'peek') {
          evt.preventDefault(); evt.stopPropagation();
          if (isPlayFull()) {
            openChibiMenu(ent);
            return;
          }
          const persona = CHIBI_PERSONAS[ent.kind];
          if (persona) {
            const feedLine = persona.feed[floor(random() * persona.feed.length)];
            triggerChibiAnim(ent, 'jelly');
            showChibiBubble(ent, feedLine, 'say', 2600);
            startClip(ent, 'happy', 1800, { sym: 'heart' });
          } else {
            feedActor(ent, 'donut');
          }
        }
      };
      const onDblClick = (evt) => {
        if (mini || yieldMode === 'peek') return;
        evt.stopPropagation();
        const persona = CHIBI_PERSONAS[ent.kind];
        if (persona) {
          const dblLine = persona.dbl[floor(random() * persona.dbl.length)];
          triggerChibiAnim(ent, 'spin');
          showChibiBubble(ent, dblLine, 'say', 2600);
          startClip(ent, 'happy', 1900, { sym: 'spark' });
          addBondXp(ent, 2, true);
        }
      };
      const onEnter = () => {
        if (mini || ent.dragging || yieldMode === 'peek') return;
        const persona = CHIBI_PERSONAS[ent.kind];
        if (persona && ent._bubbleMode !== 'say') {
          const bond = isPlayFull() ? getKindBond(ent.kind) : null;
          const label = bond && bond.lv >= 2 ? `${persona.tag} · Lv.${bond.lv}` : persona.tag;
          showChibiBubble(ent, label, 'tag', 0);
        }
      };
      const onLeave = () => {
        if (!mini) hideChibiHoverTag(ent);
      };
      const ptrEvs = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp]];
      if (!mini) {
        ptrEvs.push(['contextmenu', onContextMenu], ['dblclick', onDblClick], ['pointerenter', onEnter], ['pointerleave', onLeave]);
      }
      for (const [ev, fn] of ptrEvs) ent.el.addEventListener(ev, fn);
      const unbind = () => {
        clearTimeout(petTimer);
        if (ent._bubbleTimer) { clearTimeout(ent._bubbleTimer); ent._bubbleTimer = null; }
        if (ent._animTimer) { clearTimeout(ent._animTimer); ent._animTimer = null; }
        const idx = dragReleaseHooks.indexOf(cancelDragOnBlur);
        if (idx >= 0) dragReleaseHooks.splice(idx, 1);
        if (ent.el) for (const [ev, fn] of ptrEvs) ent.el.removeEventListener(ev, fn);
      };
      ent._pointerCleanup = unbind; cleanups.push(unbind);
    };

    const unmountActorDom = (a) => {
      if (!a) return;
      a.stackedOn = null;
      for (const e of [...Object.values(actors), ...miniCrabs]) if (e?.stackedOn === a.id) { e.stackedOn = null; e.y = 0; }
      rstEnt(a); a.dragging = false; a.y = 0;
      dropPtrCleanup(a); zeroCv(a.canvas, 1); rmNode(a.el);
      clrDomRef(a);
      if (a.lastRender) a.lastRender.poseKey = null, a.lastRender.cw = a.lastRender.ch = 0;
    };

    const syncRosterActors = () => {
      const nextSpecs = buildRosterSpecs(roster);
      const nextIds = nextSpecs.map((s) => s.id);
      const nextSet = new Set(nextIds);
      let domChanged = false;
      for (const oldId of activeIds) {
        if (!nextSet.has(oldId)) {
          const oldActor = actors[oldId];
          if (oldActor) unmountActorDom(oldActor);
          delete actors[oldId];
          domChanged = true;
        }
      }
      for (const sp of nextSpecs) {
        let a = actors[sp.id];
        if (!a) {
          a = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
          actors[sp.id] = a;
        }
        if (!a.el) {
          createActorDom(a, fxCanvas);
          if (vramReclaimed || isVramSleepState()) zeroCv(a.canvas);
          bindEntityPointer(a);
          domChanged = true;
        }
      }
      activeIds = nextIds;
      quadEnabled = roster.d > 0 || roster.w > 0 || roster.b > 0;
      miniPileEnabled = !!roster.minis;
      syncMiniDom(true);
      mascotSpec = encodeMascotSpec(roster);
      syncMascotDragRootAttr();
      return domChanged;
    };

    for (const a of activeMainActors()) bindEntityPointer(a);
    if (miniPileEnabled) miniCrabs.forEach((mc) => mc.el && bindEntityPointer(mc));

    const hasDozeTransition = (now) =>
      activeMainActors().some((a) => a.overridePose && now < a.overrideUntil);
    const inTrans = () =>
      [...activeMainActors(), ...miniCrabs].some(
        (e) => e.dragging || e.ballisticActive || e.leap || e.y < -0.4 || abs(e.vy) > 0.01
      ) || !!reboundTm;
    const canDrawNow = () => !isVramSleepState() && !isWindowBlurred() && !isPpOpen();
    const syncPwr = () => {
      if (disposed) return;
      if (isHostDetached() || parked || isDocHidden() || isHostSleeping()) { syncHeartbeat(); reclaimStageVram(); return; }
      if (!isAttrB()) { wb = false; if (dozing) { wakeUp(); return; } }
      syncHeartbeat();
      if (!theaterTimer && currentTickMs > 0 && !dozing && !reducedMotion) scheduleTheater();
      if (canDrawNow()) renderAllFrames();
    };
    const onWBlur = () => {
      if (disposed) return;
      wb = true;
      for (let i = 0; i < dragReleaseHooks.length; i++) dragReleaseHooks[i]();
      syncHeartbeat();
    };
    const onWFocus = () => { wb = false; syncPwr(); };
    if (win && isFn(win.addEventListener)) {
      win.addEventListener('blur', onWBlur);
      win.addEventListener('focus', onWFocus);
      cleanups.push(() => { win.removeEventListener?.('blur', onWBlur); win.removeEventListener?.('focus', onWFocus); });
    }
    const HAB_THEME_ATTRS = ['data-ag-cs-theme', 'data-ag-cs-accent', 'data-ag-cs-palette', 'data-ag-cs-light-preset'];
    const rootAttrs = [WB, PM, PP_OPEN, PERF_M, RESIZE_ATTR, IGN_RM, MOT_A, CHIBI_BOND_ATTR, ...HAB_THEME_ATTRS];
    if (doc?.documentElement) {
      let wasResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
      const onRootMut = (records) => {
        if (disposed) return;
        const nowResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
        const resizeEnded = wasResizingAttr && !nowResizingAttr;
        wasResizingAttr = nowResizingAttr;
        if (resizeEnded) onStageResizeReleased();
        if (Array.isArray(records) && records.some((r) => r && r.attributeName === CHIBI_BOND_ATTR)) {
          if (syncBondFromRoot() && canDrawNow()) renderAllFrames();
        }
        if (Array.isArray(records) && records.some((r) => r && (r.attributeName === IGN_RM || r.attributeName === MOT_A))) onReducedChange(reducedMq);
        if (!Array.isArray(records) || records.some((r) => !r || !r.attributeName || r.attributeName === WB || r.attributeName === PM || r.attributeName === PP_OPEN || r.attributeName === PERF_M)) syncPwr();
        else if (records.some((r) => r && HAB_THEME_ATTRS.includes(r.attributeName)) && canDrawNow()) renderAllFrames();
      };
      const dBus = win && (win.__agDomBus || win.__agPrismDomBus);
      let unBus = null;
      if (dBus?.subscribe) {
        try {
          unBus = dBus.subscribe('dual-mascot-root', onRootMut, {
            priority: 'high', attributes: true, attributeFilter: rootAttrs,
            filter: (m) => m?.type === 'attributes' && m.target === doc.documentElement && rootAttrs.includes(m.attributeName),
            observeOptions: { childList: false, subtree: false, attributes: true, attributeFilter: rootAttrs },
          });
          cleanups.push(unBus);
        } catch { unBus = null; }
      }
      const MO0 = !unBus ? (win?.MutationObserver || (typeof MutationObserver === 'function' ? MutationObserver : null)) : null;
      if (MO0) {
        try {
          const mo = new MO0(onRootMut);
          mo.observe(doc.documentElement, { attributes: true, attributeFilter: rootAttrs });
          cleanups.push(() => mo.disconnect());
        } catch {}
      }
    }

    // ── 生态联动：活动唤醒 / 打盹 / 领衔交接 / 外部事件 notify ───────────────
    const faceToward = (from, to) => (!from || !to || to.x >= from.x ? 'right' : 'left');

    const isQS = (now = nowMs()) => dozing && !stageBusy() && !hasDozeTransition(now) && dAt > 0 && now - dAt >= qMs;
    const isHbPaused = (now = nowMs()) => isHostDetached() || parked || isDocHidden() || isHostSleeping() || isPpOpen() || (isWindowBlurred() && (dozing || !inTrans())) || (reducedMotion && !inTrans()) || (isQS(now) && !inTrans());
    const onHeartbeat = () => {
      if (disposed) return;
      const now = nowMs();
      if (isHbPaused(now)) { syncHeartbeat(now); if (isVramSleepState()) reclaimStageVram(); return; }
      tickIdx += 1; updateBalance(); ecoTick(now); stepCursorChase(now); renderAllFrames(now); syncHeartbeat(now);
    };
    function syncHeartbeat(now = nowMs()) {
      let targetMs = TICK;
      if (disposed || isHbPaused(now)) targetMs = 0;
      else if (dozing && !stageBusy() && !hasDozeTransition(now)) targetMs = DOZE_TICK;
      if (targetMs === 0 || dozing || reducedMotion) { clearTimeout(theaterTimer); theaterTimer = 0; }
      else if (!theaterTimer) scheduleTheater();
      if (isVramSleepState()) reclaimStageVram();
      if (targetMs === currentTickMs) return;
      if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
      currentTickMs = targetMs;
      if (targetMs > 0) { tickTimer = setInterval(onHeartbeat, targetMs); if (tickTimer && isFn(tickTimer.unref)) tickTimer.unref(); }
    }
    function wakeUp() {
      if (!dozing) return;
      dozing = false; dAt = 0; lastActivityAt = nowMs(); syncHeartbeat();
      activeMainActors().forEach((a, i) => {
        const go = () => { if (!dozing && actors[a.id] === a) startClip(a, a.kind === 'whale' ? 'whaleSpout' : 'stretch', a.kind === 'whale' ? 1200 : 1100); };
        if (!i) go(); else later(TICK * 2 * i, go);
      });
      renderAllFrames();
    }
    function markActivity() {
      if (!isAttrB()) wb = false;
      lastActivityAt = nowMs();
      if (dozing && !isHostSleeping() && !isWindowBlurred()) wakeUp(); else syncHeartbeat();
    }
    function startDoze(skipYawn) {
      if (dozing) return;
      dozing = true; dAt = nowMs();
      for (const a of activeMainActors()) { a.awakeUntil = a.typeWriteUntil = 0; if (a.overridePose && a.overridePose !== 'dangle') a.overrideUntil = 0; a.eyeScan = 0; }
      if (!skipYawn) {
        const prePose = isLateNight() ? 'nightSip' : 'yawn', preMs = isLateNight() ? 1800 : 1200;
        activeMainActors().forEach((a, idx) => {
          if (!idx) startClip(a, prePose, preMs); else later(400 * idx, () => { if (dozing) startClip(a, prePose, preMs); });
        });
      }
      const now = nowMs(); renderAllFrames(now); syncHeartbeat(now);
    }

    const bumpSeq = (p) => [['squash', 1, 2, -1, 0], [p, 2, -1, 1, -2], ['idle', 1, 1, -1, 0]];

    // 每拍生态检查：忙碌视为活动；空闲超时则打盹；检测自主散步遇障（撑跳越过 / 搭便车 / 礼貌转身）与伙伴碰撞
    const ecoTick = (now) => {
      if (stageBusy()) {
        lastActivityAt = now;
        if (dozing) wakeUp();
        return;
      }
      if (!dozing && now - lastActivityAt > (isLateNight() ? DOZE_AFTER_NIGHT_MS : DOZE_AFTER_MS)) {
        startDoze(false);
        return;
      }
      if (reducedMotion || dozing || now < duetUntil) return;

      const mains = activeMainActors();
      const freeG = (e) => !e.dragging && !e.ballisticActive && !e.stackedOn && !e.leap && e.y === 0;
      const isWalk = (a) => resolvePoseFor(a, now) === 'walk' && now < a.overrideUntil;
      for (let i = 0; i < mains.length; i++) {
        const a = mains[i];
        if (!freeG(a)) continue;
        const aW = isWalk(a);
        for (let j = i + 1; j < mains.length; j++) {
          const b = mains[j];
          if (!freeG(b)) continue;
          const enc = classifyPairEncounter({
            xA: a.x, yA: a.y, walkingA: aW, dirA: a.patrolDir,
            xB: b.x, yB: b.y, walkingB: isWalk(b), dirB: b.patrolDir,
            contactDist: 46, verticalTol: 22,
          });
          if (enc?.kind === 'bump' && canTriggerPair(`mainWalk:${a.id}:${b.id}`, now, 1200)) {
            a.x = clampActorX(a.x - enc.sign * 5);
            b.x = clampActorX(b.x + enc.sign * 5);
            a.faceDir = enc.sign > 0 ? 'right' : 'left';
            b.faceDir = enc.sign > 0 ? 'left' : 'right';
            a.sym = 'bang'; b.sym = 'spark';
            a.symUntil = b.symUntil = now + 850;
            a.overridePose = b.overridePose = 'idle';
            a.overrideUntil = b.overrideUntil = now + 440;
            playSeq(a, bumpSeq('wow'));
            playSeq(b, bumpSeq('tilt'));
            later(420, () => {
              if (disposed || stageBusy() || reducedMotion || dozing) return;
              startClip(a, 'walk', 2200, { patrolDir: -enc.sign });
              startClip(b, 'walk', 2200, { patrolDir: enc.sign });
            });
            recordInteraction('bump', `${a.id}-${b.id}`, now);
            return;
          }
          if (enc?.kind === 'passBy' && canTriggerPair(`mainPass:${a.id}:${b.id}`, now, 1500)) {
            triggerObstacleEncounter((enc.mover === 'A' ? a : b).id, (enc.mover === 'A' ? b : a).id);
            return;
          }
        }
      }

      // 场景 4 · 散步遇障（主宠与自由迷你蟹相遇时触发撑跳越过 / 自动搭便车 / 驻足眨眼转身）
      if (miniPileEnabled) {
        for (const a of mains) {
          if (!freeG(a)) continue;
          const aWalk = isWalk(a);
          for (const mc of miniCrabs) {
            if (!freeG(mc) || mc.act) continue;
            const d = entCx(mc) - entCx(a);
            if (abs(d) < 40 && canTriggerPair(`obs:${a.id}:${mc.id}`, now, 1600)) {
              if (aWalk && d * a.patrolDir > 0) { triggerObstacleEncounter(a.id, mc.id); return; }
              if (d * mc.dir < 0) { triggerObstacleEncounter(mc.id, a.id); return; }
            }
          }
        }
      }
    };

    // 原地整格小跳（减少动态 / 拖拽 / 叠叠乐 / 腾空时跳过，直接回调）
    const hop = (a, airPose, then) => {
      const now = nowMs();
      const partnerOnTop = Boolean(findDirectRider(a.id));
      if (reducedMotion || !actorFree(a, now) || partnerOnTop) {
        if (then) then();
        return;
      }
      playSeq(a, hopSteps(airPose), then);
    };

    // 扫视：转身 + 竖瞳偏向；up=true 时抬头
    const gaze = (a, dir, ms, up = false, sym = null) => {
      const now = nowMs();
      if (a.dragging || (a.overridePose === 'dangle' && now < a.overrideUntil)) return;
      startClip(a, 'gaze', ms, { face: dir === 'left' ? 'left' : 'right', param: up ? 1 : 0, sym: sym || undefined });
    };

    // 领衔位交接：新阵营下蹲小跳交换站位；落地后新阵营全员冒 spark、旧阵营点头，三蟹迎宾挥手
    const campHandoff = (prevCamp = null) => {
      const now = nowMs();
      if (now - lastHandoffAt < 700) return;
      lastHandoffAt = now;
      duetUntil = now + 1200;
      const workers = workingActors();
      const leader = workers[0] || null;
      if (!leader) {
        crabsWave();
        renderAllFrames();
        return;
      }
      const prevList = prevCamp ? campActors(prevCamp).filter((a) => !workers.includes(a)) : [];
      const old = prevList[0] || partnerActor();
      const hasOld = Boolean(old && old !== leader);
      const finish = () => {
        if (disposed) return;
        for (const w of workers) startClip(w, 'happy', 900, { sym: 'spark' });
        if (hasOld) startClip(old, 'lookNod', 1300, { face: faceToward(old, leader), param: 2 });
        crabsWave();
        renderAllFrames();
      };
      if (reducedMotion) {
        resetHomePositions(false);
        finish();
        return;
      }
      const jumpers = hasOld ? [...workers, old] : [...workers];
      let pending = jumpers.length;
      const done = () => {
        pending -= 1;
        if (pending === 0) finish();
      };
      for (const a of jumpers) hop(a, 'jiggle', done);
      later(TICK * 2, () => resetHomePositions(false));
    };

    const celebrateDone = () => {
      const mains = activeMainActors();
      if (!mains.length) {
        crabsWave();
        return;
      }
      const workers = workingActors();
      const workerSet = new Set(workers);
      const now = nowMs();
      for (const w of workers) {
        w.sym = 'heart';
        w.symUntil = now + 1500;
      }
      if (reducedMotion) {
        mains.forEach((a) =>
          startClip(
            a,
            workerSet.has(a) ? 'happy' : a.kind === 'whale' ? 'whaleSpout' : 'happy',
            900,
            workerSet.has(a) ? { sym: 'heart' } : {}
          )
        );
        return;
      }
      mains.forEach((a) => hop(a, 'jiggle'));
    };

    // ── 9 大 Slash 指令专属微剧场（2.4~2.8s，演完归零 0fps）──────────────────
    let lastVialWarnAt = 0;
    const SLASH_HANDLERS = {
      plan(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashPlan', 2600);
        for (const p of partners) {
          startClip(p, 'tilt', 1300, { rot: -8, sym: 'q', face: fP(p) });
          later(1350, () => { if (!disposed && actors[p.id] === p) startClip(p, 'lookNod', 1200, { face: fP(p), param: 2 }); });
        }
      },
      goal(workers, partners) {
        for (const w of workers) startClip(w, 'slashGoal', 2600);
        for (const p of partners) startClip(p, 'salute', 2400, { sym: 'spark' });
      },
      boost(workers, partners) {
        for (const w of workers) {
          startClip(w, 'slashBoost', 2600);
          if (!reducedMotion) { spawnChromaBurst(entCx(w), footYOf(w) - 18, 12, false); hop(w, 'slashBoost'); }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      teamwork(workers, partners) {
        for (const w of workers) startClip(w, 'slashTeam', 2800);
        for (const p of partners) startClip(p, 'salute', 2600, { sym: 'spark' });
        if (miniPileEnabled) {
          const mid = round(readStageWidth() * 0.45);
          miniCrabs.forEach((mc, idx) => {
            if (mc.act?.type === 'ride') return;
            const x0 = crabSafeX(mc.lastX), tx = crabSafeX(mid + (idx - 1) * 28);
            mc.act = {
              type: 'wave', start: tickIdx + 1,
              segs: [mkSeg(6, x0, tx, 'walk'), mkSeg(14, tx, tx, 'wave', { hop: true }), mkSeg(6, tx, x0, 'walk')],
            };
          });
        }
      },
      browser(workers, partners) {
        for (const w of workers) {
          const startX = w.x, dir = startX > readStageWidth() * 0.5 ? -1 : 1;
          startClip(w, 'slashBrowser', 2600, { mirror: dir < 0 });
          if (!reducedMotion && !w.stackedOn && !w.dragging) {
            w.x = clampActorX(startX + dir * 28);
            later(2200, () => { if (!disposed && actors[w.id] === w && !w.dragging && !w.stackedOn) resetHomePositions(true); });
          }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      compact() {
        for (const a of activeMainActors()) startClip(a, 'slashCompact', 2800, a.kind === 'cat' || a.kind === 'whale' ? { mirror: true } : {});
      },
      schedule(workers, partners, fP) {
        scheduleWatchUntil = getWallNow() + 18e5;
        renderHabitatProp(true);
        for (const w of workers) startClip(w, 'slashSchedule', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2200, { face: fP(p), param: 3 });
      },
      'grill-me'(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashGrill', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2400, { face: fP(p), param: 4 });
      },
      learn() {
        for (const a of activeMainActors()) startClip(a, a.kind === 'cat' || a.kind === 'dragon' ? 'slashLearnBook' : 'slashLearnBulb', 2600);
      },
    };
    const runSlashTheater = (rawCmd) => {
      const cmd = String(rawCmd || '').replace(/^\/+/, '').trim().toLowerCase();
      const norm = cmd === 'swarm' ? 'teamwork' : cmd;
      const fn = cmd && !disposed && hasOwn(SLASH_HANDLERS, norm) ? SLASH_HANDLERS[norm] : null;
      if (!fn) return false;
      const now = nowMs();
      const workers = workingActors();
      const leader = workers[0] || null;
      const partners = activeMainActors().filter((a) => !workers.includes(a));
      duetUntil = now + 2900;
      fn(workers, partners, (p) => faceToward(p, leader));
      recordInteraction('slash:' + norm, leader ? leader.id : 'minis', now);
      return true;
    };

    const NOTIFY = {
      activity() {},
      'slash-cmd'(p) { if (!runSlashTheater(p?.cmd)) NOTIFY.send(); },
      'effort-tier'(p) {
        const tier = String(p?.tier || '').toLowerCase();
        if (tier !== 'high' && tier !== 'xhigh') return;
        const workers = workingActors();
        if (!workers.length) return;
        for (const w of workers) {
          startClip(w, 'slashBoost', 2200, { sym: 'spark' });
          if (!reducedMotion) spawnChromaBurst(entCx(w), footYOf(w) - 16, 6, true);
        }
        recordInteraction('effort-tier:' + tier, workers[0].id, nowMs());
      },
      'vial-high'() {
        const wallNow = Date.now(), mains = activeMainActors();
        if (wallNow - lastVialWarnAt < 600000 || !mains.length) return;
        lastVialWarnAt = wallNow;
        const leftPet = mains.reduce((best, cur) => (cur.x < best.x ? cur : best), mains[0]);
        if (leftPet.dragging || leftPet.stackedOn) return;
        const origX = leftPet.x;
        if (!reducedMotion) leftPet.x = clampActorX(16);
        startClip(leftPet, 'worry', 2200, { face: 'left', mirror: true, sym: 'sweat' });
        if (isPlayFull()) {
          showChibiBubble(leftPet, '上下文快满啦，右键我可以一键 /compact 哦~', 'say', 3400);
        }
        recordInteraction('vial-high', leftPet.id, nowMs());
        later(2300, () => {
          if (!disposed && actors[leftPet.id] === leftPet && !leftPet.dragging && !leftPet.stackedOn) {
            leftPet.x = clampActorX(origX); resetHomePositions(true); renderAllFrames();
          }
        });
      },
      'aura-complete'() {
        const now = nowMs(), mains = activeMainActors();
        if (!mains.length) { crabsWave(); recordInteraction('aura-complete', 'minis', now); return; }
        duetUntil = now + 2200;
        const cat = mains.find((a) => a.kind === 'cat'), clawd = mains.find((a) => a.kind === 'clawd');
        for (const a of mains) {
          if (a.kind === 'dragon') startClip(a, 'dragonFlame', 2000, { sym: 'spark' });
          else if (a.kind === 'whale') startClip(a, 'whaleSpout', 2000, { sym: 'heart' });
          else if (a.kind === 'cat') startClip(a, 'happy', 2000, { face: clawd ? faceToward(a, clawd) : 'left', sym: 'spark' });
          else startClip(a, 'happy', 2000, { face: cat ? faceToward(a, cat) : 'right', sym: 'heart' });
        }
        if (!reducedMotion) mains.forEach((a) => hop(a, 'happy'));
        recordInteraction('aura-complete', mains.length > 2 ? 'multi' : 'clawd-cat', now);
      },
      campSwitch() {
        campHandoff();
        if (isPlayFull()) {
          const w = workingActors()[0];
          const p = w && CHIBI_PERSONAS[w.kind];
          if (p && p.greet) showChibiBubble(w, p.greet, 'say', 2400);
        }
      },
      'model-shift'() { chromaGates.tuned = true; for (const w of workingActors()) gaze(w, 'left', 800, true, 'spark'); },
      'vial-opened'() { chromaGates.tuned = true; activeMainActors().forEach((a) => gaze(a, 'left', 820, false, 'spark')); },
      'code-copied'() {
        chromaGates.forged = true; const now = nowMs();
        for (const w of workingActors()) { w.nodY = PX; w.nodUntil = now + 180; w.sym = 'note'; w.symUntil = now + 850; }
        if (isPlayFull() && now - lastCodeCopyBubbleAt > 15000) {
          lastCodeCopyBubbleAt = now;
          const lead = workingActors()[0] || activeMainActors()[0];
          if (lead) {
            triggerChibiAnim(lead, 'jelly');
            showChibiBubble(lead, '复制好啦，祝你一把跑通 ✦', 'say', 2200);
          }
        }
      },
      'files-changed'() { chromaGates.forged = true; for (const w of workingActors()) startClip(w, 'salute', 780, { sym: 'spark' }); },
      complete() { chromaGates.forged = true; celebrateDone(); },
      orchestrator(p) { orchestrator = !!p.on; if (orchestrator) activeMainActors().forEach((a) => gaze(a, 'left', 900, true, 'spark')); },
      streamDone(p) {
        if (p.error) {
          activeMainActors().forEach((a) => startClip(a, 'worry', 1500, { sym: 'sweat' }));
          if (isPlayFull()) {
            const lead = workingActors()[0] || activeMainActors()[0];
            if (lead) showChibiBubble(lead, '哎呀好像报错了，别慌我们一起修！', 'say', 2800);
          }
          return;
        }
        chromaGates.forged = true; celebrateDone();
        if (isPlayFull()) {
          const mains = activeMainActors();
          mains.forEach((a) => addBondXp(a, 2, true));
          const lead = workingActors()[0] || mains[0];
          if (lead) {
            // 顺带检测 5h 配额是否偏低（10 分钟冷却防打扰）
            let lowQuotaPct = null;
            try {
              const m = win?.__agPrismMetricsLast;
              if (m && typeof m.values === 'function') {
                for (const rec of m.values()) {
                  const pct = Number(rec?.snap?.quota?.fiveHourRemainingPct ?? rec?.snap?.quota?.remainingPct);
                  if (isFin(pct) && pct >= 0 && pct <= 15) { lowQuotaPct = round(pct); break; }
                }
              }
            } catch {}
            const nowWall = Date.now();
            if (lowQuotaPct !== null && nowWall - lastQuotaAlertAt > 600000) {
              lastQuotaAlertAt = nowWall;
              showChibiBubble(lead, `5h 配额仅剩 ${lowQuotaPct}% 啦，注意省着用哦~`, 'say', 3200);
            } else {
              const doneMsg = lead.kind === 'doubao' ? '最权威的结果已经出炉，请验收！' : '写完啦，快来看看效果~';
              showChibiBubble(lead, doneMsg, 'say', 2400);
            }
          }
        }
      },
      ripple(p) {
        const x = Number(p.x);
        if (!isFin(x)) return;
        for (const a of activeMainActors()) {
          const dir = x < a.x + 48 ? 'left' : 'right';
          gaze(a, dir, 700);
          if (a.kind === 'cat' || a.kind === 'dragon') { a.forceTwitchStart = tickIdx; a.forceTwitchSide = dir === 'left' ? 'L' : 'R'; }
        }
      },
      send() {
        const workers = workingActors(), leader = workers[0] || null;
        if (!leader) { crabsWave(); return; }
        for (const w of workers) startClip(w, 'salute', 900, { sym: 'spark' });
        for (const p of activeMainActors()) if (!workers.includes(p)) startClip(p, 'lookNod', 1200, { face: faceToward(p, leader), param: 2 });
      },
      'host-sleep'(p) { hostSleep = !!(p?.sleep); syncVis(); },
      'roof-land'() {
        if (reducedMotion || dozing || yieldMode === 'peek' || isVramSleepState()) return;
        for (const a of activeMainActors()) if (!a.dragging && !a.seq) startClip(a, 'squash', 240);
      },
    };
    const syncVis = () => { syncHeartbeat(); if (isVramSleepState()) reclaimStageVram(); else if (!isWindowBlurred()) renderAllFrames(); };
    const handleNotify = (event, payload) => {
      if (disposed) return;
      const fn = hasOwn(NOTIFY, event) ? NOTIFY[event] : null;
      if (!fn) return;
      const pl = payload && typeof payload === 'object' ? payload : {};
      if (event === 'host-sleep' || event === 'roof-land') {
        fn(pl);
        if (event === 'roof-land' && !reducedMotion && !dozing && yieldMode !== 'peek' && !isVramSleepState()) renderAllFrames();
        return;
      }
      const wasDozing = dozing; markActivity();
      if (event === 'activity') { if (wasDozing) renderAllFrames(); return; }
      fn(pl); renderAllFrames();
    };
    const onApproach = () => { if (yieldMode !== 'peek' && (dozing || nowMs() - lastActivityAt >= 1000)) markActivity(); };
    if (isFn(hostEl.addEventListener)) {
      hostEl.addEventListener('pointerenter', onApproach, { passive: true });
      hostEl.addEventListener('pointermove', onApproach, { passive: true });
      cleanups.push(() => { hostEl.removeEventListener('pointerenter', onApproach); hostEl.removeEventListener('pointermove', onApproach); });
    }
    const onVisibilityChange = () => { if (!disposed) syncVis(); };
    if (doc && isFn(doc.addEventListener)) {
      doc.addEventListener('visibilitychange', onVisibilityChange);
      cleanups.push(() => { doc.removeEventListener('visibilitychange', onVisibilityChange); });
    }
    const mountOntoStack = (riderId, holderId) => {
      const rider = getEnt(riderId), holder = getEnt(holderId);
      if (!rider || !holder || rider.id === holder.id || (!miniPileEnabled && (isMiniEnt(rider) || isMiniEnt(holder)))) return false;
      const top = getStackTop(holder.id);
      if (!top || getTowerMembers(top.id).includes(rider.id) || getTowerMembers(top.id).length + getTowerMembers(rider.id).length > maxTowerDepthAllowed()) return false;
      if (rider.stackedOn) detachWithGravitySettle(rider.id);
      rider.flying += 1; rider.ballisticActive = false; rider.leap = null;
      if (isMiniEnt(rider)) rider.act = null;
      rider.stackedOn = top.id; rider.y = rider.vx = rider.vy = rider.rot = rider.perchUntil = 0;
      if (!isMiniEnt(rider)) { rider.seq = null; startClip(rider, 'happy', 900, { sym: 'heart' }); }
      syncStack(); renderAllFrames(); return true;
    };

    const setOptA = (el, k, on, v) => (on ? el?.setAttribute?.(k, v) : el?.removeAttribute?.(k));
    const syncPeekInteractivity = () => {
      const isPeek = yieldMode === 'peek';
      if (hostEl) {
        setOptA(hostEl, 'data-ag-mascot-peek', isPeek, '1');
        if (hostEl.style) { hostEl.style.pointerEvents = isPeek ? 'none' : ''; hostEl.style.zIndex = isPeek ? '8' : ''; }
      }
      if (isPeek) dragReleaseHooks.forEach((fn) => { try { fn(); } catch {} });
      for (const a of activeMainActors()) {
        if (!a?.el) continue;
        if (isPeek && !a.dragging) { a.seq = a.overridePose = null; a.overrideUntil = 0; }
        a.el.setAttribute?.('tabindex', '-1');
        setOptA(a.el, 'aria-hidden', isPeek, 'true');
        if (a.el.style) a.el.style.pointerEvents = isPeek ? 'none' : '';
        applyActorTransform(a, nowMs());
      }
      if (miniGroupEl?.style) miniGroupEl.style.pointerEvents = isPeek ? 'none' : '';
      for (const mc of miniCrabs) {
        if (!mc?.el) continue;
        if (mc.el.style) mc.el.style.pointerEvents = isPeek ? 'none' : 'auto';
        const mz = miniZ(mc);
        if (mc.lastDomZ !== mz) {
          mc.lastDomZ = mz;
          if (mc.el.style) mc.el.style.zIndex = mz;
        }
      }
    };

    syncPeekInteractivity();
    renderAllFrames();
    syncHeartbeat();

    const stVec = () => [popoverRightWidth, camp, streaming, streamTier, hasError, yieldMode, leapOffsetY, miniPileEnabled, quadEnabled, orchestrator, reducedMotion, mascotSpec, leftReserveWidth, rightReserveWidth];
    return {
      setState(next = {}) {
        const prev = stVec();
        const { camp: c, streaming: st, streamTier: tr, hasError: er, yieldMode: ym, leapOffsetY: ly, popoverRightWidth: pw, leftReserveWidth: lw, rightReserveWidth: rw, orchestrator: or, reducedMotion: rm, mascot: ms, quadEnabled: qe, miniPileEnabled: mp } = next;
        if (c !== undefined) camp = normalizeCamp(c);
        if (st !== undefined) streaming = !!st;
        if (tr !== undefined) streamTier = Number(tr || 2);
        if (er !== undefined) hasError = !!er;
        if (ym !== undefined) yieldMode = ym || 'none';
        if (ly !== undefined) leapOffsetY = Number(ly || 0);
        if (pw !== undefined) popoverRightWidth = nR(pw);
        if (lw !== undefined) leftReserveWidth = nR(lw);
        if (rw !== undefined) rightReserveWidth = nR(rw);
        if (or !== undefined) orchestrator = !!or;
        if (rm !== undefined) {
          reducedMotion = resolveRm(rm);
          if (reducedMotion && !prev[10]) freezeMotion();
          else if (!reducedMotion && prev[10]) lastActivityAt = nowMs();
        }
        let nextRoster = { ...roster }, rosterFromSpec = false;
        if (ms !== undefined) {
          const parsed = parseMascotSpec(ms);
          if (parsed) { nextRoster = parsed; rosterFromSpec = true; }
        }
        if (!rosterFromSpec) {
          if (qe !== undefined) {
            if (qe) {
              if (!nextRoster.c && !nextRoster.k && !nextRoster.d && !nextRoster.w) nextRoster.c = nextRoster.k = 1;
              nextRoster.d = nextRoster.w = 1;
            } else {
              nextRoster.d = nextRoster.w = 0;
              if (!nextRoster.c && !nextRoster.k) nextRoster.c = nextRoster.k = 1;
            }
          }
          if (mp !== undefined) nextRoster.minis = !!mp;
        }
        roster = nextRoster; mascotSpec = encodeMascotSpec(nextRoster);
        quadEnabled = nextRoster.d > 0 || nextRoster.w > 0 || nextRoster.b > 0; miniPileEnabled = false;
        const cur = stVec();
        if (cur.every((v, i) => v === prev[i])) return;
        if (mascotSpec !== prev[11] || quadEnabled !== prev[8]) {
          if (syncRosterActors()) { resetHomePositions(false); syncPeekInteractivity(); }
        } else if (miniPileEnabled !== prev[7]) {
          syncMiniDom(true);
          syncPeekInteractivity();
        }
        const rChg = leftReserveWidth !== prev[12] || rightReserveWidth !== prev[13];
        if (camp !== prev[1]) {
          markActivity(); campHandoff(prev[1]);
          if (isPlayFull()) {
            const w = workingActors()[0];
            const p = w && CHIBI_PERSONAS[w.kind];
            if (p && p.greet) showChibiBubble(w, p.greet, 'say', 2400);
          }
          if (nowMs() - lastHandoffAt > 50) resetHomePositions(popoverRightWidth !== prev[0] || rChg);
        } else if (popoverRightWidth !== prev[0] || miniPileEnabled !== prev[7]) {
          resetHomePositions(popoverRightWidth !== prev[0]);
        } else if (rChg) {
          const { minAx, maxAx } = actorBoundsX();
          for (const a of activeMainActors()) if (!a.dragging && !a.stackedOn && (a.x < minAx || a.x > maxAx)) { a.x = clampActorX(a.x); a.sideEdgeSnap = false; a.sidePushOriginX = null; }
          clampMinis();
          enforceGroundSeparation();
        }
        if (yieldMode !== prev[5] || leapOffsetY !== prev[6]) syncPeekInteractivity();
        if ((streaming || hasError) && dozing && !isHostSleeping() && !isWindowBlurred()) { dozing = false; dAt = 0; lastActivityAt = nowMs(); }
        if (reducedMotion !== prev[10] || streaming !== prev[2] || hasError !== prev[4] || yieldMode !== prev[5] || orchestrator !== prev[9] || mascotSpec !== prev[11]) syncHeartbeat();
        renderAllFrames();
      },
      notify: handleNotify,
      stackOnto: mountOntoStack,
      pullFromStack(id, mode = 'settle') {
        const ent = getEnt(id);
        if (!ent) return false;
        if (mode === 'sideHop') return dismountRidersSideHop(ent.id);
        const origCx = entCx(ent);
        detachWithGravitySettle(ent.id); rstEnt(ent); ent.y = 0;
        setCx(ent, origCx - 64); enforceGroundSeparation(); renderAllFrames(); return true;
      },
      triggerObstacle: triggerObstacleEncounter,
      triggerDemo(kind) {
        const now = nowMs(), leader = leaderActor(), partner = partnerActor();
        inspectState = null;
        const stageObs = (mode) => {
          if (!leader || !partner || leader === partner) return;
          partner.stackedOn = leader.stackedOn = null;
          partner.y = leader.y = 0;
          const mid = round((clampActorX(9999) + 16) * 0.48);
          partner.x = clampActorX(mid);
          leader.x = clampActorX(mid - 50);
          triggerObstacleEncounter(leader.id, partner.id, mode);
        };
        const DEMO = {
          doze: () => startDoze(true),
          wake: markActivity,
          theater: () => { markActivity(); runDuet(pickDuet()); },
          campSwitch: () => {
            markActivity();
            const prevC = camp;
            const presentCamps = ['claude', 'gemini', 'gpt', 'deepseek', 'doubao'].filter((c) => campActors(c).length > 0);
            const order = presentCamps.length >= 2 ? presentCamps : quadEnabled ? ['claude', 'gemini', 'gpt', 'deepseek', 'doubao'] : ['claude', 'gemini'];
            camp = order[(order.indexOf(camp) + 1) % order.length];
            lastHandoffAt = 0;
            campHandoff(prevC);
          },
          streamDone: () => { markActivity(); NOTIFY.streamDone({ error: false }); },
          crabRide: () => { markActivity(); miniPileEnabled = true; roster.minis = true; mascotSpec = encodeMascotSpec(roster); syncMiniDom(true); resetHomePositions(false); runCrabRide(true); },
          bump: () => {
            markActivity();
            const mains = activeMainActors();
            const c = actors.clawd || mains[0];
            const k = (actors.cat && actors.cat !== c ? actors.cat : mains.find((a) => a !== c)) || null;
            if (!c || !k) return;
            const mid = round((clampActorX(9999) + 16) * 0.46);
            c.stackedOn = k.stackedOn = null; c.y = k.y = 0;
            c.x = clampActorX(mid - 20); k.x = clampActorX(mid + 20);
            c.sym = 'bang'; k.sym = 'spark'; c.symUntil = k.symUntil = now + 900;
            playSeq(c, bumpSeq('wow')); playSeq(k, bumpSeq('tilt'));
            recordInteraction('bump', `${c.id}-${k.id}`, now);
          },
          passBy: () => { markActivity(); stageObs('leapfrog'); },
          leapfrog: () => stageObs('leapfrog'),
          autoPerch: () => stageObs('autoPerch'),
          greetTurn: () => stageObs('greetTurn'),
          stack: () => {
            if (partner && leader && partner !== leader) mountOntoStack(partner.id, leader.id);
            else if (miniPileEnabled && miniCrabs.length >= 2) mountOntoStack(miniCrabs[1].id, miniCrabs[0].id);
          },
          unstack: () => {
            for (const e of allActiveEnts()) { e.stackedOn = null; e.perchUntil = 0; rstEnt(e); e.y = 0; }
            resetHomePositions(true);
          },
          toss: () => {
            if (!leader) return;
            dismountRidersSideHop(leader.id);
            if (leader.stackedOn) detachWithGravitySettle(leader.id);
            leader.y = -48;
            startBallistic(leader, -3.5, -7.8);
          },
          poke: () => { if (leader) triggerPoke(leader, false); },
          feedDonut: () => { if (leader) feedActor(leader, 'donut'); },
          feedCoffee: () => { if (leader) feedActor(leader, 'coffee'); },
          vialHigh: () => { lastVialWarnAt = 0; NOTIFY['vial-high']({}); },
          auraComplete: () => NOTIFY['aura-complete']({}),
          effortHigh: () => NOTIFY['effort-tier']({ tier: 'xhigh' }),
          banter: () => { markActivity(); triggerChibiBanter(true); },
          openMenu: () => { markActivity(); const a = activeMainActors()[0]; if (a) openChibiMenu(a); },
          closeMenu: () => closeChibiMenu(),
          overload: () => {
            markActivity();
            const a = activeMainActors()[0];
            if (!a) return;
            const p = CHIBI_PERSONAS[a.kind];
            a._overloadUntil = nowMs() + 2600;
            triggerChibiAnim(a, 'spin');
            if (p) showChibiBubble(a, p.overload || '呜哇——好感过载啦！！', 'say', 3000);
            startClip(a, 'happy', 2600, { sym: 'heart' });
          },
        };
        if (hasOwn(DEMO, kind)) DEMO[kind]();
        else if (typeof kind === 'string' && /^(?:slash:|\/)/.test(kind)) { markActivity(); runSlashTheater(kind.replace(/^(?:slash:|\/)/, '')); }
        else if (leader) {
          const mapped = { fire: 'onFire', cheer: 'cheerSticks', rickroll: 'rickroll', siren: 'siren' }[kind] || kind;
          if (['onFire', 'siren', 'spinHop'].includes(mapped)) dismountRidersSideHop(leader.id);
          startClip(leader, mapped, 3800);
          if (partner && partner !== leader && ['onFire', 'cheerSticks', 'rickroll', 'siren'].includes(mapped)) {
            startClip(partner, mapped === 'cheerSticks' ? 'cheerSticks' : 'wow', 3600, { sym: mapped === 'siren' ? 'sweat' : 'spark' });
          }
        }
        renderAllFrames(now);
      },
      inspectPose(opts = null) {
        if (!opts || opts.active === false) {
          inspectState = null;
          syncHeartbeat();
          renderAllFrames();
          return null;
        }
        inspectState = {
          pose: opts.pose || 'idle',
          tick: isFin(opts.tick) ? max(0, floor(opts.tick)) : tickIdx,
          mirror: !!opts.mirror,
          sqW: round(Number(opts.sqW || 0)),
          sqH: round(Number(opts.sqH || 0)),
          ruler: !!opts.ruler,
          sym: opts.sym || null,
        };
        tickIdx = inspectState.tick;
        renderAllFrames();
        return { ...inspectState };
      },
      stepTick(delta = 1) {
        const d = round(Number(delta || 1));
        tickIdx = max(0, tickIdx + d);
        if (inspectState) inspectState.tick = tickIdx;
        renderAllFrames();
        return tickIdx;
      },
      listPoses() {
        return ALL_POSE_KEYS.slice();
      },
      poke(id = 'cat') {
        const target = actors[id] || activeMainActors()[0] || null;
        if (target) triggerPoke(target, false);
      },
      feed(id = 'cat', item = 'donut') {
        const target = actors[id] || activeMainActors()[0] || null;
        return target ? feedActor(target, item) : false;
      },
      setHabitatPreview(mode = 'auto') {
        habitatPreview = mode === 'auto' || HABITAT_MODES.includes(mode) ? mode : 'auto';
        renderHabitatProp(true);
        if (canDrawNow()) renderAllFrames();
        return resolveHabitatMode();
      },
      onUserType(text = '') {
        const now = nowMs(); markActivity();
        const workers = workingActors(); if (!workers.length) return;
        const mains = activeMainActors();
        const s = typeof text === 'string' ? text : '', tail = (s.length > 16 ? s.slice(-16) : s).trimEnd().slice(-4);
        const isQ = /[?？]$/.test(tail);
        if (isQ || /[!！]$/.test(tail)) {
          for (const a of mains) a.typeWriteUntil = 0;
          for (const w of workers) { startClip(w, isQ ? 'tilt' : 'wow', isQ ? 750 : 700, isQ ? { rot: -9, sym: 'q' } : { sym: 'bang' }); applyActorTransform(w, now); }
        } else {
          const sc = mains.find((a) => a.kind === 'clawd') || workers[0];
          if (sc && !sc.dragging && !sc.stackedOn) {
            if (sc.overridePose === 'write' && now < sc.overrideUntil) {
              sc.overrideUntil = now + 1200;
              if (sc.sym === 'note') sc.symUntil = now + 1200;
            } else { sc.typeWriteUntil = now + 1200; sc.typeWriteTick = tickIdx; }
          }
          for (const w of workers) { w.nodY = PX; w.nodUntil = now + 140; w.eyeScan = 0; }
          clearTimeout(pauseTimer);
          pauseTimer = setTimeout(() => {
            if (disposed) return;
            for (const w of workingActors()) w.eyeScan = tickIdx % 2 ? -1 : 1;
            schedTypeRender();
            later(500, () => { for (const w of activeMainActors()) w.eyeScan = 0; });
          }, 450);
        }
        schedTypeRender();
      },
      setRimLight(n = null) {
        if (disposed) return;
        const on = Boolean(n?.active && Number(n.strength) > 0.015), x = on ? Number(n.localX) || 0 : -9999;
        const s = on ? max(0, min(1, Number(n.strength) || 0)) : 0, t = on && RIM_PALS[n.toneKey] ? n.toneKey : 'default', d = on ? n.dark !== false : true;
        const sig = on ? `1|${round(x / 24)}|${round(s * 6)}|${t}|${d ? 1 : 0}` : '0';
        if (sig === rimSig) return;
        const mains = activeMainActors(), prevQ = mains.map((a) => evalRimQ(a).join(','));
        const prevT = rim.t, prevD = rim.d;
        rimSig = sig; rim.on = on; rim.x = x; rim.s = s; rim.t = t; rim.d = d;
        const changed = mains.some((a, i) => {
          const nq = evalRimQ(a);
          return `${nq[0]},${nq[1]}` !== prevQ[i] || (nq[0] > 0 && (t !== prevT || d !== prevD));
        });
        if (!changed || !canDrawNow()) return;
        renderAllFrames();
      },
      getLayoutSnapshot() {
        const now = nowMs(), habMode = resolveHabitatMode(), habLight = evalActorHabLight(actors.clawd || activeMainActors()[0] || null, habMode);
        return {
          camp, mascot: mascotSpec, roster: { ...roster }, miniPileEnabled, quadEnabled, reducedMotion, yieldMode, dozing, orchestrator,
          leftReserveWidth, rightReserveWidth,
          rimLight: { active: rim.on, strength: round(rim.s * 100) / 100, toneKey: rim.t },
          habitat: { mode: habMode, lightKind: HABITAT_LIGHT_KIND[habMode] || null, poolSize: HABITAT_MODES.length, clawdLightStrength: habLight.strength, scheduleActive: getWallNow() < scheduleWatchUntil },
          towers: listAllTowers(),
          chromaResonance: { active: prismaticCoat, tuned: chromaGates.tuned, forged: chromaGates.forged, sparkCount: chromaSparks.length },
          perf: { timerIntervalMs: currentTickMs, timerPaused: isHostDetached() || parked || isWindowBlurred() || isHostSleeping() || currentTickMs === 0, quietPaused: isQS(), vramReclaimed, ...perfStats },
          lastInteraction: { ...lastInteraction },
          minis: miniCrabs.map((mc) => ({ id: mc.id, act: mc.act && tickIdx >= mc.act.start ? mc.act.type : null, x: round(mc.lastX), y: round(mc.stackedOn ? footYOf(mc) : mc.y || 0), worldCx: round(entCx(mc)), dir: mc.dir, stackedOn: mc.stackedOn, leap: !!mc.leap })),
          actors: activeMainIds().map((id) => {
            const a = actors[id], rect = a.el ? a.el.getBoundingClientRect() : null, fx = a.lastFx || {};
            return {
              id, x: a.x, y: a.y, footY: round(footYOf(a)), worldCx: round(entCx(a)),
              pose: resolvePoseFor(a, now), sym: a.sym && now < a.symUntil ? a.sym : null, rot: effectiveRot(a, now),
              pokeCount: a.pokeCount, stackedOn: a.stackedOn, leap: !!a.leap,
              rect: rect ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom } : null,
              squash: a.lastSq ? { ...a.lastSq } : { w: 0, h: 0 }, blinkStage: fx.blinkStage || null, breath: !!fx.breath,
              earTwitch: fx.earTwitch || null, clawSnap: fx.clawSnap || null, glance: fx.glance || 0, tick: tickIdx,
              renderCache: { poseKey: a.lastRender.poseKey, frameIdx: a.lastRender.frameIdx, flip: a.lastRender.flip, tintState: a.lastRender.tintState, lastX: a.lastDomX, lastY: a.lastDomY, lastRot: a.lastRender.lastRot },
            };
          }),
        };
      },
      getDebugState() { const snap = this.getLayoutSnapshot(); return { ...snap, habitat: { ...snap.habitat, preview: habitatPreview } }; },
      park(on = true) { if (!disposed) { parked = !!on; syncVis(); } },
      resume() { if (!disposed) { parked = false; syncHeartbeat(); if (canDrawNow()) renderAllFrames(); } },
      syncPowerState: syncPwr, getHopBridge: getHopApi, destroy() { this.dispose(); },
      dispose() {
        disposed = true; rim.on = false; rim.s = 0; rimSig = '0';
        try { getHopApi()?.cancelForStage?.(hostEl); } catch {}
        const liveMains = activeMainActors();
        for (const e of [...liveMains, ...miniCrabs]) if (e) { e.dragging = e.ballisticActive = false; e.rot = 0; }
        syncMascotDragRootAttr();
        if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
        currentTickMs = 0;
        for (const id of [dragRafId, typeRaf, resizeRaf]) if (id && cAF) try { cAF(id); } catch {}
        dragRafId = typeRaf = resizeRaf = 0; dragRafPending = false;
        clearTimeout(pauseTimer); clearTimeout(theaterTimer);
        pendingTimers.forEach((t) => clearTimeout(t)); pendingTimers.clear();
        try { reducedMq?.removeEventListener?.('change', onReducedChange) ?? reducedMq?.removeListener?.(onReducedChange); } catch {}
        pairCooldowns.clear();
        try { reclaimStageVram(); zeroCv(fxCanvas, 1); for (const e of [...liveMains, ...miniCrabs]) if (e) { e._ctx = null; zeroCv(e.canvas, 1); } } catch {}
        cleanups.forEach((fn) => fn());
        for (const n of [miniGroupEl, ...liveMains.map((a) => a.el), fxCanvas, habitatEl]) rmNode(n);
        releaseHabitatStyle(doc, habStyleTok);
      },
    };
  }

  const mascotArt = {
    source: 'ch10-rig', PALETTES, MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, buildClipLayers, drawLayerSet,
    CHIBI_SPRITE_URIS, getChibiSpriteImage, CHIBI_PERSONAS,
    drawMainActor(ctx, kind, poseKey, tickIdx, oxGrid, oyGrid, pxSize, opts = {}) {
      if (!ctx) return 0;
      const layers = buildClipLayers(kind, poseKey, tickIdx, opts);
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[kind] || PALETTES.clawd, layers);
      return layers.length;
    },
    drawMiniCrab(ctx, id, frameKey, oxGrid, oyGrid, pxSize) {
      if (!ctx) return 0;
      const spr = frameKey && MINI_ANIM_FRAMES[id]?.[frameKey] ? MINI_ANIM_FRAMES[id][frameKey] : MINI_SPRITES[id];
      if (!spr) return 0;
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[id] || PALETTES.cowboy, [spr]);
      return 1;
    },
  };

  return {
    PX, TICK, DOZE_TICK, OFFICIAL_OPEN_REF, PALETTES, CLAWD_PARTS, CAT_PARTS, DRAGON_PARTS, WHALE_PARTS,
    MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, mascotArt, MASCOT_SPECIES_ORDER, MASCOT_MAX_PER_SPECIES, MASCOT_MAX_TOTAL,
    HABITAT_MODES, HABITAT_LIGHT_KIND, HABITAT_LIGHT_STYLE_ID, HABITAT_LIGHT_CSS, resolveHabitatModeForTime,
    parseMascotSpec, encodeMascotSpec, normalizeMascotValue, isValidMascotValue, resolveClawdStandGrid,
    drawLayerSet, renderPixelLayers, buildClipLayers, classifyPairEncounter, stepMiniCrabCorridor,
    evalChromaColorAt, resolveGroundSeparation, chooseObstacleAction, mountDualMascotStage, dispose: disposeHabitatStyle,
  };
});
