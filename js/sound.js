(function () {
  const SOUND_SPEED = 343; 
  const SOURCE_HZ = 800;
  let audioContext = null;
  let oscillator = null;
  let gainNode = null;
  let soundMode = null;

  const ambulanceImg = new Image();
  ambulanceImg.src = 'assets/ambulance.svg';

  const personImg = new Image();
  personImg.src = 'assets/person.svg';

  const source = {
    canvas: null, ctx: null, speed: 80, x: 210, playing: false,
    lastTime: 0, waves: [], time: 0, lastEmit: -1, direction: 1
  };
  const observer = { canvas: null, ctx: null, speed: 80, x: 80, direction: 1,
  playing: false, waves: [], time: 0, lastEmit: -1 };
  const visualRatio = kmh => 0.7 * Math.sqrt(kmh / 200);

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function sourceFrequencies(speedKmh) {
    const metresPerSecond = speedKmh / 3.6;
    return {
      approaching: SOURCE_HZ * SOUND_SPEED / (SOUND_SPEED - metresPerSecond),
      receding: SOURCE_HZ * SOUND_SPEED / (SOUND_SPEED + metresPerSecond)
    };
  }
  function getObserverFreq() {
  const v = observer.speed / 3.6;
  const approaching = (observer.canvas.width / 2 - observer.x) * observer.direction > 0;
  return SOURCE_HZ * (SOUND_SPEED + (approaching ? v : -v)) / SOUND_SPEED;
}

  function startTone(mode) {
    stopTone();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      audioContext = new AudioCtx();
      oscillator = audioContext.createOscillator();
      gainNode = audioContext.createGain();
      oscillator.type = 'sine';
      gainNode.gain.value = 0.035;
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.start();
      soundMode = mode;
      updateTone();
      return true;
    } catch (error) {
      stopTone();
      return false;
    }
  }

  function stopTone() {
    if (oscillator) {
      try { oscillator.stop(); } catch (_) { }
      try { oscillator.disconnect(); } catch (_) { }
    }
    if (gainNode) { try { gainNode.disconnect(); } catch (_) { } }
    if (audioContext) { try { audioContext.close(); } catch (_) { } }
    oscillator = null; gainNode = null; audioContext = null; soundMode = null;
  }

  function updateTone() {
    if (!oscillator || !audioContext || !soundMode) return;
    let frequency = SOURCE_HZ;
    if (soundMode === 'source' && source.playing) frequency = getFreq();
    if (soundMode === 'observer' && observer.playing) frequency = getObserverFreq();
    oscillator.frequency.setTargetAtTime(clamp(frequency, 100, 1800), audioContext.currentTime, 0.04);
  }

  function getFreq() {

    const distance = source.canvas.width * 0.78 - source.x; //0.78 listenerX
    const approaching = distance * source.direction > 0;
    const values = sourceFrequencies(source.speed);
    if (approaching) {
        return values.approaching;
    } else {
        return values.receding;
    }
  }


  function drawRoad(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#657f69'; ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.fillStyle = '#323232'; ctx.fillRect(0, h * 0.69, w, h * 0.19);
    ctx.strokeStyle = 'rgb(232, 205, 0)'; ctx.lineWidth = 3; ctx.setLineDash([26, 22]);
    ctx.beginPath(); ctx.moveTo(0, h * 0.785); ctx.lineTo(w, h * 0.785); ctx.stroke(); ctx.setLineDash([]);
  }

 function drawAmbulance(ctx, x, y, scale, direction = source.direction) {
  if (!ambulanceImg.complete || !ambulanceImg.naturalWidth) return;

  const ratio = Math.min(110 * scale / ambulanceImg.naturalWidth, 65 * scale / ambulanceImg.naturalHeight);
  const width = ambulanceImg.naturalWidth * ratio;
  const height = ambulanceImg.naturalHeight * ratio;

  ctx.save();
  ctx.translate(x, y);
  if (direction === -1) ctx.scale(-1, 1);
  ctx.drawImage(ambulanceImg, -width / 2, -height / 2, width, height);
  ctx.restore();
}


  function drawPerson(ctx, x, y, label, scale) {
    if (!personImg.complete || !personImg.naturalWidth) return;

    const maxWidth = 110 * scale;
    const maxHeight = 65 * scale;

    const ratio = Math.min(
        maxWidth / personImg.naturalWidth,
        maxHeight / personImg.naturalHeight
    );

    const width = personImg.naturalWidth * ratio;
    const height = personImg.naturalHeight * ratio;

    ctx.drawImage(
        personImg,
        x - width / 2,
        y - height / 2,
        width,
        height
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '13px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 55);
}

  function drawSourceScene(now) {
    const ctx = source.ctx; const w = source.canvas.width; const h = source.canvas.height;
    drawRoad(ctx, w, h);
    const sourceY = h * 0.67;
    const listenerX = w * 0.78;
    source.waves = source.waves.filter(wave => source.time - wave.time < 4.5);
    source.waves.forEach(wave => {
      const age = source.time - wave.time;
      const radius = age * 220;
      if (radius > 3) {
        ctx.beginPath(); ctx.arc(wave.x, sourceY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(20, 60, 100, .55)'; ctx.lineWidth = 2; ctx.stroke();
      }
    });
    drawPerson(ctx, listenerX, sourceY + 5, 'YOU', 1.5);
    drawAmbulance(ctx, source.x, sourceY - 2, 3.5);
    ctx.fillStyle = '#000000'; ctx.font = '13px system-ui'; ctx.textAlign = 'left';
    ctx.fillText((listenerX - source.x) * source.direction > 0 ? 'Approaching' : 'Receding', source.x - 38, 170);
    if (source.playing) {
      source.time += source.delta || 0;
        const speedPx = 220 * visualRatio(source.speed);        
        source.x += speedPx * source.direction * (source.delta || 0);
        if (source.x > w * .9) { source.x = w * .9; source.direction = -1; }
        if (source.x < w * .12 && source.direction < 0) { source.x = w * .12; source.direction = 1; }
        if (source.time - source.lastEmit >= 0.36) {
        source.waves.push({ x: source.x, time: source.time });
        source.lastEmit = source.time;
        }
        updateTone();
    }
  }

  function drawObserverScene() {
  const ctx = observer.ctx; const w = observer.canvas.width; const h = observer.canvas.height;
  const dt = source.delta || 0;
  const sirenX = w / 2; const roadY = h * 0.67;

  if (observer.playing) {
    observer.time += dt;
    observer.x += 220 * visualRatio(observer.speed) * observer.direction * dt;
    if (observer.x > w * .92) { observer.x = w * .92; observer.direction = -1; }
    if (observer.x < w * .08) { observer.x = w * .08; observer.direction = 1; }
    if (observer.time - observer.lastEmit >= 0.36) {
      observer.waves.push({ time: observer.time }); observer.lastEmit = observer.time;
    }
    updateTone();
  }

  drawRoad(ctx, w, h);
  observer.waves = observer.waves.filter(wave => observer.time - wave.time < 4.5);
  const distance = Math.abs(observer.x - sirenX);
  let hit = false;
  observer.waves.forEach(wave => {
    const radius = (observer.time - wave.time) * 220;
    if (Math.abs(radius - distance) < 7) hit = true;
    ctx.beginPath(); ctx.arc(sirenX, roadY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20, 60, 100, .55)'; ctx.lineWidth = 2; ctx.stroke();
  });

  drawAmbulance(ctx, sirenX, roadY - 2, 3.5, 1);
  if (hit) {
    ctx.beginPath(); ctx.arc(observer.x, roadY + 5, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 215, 0, .7)'; ctx.fill();
  }
  drawPerson(ctx, observer.x, roadY + 5, 'YOU', 1.5);
  ctx.fillStyle = '#000'; ctx.font = '13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText((sirenX - observer.x) * observer.direction > 0 ? 'Approaching' : 'Receding', observer.x, 170);
}

  function frame(now) {
    if (!source.lastTime) source.lastTime = now;
    const elapsed = Math.min(.05, (now - source.lastTime) / 1000);
    source.lastTime = now;
    source.delta = elapsed;
    drawSourceScene(now);

    drawObserverScene();
    requestAnimationFrame(frame);
  }

  function init() {
    source.canvas = document.getElementById('sourceCanvas'); source.ctx = source.canvas.getContext('2d');
    observer.canvas = document.getElementById('observerCanvas');
    observer.ctx = observer.canvas.getContext('2d');  
    requestAnimationFrame(frame);
  }

  function setSourceSpeed(value) { source.speed = Number(value); }
  function toggleSource() {
    source.playing = !source.playing;
    updateTone();
    return source.playing;
  }
    function resetSource() { source.playing = false; source.x = 210; source.waves = []; source.direction = 1; source.time = 0; source.lastEmit = -1; updateTone(); }
  function setObserverSpeed(value) { observer.speed = Number(value); updateTone(); }
    function toggleObserver() { observer.playing = !observer.playing; updateTone(); return observer.playing; }
    function resetObserver() {
    observer.playing = false; observer.x = 80; observer.direction = 1;
    observer.waves = []; observer.time = 0; observer.lastEmit = -1; updateTone();
    }
  function toggleSound(mode) {
    if (soundMode === mode) { stopTone(); return false; }
    return startTone(mode);
  }

window.SoundSim = { init, setSourceSpeed, toggleSource, resetSource, setObserverSpeed, toggleObserver, resetObserver, toggleSound, stopTone, getFreq, getObserverFreq };
})();
