'use strict';
const $ = id => document.getElementById(id), lens = $('lens'), ui = $('ui'), dot = $('dot');
const S = { W: 1280, H: 720, d: 48.9, scale: 1, page: 0, gaze: { x: 640, y: 360 }, look: null, pinch: false, scroll: 0, scroll0: 0, test: null, stats: { hf: 0, ef: 0 } };
const say = (t, ms = 2500) => { $('msg').textContent = t; clearTimeout(say.t); if (ms) say.t = setTimeout(() => $('msg').textContent = '', ms); };
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random());

// ---------- display
function layout() {
  const [w, h, diag] = $('mod').value.split('x').map(Number); S.W = w; S.H = h;
  const flat = 2 * Math.tan(diag * Math.PI / 360), k = flat / Math.hypot(w, h);          // flat width per pixel at distance 1
  S.d = Math.tan(Math.PI / 180) / k; S.hdeg = 2 * Math.atan(w * k / 2) * 180 / Math.PI;
  const m = $('room').getBoundingClientRect(), fit = Math.min((m.width - 24) / w, (m.height - 60) / h);
  let s = fit; if ($('tru').checked) { const pxcm = screen.width / Math.max(1, +$('scw').value); s = +$('dst').value * k * pxcm; if (s > fit * 1.02) say('True size does not fit this window. Sit closer or use full screen.', 5000); s = Math.min(s, fit); }
  S.scale = s; lens.style.cssText = `width:${w}px;height:${h}px;transform:scale(${s});--d:${S.d}px`; $('box').style.width = w * s + 'px'; $('box').style.height = h * s + 'px'; draw();
}
const TXT = 'The glasses run a small Linux computer. Look at something to pick it, then pinch to press it. When the keyboard is near, tap a thumb key instead. '.repeat(14);
function draw() {
  const { W, H, d } = S; if (S.test) return drawTest();
  if (S.page === 0) { const n = ['Mail', 'Map', 'Notes', 'Terminal', 'Music', 'Camera'], c = 3, s = Math.min(3.4 * d, (W - 5 * d) / 3), g = Math.min(1.6 * d, (W - 3 * s) / 4), x0 = (W - 3 * s - 2 * g) / 2, hh = Math.min(s, (H - 4.6 * d) / 2), y0 = H / 2 - hh - .4 * d;
    ui.innerHTML = '<div class="pg"><div class="clock"></div></div>' + n.map((t, i) => `<div class="t" data-t="${t}" style="left:${x0 + (i % c) * (s + g)}px;top:${y0 + (i / c | 0) * (hh + .8 * d) + .4 * d}px;width:${s}px;height:${hh}px;font-size:${.5 * d}px">${t}</div>`).join(''); clock(); }
  else if (S.page === 1) ui.innerHTML = `<div class="read"><div id="sc" style="font-size:${.5 * d}px;line-height:1.5">${TXT}</div></div>`;
  else { const cw = Math.min(S.W / 80, .3 * d); ui.innerHTML = `<div class="pg mono" style="font-size:${cw / .6}px;padding:${.4 * d}px">` + ['yves@glasses ~ $ free -h', '               total        used        free', 'Mem:           3.8Gi       912Mi       2.1Gi', '', 'yves@glasses ~ $ ls prototype', 'boards  eyes  frame  hands  spec.md', '', 'Text here is about ' + (cw * 1.67 / d * .7).toFixed(2) + '° tall. Can you read it easily?', '0123456789  il1| O0  {}[]()  the quick brown fox', 'yves@glasses ~ $ █'].join('\n') + '</div>'; }
  scroll();
}
const clock = () => { const c = ui.querySelector('.clock'); if (c) c.textContent = new Date().toTimeString().slice(0, 5); }; setInterval(clock, 5000);
const scroll = () => { const s = $('sc'); if (s) { S.scroll = Math.max(-(s.offsetHeight - 3 * S.d), Math.min(0, S.scroll)); s.style.transform = `translateY(${S.scroll}px)`; } };
const page = k => { if (S.test) return; S.page = (S.page + k + 3) % 3; S.scroll = 0; draw(); };

