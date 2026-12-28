'use strict';
// Berlin is on CET on 31 December. Only the midnight globe redirects before the premiere.
const shopRelease = Date.parse('2026-12-31T23:59:00+01:00');
const premiere = Date.parse('2026-12-31T23:59:59+01:00');
if (document.currentScript.hasAttribute('data-guard')) {
  const localPreview = location.protocol === 'file:' && location.hash === '#vorschau';
  if (!localPreview && Date.now() < premiere) location.replace('../index.html#silvester');
  else document.documentElement.hidden = false;
}
