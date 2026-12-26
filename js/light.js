(function () {
  const EMITTED_NM = 530;                      
  const $ = id => document.getElementById(id);

  const earthImg = new Image(); earthImg.src = 'assets/earth.svg';
  const galaxyImg = new Image(); galaxyImg.src = 'assets/galaxy.svg';

  let canvas, ctx, last = 0, phase = 0, earthShift = 0, galaxyShift = 0;

  function colour(nm) {
    if (nm < 380 || nm > 750) return '#777777';
    const stops = [[380,270], [450,240], [495,180], [530,120], [580,55], [620,25], [650,0], [750,0]];
    const i = stops.findIndex(s => s[0] >= nm);
    if (i === 0) return `hsl(270, 100%, 55%)`;
    const [a, ha] = stops[i - 1], [b, hb] = stops[i];
    return `hsl(${ha + (hb - ha) * (nm - a) / (b - a)}, 100%, 55%)`;
  }

  function body(img, x, y, size, fallback, label) {
    if (img.complete && img.naturalWidth) {
      const ratio = Math.min(size / img.naturalWidth, size / img.naturalHeight);
      const w = img.naturalWidth * ratio, h = img.naturalHeight * ratio;
      ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
    }
    else { ctx.beginPath(); ctx.arc(x, y, size / 2, 0, Math.PI * 2); ctx.fillStyle = fallback; ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = '14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(label, x, y + size / 2 + 20);
  }

  function arrow(x, y, beta) {
    if (!beta) return;
    const end = x + beta * 200, head = Math.sign(beta) * 8;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(end, y);
    ctx.moveTo(end - head, y - 6); ctx.lineTo(end, y); ctx.lineTo(end - head, y + 6);
    ctx.stroke();
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const be = Number($('earthSpeed').value);
    const bg = Number($('galaxySpeed').value);
    const beta = Math.round((bg - be) * 100) / 100;    
    const ratio = Math.sqrt((1 + beta) / (1 - beta));    
    const observed = EMITTED_NM * ratio;

    earthShift = (earthShift + be * 80 * dt) % 100;
    galaxyShift = (galaxyShift + bg * 80 * dt) % 100;
    const ex = 180 + earthShift, gx = 820 + galaxyShift, y = 130;

    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, canvas.width, canvas.height);

    const wavelength = 40 * ratio;
    phase += dt * 120 / wavelength * Math.PI * 2;
    ctx.beginPath();
    for (let x = ex + 45; x <= gx - 55; x += 2) {
      const wy = y + 22 * Math.sin((x - ex) / wavelength * Math.PI * 2 + phase);
      x === ex + 45 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
    }
    ctx.strokeStyle = colour(observed); ctx.lineWidth = 3; ctx.stroke();

    body(earthImg, ex, y, 280, '#3b82f6', 'Earth');
    body(galaxyImg, gx, y, 340, '#c9b6ff', 'Galaxy');
    arrow(ex, 55, be); arrow(gx, 55, bg);

    $('relativeSpeed').textContent =
      beta === 0 ? 'none' : `${Math.abs(beta).toFixed(2)}c ${beta > 0 ? 'apart' : 'together'}`;
    const band = observed > 750 ? ' (infrared)' : observed < 380 ? ' (ultraviolet)' : '';
    $('observedNm').textContent = `${Math.round(observed)} nm${band}`;
    requestAnimationFrame(draw);
  }

  document.addEventListener('DOMContentLoaded', () => {
    canvas = $('lightCanvas'); ctx = canvas.getContext('2d');
    requestAnimationFrame(draw);
  });
})();
