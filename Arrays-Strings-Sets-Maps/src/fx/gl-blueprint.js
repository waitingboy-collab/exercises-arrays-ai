/* ---------- WebGL „Чертеж“ (Blueprint) [from variant-A-blueprint__rado-skills__webgl.js] ----------
   • Мрежата си остава в CSS, за да се превърта гладко заедно със страницата.
   • WebGL е прозрачен слой отгоре: едва видими контури като траектории на CNC
     инструмент, лупа с мерник около мишката и червена мастилена следа.
     Без мишка (телефон) химикалът сам слага отметки, кръгчета и подчертавания.
   • Ключът „Червен химикал“ (body.pen-off) спира и мастилото.
   • Рисува се рядко, когато нищо не се движи, и изобщо не по време на скрол без мастило.
   Lab changes: RadoFX.register lifecycle, every listener on one AbortController,
   ~30 fps cap while active, unmount() loses the context and removes the canvas. */
(function(){
  'use strict';
  var FX = window.RadoFX = window.RadoFX || { variants:{}, glCount:0, register:function(n, v){ this.variants[n] = v; } };
  var live = null;

  function mount(){
    if (live) return live.cv;
    var root = document.documentElement, body = document.body;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
    var ac = new AbortController();
    function on(t, type, fn, opts){ opts = opts || {}; opts.signal = ac.signal; t.addEventListener(type, fn, opts); }

    var cv = document.createElement('canvas');
    cv.id = 'gl-paper'; cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
    body.insertBefore(cv, body.firstChild);
    var gl = cv.getContext('webgl', { antialias:false, alpha:true, premultipliedAlpha:true, powerPreference:'low-power' });
    if (!gl){ cv.remove(); return null; }
    FX.glCount++;
    var dead = false;
    function bail(){ dead = true; ac.abort(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); FX.glCount--; return null; }
    var deriv = gl.getExtension('OES_standard_derivatives');

    var MAXP = 48, LIFE = 1.9;
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
    deriv ? '#extension GL_OES_standard_derivatives : enable\n#define HAS_D 1' : '',
    'precision highp float;',
    'uniform vec2 uRes; uniform float uDpr; uniform float uTime; uniform float uScroll;',
    'uniform vec2 uMouse; uniform vec2 uLight; uniform float uCross; uniform float uR; uniform vec3 uSq; uniform vec2 uLdir; uniform float uLens; uniform float uPen; uniform float uLife;',
    'uniform int uCount; uniform vec4 uPts[' + MAXP + '];',
    'const vec3 PAPER = vec3(.953,.961,.957);',
    'const vec3 MACHINE = vec3(.267,.345,.478);',
    'const vec3 PEN = vec3(.784,.137,.173);',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }',
    'float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<3;i++){ v+=a*noise(p); p=p*2.02+11.3; a*=.5; } return v; }',
    'float gridLine(vec2 c, float step, float w, float px){',
    '  vec2 d = abs(mod(c + .5*step, step) - .5*step);',
    '  vec2 l = 1. - smoothstep(.5*w - .5*px, .5*w + .5*px, d);',
    '  return max(l.x, l.y); }',
    'float seg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.); return length(pa-ba*h); }',
    'vec4 over(vec4 dst, vec3 c, float a){ return vec4(c*a + dst.rgb*(1.-a), a + dst.a*(1.-a)); }',  // премултиплициран цвят
    'void main(){',
    '  float px = 1./uDpr;',
    '  vec2 v = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;',
    '  vec4 o = vec4(0.);',
    // CNC контури, вързани за прозореца (бавно текат)
    '  float n = fbm(v/360. + vec2(uTime*.012, -uTime*.008));',
    '  float k = n*14.; float cd = .5 - abs(fract(k)-.5);',
    '#ifdef HAS_D',
    '  float aw = fwidth(k)*.9;',
    '#else',
    '  float aw = .03;',
    '#endif',
    '  o = over(o, MACHINE, (1. - smoothstep(aw*.4, aw*1.2, cd)) * .07);',
    // релеф: контурите са релефни хребети, осветени от показалеца (или от бавно обикаляща светлина)
    '#ifdef HAS_D',
    '  float ridge = 1. - smoothstep(0., .13, cd);',
    '  float Hh = ridge*.22 + n*.8;',
    '  float K = 7.*uDpr;',
    '  vec3 nn = normalize(vec3(-dFdx(Hh)*K, -dFdy(Hh)*K, 1.));',
    '  vec2 lp = vec2(uLight.x*uDpr, uRes.y - uLight.y*uDpr);',
    '  vec3 L = normalize(vec3(lp - gl_FragCoord.xy, 260.*uDpr));',
    '  float shd = dot(nn, L) - L.z;',
    '  o = over(o, vec3(1.), clamp(shd*.9, 0., .20));',
    '  o = over(o, MACHINE, clamp(-shd*.5, 0., .07));',
    '#endif',
    // изпъкване: под показалеца хартията се издува като купол
    '  vec2 dm = v - uMouse;',
    '  float sa = dot(dm, uSq.xy);',
    '  vec2 dq = uSq.xy * (sa / uSq.z) + (dm - uSq.xy * sa) * sqrt(uSq.z);',
    '  float rr = length(dq);',
    '  float R = uR;',
    '  if (uLens > .01 && rr < R + 26.){',
    '    float f = min(rr / R, 1.);',
    '    float inside = 1. - smoothstep(R - 2., R, rr);',
    '    vec2 g = uMouse + dm * mix(1., .52 + .48*f*f, uLens) + vec2(0., uScroll) - .5;',
    '    o = over(o, PAPER, inside);',
    '    o = over(o, MACHINE, inside * gridLine(g, 24., 1., px) * .05);',
    '    o = over(o, MACHINE, inside * gridLine(g, 120., 1., px) * .09);',
    '    vec3 dn = normalize(vec3(dq / R * 1.15, sqrt(max(1. - f*f, 0.)) + .05));',
    '    vec3 Ld = normalize(vec3(uLdir, .66));',
    '    float ds = (dot(dn, Ld) - Ld.z) * uLens;',
    '    o = over(o, vec3(1.), inside * clamp(ds*.9, 0., .55));',
    '    o = over(o, MACHINE, inside * clamp(-ds*.45, 0., .22));',
    '    float sp = pow(max(dot(dn, normalize(Ld + vec3(0.,0.,1.))), 0.), 36.);',
    '    o = over(o, vec3(1.), inside * sp * .55 * uLens);',
    '    float outer = smoothstep(R + 24., R, rr) * (1. - inside);',
    '    float side = clamp(dot(dm / max(rr, 1.), vec2(.6, .8)), 0., 1.);',
    '    o = over(o, MACHINE, outer * side * .16 * uLens);',
    '    float ring = 1. - smoothstep(.6, .6+px*1.5, abs(rr - 22.));',
    '    float crs = (1. - smoothstep(.45, .45+px, min(abs(dm.x), abs(dm.y)))) * step(30., rr) * (1. - smoothstep(48., 64., rr));',
    '    o = over(o, MACHINE, (ring*.35 + crs*.30) * uLens * uCross);',
    '  }',
    // червено мастило (в координати на страницата)
    '  if (uCount > 1 && uPen > .01){',
    '    vec2 page = v + vec2(0., uScroll);',
    '    float ink = 0.;',
    '    for (int i = 0; i < ' + (MAXP - 1) + '; i++){',
    '      if (i >= uCount - 1) break;',
    '      vec4 a = uPts[i], b = uPts[i+1];',
    '      if (b.w > .5) continue;',
    '      float age = max(a.z, b.z) / uLife; if (age >= 1.) continue;',
    '      float w = mix(2.2, .7, age);',
    '      float d = seg(page, a.xy, b.xy);',
    '      ink = max(ink, (1. - smoothstep(w - px, w + px, d)) * pow(1. - age, 1.4));',
    '    }',
    '    o = over(o, PEN, ink * .92 * uPen);',
    '  }',
    '  gl_FragColor = o;',
    '}'].join('\n');

    function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(o)); return null; } return o; }
    var a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return bail();
    var pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return bail();
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes','uDpr','uTime','uScroll','uMouse','uLight','uCross','uR','uSq','uLdir','uLens','uPen','uLife','uCount','uPts'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); });
    gl.clearColor(0, 0, 0, 0);
    root.classList.add('webgl');

    var W = 0, H = 0, dpr = 1;
    function resize(){
      // с мишка: до 1.5x за чиста лупа; на телефон 1x стига за меките контури и мастилото
      dpr = Math.min(window.devicePixelRatio || 1, finePointer ? 1.5 : 1);
      W = Math.max(1, Math.round(cv.clientWidth * dpr)); H = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      force = true; kick();
    }

    /* ---- мастилото ---- */
    var pts = [], buf = new Float32Array(MAXP * 4);
    function now(){ return performance.now() / 1000; }
    function addPt(x, y, start, t){
      var last = pts[pts.length - 1];
      if (!start && last){ var dx = x - last.x, dy = y - last.y; if (dx*dx + dy*dy < 36) return; if (dx*dx + dy*dy > 140*140) start = true; }
      pts.push({ x:x, y:y, t:t || now(), s:start ? 1 : 0 });
      if (pts.length > MAXP) pts.shift();
      kick();
    }
    function penOn(){ return !body.classList.contains('pen-off'); }

    var mouse = { x:-999, y:-999 }, lens = 0, lensTarget = 0, lastHuman = -10, lastScroll = -10, force = true;
    var touching = false, lightX = -999, lightY = -999;
    var mb = { vx:0, vy:0 }, lastTouchT = 0, lastStep = 0;
    on(window, 'pointermove', function(e){
      lastHuman = now();
      if (e.pointerType === 'mouse' || e.pointerType === 'pen'){
        touching = false; mouse.x = e.clientX; mouse.y = e.clientY; lensTarget = 1; force = true;
        if (penOn()) addPt(e.clientX, e.clientY + scrollY, false);
        kick();
      }
    }, { passive:true });
    on(document, 'mouseleave', function(){ lensTarget = 0; kick(); });
    // докосване: куполът се издува под пръста (без мастило — то е за мишката и автопилота)
    function onTouch(e){
      var tt = e.touches && e.touches[0]; if (!tt) return;
      var t = now(), dt = Math.max(.008, t - lastTouchT);
      if (touching && e.type === 'touchmove'){ mb.vx = (tt.clientX - mouse.x) / dt; mb.vy = (tt.clientY - mouse.y) / dt; } else { mb.vx = mb.vy = 0; }
      lastTouchT = t; touching = true; mouse.x = tt.clientX; mouse.y = tt.clientY; lensTarget = 1; force = true; kick();
    }
    on(window, 'touchstart', onTouch, { passive:true });
    on(window, 'touchmove', onTouch, { passive:true });
    on(window, 'touchend', function(e){ if (!e.touches || !e.touches.length){ touching = false; if (!marbleOn()) lensTarget = 0; kick(); } }, { passive:true });
    on(window, 'touchcancel', function(){ touching = false; if (!marbleOn()) lensTarget = 0; kick(); }, { passive:true });

    /* ---- топче: при наклон на телефона куполът се търкаля като топче под хартията ---- */
    function marbleOn(){ return !finePointer && window.RadoTilt && window.RadoTilt.on; }
    on(window, 'radotilt', function(){ if (marbleOn()){ if (mouse.x < -900){ mouse.x = cv.clientWidth * .7; mouse.y = cv.clientHeight * .45; } kick(); } });
    function stepMarble(t){
      var dt = Math.min(.05, lastStep ? t - lastStep : .016); lastStep = t;
      if (!marbleOn()) return 0;
      var T = window.RadoTilt, R = 95, vw = cv.clientWidth, vh = cv.clientHeight;
      lensTarget = (t - lastScroll < .35) ? 0 : 1;          // при скрол топчето потъва
      if (!touching){
        mb.vx += T.x * 2600 * dt; mb.vy += T.y * 2600 * dt;
        var fr = Math.exp(-1.7 * dt); mb.vx *= fr; mb.vy *= fr;
        mouse.x += mb.vx * dt; mouse.y += mb.vy * dt;
        var m = R * .55;
        if (mouse.x < m){ mouse.x = m; mb.vx = Math.abs(mb.vx) * .55; }
        if (mouse.x > vw - m){ mouse.x = vw - m; mb.vx = -Math.abs(mb.vx) * .55; }
        if (mouse.y < m + 60){ mouse.y = m + 60; mb.vy = Math.abs(mb.vy) * .55; }
        if (mouse.y > vh - m){ mouse.y = vh - m; mb.vy = -Math.abs(mb.vy) * .55; }
      }
      return Math.sqrt(mb.vx * mb.vx + mb.vy * mb.vy);
    }
    on(window, 'scroll', function(){ lastScroll = now(); if (lens > .01 || pts.length) kick(); }, { passive:true });

    /* ---- автопилот: химикалът сам „проверява“ ---- */
    var shapes = {
      check: function(u){ return u < .35 ? [u/.35*.32, .55 + u/.35*.35] : [.32 + (u-.35)/.65*.68, .9 - (u-.35)/.65*.9]; },
      loop:  function(u){ var a = u * Math.PI * 2.15 - 1.2; return [.5 + Math.cos(a)*.5*(1 + u*.06), .5 + Math.sin(a)*.32]; },
      wave:  function(u){ return [u, .5 + Math.sin(u * Math.PI * 3) * .12 + u*.08]; }
    };
    var queue = [];
    function scribble(kind, cx, cy, size, t0){
      var f = shapes[kind], n = kind === 'check' ? 12 : 22, dur = kind === 'check' ? .45 : .8;
      var w = kind === 'check' ? size*.7 : size*1.4, h = kind === 'wave' ? size*.5 : size*.8;
      var jit = (Math.random() - .5) * .25;
      for (var i = 0; i <= n; i++){
        var u = i / n, q = f(u);
        var x = (q[0] - .5) * w, y = (q[1] - .5) * h;
        var rx = x * Math.cos(jit) - y * Math.sin(jit), ry = x * Math.sin(jit) + y * Math.cos(jit);
        queue.push({ x:cx + rx, y:cy + ry, t:t0 + u*dur, s:i === 0 });
      }
    }
    var nextAuto = now() + 2.5;
    function autopilot(t){
      if (reduce || !penOn() || document.hidden) return;
      if (t - lastHuman < 4 && finePointer) return;
      if (t - lastScroll < 1.2) { nextAuto = Math.max(nextAuto, t + 1.2); return; }  // не пречи на скрола
      if (t < nextAuto) return;
      nextAuto = t + 2.6 + Math.random() * 2.2;
      var kinds = ['check', 'loop', 'wave', 'check'];
      var vw = cv.clientWidth, vh = cv.clientHeight;
      var x = vw < 700 ? vw * (.15 + Math.random()*.7) : (Math.random() < .5 ? vw * (.03 + Math.random()*.12) : vw * (.85 + Math.random()*.12));
      scribble(kinds[(Math.random()*kinds.length)|0], x, scrollY + vh * (.18 + Math.random()*.64), vw < 700 ? 54 : 70, t);
    }
    on(window, 'pointerdown', function(e){
      if (e.pointerType !== 'touch' || !penOn() || reduce) return;
      // не драска върху контроли и работни зони (карта, лабиринт, везна, карти)
      if (e.target.closest && e.target.closest('a,button,input,label,select,textarea,.fx-card,.topbar,.menu-panel,#map,.no-ink')) return;
      lastHuman = now(); nextAuto = lastHuman + 3;
      scribble('check', e.clientX, e.clientY + scrollY, 46, now());
      kick();
    }, { passive:true });

    /* ---- кадър: ~30 кадъра само докато има мастило/лупа, иначе ~12 за контурите ---- */
    var raf = 0, t0 = now(), pen = penOn() ? 1 : 0, lastDraw = -1, ACTIVE = 1 / 30 - .002;
    function frame(){
      raf = 0;
      if (dead || document.hidden) return;
      var t = now();
      autopilot(t);
      while (queue.length && queue[0].t <= t){ var q = queue.shift(); addPt(q.x, q.y, q.s, q.t); }
      while (pts.length && t - pts[0].t > LIFE) pts.shift();
      var speed = stepMarble(t);
      lens += (lensTarget - lens) * (reduce ? 1 : .15);
      var penT = penOn() ? 1 : 0;
      pen += (penT - pen) * (reduce ? 1 : .15);
      var active = pts.length > 0 || queue.length > 0 || Math.abs(lens - lensTarget) > .01 || Math.abs(pen - penT) > .01
        || (lens > .01 && (t - lastHuman < .6 || touching || speed > 4 || Math.abs(lightX - mouse.x) + Math.abs(lightY - mouse.y) > 2));
      var scrolling = t - lastScroll < .25;
      var interval = active ? ACTIVE : (scrolling ? 1e9 : 1 / 12);   // по време на скрол без мастило не рисуваме
      if (force || reduce || t - lastDraw >= interval){
        force = false; lastDraw = t;
        var c = pts.length;
        for (var i = 0; i < c; i++){ var p = pts[i]; buf[i*4] = p.x; buf[i*4+1] = p.y; buf[i*4+2] = t - p.t; buf[i*4+3] = p.s; }
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr);
        gl.uniform1f(U.uTime, reduce ? 0 : t - t0);
        gl.uniform1f(U.uScroll, scrollY);
        gl.uniform2f(U.uMouse, mouse.x, mouse.y);
        // светлината: от показалеца, иначе бавно обикаля
        var lt = reduce ? 0 : (t - t0) * .25, vw = cv.clientWidth, vh = cv.clientHeight;
        var ox = vw * .5 + Math.cos(lt) * vw * .45, oy = vh * .4 + Math.sin(lt) * vh * .35;
        lightX += ((lens > .05 ? mouse.x : ox) - lightX) * .2; lightY += ((lens > .05 ? mouse.y : oy) - lightY) * .2;
        gl.uniform2f(U.uLight, lightX, lightY);
        gl.uniform1f(U.uCross, (touching || marbleOn()) ? 0 : 1);
        gl.uniform1f(U.uR, finePointer ? 150 : 95);
        // разтягане според скоростта на топчето
        var sp = Math.sqrt(mb.vx * mb.vx + mb.vy * mb.vy), st = marbleOn() ? 1 + Math.min(sp / 1600, .45) : 1;
        gl.uniform3f(U.uSq, sp > 1 ? mb.vx / sp : 1, sp > 1 ? mb.vy / sp : 0, st);
        // светлината идва „от света“: при наклон на телефона се мести
        var TT = window.RadoTilt || { x:0, y:0 };
        gl.uniform2f(U.uLdir, -.45 - TT.x * .7, -.6 - TT.y * .7);
        gl.uniform1f(U.uLens, lens); gl.uniform1f(U.uPen, pen); gl.uniform1f(U.uLife, LIFE);
        gl.uniform1i(U.uCount, c); gl.uniform4fv(U.uPts, buf);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!reduce || active) raf = requestAnimationFrame(frame);
    }
    function kick(){ if (!dead && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
    resize(); on(window, 'resize', resize);
    on(document, 'visibilitychange', function(){ if (!document.hidden){ force = true; kick(); } });
    var mo = new MutationObserver(function(){ force = true; kick(); });
    mo.observe(body, { attributes:true, attributeFilter:['class'] });
    on(cv, 'webglcontextlost', function(e){ e.preventDefault(); dead = true; if (raf){ cancelAnimationFrame(raf); raf = 0; } root.classList.remove('webgl'); cv.style.display = 'none'; });

    live = {
      cv: cv,
      teardown: function(){
        dead = true;
        ac.abort();                                 // every listener above goes away at once
        mo.disconnect();
        if (raf){ cancelAnimationFrame(raf); raf = 0; }
        var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
        cv.remove();
        root.classList.remove('webgl');
        FX.glCount--;
      }
    };
    return cv;
  }

  function unmount(){ if (!live) return; var l = live; live = null; l.teardown(); }

  FX.register('blueprint', { mount: mount, unmount: unmount });
})();