// ---------- what is being looked at: the nearest target, with a little reach round it
function pick(p) { let b = null, bd = .8 * S.d; for (const e of ui.querySelectorAll('.t')) { const x = e.offsetLeft, y = e.offsetTop, dx = Math.max(x - p.x, 0, p.x - x - e.offsetWidth), dy = Math.max(y - p.y, 0, p.y - y - e.offsetHeight), q = Math.hypot(dx, dy) + 1e-3 * Math.hypot(x + e.offsetWidth / 2 - p.x, y + e.offsetHeight / 2 - p.y); if (q < bd) { bd = q; b = e; } } return b; }
const trail = new Core.Trail(), fx = new Core.OneEuro(1.4, .012), fy = new Core.OneEuro(1.4, .012);
function setGaze(x, y, t = performance.now()) { S.gaze = { x: fx.step(x, t), y: fy.step(y, t) }; trail.push(t, S.gaze.x, S.gaze.y);
  dot.style.left = S.gaze.x + 'px'; dot.style.top = S.gaze.y + 'px'; const e = pick(S.gaze); if (e !== S.look) { S.look && S.look.classList.remove('look'); e && e.classList.add('look'); S.look = e; } }

// mouse stand-in: a slow drift plus small jitter, like a real tracker
let mouse = { x: 640, y: 360 }, bias = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
$('room').addEventListener('pointermove', e => { const r = lens.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) / S.scale, y: (e.clientY - r.top) / S.scale }; });
function mouseGaze(t) { const er = +$('err').value * S.d; if (t > bias.next) { const a = Math.random() * 6.283; bias.tx = Math.cos(a); bias.ty = Math.sin(a); bias.next = t + 2500; } bias.x += (bias.tx - bias.x) * .02; bias.y += (bias.ty - bias.y) * .02; setGaze(mouse.x + er * bias.x + gauss() * er * .15, mouse.y + er * bias.y + gauss() * er * .15, t); }

// ---------- acting
function press(src, back = 0) { const t = performance.now(), p = back ? (trail.at(t - back) || S.gaze) : S.gaze, e = pick(p); dot.classList.add('pin');
  if (S.test) return S.test.hit(e, src, t);
  if (e) { e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 220); say(`${e.dataset.t}: ${src}`); } }
const release = () => dot.classList.remove('pin');
addEventListener('keydown', e => { if (/^(INPUT|SELECT|BUTTON)$/.test(e.target.tagName) && e.code !== 'KeyC') return; if (S.cal) return S.cal.key(e);
  if (e.code === 'Space' && !e.repeat) { e.preventDefault(); press('key'); } else if (e.code === 'ArrowRight') page(1); else if (e.code === 'ArrowLeft') page(-1); else if (e.code === 'KeyC') recenter(); else if (e.code === 'Escape' && S.test) endTest(true); });
addEventListener('keyup', e => { if (e.code === 'Space') release(); });

// ---------- hands
const gest = new Core.Gestures(); let hands = null, hv = null, hs = null, hrun = 0;
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
async function openCam(id, w, h) { return navigator.mediaDevices.getUserMedia({ video: { deviceId: id ? { exact: id } : undefined, width: { ideal: w }, height: { ideal: h }, frameRate: { ideal: 60 } } }); }
const stop = s => s && s.getTracks().forEach(t => t.stop());
async function video(stream) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream; await v.play(); return v; }
async function startHands(id) { const my = ++hrun; stop(hs); hs = null; if (!id) { $('hinfo').textContent = 'Off.'; gest.step(null, 1e12); return; }
  try { hs = window.__handStream || await openCam(id, 640, 480); hv = await video(hs); listCams(); } catch (e) { $('hinfo').textContent = 'The camera did not open: ' + e.message; return; }
  if (!hands) { $('hinfo').textContent = 'Loading the hand model…'; hands = new Hands({ locateFile: f => (window.PACK && window.PACK[f]) || 'hands/' + f }); hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: .35, minTrackingConfidence: .5 }); hands.onResults(onHand); }
  let last = -1; const loop = async () => { if (my !== hrun) return; if (hv.currentTime !== last && hv.videoWidth) { last = hv.currentTime; const t0 = performance.now(); try { await hands.send({ image: hv }); } catch (e) { $('hinfo').textContent = 'The hand model stopped: ' + e.message; return; } S.stats.hms = performance.now() - t0; } requestAnimationFrame(loop); }; loop(); }
