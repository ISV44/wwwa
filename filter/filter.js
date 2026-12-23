// Nudity check for photos and video frames. Runs on the phone itself: nothing is sent anywhere and it costs nothing.
// Model: nsfwjs MobileNetV2 (MIT licence). Classes: 0 Drawing, 1 Hentai, 2 Neutral, 3 Porn, 4 Sexy.
var LIMIT_NUDE = 0.45, LIMIT_SEXY = 0.70, SIZE = 224, net = null;
// The phone only finds the method when the number of values matches exactly
function say(name) { if (window.Filter) window.Filter[name].apply(window.Filter, Array.prototype.slice.call(arguments, 1)); }
function unb64(s) {
  var t = atob(s), u = new Uint8Array(t.length);
  for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
  return u;
}
async function start() {
  try {
    await tf.ready();
    var parts = [unb64(window.group1_shard1of2), unb64(window.group1_shard2of2)];
    var all = new Uint8Array(parts[0].length + parts[1].length);
    all.set(parts[0], 0); all.set(parts[1], parts[0].length);
    var m = window.model;
    net = await tf.loadGraphModel(tf.io.fromMemory({
      modelTopology: m.modelTopology, format: m.format,
      weightSpecs: m.weightsManifest[0].weights, weightData: all.buffer
    }));
    say('ready');
  } catch (e) { say('failed', String(e)); }
}
function scores(img) {
  var c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE;
  var g = c.getContext('2d'); g.drawImage(img, 0, 0, SIZE, SIZE);
  var px = g.getImageData(0, 0, SIZE, SIZE).data, f = new Float32Array(SIZE * SIZE * 3);
  for (var i = 0, j = 0; i < px.length; i += 4) { f[j++] = px[i] / 255; f[j++] = px[i + 1] / 255; f[j++] = px[i + 2] / 255; }
  return tf.tidy(function () { return Array.from(net.predict(tf.tensor4d(f, [1, SIZE, SIZE, 3])).dataSync()); });
}
function isBad(p) { return p[1] + p[3] > LIMIT_NUDE || p[1] + p[3] + p[4] > LIMIT_SEXY; }
function checkFrame(b64) {
  var img = new Image();
  img.onload = function () {
    try {
      var p = scores(img);
      // Anything odd (not five numbers) counts as "couldn't check", so it is never let through
      if (p.length !== 5 || p.some(function (x) { return !isFinite(x); })) return say('failed', 'bad scores');
      say('result', isBad(p));
    } catch (e) { say('failed', String(e)); }
  };
  img.onerror = function () { say('failed', 'image'); };
  img.src = 'data:image/jpeg;base64,' + b64;
}
window.addEventListener('load', start);
