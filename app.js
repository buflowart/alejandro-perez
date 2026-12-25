// dos poi en antispin dibujan una flor de 4 pétalos detrás del título; el scroll no la toca
(() => {
  const cv = document.getElementById('poi');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const tr = document.createElement('canvas'), tx = tr.getContext('2d');
  const box = cv.parentNode;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, dpr, cx, cy, R, r, th = 0, last = performance.now(), prev = null, on = true;

  function size() {
    // en el celular la barra de direcciones cambia el alto al hacer scroll: no borrar la estela por eso
    if (W === cv.clientWidth && Math.abs(H - cv.clientHeight) < 160) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    for (const c of [cv, tr]) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); tx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // la flor va centrada, detrás del título
    const s = Math.min(W * .44, H * .4);
    cx = W * .5; cy = H * .5;
    // mano = cuerda: la flor clásica de 4 pétalos que pasan por el centro
    r = s * .5; R = s * .5; prev = null;
  }
  // mano en un círculo chico (R), cabeza del poi girando 3 veces más rápido al revés (r): antispin
  const head = (t, k) => {
    const a = t + k * Math.PI;
    return [cx + R * Math.cos(a) + r * Math.cos(-3 * a), cy + R * Math.sin(a) + r * Math.sin(-3 * a), cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };

  function stroke(a, b, hue, alpha) {
    tx.strokeStyle = `hsla(${hue},100%,62%,${alpha * .18})`; tx.lineWidth = 9;
    tx.beginPath(); tx.moveTo(a[0], a[1]); tx.lineTo(b[0], b[1]); tx.stroke();
    tx.strokeStyle = `hsla(${hue},100%,78%,${alpha})`; tx.lineWidth = 2.2;
    tx.beginPath(); tx.moveTo(a[0], a[1]); tx.lineTo(b[0], b[1]); tx.stroke();
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!on) return requestAnimationFrame(frame);

    const fade = .018;
    tx.globalCompositeOperation = 'destination-out';
    tx.fillStyle = `rgba(0,0,0,${fade})`; tx.fillRect(0, 0, W, H);
    tx.globalCompositeOperation = 'source-over'; tx.lineCap = 'round';

    const step = dt * Math.PI * 2 * .42, n = 10, hue0 = now * .03;
    const alpha = .95;
    let cur = prev || [head(th, 0), head(th, 1)];
    for (let i = 1; i <= n; i++) {
      const t = th + step * i / n, nx = [head(t, 0), head(t, 1)];
      stroke(cur[0], nx[0], hue0 % 360, alpha);
      stroke(cur[1], nx[1], (hue0 + 180) % 360, alpha);
      cur = nx;
    }
    th += step; prev = cur;

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(tr, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const [k, h] of [[0, hue0], [1, hue0 + 180]]) {
      const [x, y, hx, hy] = cur[k];
      ctx.strokeStyle = 'rgba(236,232,225,.16)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y); ctx.stroke();
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
      g.addColorStop(0, `hsla(${h % 360},100%,90%,1)`); g.addColorStop(.25, `hsla(${h % 360},100%,62%,.7)`); g.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }

  function drawStill() {
    tx.globalCompositeOperation = 'source-over'; tx.lineCap = 'round';
    let a = [head(0, 0), head(0, 1)];
    for (let i = 1; i <= 720; i++) {
      const t = i / 720 * Math.PI * 2, b = [head(t, 0), head(t, 1)];
      stroke(a[0], b[0], i / 2, .8); stroke(a[1], b[1], i / 2 + 180, .8); a = b;
    }
    ctx.clearRect(0, 0, W, H); ctx.drawImage(tr, 0, 0, W, H);
  }

  size();
  addEventListener('resize', () => { size(); if (still) drawStill(); });
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(box);
  if (still) drawStill(); else requestAnimationFrame(frame);
})();

// parallax suave en las fotos a sangre
const bands = [...document.querySelectorAll('.band img')];
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const px = () => { for (const im of bands) { const r = im.closest('.band').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; im.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -.12}px)`; } };
  addEventListener('scroll', () => requestAnimationFrame(px), { passive: true }); px();
}

// aparición al hacer scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.rev').forEach(el => io.observe(el));

// cabecera sólida al bajar
const hd = document.getElementById('top');
const onScroll = () => hd.classList.toggle('solid', scrollY > 60);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// menú en celular
const nav = document.getElementById('nav');
document.getElementById('menu').onclick = () => nav.classList.toggle('open');
nav.querySelectorAll('a').forEach(a => a.onclick = () => nav.classList.remove('open'));

// lightbox
const lb = document.getElementById('lb'), lbi = lb.querySelector('img');
document.querySelectorAll('.gallery img, .pair img, .trio img, .acts img, .band img').forEach(im => {
  im.style.cursor = 'zoom-in';
  im.onclick = () => { lbi.src = im.src; lbi.alt = im.alt; lb.classList.add('on'); };
});
lb.onclick = () => lb.classList.remove('on');
addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });

document.getElementById('year').textContent = new Date().getFullYear();

// video: se abre en grande y se detiene al cerrar
const reel = document.getElementById('reel');
if (reel && reel.showModal) {
  const v = reel.querySelector('video');
  document.getElementById('play').onclick = e => { e.preventDefault(); reel.showModal(); v.currentTime = 0; v.play().catch(() => {}); };
  reel.querySelector('button').onclick = () => reel.close();
  reel.onclick = e => { if (e.target === reel) reel.close(); };
  reel.addEventListener('close', () => v.pause());
}
