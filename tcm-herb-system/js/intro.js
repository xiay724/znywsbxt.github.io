(function() {
  var PLAYED_KEY = 'intro_played';

  if (sessionStorage.getItem(PLAYED_KEY)) {
    var ov = document.getElementById('introOverlay');
    if (ov) { ov.classList.add('hidden'); ov.style.display = 'none'; }
    window.__introActive = false;
    return;
  }

  window.__introActive = true;

  var canvas = document.getElementById('introCanvas');
  var overlay = document.getElementById('introOverlay');
  var ctx = canvas.getContext('2d');

  var HERB_NAMES = [
    '\u4EBA\u53C2', '\u5F53\u5F52', '\u9EC4\u8302', '\u91D1\u94F6\u82B1',
    '\u7518\u8349', '\u67B8\u675E', '\u7075\u829D', '\u4E09\u4E03',
    '\u4E39\u53C2', '\u9EC4\u8FDE', '\u5DDD\u828E', '\u767D\u672F',
    '\u830F\u82D3', '\u767D\u828D', '\u9648\u76AE', '\u534A\u590F',
    '\u9EBB\u9EC4', '\u6842\u679D', '\u67F4\u80E1', '\u8FDE\u7FD8',
    '\u7EA2\u82B1', '\u5927\u9EC4', '\u9644\u5B50', '\u4E94\u5473\u5B50',
    '\u9E7F\u8338', '\u7267\u7AF9', '\u5C71\u836F', '\u5510\u53E4\u7279',
    '\u8F66\u524D\u5B50', '\u77F3\u659B', '\u5DDD\u68F0', '\u6C89\u9999',
    '\u767D\u82A3', '\u7687\u8296\u67AF', '\u82D3\u7C73', '\u963F\u80F6',
    '\u674F\u4EC1', '\u6851\u767D\u76AE', '\u9F99\u80C6\u8349', '\u5F53\u836F'
  ];

  var PARTICLE_COUNT = 500;
  var PERSPECTIVE = 550;

  var TUNNEL = 1550;
  var GATHER = 650;
  var BURST = 800;
  var TOTAL = TUNNEL + GATHER + BURST;

  var GOLD = ['#c9a96e', '#e0c88e', '#f0d898', '#d4a84b', '#f5e6c8', '#edd9a3', '#fff8e7'];
  var TECH = ['#00d4ff', '#00b4d8', '#48cae4', '#90e0ef', '#0077b6', '#38bdf8', '#7dd3fc'];
  var WARM = ['#c41e3a', '#e8505b', '#f0606a', '#ff6b6b', '#e8a87c', '#d4956b', '#f4a460'];
  var ALL_COLORS = GOLD.concat(TECH, WARM);

  var W, H, particles = [], herbRiders = [];
  var startTime = 0, animationId;
  var captured = false;

  function resize() {
    W = window.innerWidth || 1920;
    H = window.innerHeight || 1080;
    if (W <= 0) W = 1920;
    if (H <= 0) H = 1080;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);
  }

  function getUIDisperseTarget() {
    var s = Math.random();
    if (s < 0.15) return { x: Math.random() * W, y: Math.random() * 64 };
    if (s < 0.40) return { x: Math.random() * W, y: 64 + Math.random() * 280 };
    if (s < 0.72) return { x: 40 + Math.random() * (W - 80), y: 360 + Math.random() * (H - 500) };
    if (s < 0.92) return { x: Math.random() * W, y: H - 180 + Math.random() * 180 };
    return Math.random() < 0.5
      ? { x: Math.random() * 50, y: Math.random() * H }
      : { x: W - 50 + Math.random() * 50, y: Math.random() * H };
  }

  function createParticles() {
    var maxR = Math.max(W, H) * 0.75;

    particles = [];
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var angle = Math.random() * Math.PI * 2;
      var targetR = maxR * (0.2 + Math.random() * 0.75);
      var startR = 3 + Math.random() * 10;
      var uiTarget = getUIDisperseTarget();
      var isSpark = i % 7 === 0;
      particles.push({
        angle: angle,
        radius: startR,
        startR: startR,
        targetR: targetR,
        z: isSpark ? 800 + Math.random() * 2500 : 1200 + Math.random() * 3800,
        speedZ: isSpark ? 20 + Math.random() * 28 : 14 + Math.random() * 22,
        uiX: uiTarget.x,
        uiY: uiTarget.y,
        baseSize: isSpark ? 2.8 + Math.random() * 3.5 : 1.5 + Math.random() * 3,
        color: isSpark
          ? (Math.random() > 0.5 ? '#fff8e7' : GOLD[Math.floor(Math.random() * GOLD.length)])
          : ALL_COLORS[Math.floor(Math.random() * ALL_COLORS.length)],
        alpha: 0.5 + Math.random() * 0.5,
        glow: isSpark || Math.random() > 0.5,
        tunnelX: 0, tunnelY: 0, tunnelSize: 0,
        isSpark: isSpark,
        burstOffsetX: (Math.random() - 0.5) * 25,
        burstOffsetY: (Math.random() - 0.5) * 25
      });
    }

    herbRiders = [];
    for (var j = 0; j < 35; j++) {
      var nameIdx = Math.floor(Math.random() * HERB_NAMES.length);
      var hAngle = Math.random() * Math.PI * 2;
      var hTargetR = maxR * (0.15 + Math.random() * 0.7);
      herbRiders.push({
        name: HERB_NAMES[nameIdx],
        angle: hAngle,
        radius: 5 + Math.random() * 12,
        startR: 5 + Math.random() * 12,
        targetR: hTargetR,
        z: 2500 + Math.random() * 4000,
        speedZ: 28 + Math.random() * 32,
        alpha: 0,
        targetAlpha: 0.85 + Math.random() * 0.15,
        size: 40 + Math.random() * 22,
        color: '#f0d898',
        appearTime: 50 + Math.random() * 1000,
        active: false,
        done: false
      });
    }
  }

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t) { return t * t * t; }
  function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  function project(angle, radius, z) {
    var ratio = PERSPECTIVE / (PERSPECTIVE + z);
    if (ratio < 0.005) ratio = 0.005;
    if (ratio > 2.5) ratio = 2.5;
    return {
      x: W / 2 + Math.cos(angle) * radius * ratio,
      y: H / 2 + Math.sin(angle) * radius * ratio,
      ratio: ratio
    };
  }

  function drawParticle3D(p) {
    var proj = project(p.angle, p.radius, p.z);
    var sz = p.baseSize * proj.ratio;
    if (sz < 0.3 || p.alpha < 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.alpha);
    if (p.glow && sz > 0.8) {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.isSpark ? 6 * proj.ratio : 3 * proj.ratio;
    }
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, sz, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    if (p.isSpark && sz > 1.5) {
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, sz * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + (p.alpha * 0.7) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParticle2D(p) {
    if (p.size < 0.3 || p.alpha < 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.alpha);
    if (p.glow && p.size > 0.8) {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.isSpark ? 5 : 3;
    }
    ctx.beginPath();
    ctx.arc(p.px, p.py, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    if (p.isSpark && p.size > 1.5) {
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(p.px, p.py, p.size * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + (p.alpha * 0.7) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHerbName(h) {
    var proj = project(h.angle, h.radius, h.z);
    var sz = h.size * proj.ratio;
    if (sz < 2 || h.alpha < 0.005) return;
    ctx.save();
    ctx.globalAlpha = h.alpha;
    ctx.shadowColor = 'rgba(240,216,152,0.8)';
    ctx.shadowBlur = 10 * proj.ratio;
    ctx.font = 'bold ' + sz + 'px "PingFang SC","Microsoft YaHei","SimHei","sans-serif"';
    ctx.fillStyle = h.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.name, proj.x, proj.y);
    ctx.restore();
  }

  function drawEnergyLines(cx, cy, maxR, gt) {
    var lineCount = 16;
    var lineAlpha = gt * 0.15;
    if (lineAlpha < 0.003) return;
    for (var li = 0; li < lineCount; li++) {
      var la = (li / lineCount) * Math.PI * 2;
      var lr = maxR * 0.55;
      var ox = cx + Math.cos(la) * lr * (1 - gt * 0.7);
      var oy = cy + Math.sin(la) * lr * (1 - gt * 0.7);
      var cpx = ox + (cx - ox) * 0.5 + (Math.sin(la) * lr * 0.25);
      var cpy = oy + (cy - oy) * 0.5 + (Math.cos(la) * lr * 0.25);
      ctx.strokeStyle = 'rgba(0,200,240,' + lineAlpha + ')';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(cpx, cpy, cx, cy);
      ctx.stroke();
    }
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    var elapsed = timestamp - startTime;
    var progress = Math.min(elapsed / TOTAL, 1);

    ctx.clearRect(0, 0, W, H);

    var cx = W / 2, cy = H / 2;
    var maxR = Math.max(W, H) * 0.75;

    ctx.fillStyle = 'rgba(3,2,5,0.95)';
    ctx.fillRect(0, 0, W, H);

    if (elapsed < TUNNEL) {
      var t = Math.min(elapsed / TUNNEL, 1);
      var et = easeOutCubic(t);

      ctx.strokeStyle = 'rgba(0,160,200,0.04)';
      ctx.lineWidth = 0.4;
      var gs = 80;
      for (var gx = gs; gx < W; gx += gs) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (var gy = gs; gy < H; gy += gs) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      var centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.6);
      var glowA = 0.14 * (1 - t * 0.7);
      centerGlow.addColorStop(0, 'rgba(0,180,216,' + glowA + ')');
      centerGlow.addColorStop(0.25, 'rgba(201,169,110,' + (glowA * 0.6) + ')');
      centerGlow.addColorStop(0.6, 'rgba(0,180,216,' + (glowA * 0.15) + ')');
      centerGlow.addColorStop(1, 'rgba(3,2,5,0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, W, H);

      var vigA = (1 - t) * 0.5;
      var vGrad = ctx.createRadialGradient(cx, cy, maxR * 0.15, cx, cy, maxR * 0.9);
      vGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(1, 'rgba(0,0,0,' + vigA + ')');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, W, H);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.radius = p.startR + (p.targetR - p.startR) * et;
        p.z -= p.speedZ;
        if (p.z < -PERSPECTIVE * 0.5) {
          p.z = p.isSpark ? 800 + Math.random() * 2500 : 2500 + Math.random() * 2500;
          p.radius = 3 + Math.random() * 10;
          p.angle = Math.random() * Math.PI * 2;
        }
        var distFromCenter = p.radius * (PERSPECTIVE / (PERSPECTIVE + p.z));
        p.alpha = 0.5 + Math.min(1, t * 1.5) * 0.4;
        if (distFromCenter < maxR * 1.2) {
          drawParticle3D(p);
        }
      }

      for (var j = 0; j < herbRiders.length; j++) {
        var h = herbRiders[j];
        if (!h.active && !h.done && elapsed >= h.appearTime) { h.active = true; }
        if (h.active && !h.done) {
          h.z -= h.speedZ;
          var radiusT = Math.min(1, (elapsed - h.appearTime) / 800);
          h.radius = h.startR + (h.targetR - h.startR) * easeOutCubic(radiusT);
          var ht = Math.min((elapsed - h.appearTime) / 200, 1);
          h.alpha = Math.min(h.targetAlpha, ht * 4 * h.targetAlpha);
          if (h.z < -PERSPECTIVE * 0.7) { h.done = true; h.alpha = 0; }
          else if (h.z < 0) {
            var pr = Math.min(1, Math.abs(h.z) / (PERSPECTIVE * 0.7));
            h.alpha = Math.max(0, h.alpha * (1 - pr));
          }
        }
        if (h.alpha > 0.005) { drawHerbName(h); }
      }
    }

    else if (elapsed < TUNNEL + GATHER) {
      if (!captured) {
        captured = true;
        for (var i = 0; i < particles.length; i++) {
          var pp = project(particles[i].angle, particles[i].radius, particles[i].z);
          particles[i].tunnelX = pp.x;
          particles[i].tunnelY = pp.y;
          particles[i].tunnelSize = particles[i].baseSize * pp.ratio;
        }
      }

      var gt = Math.min((elapsed - TUNNEL) / GATHER, 1);
      var ge = easeInCubic(gt);

      var gatherGlowA = 0.04 + gt * 0.22;
      var gGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.4);
      gGlow.addColorStop(0, 'rgba(255,255,255,' + (gatherGlowA * 0.8) + ')');
      gGlow.addColorStop(0.15, 'rgba(0,200,240,' + gatherGlowA + ')');
      gGlow.addColorStop(0.5, 'rgba(201,169,110,' + (gatherGlowA * 0.3) + ')');
      gGlow.addColorStop(1, 'rgba(3,2,5,0)');
      ctx.fillStyle = gGlow;
      ctx.fillRect(0, 0, W, H);

      drawEnergyLines(cx, cy, maxR, gt);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.px = p.tunnelX + (cx - p.tunnelX) * ge;
        p.py = p.tunnelY + (cy - p.tunnelY) * ge;
        p.size = Math.max(0.3, p.tunnelSize * (1 - ge * 0.8));
        p.alpha = 0.6 + gt * 0.35;
        drawParticle2D(p);
      }

      // Herb names: let still-flying ones continue naturally, only fade completed ones
      for (var j = 0; j < herbRiders.length; j++) {
        var hd = herbRiders[j];
        if (hd.done) continue;
        if (hd.active && !hd.done) {
          hd.z -= hd.speedZ;
          var radiusT = Math.min(1, (elapsed - hd.appearTime) / 800);
          hd.radius = hd.startR + (hd.targetR - hd.startR) * easeOutCubic(radiusT);
          if (hd.z < -PERSPECTIVE * 0.7) { hd.done = true; hd.alpha = 0; }
          else if (hd.z < 0) {
            var pr = Math.min(1, Math.abs(hd.z) / (PERSPECTIVE * 0.7));
            hd.alpha = Math.max(0, (hd.targetAlpha * (1 - gt * 0.5)) * (1 - pr));
          } else {
            hd.alpha = Math.min(hd.alpha, hd.targetAlpha * (1 - gt * 0.3));
          }
        }
        if (hd.alpha > 0.005) { drawHerbName(hd); }
      }
    }

    else {
      var bt = Math.min((elapsed - TUNNEL - GATHER) / BURST, 1);
      var be = easeOutExpo(bt);

      if (bt < 0.12) {
        var flashAlpha = (1 - bt / 0.12) * 0.75;
        ctx.fillStyle = 'rgba(255,255,255,' + flashAlpha + ')';
        ctx.fillRect(0, 0, W, H);
      }

      var burstGlowA = 0.2 * (1 - bt);
      if (burstGlowA > 0.003) {
        var bGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.6);
        bGlow.addColorStop(0, 'rgba(255,255,255,' + (burstGlowA * 0.5) + ')');
        bGlow.addColorStop(0.2, 'rgba(0,200,240,' + (burstGlowA * 0.7) + ')');
        bGlow.addColorStop(0.6, 'rgba(201,169,110,' + (burstGlowA * 0.15) + ')');
        bGlow.addColorStop(1, 'rgba(3,2,5,0)');
        ctx.fillStyle = bGlow;
        ctx.fillRect(0, 0, W, H);
      }

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var destX = p.uiX + p.burstOffsetX * (1 - be);
        var destY = p.uiY + p.burstOffsetY * (1 - be);
        p.px = cx + (destX - cx) * be;
        p.py = cy + (destY - cy) * be;
        p.size = 0.5 + p.baseSize * (0.7 + bt * 0.3);
        p.alpha = 0.3 + bt * 0.65;
        drawParticle2D(p);
      }
    }

    if (progress < 1) {
      animationId = requestAnimationFrame(animate);
    } else {
      finishIntro();
    }
  }

  function finishIntro() {
    window.__introActive = false;
    cancelAnimationFrame(animationId);
    overlay.classList.add('fade-out');
    setTimeout(function() {
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
      document.body.style.overflow = '';
      if (typeof init === 'function') {
        init();
      }
    }, 500);
    sessionStorage.setItem(PLAYED_KEY, '1');
  }

  document.body.style.overflow = 'hidden';
  resize();
  createParticles();
  animationId = requestAnimationFrame(animate);
})();