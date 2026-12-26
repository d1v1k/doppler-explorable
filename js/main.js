(function () {
  const $ = (id) => document.getElementById(id);

  function updateSourceReadouts() {
    const speed = Number($('sourceSpeed').value);
    SoundSim.setSourceSpeed(speed);
    $('sourceSpeedValue').textContent = `${speed} km/h`;
    $('approachHz').textContent = `${Math.round(SoundSim.getFreq())} Hz`;
  }

  function initSourceControls() {
    $('sourceSpeed').addEventListener('input', updateSourceReadouts);
    $('sourcePlay').addEventListener('click', () => {
      const playing = SoundSim.toggleSource();
      $('sourcePlay').textContent = playing ? 'Pause simulation' : 'Play simulation';
    });
    $('sourceSound').addEventListener('click', () => {
      const active = SoundSim.toggleSound('source');
      $('sourceSound').textContent = active ? 'Mute sound' : 'Hear pitch shift';
      $('sourceSound').setAttribute('aria-pressed', String(active));
      $('observerSound').textContent = 'Hear pitch shift';
    });
    $('sourceReset').addEventListener('click', () => {
        SoundSim.resetSource();
        $('sourcePlay').textContent = 'Play simulation';
    });
  }

  function updateFrequencyLoop() {
    $('approachHz').textContent =
        `${Math.round(SoundSim.getFreq())} Hz`;

    $('observerHz').textContent = 
        `${Math.round(SoundSim.getObserverFreq())} Hz`;

    requestAnimationFrame(updateFrequencyLoop);
  }

  function initObserverControls() {
    $('observerSpeed').addEventListener('input', () => {
        const speed = Number($('observerSpeed').value);
        SoundSim.setObserverSpeed(speed);
        $('observerSpeedValue').textContent = `${speed} km/h`;
    });
    $('observerPlay').addEventListener('click', () => {
        $('observerPlay').textContent = SoundSim.toggleObserver() ? 'Pause simulation' : 'Play simulation';
    });
    $('observerSound').addEventListener('click', () => {
        const active = SoundSim.toggleSound('observer');
        $('observerSound').textContent = active ? 'Mute sound' : 'Hear pitch shift';
        $('sourceSound').textContent = 'Hear pitch shift';
    });
    $('observerReset').addEventListener('click', () => {
        SoundSim.resetObserver();
        $('observerPlay').textContent = 'Play simulation';
    });
    }

  function init() {
    SoundSim.init();
    initSourceControls();
    initObserverControls();
    updateSourceReadouts();
    updateFrequencyLoop();
  }

  document.addEventListener('DOMContentLoaded', init);
  window.addEventListener('pagehide', () => SoundSim.stopTone());
})();
