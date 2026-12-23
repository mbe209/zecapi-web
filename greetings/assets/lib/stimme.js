/* Deutsche Vorlesestimme. play direkt aus dem Klickhandler aufrufen. */
(() => {
  'use strict';
  let active = null;

  // Einige Geräte laden ihre Stimmen erst beim ersten Abruf.
  try { window.speechSynthesis?.getVoices(); } catch { /* Im Player erneut prüfen. */ }

  function germanVoice(voices) {
    const male = /\b(male|männlich|markus|martin|stefan|yannick|daniel|conrad|killian|christoph|florian|ralf|bernd|hans|thomas|jonas|sebastian|klaus|max)\b/i;
    function rank(v) {
      return (v.localService ? 100 : 0) +
        (male.test([v.name, v.voiceURI, v.gender].join(' ')) ? 20 : 0) +
        (/^de[-_]DE$/i.test(v.lang) ? 8 : 0) +
        (/premium|natural|enhanced|erweitert/i.test(v.name) ? 2 : 0) +
        (v.default ? 1 : 0);
    }
    return voices.filter(v => /^de(?:[-_]|$)/i.test(v.lang))
      .sort((a, b) => rank(b) - rank(a))[0];
  }

  function script({ an = '', von = '', text }) {
    an = an.trim();
    von = von.trim();
    text = text.trim();
    const startsWithWish = /^frohe\s+weihnachten\b/i.test(text);
    const intro = startsWithWish ? (an ? 'Hallo ' + an + '!' : '') :
      'Frohe Weihnachten' + (an ? ', ' + an : '') + '!';
    if (von && !/[.!?…]$/u.test(text)) text += '.';
    return [intro, text, von && 'Ein Weihnachtsgruß von ' + von + '.']
      .filter(Boolean).join(' ').replace(/\s+/gu, ' ');
  }

  // Kurze Abschnitte halten auch auf Geräten mit begrenzter Sprechdauer durch.
  function chunks(text) {
    const parts = [];
    while (text.length > 140) {
      const head = text.slice(0, 141);
      const pause = Math.max(...['. ', '! ', '? ', '… ', ', '].map(p => head.lastIndexOf(p)));
      const cut = pause >= 48 ? pause + 1 : head.lastIndexOf(' ');
      if (cut < 1) break;
      parts.push(text.slice(0, cut));
      text = text.slice(cut + 1);
    }
    parts.push(text);
    return parts;
  }

  function stop() {
    const current = active;
    active = null;
    current?.clear(true);
  }

  function play(card, hooks = {}) {
    stop();
    const words = script(card);
    let synth, timer, started = false, silent = false, next = 0;
    const queue = [];
    const job = active = { clear };
    const live = () => active === job && !silent;

    function clear(cancel) {
      clearTimeout(timer);
      synth?.removeEventListener?.('voiceschanged', choose);
      if (!queue.length) return;
      for (const line of queue) line.onstart = line.onend = line.onerror = line.onboundary = null;
      queue.length = 0;
      if (cancel) {
        try { synth.cancel(); } catch { /* Keine aktive Wiedergabe mehr. */ }
      }
    }

    function finish() {
      if (active !== job) return;
      active = null;
      clear(false);
      hooks.onEnd?.();
    }

    function fallback() {
      if (!live()) return;
      silent = true;
      clear(true);
      const readingTime = Math.max(4500, words.length * 55, words.split(' ').length * 330);
      timer = setTimeout(finish, Math.min(readingTime, 28000));
      hooks.onFallback?.();
    }

    function deadline(ms) {
      clearTimeout(timer);
      timer = setTimeout(fallback, ms);
    }

    function choose() {
      if (!live() || queue.length) return;
      try {
        const voices = synth.getVoices();
        if (!voices.length) return; // voiceschanged oder Zeitlimit
        const voice = germanVoice(voices);
        if (!voice) return fallback();
        synth.removeEventListener?.('voiceschanged', choose);
        if (synth.paused) synth.resume();
        deadline(5000);
        for (const [i, part] of chunks(words).entries()) {
          const line = new window.SpeechSynthesisUtterance(part);
          line.voice = voice;
          line.lang = voice.lang;
          line.rate = 0.96;
          line.pitch = 0.97;
          line.onstart = () => {
            if (!live() || i < next) return;
            next = i;
            deadline(Math.min(45000, 5500 + part.length * 150));
            if (started) return;
            started = true;
            hooks.onStart?.();
          };
          line.onboundary = event => {
            if (live() && i === next && (!event.name || event.name === 'word')) hooks.onBeat?.();
          };
          line.onerror = () => { if (i >= next) fallback(); };
          line.onend = () => {
            if (!live() || i < next) return;
            next = i + 1;
            if (next < queue.length) return deadline(4000);
            if (started) finish();
            else fallback();
          };
          queue.push(line);
        }
        // Alle Abschnitte noch im selben Nutzerklick an das Gerät übergeben.
        for (const line of queue) synth.speak(line);
      } catch {
        fallback();
      }
    }

    try {
      synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance) return fallback();
      deadline(1400);
      synth.addEventListener?.('voiceschanged', choose);
      choose();
    } catch {
      fallback();
    }
  }

  window.Stimme = Object.freeze({ play, stop });
})();
