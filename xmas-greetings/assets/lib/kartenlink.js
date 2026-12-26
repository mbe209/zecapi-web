/* Kartenformat #k1 + Base64url(JSON als UTF-8) + vier Prüfziffern.
   Jeder mit dem Link kann den Inhalt lesen. Die Prüfsumme erkennt Kopierfehler. */
(() => {
  'use strict';
  const utf8 = new TextEncoder();
  const reader = new TextDecoder('utf-8', { fatal: true });

  function valid(fields) {
    if (!Array.isArray(fields) || fields.length !== 5) return false;
    const [motiv, finale, an, von, text] = fields;
    const choice = n => Number.isInteger(n) && n >= 0 && n <= 2;
    const string = (s, max) => typeof s === 'string' && s.length <= max &&
      !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\uD800-\uDFFF]/u.test(s);
    const name = s => string(s, 40) && !/[\r\n\t]/.test(s);
    return choice(motiv) && choice(finale) && name(an) && name(von) &&
      string(text, 280) && text.trim().length > 0;
  }

  function checksum(data) {
    // CRC-16/CCITT-FALSE
    let crc = 0xffff;
    for (const byte of data) {
      crc ^= byte << 8;
      for (let bit = 0; bit < 8; bit++) {
        crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
      }
    }
    return crc.toString(16).padStart(4, '0');
  }

  function fragment(data) {
    const b64 = btoa(String.fromCharCode(...data))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return '#k1' + b64 + checksum(data);
  }

  function encode({ motiv, finale, an = '', von = '', text }) {
    const fields = [motiv, finale, an, von, text];
    if (!valid(fields)) throw new TypeError('Bitte prüfe deinen Gruß und die Namensfelder.');
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = fragment(utf8.encode(JSON.stringify(fields)));
    return url.href;
  }

  function decode(hash) {
    if (typeof hash !== 'string' || hash.length > 1600 ||
        !/^#k1[A-Za-z0-9_-]+[a-f0-9]{4}$/.test(hash)) return null;
    try {
      const b64 = hash.slice(3, -4).replace(/-/g, '+').replace(/_/g, '/');
      const data = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      if (fragment(data) !== hash) return null;
      const fields = JSON.parse(reader.decode(data));
      if (!valid(fields)) return null;
      const [motiv, finale, an, von, text] = fields;
      return { motiv, finale, an, von, text };
    } catch {
      return null;
    }
  }

  function qr(url, canvas) {
    // Byte-Modus, Fehlerkorrektur M. Vier Module Ruhezone an allen Seiten.
    if (typeof url !== 'string' || !url) throw new TypeError('Der Kartenlink fehlt.');
    const data = utf8.encode(url);
    if (data.length > 2331) throw new RangeError('Der Link ist zu lang für einen QR-Code.');
    const code = window.WeihnachtspostQR(String.fromCharCode(...data));
    const n = code.getModuleCount();
    const step = Math.ceil(900 / (n + 8));
    const size = (n + 8) * step;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Der QR-Code lässt sich hier nicht zeichnen.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (code.isDark(y, x)) ctx.fillRect((x + 4) * step, (y + 4) * step, step, step);
      }
    }
    return canvas;
  }

  window.KartenLink = Object.freeze({ encode, decode, qr });
})();
