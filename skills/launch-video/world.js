// launch-video's page: paints the low sun behind the first screen. One soft sun, its colour a ramp read by
// distance from the centre (core, bloom, rim, then the paper), under film grain. Painted once, and again on resize.
(function () {
  var sky = document.querySelector('canvas.sky'), gr = document.querySelector('canvas.gr');
  if (!sky || !sky.getContext) return;
  var PAPER = [250, 248, 244], CORE = [255, 112, 36], MID = [250, 156, 56], RIM = [252, 210, 158];
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function smooth(a, b, v) { var t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function paint() {
    var box = sky.getBoundingClientRect(), W = 220, H = Math.max(120, Math.round(W * box.height / Math.max(1, box.width)));
    sky.width = W; sky.height = H;
    var ctx = sky.getContext('2d'), img = ctx.createImageData(W, H), px = img.data, asp = H / W, wide = box.width > 860;
    var cx = wide ? 0.74 : 0.5, cy = wide ? 0.36 : 0.26, R = wide ? 0.42 : 0.66, o = 0;
    for (var y = 0; y < H; y++) {
      var v = (y + 0.5) / H, dy = (v - cy) * asp, fade = smooth(0.6, 0.92, v);
      for (var x = 0; x < W; x++) {
        var dx = (x + 0.5) / W - cx, a = Math.atan2(dy, dx);
        var k = Math.sqrt(dx * dx + dy * dy) / (R * (1 + 0.1 * Math.sin(2 * a + 0.6) + 0.05 * Math.sin(3 * a)));
        var c = k < 0.34 ? mix(CORE, MID, smooth(0, 0.34, k)) : k < 0.7 ? mix(MID, RIM, smooth(0.34, 0.7, k)) : mix(RIM, PAPER, smooth(0.7, 1, k));
        var lift = Math.min(1, (1 - smooth(0, 0.2, k)) * 0.16 + Math.exp(-Math.pow((k - 0.84) / 0.07, 2)) * 0.12);
        if (lift > 0) c = mix(c, [255, 238, 204], lift);
        if (fade > 0) c = mix(c, PAPER, fade);
        px[o++] = c[0]; px[o++] = c[1]; px[o++] = c[2]; px[o++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function grain() {
    if (!gr) return; gr.width = 256; gr.height = 256;
    var ctx = gr.getContext('2d'), img = ctx.createImageData(256, 256), s = 20261204;
    for (var i = 0; i < img.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; var n = 128 + ((s >>> 24) - 128) * 0.5; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; img.data[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }
  var t; paint(); grain();
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(paint, 150); });
  var v = document.querySelector('.film video');
  if (v) v.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // Sound stays off until the visitor asks for it. The button is the only control the video has.
  var b = document.querySelector('.snd');
  if (v && b) b.addEventListener('click', function () {
    var on = v.muted; v.muted = !on;
    if (on) { v.volume = 1; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.querySelector('span').textContent = on ? 'Sound is on' : 'Play with sound';
  });
})();
