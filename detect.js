// Looks for a pitch near targetHz (within about a major third either side) in a block of samples.
// Always returns { freq, clarity, rms }; freq is null when no clear note is in that range.
function detectPitch(buf, sampleRate, targetHz, minClarity) {
  var n = buf.length, i, tau;
  var sum = 0;
  for (i = 0; i < n; i++) sum += buf[i] * buf[i];
  var rms = Math.sqrt(sum / n);
  var out = { freq: null, clarity: 0, rms: rms };
  if (rms < 0.0004) return out;
  var minTau = Math.floor(sampleRate / (targetHz * 1.297));
  var maxTau = Math.ceil(sampleRate / (targetHz / 1.297));
  if (minTau < 2 || maxTau >= n / 2) return out;
  var w = n - maxTau, count = maxTau - minTau + 1;
  var nsdf = new Float32Array(count), best = -1, bestVal = -Infinity;
  for (tau = minTau; tau <= maxTau; tau++) {
    var acf = 0, m = 0;
    for (i = 0; i < w; i++) { var a = buf[i], b = buf[i + tau]; acf += a * b; m += a * a + b * b; }
    var v = m > 0 ? (2 * acf) / m : 0;
    nsdf[tau - minTau] = v;
    if (v > bestVal) { bestVal = v; best = tau - minTau; }
  }
  out.clarity = bestVal;
  if (best <= 0 || best >= count - 1) return out;      // strongest match is at the edge: note is out of range
  if (bestVal < (minClarity || 0.6)) return out;
  var y0 = nsdf[best - 1], y1 = nsdf[best], y2 = nsdf[best + 1];
  var denom = y0 - 2 * y1 + y2;
  var shift = denom !== 0 ? 0.5 * (y0 - y2) / denom : 0;
  out.freq = sampleRate / (best + minTau + shift);
  return out;
}
if (typeof module !== "undefined") module.exports = { detectPitch: detectPitch };