let hc = $('hc').getContext('2d'), hfps = [];
function onHand(r) { const t = performance.now(), c = hc, W = c.canvas.width, asp = r.image.width / r.image.height, H = c.canvas.height = Math.round(W / asp); c.drawImage(r.image, 0, 0, W, H);
  hfps.push(t); while (t - hfps[0] > 1000) hfps.shift(); const p = r.multiHandLandmarks && r.multiHandLandmarks[0]; gest.o.on = +$('pon').value; gest.o.off = gest.o.on + .16; const h = p ? Core.hand(p, asp) : null; S.hand = h;
  if (p) { c.strokeStyle = gest.pinched ? '#fff' : '#7fd6c2'; c.lineWidth = 2; c.beginPath(); for (const [a, b] of LINKS) { c.moveTo(p[a].x * W, p[a].y * H); c.lineTo(p[b].x * W, p[b].y * H); } c.stroke(); }
  $('hinfo').textContent = `${hfps.length} pictures a second. ` + (h ? `Pinch gap ${h.pinch.toFixed(2)}${gest.pinched ? ', pinched' : ''}.` : 'No hand in view.');
  for (const e of gest.step(h, t)) { (S.log = S.log || []).push({ t, ...e }); if (e.type === 'down') { S.scroll0 = S.scroll; press('pinch', 120); } else if (e.type === 'up') release(); else if (e.type === 'move' && S.page === 1 && !S.test) { S.scroll = S.scroll0 + e.dy * S.H * 1.8; scroll(); } else if (e.type === 'swipe') page((e.dir === 'left') === ($('view').value === 'head') ? 1 : -1); } }

// ---------- eyes
const EW = 320, EH = 240, ec = $('ec').getContext('2d', { willReadFrequently: true }), cal = new Core.Calib(); let es = null, ev = null, erun = 0, calOK = false, off = { x: 0, y: 0 }, pup = null;
async function startEye(id) { const my = ++erun; stop(es); es = null; pup = null; calOK = false; const on = !!id; $('ec').hidden = !on; $('erl').style.display = on ? 'none' : ''; $('bcal').disabled = !on; $('bcen').disabled = true;
  if (!on) { $('einfo').textContent = 'The mouse plays the part of your eyes, with the error you set.'; return; }
  try { es = window.__eyeStream || await openCam(id, 640, 480); ev = await video(es); listCams(); } catch (e) { $('einfo').textContent = 'The camera did not open: ' + e.message; return; }
  $('einfo').textContent = 'Fill the picture with one eye, then calibrate.'; const g = new Uint8Array(EW * EH); let last = -1, n = [];
  const loop = () => { if (my !== erun) return; if (ev.currentTime !== last && ev.videoWidth) { last = ev.currentTime; const vw = ev.videoWidth, vh = ev.videoHeight, k = Math.min(vw / EW, vh / EH); ec.drawImage(ev, (vw - EW * k) / 2, (vh - EH * k) / 2, EW * k, EH * k, 0, 0, EW, EH);
      const im = ec.getImageData(0, 0, EW, EH).data; for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (im[j] * 77 + im[j + 1] * 150 + im[j + 2] * 29) >> 8; const t = performance.now(); pup = Core.pupil(g, EW, EH); S.stats.ems = performance.now() - t; n.push(t); while (t - n[0] > 1000) n.shift();
      if (pup) { ec.strokeStyle = '#7fd6c2'; ec.lineWidth = 2; ec.beginPath(); ec.arc(pup.x, pup.y, pup.r, 0, 6.3); ec.stroke(); S.cal && S.cal.sample(pup, t); if (calOK) { const m = cal.map(pup.x, pup.y); S.raw = m; setGaze(m.x + off.x, m.y + off.y, t); } }
      if (!S.cal) $('einfo').textContent = `${n.length} pictures a second. ${pup ? 'Pupil found.' : 'No pupil: check light and focus.'}${calOK ? ` Error at last check: ${S.calErr.toFixed(1)}°.` : ' Not calibrated.'}`; } requestAnimationFrame(loop); }; loop(); }
