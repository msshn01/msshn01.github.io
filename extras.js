// E-posta düğmesi: e-posta uygulamasını açar, adresi de panoya kopyalar
// (bilgisayarda e-posta uygulaması kurulu değilse ziyaretçi adresi yapıştırabilsin).
(() => {
  const mail = document.getElementById('mail');
  if (!mail) return;
  const addr = 'sahanmusa29@gmail.com';
  const en = document.documentElement.lang === 'en';
  const note = document.createElement('small');
  note.id = 'mailNote';
  note.setAttribute('role', 'status');
  note.style.cssText = 'display:block;margin-top:14px;min-height:1.4em;color:#9fb0c8;text-transform:none;letter-spacing:.02em';
  mail.parentElement.after(note);
  mail.addEventListener('click', () => {
    navigator.clipboard?.writeText(addr).then(() => {
      note.textContent = (en ? 'Address copied: ' : 'Adres kopyalandı: ') + addr;
    }).catch(() => { note.textContent = addr; });
  });
})();

// ŞehirAsistan'daki "Proje hakkında" düğmesi
document.addEventListener('click', e => {
  if (e.target.closest('#inspect3') && window.__gr) window.__gr();
});

// "Araç kutum" bölümündeki teknoloji çemberi → dönen 3D küre.
// WebGL gerektirmez; telefonda da hafif çalışır. Düğmeler gerçek düğme olarak kalır (klavye ve ekran okuyucu için).
(() => {
  const orbit = document.getElementById('orbit');
  if (!orbit) return;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('quiet');
  orbit.classList.add('sphere');
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.className = 'sphereLines';
  const ctx = cv.getContext('2d');

  let ry = 0.4, rx = -0.32, drag = null, hover = false, onScreen = true, last = 0;
  orbit.addEventListener('pointerenter', () => hover = true);
  orbit.addEventListener('pointerleave', () => { hover = false; drag = null; });
  orbit.addEventListener('focusin', () => hover = true);
  orbit.addEventListener('focusout', () => hover = false);
  orbit.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = [e.clientX, e.clientY, ry, rx]; });
  addEventListener('pointermove', e => { if (!drag) return; ry = drag[2] + (e.clientX - drag[0]) * 0.008; rx = Math.max(-1.1, Math.min(1.1, drag[3] + (e.clientY - drag[1]) * 0.006)); });
  addEventListener('pointerup', () => drag = null);
  new IntersectionObserver(([e]) => onScreen = e.isIntersecting).observe(orbit);

  const rot = ([x, y, z]) => { // önce y ekseni, sonra x ekseni etrafında döndür
    const c = Math.cos(ry), s = Math.sin(ry), x1 = x * c + z * s, z1 = -x * s + z * c;
    const c2 = Math.cos(rx), s2 = Math.sin(rx);
    return [x1, y * c2 - z1 * s2, y * s2 + z1 * c2];
  };
  const proj = ([x, y, z]) => { const k = 2.6 / (2.6 - z); return [x * k, y * k, z, k]; };

  function draw(now) {
    requestAnimationFrame(draw);
    if (!onScreen || document.hidden) return;
    const dt = Math.min(50, now - last); last = now;
    if (!drag && !hover && !calm()) ry += dt * 0.00018;
    if (!cv.isConnected) orbit.prepend(cv);

    const W = orbit.clientWidth, H = orbit.clientHeight, pr = Math.min(devicePixelRatio, 2);
    if (cv.width !== Math.round(W * pr)) { cv.width = Math.round(W * pr); cv.height = Math.round(H * pr); }
    ctx.setTransform(pr, 0, 0, pr, 0, 0); ctx.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * 0.33, cx = W / 2, cy = H / 2;

    // Tel kafes: enlemler ve boylamlar, öndekiler daha parlak
    const ring = (fn) => {
      let prev = null;
      for (let i = 0; i <= 64; i++) {
        const p = proj(rot(fn(i / 64 * Math.PI * 2)));
        if (prev) {
          ctx.strokeStyle = `rgba(138,178,255,${0.05 + 0.22 * ((p[2] + prev[2]) / 2 + 1) / 2})`;
          ctx.beginPath(); ctx.moveTo(cx + prev[0] * R, cy + prev[1] * R); ctx.lineTo(cx + p[0] * R, cy + p[1] * R); ctx.stroke();
        }
        prev = p;
      }
    };
    ctx.lineWidth = 1;
    for (let k = 1; k < 6; k++) { const la = -Math.PI / 2 + k * Math.PI / 6, r = Math.cos(la), y = Math.sin(la); ring(t => [Math.cos(t) * r, y, Math.sin(t) * r]); }
    for (let k = 0; k < 6; k++) { const lo = k * Math.PI / 6; ring(t => [Math.cos(t) * Math.cos(lo), Math.sin(t), Math.cos(t) * Math.sin(lo)]); }

    // Teknoloji düğmeleri küre yüzeyinde (Fibonacci dağılımı)
    const btns = orbit.querySelectorAll('button'), n = btns.length;
    btns.forEach((b, i) => {
      const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996;
      const [x, yy, z, k] = proj(rot([Math.cos(t) * r * 1.08, y * 0.92, Math.sin(t) * r * 1.08]));
      const front = (z + 1) / 2;
      b.style.left = (50 + x * R / W * 100) + '%';
      b.style.top = (50 + yy * R / H * 100) + '%';
      b.style.transform = `scale(${(0.82 + 0.3 * front).toFixed(3)})`;
      b.style.opacity = b.classList.contains('chosen') ? 1 : (0.38 + 0.62 * front).toFixed(3);
      b.style.zIndex = z > 0 ? 3 : 1;
    });
  }
  requestAnimationFrame(draw);
})();
