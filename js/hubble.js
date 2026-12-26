(function () {
  const GALAXIES = [
    {name: 'Andromeda', d: 2.5, v: -300},
    {name: 'Whirlpool', d: 28, v: 460},
    {name: 'M87', d: 54, v: 1280},
    {name: 'NGC 3311', d: 190, v: 3800},
    {name: 'NGC 4889', d: 320, v: 6500}
  ];
  const H_ALPHA = 656.3;   
  const C = 300000;        
  const found = new Set();
  let ctx;

  const px = d => 80 + d / 350 * 880;
  const py = v => 340 - (v + 500) / 7500 * 310;

  function draw() {
    ctx.clearRect(0, 0, 1000, 390);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(80, 20); ctx.lineTo(80, 340); ctx.lineTo(970, 340);
    ctx.moveTo(80, py(0)); ctx.lineTo(970, py(0)); ctx.stroke();

    ctx.fillStyle = '#000'; ctx.font = '13px system-ui'; ctx.textAlign = 'center';
    [0, 100, 200, 300].forEach(d => ctx.fillText(d, px(d), 358));
    ctx.fillText('Distance (millions of light years)', 525, 380);
    ctx.textAlign = 'right';
    [0, 2000, 4000, 6000].forEach(v => ctx.fillText(v, 72, py(v) + 4));
    ctx.textAlign = 'left';
    ctx.fillText('Speed away from us (km/s)', 88, 22);

    found.forEach(g => {
      ctx.beginPath(); ctx.arc(px(g.d), py(g.v), 7, 0, Math.PI * 2);
      ctx.fillStyle = g.v < 0 ? '#2563eb' : '#dc2626'; ctx.fill();
      ctx.fillStyle = '#000'; ctx.fillText(g.name, px(g.d) + 10, py(g.v) + 14);
    });

    if (found.size === GALAXIES.length) {  
      let top = 0, bottom = 0;
      found.forEach(g => { top += g.d * g.v; bottom += g.d * g.d; });
      const slope = top / bottom;
      ctx.strokeStyle = '#dc2626'; ctx.setLineDash([8, 6]); ctx.beginPath();
      ctx.moveTo(px(0), py(0)); ctx.lineTo(px(340), py(slope * 340)); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    ctx = document.getElementById('hubbleCanvas').getContext('2d');
    const buttons = document.getElementById('galaxyButtons');
    const info = document.getElementById('galaxyInfo');
    GALAXIES.forEach(g => {
      const button = document.createElement('button');
      button.textContent = g.name;
      button.addEventListener('click', () => {
        found.add(g);
        const seen = H_ALPHA * (1 + g.v / C);
        info.textContent = `${g.name}: light that left at ${H_ALPHA} nm arrives at ${seen.toFixed(1)} nm (${g.v < 0 ? 'blueshift, coming towards us' : 'redshift, moving away'}).` +
          (found.size === GALAXIES.length ? ' See the pattern? The farther away, the faster it recedes.' : '');
        draw();
      });
      buttons.appendChild(button);
    });
    draw();
  });
})();