function calibrate() { // 9 points to fit, then 5 other points to measure the real error
  const P = [], q = [.1, .5, .9]; for (const y of q) for (const x of q) P.push([x, y]); P.sort(() => Math.random() - .5); const chk = [[.3, .3], [.7, .3], [.5, .5], [.3, .7], [.7, .7]], all = [...P, ...chk], box = $('cal'); let i = 0, buf = [], t0 = performance.now(); const fit = [], ver = []; calOK = false; off = { x: 0, y: 0 };
  const show = () => { box.style.display = 'block'; box.innerHTML = `<i style="left:${all[i][0] * 100}%;top:${all[i][1] * 100}%"></i>`; t0 = performance.now(); buf = []; say(i < 9 ? `Keep your head still and look at the dot. ${i + 1} of 9` : `Checking. ${i - 8} of 5`, 0); };
  const done = ok => { S.cal = null; box.style.display = 'none'; say(''); if (!ok) return say('Calibration stopped.'); };
  S.cal = { key: e => { if (e.code === 'Escape') done(false); }, sample: (p, t) => { if (t - t0 < 700) return; buf.push(p); if (t - t0 < 1500 || buf.length < 10) { if (t - t0 > 9000) { done(false); say('The pupil was lost. Adjust the camera and try again.', 5000); } return; }
      const s = { x: Core.median(buf.map(b => b.x)), y: Core.median(buf.map(b => b.y)), sx: all[i][0] * S.W, sy: all[i][1] * S.H }; (i < 9 ? fit : ver).push(s); i++;
      if (i === 9 && !cal.fit(fit)) { done(false); return say('Calibration failed. Try again.'); }
      if (i < all.length) return show(); const er = ver.map(v => { const m = cal.map(v.x, v.y); return Math.hypot(m.x - v.sx, m.y - v.sy) / S.d; }); S.calErr = er.reduce((a, b) => a + b) / er.length; done(true); calOK = true; fx.reset(); fy.reset(); $('bcen').disabled = false; say(`Calibrated. Average error ${S.calErr.toFixed(1)}° on 5 new points.`, 6000); } }; show(); }
function recenter() { if (!calOK || !S.raw) return; const box = $('cal'); box.style.display = 'block'; box.innerHTML = '<i style="left:50%;top:50%"></i>'; say('Look at the middle dot.', 0); const b = []; setTimeout(() => { const k = setInterval(() => { b.push({ ...S.raw }); if (b.length > 12) { clearInterval(k); off = { x: S.W / 2 - Core.median(b.map(v => v.x)), y: S.H / 2 - Core.median(b.map(v => v.y)) }; box.style.display = 'none'; say(`Re-centered. The glasses had moved by ${(Math.hypot(off.x, off.y) / S.d).toFixed(1)}°.`, 4000); } }, 40); }, 700); }

// ---------- test: 20 targets, one lit at a time
function drawTest() { const T = S.test, s = T.size * S.d, g = .5 * S.d, c = Math.max(2, Math.floor((S.W - g) / (s + g))), r = Math.max(2, Math.floor((S.H - g) / (s + g))); T.n = c * r; const x0 = (S.W - c * s - (c - 1) * g) / 2, y0 = (S.H - r * s - (r - 1) * g) / 2; ui.innerHTML = Array.from({ length: c * r }, (_, i) => `<div class="t" data-t="${i}" style="left:${x0 + (i % c) * (s + g)}px;top:${y0 + (i / c | 0) * (s + g)}px;width:${s}px;height:${s}px"></div>`).join(''); }
function startTest() { document.activeElement.blur(); const T = S.test = { size: +$('sz').value, k: 0, rows: [] }; drawTest(); S.look = null; let goal = -1; const next = () => { ui.querySelectorAll('.goal').forEach(e => e.classList.remove('goal')); if (T.k++ >= 20) return endTest(); let n; do n = Math.random() * T.n | 0; while (n === goal); goal = n; T.goal = n; T.t0 = performance.now(); ui.children[n].classList.add('goal'); say(`Look at the lit square and pinch, or press Space. ${T.k} of 20`, 0); };
  T.hit = (e, src, t) => { const ok = e && +e.dataset.t === goal; T.rows.push({ ok: !!ok, ms: Math.round(t - T.t0), by: src, goal, got: e ? +e.dataset.t : null }); if (e) { e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 150); } next(); }; $('bt').textContent = 'Stop'; next(); }
