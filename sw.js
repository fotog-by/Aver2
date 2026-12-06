<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="AvgSpeed">
  <meta name="theme-color" content="#0a0a0a">
  <link rel="manifest" href="manifest.json">
  <link rel="apple-touch-icon" href="icons/icon.svg">
  <title>AvgSpeed</title>
  <style>
    :root{--bg:#0a0a0a;--fg:#f5f5f5;--muted:#666;--accent:#4ade80;--warn:#fbbf24;--danger:#ef4444;--card:#171717;--border:#262626}
    *{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;-webkit-font-smoothing:antialiased;overscroll-behavior:none;user-select:none}
    body{min-height:100vh;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);display:flex;flex-direction:column}
    header{padding:16px 20px 8px;font-size:13px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:1px}
    main{flex:1;padding:0 20px;display:flex;flex-direction:column}
    .status{display:flex;align-items:center;gap:8px;margin:20px 0 4px;font-size:15px;font-weight:500}
    .dot{width:8px;height:8px;border-radius:50%;background:var(--muted)}
    .dot.timing{background:var(--accent);animation:pulse 1.5s infinite}
    .dot.done{background:var(--warn)}.dot.error{background:var(--danger)}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    .big{font-size:96px;font-weight:700;line-height:1;letter-spacing:-4px;margin:8px 0 4px;font-variant-numeric:tabular-nums}
    .big .unit{font-size:24px;font-weight:500;letter-spacing:0;color:var(--muted);margin-left:6px}
    .sub{font-size:15px;color:var(--muted);margin-bottom:20px;min-height:1.3em;line-height:1.3}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}
    .cell{background:var(--card);border-radius:12px;padding:14px}
    .cell .label{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
    .cell .value{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}
    .cell .value.mono{font-size:18px}.cell.wide{grid-column:1/-1}
    .cell .value.mono{word-break:break-word}
    button{font:inherit;font-weight:600;background:var(--accent);color:#0a0a0a;border:0;border-radius:12px;padding:16px 20px;width:100%;cursor:pointer;transition:opacity .15s}
    button:active{opacity:.7}
    button.secondary{background:var(--card);color:var(--fg);border:1px solid var(--border)}
    .actions{margin-top:auto;padding-bottom:20px;display:flex;flex-direction:column;gap:10px}
    .result-banner{border-radius:12px;padding:16px;margin:12px 0;display:none}
    .result-banner.pass{background:rgba(74,222,128,.15);border:1px solid var(--accent)}
    .result-banner.fail{background:rgba(239,68,68,.15);border:1px solid var(--danger)}
    .result-banner.show{display:block}
    .result-banner .title{font-size:14px;font-weight:600;margin-bottom:4px}
    .result-banner .desc{font-size:13px;color:var(--muted)}
    dialog{background:var(--card);color:var(--fg);border:1px solid var(--border);border-radius:16px;padding:20px;max-width:90vw;width:500px}
    dialog::backdrop{background:rgba(0,0,0,.7)}
    dialog h2{margin:0 0 12px;font-size:18px}
    dialog textarea{width:100%;min-height:280px;background:var(--bg);color:var(--fg);border:1px solid var(--border);border-radius:8px;padding:12px;font-family:ui-monospace,monospace;font-size:12px;resize:vertical}
    dialog .buttons{display:flex;gap:8px;margin-top:12px}
    .debug{font-family:ui-monospace,monospace;font-size:11px;color:var(--muted);background:var(--card);border-radius:8px;padding:10px;margin:12px 0;max-height:100px;overflow-y:auto;white-space:pre-wrap;display:none}
    .debug.show{display:block}
  </style>
</head>
<body>
  <header id="appHeader">AvgSpeed · PWA</header>
  <main>
    <div class="status"><span class="dot" id="dot"></span><span id="statusText">Ожидание</span></div>
    <div class="big"><span id="mainValue">—</span><span class="unit" id="mainUnit"></span></div>
    <div class="sub" id="subText">Нажмите «Старт», чтобы начать отслеживание</div>
    <div class="result-banner" id="resultBanner">
      <div class="title" id="resultTitle"></div>
      <div class="desc" id="resultDesc"></div>
    </div>
    <div class="grid">
      <div class="cell"><div class="label">Текущая GPS</div><div class="value" id="gpsSpeed">—</div></div>
      <div class="cell"><div class="label">Курс</div><div class="value" id="heading">—</div></div>
      <div class="cell"><div class="label">Время</div><div class="value" id="elapsed">—</div></div>
      <div class="cell"><div class="label">Пройдено</div><div class="value" id="distance">—</div></div>
      <div class="cell wide"><div class="label">Сегмент</div><div class="value mono" id="segmentName">не выбран</div></div>
      <div class="cell wide"><div class="label">Лимит</div><div class="value mono" id="limit">—</div></div>
    </div>
    <div class="debug" id="debug"></div>
    <div class="actions">
      <button id="startBtn">Старт</button>
      <button id="settingsBtn" class="secondary">Настройки / данные</button>
    </div>
  </main>

  <dialog id="settingsDialog">
    <h2>Данные сегментов</h2>
    <p style="font-size:12px;color:var(--muted);margin:0 0 8px">
      JSON с массивами <code>gates[]</code> и <code>segments[]</code>. По умолчанию загружено из <code>zones.js</code>. Осторожно редактируйте вручную — это большой объект.
    </p>
    <textarea id="dataTextarea" spellcheck="false"></textarea>
    <div class="buttons">
      <button id="saveData">Сохранить</button>
      <button id="simulateBtn" class="secondary">Симуляция</button>
      <button id="cancelData" class="secondary">Отмена</button>
    </div>
  </dialog>

  <script src="zones.js"></script>
  <script>
  // ============ utils ============
  const R = Math.PI / 180;
  const rad = d => d * R, deg = r => r / R;
  const haversineM = (a, b) => {
    const φ1 = rad(a.lat), φ2 = rad(b.lat);
    const Δφ = rad(b.lat - a.lat), Δλ = rad(b.lon - a.lon);
    const s = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
    return 2 * 6371000 * Math.asin(Math.sqrt(s));
  };
  const bearing = (a, b) => {
    const φ1 = rad(a.lat), φ2 = rad(b.lat), Δλ = rad(b.lon - a.lon);
    const y = Math.sin(Δλ)*Math.cos(φ2);
    const x = Math.cos(φ1)*Math.sin(φ2) - Math.sin(φ1)*Math.cos(φ2)*Math.cos(Δλ);
    return (deg(Math.atan2(y, x)) + 360) % 360;
  };
  const angleDiff = (a, b) => { const d = Math.abs(a-b)%360; return d>180?360-d:d; };
  const smoothAngle = (prev, cur, α) => (prev + α*(((cur-prev+540)%360)-180) + 360) % 360;

  function projectOnNormal(p, gate) {
    const mPerDegLat = 111320, mPerDegLon = 111320*Math.cos(rad(gate.lat));
    const dLat = (p.lat-gate.lat)*mPerDegLat, dLon = (p.lon-gate.lon)*mPerDegLon;
    const nLat = Math.cos(rad(gate.normal)), nLon = Math.sin(rad(gate.normal));
    return {
      along:   dLat*nLat + dLon*nLon,
      lateral: dLat*(-nLon) + dLon*nLat,
    };
  }

  function crossedGate(prev, cur, gate, heading) {
    const gp = projectOnNormal(prev, gate), gc = projectOnNormal(cur, gate);
    if (!(gp.along < 0 && gc.along >= 0)) return false;
    if (Math.abs(gc.lateral) > (gate.halfWidthM ?? 15)) return false;
    if (heading != null && angleDiff(heading, gate.normal) > (gate.tolDeg ?? 45)) return false;
    return true;
  }

  // ============ Загрузка данных из zones.js ============
  function buildDataFromZones(Z) {
    const gates = [];
    const segments = [];
    Z.forEach((row, idx) => {
      const [name, bidirectional, lat1, lon1, lat2, lon2, limit1, limit2] = row;
      const p1 = { lat: lat1, lon: lon1 };
      const p2 = { lat: lat2, lon: lon2 };
      const brFwd = bearing(p1, p2);
      const brRev = bearing(p2, p1);

      // Официальная дистанция из названия (например, "13.954-20.058" = 6.104 км)
      let distanceM = haversineM(p1, p2);
      const km = name.match(/(\d+\.\d+)\s*-\s*(\d+\.\d+)/);
      if (km) {
        const d = Math.abs(parseFloat(km[1]) - parseFloat(km[2]));
        if (d > 0.1 && d < 100) distanceM = d * 1000;
      }

      gates.push({ id:`z${idx}_a`,  lat:lat1, lon:lon1, normal:brFwd, halfWidthM:20, tolDeg:45 });
      gates.push({ id:`z${idx}_b`,  lat:lat2, lon:lon2, normal:brFwd, halfWidthM:20, tolDeg:45 });
      segments.push({
        id:`z${idx}_f`, name,
        startGate:`z${idx}_a`, endGate:`z${idx}_b`,
        distanceM, limit: limit1,
      });

      if (bidirectional) {
        gates.push({ id:`z${idx}_ar`, lat:lat1, lon:lon1, normal:brRev, halfWidthM:20, tolDeg:45 });
        gates.push({ id:`z${idx}_br`, lat:lat2, lon:lon2, normal:brRev, halfWidthM:20, tolDeg:45 });
        segments.push({
          id:`z${idx}_r`,
          name: name.replace(/\(оба напр\.\)/i, '(обр.)'),
          startGate:`z${idx}_br`, endGate:`z${idx}_ar`,
          distanceM, limit: limit2 || limit1,
        });
      }
    });
    return { gates, segments };
  }

  const HAS_ZONES = typeof window.Z !== 'undefined' && Array.isArray(window.Z);
  const DATA_VERSION = 'v3-zones';
  let DEFAULT_DATA;
  if (HAS_ZONES && localStorage.getItem('avgSpeedDataVersion') !== DATA_VERSION) {
    DEFAULT_DATA = buildDataFromZones(window.Z);
    localStorage.setItem('avgSpeedData', JSON.stringify(DEFAULT_DATA));
    localStorage.setItem('avgSpeedDataVersion', DATA_VERSION);
  } else {
    DEFAULT_DATA = JSON.parse(localStorage.getItem('avgSpeedData') || 'null')
      || (HAS_ZONES ? buildDataFromZones(window.Z) : { gates: [], segments: [] });
  }

  // ============ state ============
  const state = {
    data: DEFAULT_DATA,
    phase: 'IDLE',
    segment: null, startTime: 0, elapsedMs: 0, distanceM: 0,
    lastAccepted: null, lastPoint: null,
    heading: null, headingHistory: [],
    watchId: null, wakeLock: null,
  };

  // ============ DOM ============
  const $ = id => document.getElementById(id);
  const els = {
    header: $('appHeader'),
    dot: $('dot'), statusText: $('statusText'), mainValue: $('mainValue'), mainUnit: $('mainUnit'),
    subText: $('subText'), gpsSpeed: $('gpsSpeed'), heading: $('heading'), elapsed: $('elapsed'),
    distance: $('distance'), segmentName: $('segmentName'), limit: $('limit'),
    startBtn: $('startBtn'), settingsBtn: $('settingsBtn'),
    settingsDialog: $('settingsDialog'), dataTextarea: $('dataTextarea'),
    saveData: $('saveData'), simulateBtn: $('simulateBtn'), cancelData: $('cancelData'),
    resultBanner: $('resultBanner'), resultTitle: $('resultTitle'), resultDesc: $('resultDesc'),
    debug: $('debug'),
  };

  const fmtKmh = v => v >= 0 ? v.toFixed(1) : '—';
  const fmtTime = ms => { const s = Math.floor(ms/1000), m = Math.floor(s/60); return `${m}:${String(s%60).padStart(2,'0')}`; };
  const fmtDist = m => m < 1000 ? Math.round(m)+' м' : (m/1000).toFixed(2)+' км';

  function setStatus(text, cls) { els.statusText.textContent = text; els.dot.className = 'dot ' + cls; }

  function updateHeader() {
    const n = state.data.segments.length;
    els.header.textContent = n
      ? `AvgSpeed · ${n} участков`
      : 'AvgSpeed · нет данных';
  }

  // ============ render ============
  function render() {
    const seg = state.segment;
    els.segmentName.textContent = seg?.name ?? 'не выбран';
    els.limit.textContent = seg ? seg.limit + ' км/ч' : '—';

    if (state.phase === 'IDLE') {
      setStatus('Ожидание', 'idle');
      els.mainValue.textContent = '—'; els.mainUnit.textContent = '';
      if (state.watchId != null) {
        if (!state.data.segments.length) {
          els.subText.textContent = 'Нет загруженных зон. Проверьте zones.js';
        } else if (state.lastPoint) {
          updateNearest(state.lastPoint);
        } else {
          els.subText.textContent = 'Ждём первый GPS-фикс…';
        }
      } else {
        els.subText.textContent = 'Нажмите «Старт», чтобы начать отслеживание';
      }
      els.gpsSpeed.textContent = '—'; els.heading.textContent = '—';
      els.elapsed.textContent = '—'; els.distance.textContent = '—';
      els.resultBanner.classList.remove('show');
      els.startBtn.textContent = state.watchId != null ? 'Стоп' : 'Старт';
    } else if (state.phase === 'TIMING') {
      setStatus('В пути', 'timing');
      const avg = state.distanceM > 0 && state.elapsedMs > 0 ? (state.distanceM / (state.elapsedMs/1000)) * 3.6 : null;
      els.mainValue.textContent = avg != null ? avg.toFixed(1) : '—';
      els.mainUnit.textContent = 'км/ч ср.';
      const rem = seg ? Math.max(0, seg.distanceM - state.distanceM) : 0;
      els.subText.textContent = seg ? `осталось ${fmtDist(rem)} из ${fmtDist(seg.distanceM)}` : '';
      els.elapsed.textContent = fmtTime(state.elapsedMs);
      els.distance.textContent = fmtDist(state.distanceM);
      els.startBtn.textContent = 'Сброс';
      els.resultBanner.classList.remove('show');
    } else if (state.phase === 'DONE') {
      setStatus('Готово', 'done');
      els.startBtn.textContent = 'Новая поездка';
    } else if (state.phase === 'ERROR') {
      setStatus('Ошибка', 'error');
      els.startBtn.textContent = 'Повторить';
    }
  }

  function updateNearest(pos) {
    let best = null, bestD = Infinity;
    for (const seg of state.data.segments) {
      const g1 = state.data.gates.find(g => g.id === seg.startGate);
      if (!g1) continue;
      const d = haversineM(pos, g1);
      if (d < bestD) { bestD = d; best = seg; }
    }
    if (best && bestD < 50000) {
      els.subText.textContent = `Ближайший: ${best.name} — ${fmtDist(bestD)} до въезда`;
    } else {
      els.subText.textContent = 'GPS активен. Нет участков в радиусе 50 км';
    }
  }

  setInterval(() => { if (state.phase === 'TIMING') { state.elapsedMs = Date.now() - state.startTime; render(); } }, 200);

  // ============ GPS ============
  function onPosition(pos) {
    const c = pos.coords;
    const p = { lat:c.latitude, lon:c.longitude, acc:c.accuracy ?? 999, speed:c.speed, rawHeading:c.heading, t: pos.timestamp || Date.now() };
    if (p.acc > 50) { debugLog(`GPS отброшен (acc ${p.acc.toFixed(0)}м)`); return; }

    updateHeading(p);
    debugLog(`GPS ${p.lat.toFixed(5)},${p.lon.toFixed(5)} acc=${p.acc.toFixed(0)} hdg=${state.heading?.toFixed(0) ?? '—'}`);

    if (state.phase === 'IDLE' && state.lastPoint && state.data.segments.length) {
      for (const seg of state.data.segments) {
        const gate = state.data.gates.find(g => g.id === seg.startGate);
        if (!gate) continue;
        if (haversineM(p, gate) > 200) continue;   // быстрый отсев
        if (crossedGate(state.lastPoint, p, gate, state.heading)) { startSegment(seg, p); break; }
      }
    } else if (state.phase === 'TIMING') {
      // Distance accumulation с фильтрацией остановок и шума
      if (state.lastAccepted) {
        const d = haversineM(state.lastAccepted, p);
        const dt = (p.t - state.lastAccepted.t) / 1000;
        const inst = dt > 0 ? (d/dt)*3.6 : 0;
        if (d >= 5 && inst >= 3) { state.distanceM += d; state.lastAccepted = p; }
        else if (inst < 3)      { state.lastAccepted = p; }
      } else state.lastAccepted = p;

      const endGate = state.data.gates.find(g => g.id === state.segment.endGate);
      if (endGate && state.lastPoint && crossedGate(state.lastPoint, p, endGate, state.heading)) finishSegment(p);

      state.elapsedMs = Date.now() - state.startTime;
    }

    if (p.speed != null && p.speed >= 0) els.gpsSpeed.textContent = (p.speed*3.6).toFixed(0) + ' км/ч';
    if (state.heading != null) els.heading.textContent = Math.round(state.heading) + '°';

    state.lastPoint = p;
    render();
  }

  function onError(err) {
    state.phase = 'ERROR';
    setStatus('Ошибка GPS', 'error');
    els.subText.textContent = err.message || 'Не удалось получить геолокацию';
    render();
  }

  function updateHeading(p) {
    const H = state.headingHistory;
    H.push({ lat:p.lat, lon:p.lon, t:p.t });
    while (H.length > 6) H.shift();
    if (H.length >= 3) {
      const first = H[0], last = H[H.length-1];
      const d = haversineM(first, last);
      const dt = (last.t - first.t) / 1000;
      if (d >= 8 && dt > 0 && d/dt >= 4) {
        const b = bearing(first, last);
        state.heading = state.heading == null ? b : smoothAngle(state.heading, b, 0.4);
      }
    } else if (p.rawHeading != null && state.heading == null) {
      state.heading = p.rawHeading;
    }
  }

  // ============ lifecycle ============
  function startSegment(seg, p) {
    state.phase = 'TIMING';
    state.segment = seg;
    state.startTime = p.t;
    state.elapsedMs = 0;
    state.distanceM = 0;
    state.lastAccepted = p;
    debugLog(`▶ СТАРТ «${seg.name}»`);
    playBeep(660, 120);
    render();
  }

  function finishSegment(p) {
    const seg = state.segment;
    const elapsedMs = p.t - state.startTime;
    const elapsedS = elapsedMs / 1000;
    if (elapsedS <= 0) { resetToIdle(); return; }
    const avgKmh = (seg.distanceM / elapsedS) * 3.6;
    const over = avgKmh > seg.limit + 0.5;

    els.resultBanner.classList.add('show');
    els.resultBanner.classList.toggle('pass', !over);
    els.resultBanner.classList.toggle('fail', over);
    els.resultTitle.textContent = over
      ? `🚨 Превышение: ${avgKmh.toFixed(1)} км/ч (лимит ${seg.limit})`
      : `✅ В норме: ${avgKmh.toFixed(1)} км/ч (лимит ${seg.limit})`;
    els.resultDesc.textContent = `${seg.name} · ${(seg.distanceM/1000).toFixed(2)} км за ${fmtTime(elapsedMs)}`;
    els.mainValue.textContent = avgKmh.toFixed(1);
    els.mainUnit.textContent = 'км/ч итог';

    state.phase = 'DONE';
    debugLog(`■ ФИНИШ «${seg.name}»: ${avgKmh.toFixed(1)} км/ч`);
    playBeep(over ? 300 : 880, 300);
    render();
    setTimeout(() => { if (state.phase === 'DONE') resetToIdle(); }, 10000);
  }

  function resetToIdle() {
    state.phase = 'IDLE';
    state.segment = null;
    state.startTime = 0; state.elapsedMs = 0; state.distanceM = 0;
    state.lastAccepted = null;
    render();
  }

  // ============ controls ============
  els.startBtn.addEventListener('click', async () => {
    if (state.phase === 'TIMING' || state.phase === 'DONE') resetToIdle();
    else if (state.phase === 'ERROR') await startTracking();
    else if (state.watchId != null) stopTracking();
    else await startTracking();
  });

  async function startTracking() {
    if (!navigator.geolocation) { setStatus('GPS недоступен', 'error'); return; }
    try {
      if ('wakeLock' in navigator) {
        state.wakeLock = await navigator.wakeLock.request('screen');
        state.wakeLock.addEventListener('release', () => { state.wakeLock = null; });
        debugLog('wakeLock acquired');
      }
    } catch (e) { debugLog('wakeLock: ' + e.message); }

    if (state.watchId != null) navigator.geolocation.clearWatch(state.watchId);
    state.heading = null; state.headingHistory = [];
    state.lastPoint = null; state.lastAccepted = null;
    state.phase = 'IDLE';
    els.subText.textContent = 'Ждём первый GPS-фикс…';
    render();

    state.watchId = navigator.geolocation.watchPosition(onPosition, onError, {
      enableHighAccuracy: true, maximumAge: 0, timeout: 20000,
    });
  }

  function stopTracking() {
    if (state.watchId != null) { navigator.geolocation.clearWatch(state.watchId); state.watchId = null; }
    if (state.wakeLock) { state.wakeLock.release().catch(()=>{}); state.wakeLock = null; }
    resetToIdle();
    els.subText.textContent = 'Отслеживание остановлено';
  }

  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && state.watchId != null && !state.wakeLock && 'wakeLock' in navigator) {
      try { state.wakeLock = await navigator.wakeLock.request('screen'); } catch(e){}
    }
  });

  // ============ beep ============
  let audioCtx = null;
  function playBeep(freq, ms) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0.15, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms/1000);
      o.start(); o.stop(audioCtx.currentTime + ms/1000);
    } catch(e) {}
  }

  // ============ settings ============
  els.settingsBtn.addEventListener('click', () => {
    els.dataTextarea.value = JSON.stringify(state.data, null, 2);
    els.settingsDialog.showModal();
  });
  els.cancelData.addEventListener('click', () => els.settingsDialog.close());
  els.saveData.addEventListener('click', () => {
    try {
      const parsed = JSON.parse(els.dataTextarea.value);
      if (!Array.isArray(parsed.gates) || !Array.isArray(parsed.segments)) throw new Error('Ожидаются gates[] и segments[]');
      state.data = parsed;
      localStorage.setItem('avgSpeedData', JSON.stringify(parsed));
      els.settingsDialog.close();
      updateHeader();
      resetToIdle();
    } catch (e) { alert('Ошибка в JSON: ' + e.message); }
  });

  // ============ Симуляция (для проверки логики без поездки) ============
  els.simulateBtn.addEventListener('click', () => {
    if (!state.data.segments.length) { alert('Нет сегментов для симуляции'); return; }
    // Ищем первый сегмент, у которого есть начало/конец среди ворот
    const seg = state.data.segments[0];
    const startGate = state.data.gates.find(g => g.id === seg.startGate);
    const endGate   = state.data.gates.find(g => g.id === seg.endGate);
    if (!startGate || !endGate) { alert('Ворота сегмента не найдены'); return; }

    state.heading = null; state.headingHistory = []; state.lastPoint = null; state.lastAccepted = null;
    resetToIdle();

    const dist = haversineM(startGate, endGate);
    const speedMps = 85 / 3.6, stepM = 30, dtMs = (stepM/speedMps)*1000;
    const totalSteps = Math.ceil((dist + 200) / stepM);
    const br = bearing(startGate, endGate);
    const dLatPerM = Math.cos(rad(br)) / 111320;
    const dLonPerM = Math.sin(rad(br)) / (111320 * Math.cos(rad(startGate.lat)));
    const startLat = startGate.lat - dLatPerM * 100;
    const startLon = startGate.lon - dLonPerM * 100;
    const startT = Date.now();

    for (let i = 0; i <= totalSteps; i++) {
      onPosition({
        coords: {
          latitude:  startLat + dLatPerM * stepM * i,
          longitude: startLon + dLonPerM * stepM * i,
          accuracy: 5, speed: speedMps, heading: br,
        },
        timestamp: startT + i * dtMs,
      });
    }
    els.settingsDialog.close();
    debugLog('симуляция завершена');
  });

  // ============ debug ============
  const debugLines = [];
  function debugLog(msg) {
    debugLines.push(new Date().toLocaleTimeString() + ' ' + msg);
    if (debugLines.length > 30) debugLines.shift();
    els.debug.textContent = debugLines.join('\n');
  }
  let taps = 0, tapTimer = null;
  els.header.addEventListener('click', () => {
    taps++; clearTimeout(tapTimer);
    tapTimer = setTimeout(() => taps = 0, 800);
    if (taps >= 3) { els.debug.classList.toggle('show'); taps = 0; }
  });

  // ============ PWA ============
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => debugLog('SW: '+e.message)));
  }

  updateHeader();
  render();
  </script>
</body>
</html>
