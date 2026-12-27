'use strict';
// Optional device narration. Keep the written version usable without audio.
(() => {
  const box = document.querySelector('.reading');
  const button = box.querySelector('button');
  const voice = window.speechSynthesis;
  if (!voice || !window.SpeechSynthesisUtterance) return;
  let generation = 0;
  let current;
  function stop(){
    generation++;
    if (current) voice.cancel();
    current = null;
    button.textContent = 'Vorlesen';
    button.setAttribute('aria-pressed','false');
  }
  function refresh(){
    const available = voice.getVoices();
    const german = available.find(v => v.localService && /^de[-_]/i.test(v.lang));
    box.hidden = !german;
    button.onclick = () => {
      if (current) return stop();
      const parts = Array.from(document.querySelectorAll('[data-read]'), p => p.innerText.trim());
      const run = ++generation;
      button.textContent = 'Vorlesen stoppen';
      button.setAttribute('aria-pressed','true');
      function next(){
        if(run !== generation) return;
        if(!parts.length) return stop();
        current = new SpeechSynthesisUtterance(parts.shift());
        current.lang = german.lang;
        current.voice = german;
        current.rate = .94;
        current.onend = next;
        current.onerror = () => {
          if (run !== generation) return;
          box.querySelector('small').textContent = 'Diese Gerätestimme ist gerade nicht verfügbar.';
          stop();
        };
        voice.speak(current);
      }
      next();
    };
  }
  refresh();
  voice.addEventListener('voiceschanged',refresh);
  window.addEventListener('pagehide',stop);
  document.addEventListener('citychange',stop);
})();