async function endTest(cut) { const T = S.test; S.test = null; $('bt').textContent = 'Start, 20 targets'; say(''); draw(); if (cut || !T || T.rows.length < 5) return; const ok = T.rows.filter(r => r.ok), eye = !!$('ecam').value, by = { pinch: T.rows.filter(r => r.by === 'pinch').length, key: T.rows.filter(r => r.by === 'key').length };
  const o = { display: $('mod').value, button_deg: T.size, gaze: eye ? 'eye camera' : 'mouse', gaze_error_deg: eye ? S.calErr : +$('err').value, right_first_time: ok.length, of: T.rows.length, median_ms: Core.median(ok.map(r => r.ms)), by, hand_fps: hfps.length, rows: T.rows }; S.last = o; (S.all = S.all || []).push(o); $('copy').hidden = false;
  $('res').innerHTML = [['Right first time', `${o.right_first_time} of ${o.of}`], ['Typical time', ok.length ? `${(o.median_ms / 1000).toFixed(2)} s` : 'none'], ['Pressed with', by.pinch > by.key ? 'pinch' : 'key'], ['Button size', T.size + '°'], ['Eye error', (o.gaze_error_deg || 0).toFixed(1) + '°']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  if (location.protocol === 'file:') return say('Done. Press Copy scores to share them.', 5000);
  try { const r = await fetch('/save', { method: 'POST', body: JSON.stringify(o) }); if (!r.ok) throw 0; } catch { say('The score could not be saved to the results folder.', 5000); } }

// ---------- wiring
$('copy').onclick = async () => { const t = (S.all || []).map(o => `${o.right_first_time}/${o.of} right, ${o.right_first_time ? (o.median_ms / 1000).toFixed(2) + ' s' : 'no time'}, ${o.by.pinch} pinch ${o.by.key} key, button ${o.button_deg} deg, eye error ${(+o.gaze_error_deg || 0).toFixed(1)} deg (${o.gaze}), ${o.display}, ${o.hand_fps} hand pictures/s`).join('\n'); try { await navigator.clipboard.writeText(t); say('Copied. Paste them into the chat.'); } catch { prompt('Copy these scores:', t); } $('copy').blur(); };
async function listCams() { if (!navigator.mediaDevices) { $('hinfo').textContent = 'This browser blocks cameras here. Open the address that start.py printed.'; return; } const l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); for (const [id, first] of [['hcam', 'Off'], ['ecam', 'Mouse (stand-in)']]) { const s = $(id), v = s.value; s.innerHTML = `<option value="">${first}</option>` + l.map((d, i) => `<option value="${d.deviceId || 'any'}">${(d.label || 'Camera ' + (i + 1)).replace(/[<&"]/g, '')}</option>`).join(''); if (v) { if (![...s.options].some(o => o.value === v)) { const live = (id === 'hcam' ? hs : es), k = live && live.getVideoTracks()[0].getSettings().deviceId; s.value = k || ''; } else s.value = v; } } if (!l.length) $('hinfo').textContent = 'No camera found. You can still test with the mouse and Space.'; }
$('hcam').onchange = e => startHands(e.target.value === 'any' ? ' ' : e.target.value); $('ecam').onchange = e => startEye(e.target.value === 'any' ? ' ' : e.target.value);
const ocam = openCam; openCam = (id, w, h) => ocam(id === ' ' ? '' : id, w, h);
$('bcal').onclick = () => { $('bcal').blur(); calibrate(); }; $('bcen').onclick = () => { $('bcen').blur(); recenter(); }; $('bt').onclick = () => S.test ? endTest(true) : startTest();
$('err').oninput = e => $('erv').textContent = (+e.target.value).toFixed(1) + '°'; $('rm').onchange = e => $('room').classList.toggle('room', e.target.checked); $('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); $('full').blur(); };
for (const i of ['mod', 'tru', 'scw', 'dst']) $(i).onchange = () => { S.test && endTest(true); layout(); }; addEventListener('resize', layout);
const tick = t => { if (!$('ecam').value) mouseGaze(t); requestAnimationFrame(tick); }; layout(); listCams(); navigator.mediaDevices && (navigator.mediaDevices.ondevicechange = listCams); requestAnimationFrame(tick);
