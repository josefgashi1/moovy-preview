// Runs first, before the stylesheet. Plain script, no imports.
// It marks the page (js, grey, reduced) and makes sure the loader can never stay up forever:
// no 3D, a script that fails, or a load that hangs all end in the plain version of the page.
(function () {
  var d = document.documentElement, q = location.search;
  d.classList.add('js');
  if (/[?&]grey\b/.test(q)) d.classList.add('grey');                   // ?grey: the approved grey box, for checking layout and timing
  var reduced = /[?&]still\b/.test(q);                                // ?still shows the reduced-motion version on any device
  try { reduced = reduced || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser: full motion */ }
  if (reduced) d.classList.add('reduced');
  // Studio photographs lie over the jars when they stand still. ?live or ?3d shows the live jars alone; so do the grey view and the reduced-motion version.
  if (!reduced && !/[?&](grey|live|3d)\b/.test(q)) d.classList.add('photo');
  var ok = false;
  try {
    var c = document.createElement('canvas'), g = window.WebGL2RenderingContext && c.getContext('webgl2');
    ok = !!g;
    if (g) { var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  } catch (e) { ok = false; }
  function fail(why) {
    if (d.classList.contains('failed')) return;
    d.classList.add('failed', 'ready');
    d.setAttribute('data-failed', why);
    try { window.dispatchEvent(new Event('moovy:failed')); } catch (e) { /* nothing listens yet */ }
  }
  window.moovyBoot = { no3d: !ok || /[?&]no3d\b/.test(q), reduced: reduced, fail: fail };   // ?no3d shows the plain version on any device
  if (window.moovyBoot.no3d) fail(ok ? 'asked' : 'no-webgl');
  setTimeout(function () { if (!d.classList.contains('ready')) fail('timeout'); }, 20000);
})();
