/* ---------- WebGL „Икони“ (Icons) [from variant-C-icons__rado-android-apps__webgl.js] ----------
   • Прозрачен слой зад сайта: едва видима мрежа от заоблени квадратни икони,
     като на Android екран. Бавно минаващи топли петна (оранжево, кехлибар)
     ги оцветяват.
   • Под мишката/пръста иконите се увеличават като лупа и стават релефни
     бутончета, осветени от показалеца. При наклон на телефона лупата се
     търкаля и се разтяга, докато се движи.
   • Слоят не зависи от скрола и се рисува рядко, когато нищо не се движи.
   Lab changes: RadoFX.register lifecycle, one AbortController, ~30 fps cap, unmount(). */
(function(){
  'use strict';
  var FX = window.RadoFX = window.RadoFX || { variants:{}, glCount:0, register:function(n, v){ this.variants[n] = v; } };
  var live = null;

  function mount(){
    if (live) return live.cv;
    var root = document.documentElement;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
    var ac = new AbortController();
    function on(t, type, fn, opts){ opts = opts || {}; opts.signal = ac.signal; t.addEventListener(type, fn, opts); }

    var cv = document.createElement('canvas');
    cv.id = 'gl-icons'; cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    var gl = cv.getContext('webgl', { antialias:false, alpha:true, premultipliedAlpha:true, powerPreference:'low-power' });
    if (!gl){ cv.remove(); return null; }
    FX.glCount++;
    var dead = false;
    function bail(){ dead = true; ac.abort(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); FX.glCount--; return null; }
    var deriv = gl.getExtension('OES_standard_derivatives');

    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
    deriv ? '#extension GL_OES_standard_derivatives : enable\n#define HAS_D 1' : '',
    'precision highp float;',
    'uniform vec2 uRes; uniform float uDpr; uniform float uTime;',
    'uniform vec2 uMouse; uniform vec2 uLight; uniform float uLens; uniform float uR; uniform vec3 uSq; uniform vec2 uLdir;',
    'const vec3 BG = vec3(1.,.980,.953);',        // cream #fffaf3
    'const vec3 TILE = vec3(.906,.898,.894);',    // stone-200
    'const vec3 BRAND = vec3(.957,.333,.071);',   // brand-500
    'const vec3 AMBER = vec3(.988,.827,.302);',   // amber-300
    'const vec3 INK = vec3(.110,.098,.090);',     // stone-900
    'const vec3 EDGE = vec3(.996,.788,.659);',    // brand-200
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }',
    'float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<3;i++){ v+=a*noise(p); p=p*2.02+11.3; a*=.5; } return v; }',
    'vec4 over(vec4 d, vec3 c, float a){ return vec4(c*a + d.rgb*(1.-a), a + d.a*(1.-a)); }',
    'void main(){',
    '  float px = 1./uDpr;',
    '  vec2 v = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;',
    '  vec4 o = vec4(0.);',
    '  vec2 dm = v - uMouse;',
    '  float sa = dot(dm, uSq.xy);',
    '  vec2 dq = uSq.xy * (sa / uSq.z) + (dm - uSq.xy * sa) * sqrt(uSq.z);',
    '  float rr = length(dq), R = uR, f = min(rr / R, 1.);',
    '  float inside = uLens > .01 ? 1. - smoothstep(R - 2., R, rr) : 0.;',
    '  float mag = mix(1., .5 + .5*f*f, uLens * step(rr, R));',
    '  vec2 g = uMouse + dm * mag;',
    '  vec3 dn = normalize(vec3(dq / R * 1.15, sqrt(max(1. - f*f, 0.)) + .05));',
    '  vec3 Ld = normalize(vec3(uLdir, .66));',
    '  if (inside > 0.){',
    '    o = over(o, mix(BG, vec3(1.), .6), inside);',
    '    float ds = (dot(dn, Ld) - Ld.z) * uLens;',
    '    o = over(o, vec3(1.), inside * clamp(ds*.9, 0., .5));',
    '    o = over(o, BRAND, inside * clamp(-ds*.22, 0., .08));',
    '  }',
    // иконите: клетка 46px, заоблен квадрат (суперелипса)
    '  float cell = 46.;',
    '  vec2 id = floor(g / cell);',
    '  vec2 lc = (fract(g / cell) - .5) * cell;',
    '  float t = uTime;',
    '  float warm = smoothstep(.48, .78, fbm(id * cell / 420. + vec2(t*.025, -t*.018)));',
    '  float amber = smoothstep(.5, .8, fbm(id * cell / 360. - vec2(t*.02, t*.015) + 9.));',
    '  float grow = 1. + .5 * (1. - f*f) * uLens * step(rr, R);',
    '  float hs = 9.5 * grow;',
    '  vec2 a = abs(lc);',
    '  float sq = pow(pow(a.x, 4.) + pow(a.y, 4.), .25);',
    '  float cov = 1. - smoothstep(hs - px*mag, hs + px*mag, sq);',
    '  vec3 tc = mix(TILE, BRAND, warm * .55);',
    '  tc = mix(tc, AMBER, amber * (1. - warm) * .6);',
    '  float al = .28 + warm * .22 + amber * .12;',
    // релеф: всяка икона е бутонче, осветено от показалеца
    '  vec2 ldir = normalize(uLight - v + vec2(1e-3));',
    '  float e = clamp(sq / hs, 0., 1.);',
    '  vec2 slope = lc / max(sq, .01) * smoothstep(.55, 1., e);',
    '  float lit = dot(slope, ldir);',
    '  float big = smoothstep(9.6, 13., hs);',
    '  tc = mix(tc, tc * .7, clamp(-lit, 0., 1.) * (.35 + big*.5));',
    '  tc = mix(tc, vec3(1.), clamp(lit, 0., 1.) * (.25 + big*.5));',
    '  al = mix(al, .95, big);',
    '  o = over(o, tc, cov * al);',
    '  if (inside > 0.){',
    '    float sp = pow(max(dot(dn, normalize(Ld + vec3(0.,0.,1.))), 0.), 40.);',
    '    o = over(o, vec3(1.), inside * sp * .55 * uLens);',
    '    float rim = 1. - smoothstep(.5, .5 + px*1.5, abs(rr - R + 1.));',
    '    o = over(o, EDGE, inside * rim * .8 * uLens);',
    '  }',
    '  float outer = (uLens > .01 ? smoothstep(R + 22., R, rr) : 0.) * (1. - inside);',
    '  float side = clamp(dot(dm / max(length(dm), 1.), vec2(.6, .8)), 0., 1.);',
    '  o = over(o, INK, outer * (.03 + side * .08) * uLens);',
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
    var U = {}; ['uRes','uDpr','uTime','uMouse','uLight','uLens','uR','uSq','uLdir'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); });
    gl.clearColor(0, 0, 0, 0);
    root.classList.add('webgl');

    var W = 0, H = 0, dpr = 1, force = true;
    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, fine ? 1.5 : 1);
      W = Math.max(1, Math.round(cv.clientWidth * dpr)); H = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      force = true; kick();
    }
    function now(){ return performance.now() / 1000; }

    var mouse = { x:-999, y:-999 }, lens = 0, lensTarget = 0, lastHuman = -10, lastScroll = -10;
    var touching = false, lastTouchT = 0, mb = { vx:0, vy:0 }, lightX = -999, lightY = -999;
    function marbleOn(){ return !fine && window.RadoTilt && window.RadoTilt.on; }

    on(window, 'pointermove', function(e){
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastHuman = now(); mouse.x = e.clientX; mouse.y = e.clientY; lensTarget = 1; kick();
    }, { passive:true });
    on(document, 'mouseleave', function(){ lensTarget = 0; kick(); });
    function onTouch(e){
      var tt = e.touches && e.touches[0]; if (!tt) return;
      var t = now(), dt = Math.max(.008, t - lastTouchT);
      if (touching && e.type === 'touchmove'){ mb.vx = (tt.clientX - mouse.x) / dt; mb.vy = (tt.clientY - mouse.y) / dt; } else { mb.vx = mb.vy = 0; }
      lastTouchT = t; lastHuman = t; touching = true; mouse.x = tt.clientX; mouse.y = tt.clientY; lensTarget = 1; kick();
    }
    on(window, 'touchstart', onTouch, { passive:true });
    on(window, 'touchmove', onTouch, { passive:true });
    function endTouch(e){ if (!e.touches || !e.touches.length){ touching = false; if (!marbleOn()) lensTarget = 0; kick(); } }
    on(window, 'touchend', endTouch, { passive:true });
    on(window, 'touchcancel', endTouch, { passive:true });
    on(window, 'scroll', function(){ lastScroll = now(); }, { passive:true });
    on(window, 'radotilt', function(){
      if (!marbleOn()) return;
      if (mouse.x < -900){ mouse.x = cv.clientWidth * .72; mouse.y = cv.clientHeight * .4; }
      lensTarget = 1; kick();
    });

    var lastStep = 0;
    function stepMarble(t){
      var dt = Math.min(.05, lastStep ? t - lastStep : .016); lastStep = t;
      if (!marbleOn() || touching) return;
      var T = window.RadoTilt, vw = cv.clientWidth, vh = cv.clientHeight, m = 46;
      mb.vx += T.x * 2400 * dt; mb.vy += T.y * 2400 * dt;
      var fr = Math.exp(-1.7 * dt); mb.vx *= fr; mb.vy *= fr;
      mouse.x += mb.vx * dt; mouse.y += mb.vy * dt;
      if (mouse.x < m){ mouse.x = m; mb.vx = Math.abs(mb.vx) * .55; }
      if (mouse.x > vw - m){ mouse.x = vw - m; mb.vx = -Math.abs(mb.vx) * .55; }
      if (mouse.y < m + 20){ mouse.y = m + 20; mb.vy = Math.abs(mb.vy) * .55; }
      if (mouse.y > vh - m){ mouse.y = vh - m; mb.vy = -Math.abs(mb.vy) * .55; }
    }

    var raf = 0, t0 = now(), lastDraw = -1, ACTIVE = 1 / 30 - .002;
    function frame(){
      raf = 0;
      if (dead || document.hidden) return;
      var t = now();
      stepMarble(t);
      lens += (lensTarget - lens) * (reduce ? 1 : .15);
      var vw = cv.clientWidth, vh = cv.clientHeight, lt = reduce ? 0 : (t - t0) * .25;
      var ltx = lens > .05 ? mouse.x : vw * .5 + Math.cos(lt) * vw * .45;
      var lty = lens > .05 ? mouse.y : vh * .4 + Math.sin(lt) * vh * .35;
      if (lightX < -900){ lightX = ltx; lightY = lty; }
      lightX += (ltx - lightX) * .2; lightY += (lty - lightY) * .2;
      var speed = Math.sqrt(mb.vx * mb.vx + mb.vy * mb.vy);
      var active = Math.abs(lens - lensTarget) > .01 || (lens > .01 && (t - lastHuman < .6 || touching || speed > 4)) || Math.abs(lightX - ltx) + Math.abs(lightY - lty) > 2;
      var scrolling = t - lastScroll < .25;
      var interval = active ? ACTIVE : (scrolling ? 1e9 : 1 / 12);
      if (force || reduce || t - lastDraw >= interval){
        force = false; lastDraw = t;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr);
        gl.uniform1f(U.uTime, reduce ? 0 : t - t0);
        gl.uniform2f(U.uMouse, mouse.x, mouse.y);
        gl.uniform2f(U.uLight, lightX, lightY);
        gl.uniform1f(U.uLens, lens);
        gl.uniform1f(U.uR, fine ? 140 : 90);
        var st = marbleOn() ? 1 + Math.min(speed / 1600, .45) : 1;
        gl.uniform3f(U.uSq, speed > 1 ? mb.vx / speed : 1, speed > 1 ? mb.vy / speed : 0, st);
        var T = window.RadoTilt || { x:0, y:0 };
        gl.uniform2f(U.uLdir, -.45 - T.x * .7, -.6 - T.y * .7);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!reduce || active) raf = requestAnimationFrame(frame);
    }
    function kick(){ if (!dead && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
    resize(); on(window, 'resize', resize);
    on(document, 'visibilitychange', function(){ if (!document.hidden){ force = true; kick(); } });
    on(cv, 'webglcontextlost', function(e){ e.preventDefault(); dead = true; if (raf){ cancelAnimationFrame(raf); raf = 0; } root.classList.remove('webgl'); cv.style.display = 'none'; });

    live = {
      cv: cv,
      teardown: function(){
        dead = true;
        ac.abort();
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

  FX.register('icons', { mount: mount, unmount: unmount });
})();
