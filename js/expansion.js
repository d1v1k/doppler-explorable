(function () {
  const galaxies = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 5; col++)
      galaxies.push({ x: 280 + col * 110, y: 150 + row * 100 });
  let home = galaxies[7];   
  let canvas, ctx, slider;
  const earthImg = new Image(); earthImg.src = 'assets/earth.svg';
  const galaxyImg = new Image(); galaxyImg.src = 'assets/galaxy.svg';
  earthImg.onload = galaxyImg.onload = () => { if (ctx) draw(); };

  function draw() {
    const stretch = Number(slider.value);
    const place = g => ({ x: home.x + (g.x - home.x) * stretch, y: home.y + (g.y - home.y) * stretch });
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 1000, 500);

    galaxies.forEach(g => {
      const p = place(g);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)'; ctx.lineWidth = 2;   
      ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      const img = g === home ? earthImg : galaxyImg;
      if (img.complete && img.naturalWidth) {
        const size = 250;  
        const ratio = Math.min(size / img.naturalWidth, size / img.naturalHeight);
        const w = img.naturalWidth * ratio, h = img.naturalHeight * ratio;
        ctx.drawImage(img, p.x - w / 2, p.y - h / 2, w, h);
      }
    });

    const i = galaxies.indexOf(home);
    const sender = place(galaxies[i % 5 < 3 ? i + 2 : i - 2]);
    const nm = 450 * stretch;  
    const hue = nm < 500 ? 240 - (nm - 450) * 1.2 : nm < 580 ? 180 - (nm - 500) * 1.55 : Math.max(0, 56 - (nm - 580) * 0.8);
    ctx.strokeStyle = `hsl(${hue}, 100%, 55%)`; ctx.lineWidth = 3; ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.004) {
      const x = home.x + (sender.x - home.x) * t;
      const y = home.y + Math.sin(t * 10 * Math.PI * 2) * 18;   
      t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    document.getElementById('stretchInfo').textContent =
      `Space is ${stretch.toFixed(2)}× bigger. Light that left at 450 nm is now ${Math.round(nm)} nm.`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('expansionCanvas'); ctx = canvas.getContext('2d');
    slider = document.getElementById('stretch');
    slider.addEventListener('input', draw);
    canvas.addEventListener('click', e => {
      const box = canvas.getBoundingClientRect(), s = Number(slider.value);
      const x = (e.clientX - box.left) * 1000 / box.width, y = (e.clientY - box.top) * 500 / box.height;
      const hit = galaxies.find(g => Math.hypot(home.x + (g.x - home.x) * s - x, home.y + (g.y - home.y) * s - y) < 25);
      if (hit) {
        home = hit; draw();
      }
    });
    draw();
  });
})();
