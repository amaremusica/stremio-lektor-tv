var REMOTE_PAGE = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#0d0b14\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<title>Stremio Kai remote</title>\n<style>\n  :root { --bg: #0d0b14; --card: #1b1826; --key: #262236; --text: #f2f0f8; --muted: #9a94ad; --accent: #7b5bf5; }\n  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }\n  html, body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.4 system-ui, -apple-system, \"Segoe UI\", Roboto, \"Noto Sans Arabic\", sans-serif; }\n  body { min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: max(16px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom)); }\n  header { width: 100%; max-width: 420px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }\n  .brand { font-size: 20px; } .brand b { color: #9d85ff; }\n  .status { font-size: 13px; color: var(--muted); }\n  .status.ok { color: #8fe3aa; } .status.bad { color: #ff8f8f; }\n  main { width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 22px; }\n  button { font: inherit; color: var(--text); background: var(--key); border: 0; border-radius: 18px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }\n  button:active { transform: scale(0.96); background: #332d47; }\n  .pad { position: relative; width: min(300px, 78vw); height: min(300px, 78vw); margin: 4px auto 0; border-radius: 50%; background: var(--card); }\n  .pad button { position: absolute; width: 33%; height: 33%; border-radius: 50%; background: transparent; font-size: 30px; color: #d8d2ea; }\n  .pad button:active { background: rgba(255,255,255,0.08); }\n  .pad .up { top: 2%; left: 33.5%; } .pad .down { bottom: 2%; left: 33.5%; }\n  .pad .left { left: 2%; top: 33.5%; } .pad .right { right: 2%; top: 33.5%; }\n  .pad .ok { left: 31%; top: 31%; width: 38%; height: 38%; background: var(--accent); color: #fff; font-size: 20px; font-weight: 700; }\n  .pad .ok:active { background: #6847e8; }\n  .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\n  .row.two { grid-template-columns: 1fr 1fr; }\n  .row button { height: 58px; font-size: 22px; }\n  .row button small { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; }\n  .type { display: flex; gap: 10px; }\n  .type input { flex: 1; min-width: 0; font: inherit; color: var(--text); background: var(--card); border: 2px solid #2d2840; border-radius: 16px; padding: 14px 16px; outline: none; }\n  .type input:focus { border-color: var(--accent); }\n  .type button { padding: 0 20px; background: var(--accent); font-weight: 700; }\n  .hint { color: var(--muted); font-size: 13px; text-align: center; margin: -10px 0 0; }\n  .tabs { width: 100%; max-width: 420px; display: flex; gap: 8px; margin-bottom: 18px; }\n  .tabs button { flex: 1; height: 42px; border-radius: 14px; font-weight: 600; }\n  .tabs button.on { background: var(--accent); }\n  body.locked .tabs { display: none; }\n  body.tab-browse main { display: none; }\n  .browse { width: 100%; max-width: 420px; }\n  .browse[hidden] { display: none; }\n  .browse h2 { font-size: 16px; margin: 6px 0 10px; }\n  .browse .strip { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 14px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }\n  .browse .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }\n  .browse .grid .item { max-width: none; }\n  .browse .item { flex: 0 0 31%; max-width: 31%; min-width: 0; overflow: hidden; scroll-snap-align: start; background: none; padding: 0; border-radius: 12px; text-align: left; color: var(--text); }\n  .browse .item img, .browse .item .ph { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; background: var(--card); display: block; }\n  .browse .item .t { font-size: 12px; margin-top: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .browse .item .s { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .browse .item .bar { height: 3px; background: #2d2840; border-radius: 2px; margin-top: 4px; }\n  .browse .item .bar i { display: block; height: 100%; background: var(--accent); border-radius: 2px; }\n  .browse .empty { color: var(--muted); font-size: 14px; text-align: center; padding: 40px 0; }\n  .now { display: flex; gap: 14px; background: var(--card); border-radius: 18px; padding: 12px; }\n  .now[hidden] { display: none; }\n  .now img { width: 74px; height: 110px; object-fit: cover; border-radius: 10px; background: #2d2840; flex-shrink: 0; }\n  .np-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }\n  .np-title { font-weight: 700; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .np-ep { color: var(--muted); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-height: 17px; }\n  .np-info input[type=range] { width: 100%; margin: 10px 0 4px; accent-color: var(--accent); }\n  .np-times { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }\n  .np-times button { width: 46px; height: 34px; border-radius: 12px; font-size: 16px; }\n  .type .mic { padding: 0 16px; background: var(--key); font-size: 22px; }\n  .type .mic.on { background: #e5484d; }\n  .pin { display: none; flex-direction: column; gap: 14px; align-items: center; text-align: center; padding-top: 30px; }\n  .pin input { width: 200px; text-align: center; font-size: 34px; letter-spacing: 12px; color: var(--text); background: var(--card); border: 2px solid #2d2840; border-radius: 16px; padding: 12px; outline: none; }\n  .pin button { padding: 14px 40px; background: var(--accent); font-weight: 700; }\n  body.locked main { display: none; } body.locked .pin { display: flex; }\n</style>\n</head>\n<body class=\"locked\">\n<header>\n  <div class=\"brand\">Stremio <b>Kai</b> remote</div>\n  <div class=\"status\" id=\"status\">…</div>\n</header>\n\n<section class=\"pin\">\n  <div>Enter the PIN shown on the TV<br><small style=\"color:var(--muted)\">Settings → Phone remote</small></div>\n  <input id=\"pin\" inputmode=\"numeric\" maxlength=\"4\" autocomplete=\"off\" placeholder=\"····\">\n  <button id=\"pinGo\">Connect</button>\n</section>\n\n<nav class=\"tabs\" id=\"tabs\">\n  <button class=\"on\" data-tab=\"remote\">Remote</button>\n  <button data-tab=\"browse\">Browse</button>\n</nav>\n\n<section class=\"browse\" id=\"browse\" hidden></section>\n\n<main>\n  <section class=\"now\" id=\"now\" hidden>\n    <img id=\"npPoster\" alt=\"\">\n    <div class=\"np-info\">\n      <div class=\"np-title\" id=\"npTitle\"></div>\n      <div class=\"np-ep\" id=\"npEp\"></div>\n      <input type=\"range\" id=\"npSeek\" min=\"0\" max=\"100\" value=\"0\">\n      <div class=\"np-times\"><span id=\"npPos\">0:00</span><button id=\"npPlay\" data-key=\"10252\">⏯</button><span id=\"npDur\">0:00</span></div>\n    </div>\n  </section>\n  <div class=\"pad\">\n    <button class=\"up\" data-key=\"38\" aria-label=\"Up\">▲</button>\n    <button class=\"left\" data-key=\"37\" aria-label=\"Left\">◀</button>\n    <button class=\"ok\" data-key=\"13\">OK</button>\n    <button class=\"right\" data-key=\"39\" aria-label=\"Right\">▶</button>\n    <button class=\"down\" data-key=\"40\" aria-label=\"Down\">▼</button>\n  </div>\n  <div class=\"row\">\n    <button data-key=\"10009\">↩<small>Back</small></button>\n    <button data-key=\"10252\">⏯<small>Play / pause</small></button>\n    <button data-key=\"413\">⏹<small>Stop</small></button>\n  </div>\n  <div class=\"row two\">\n    <button data-key=\"412\">⏪<small>Rewind</small></button>\n    <button data-key=\"417\">⏩<small>Forward</small></button>\n  </div>\n  <div class=\"row\">\n    <button data-vol=\"down\">🔉<small>Volume −</small></button>\n    <button data-vol=\"mute\">🔇<small>Mute</small></button>\n    <button data-vol=\"up\">🔊<small>Volume +</small></button>\n  </div>\n  <div class=\"row two\">\n    <button data-key=\"428\">⏪ Aa<small>Subtitles earlier</small></button>\n    <button data-key=\"427\">Aa ⏩<small>Subtitles later</small></button>\n  </div>\n  <form class=\"type\" id=\"searchForm\">\n    <input id=\"query\" type=\"search\" placeholder=\"Search on the TV…\" autocomplete=\"off\" enterkeyhint=\"search\">\n    <button type=\"button\" id=\"mic\" class=\"mic\" aria-label=\"Voice search\" hidden>🎤</button>\n    <button type=\"submit\">Search</button>\n  </form>\n  <p class=\"hint\" id=\"voiceHint\">Speak your search: tap 🎤 on your phone's keyboard, or the mic button.</p>\n  <form class=\"type\" id=\"typeForm\">\n    <input id=\"text\" placeholder=\"Type on the TV…\" autocomplete=\"off\" enterkeyhint=\"send\">\n    <button type=\"submit\">Send</button>\n  </form>\n  <p class=\"hint\">Typing fills the selected text box on the TV (search, sign-in…).</p>\n</main>\n\n<script>\n(function () {\n  var pin = '';\n  var statusEl = document.getElementById('status');\n  function status(text, cls) { statusEl.textContent = text; statusEl.className = 'status ' + (cls || ''); }\n\n  // The QR code on the TV opens this page with #pin=1234, so scanning connects straight away.\n  var m = location.hash.match(/pin=(\\d{4})/);\n  try { pin = (m && m[1]) || localStorage.getItem('kaiRemotePin') || ''; } catch (e) { pin = (m && m[1]) || ''; }\n  if (m) history.replaceState(null, '', location.pathname);\n\n  function check(p) {\n    return fetch('/api/check?pin=' + encodeURIComponent(p)).then(function (r) { return r.ok; }).catch(function () { return false; });\n  }\n  function unlock(p) {\n    return check(p).then(function (ok) {\n      if (!ok) { status('Wrong PIN', 'bad'); document.body.classList.add('locked'); return false; }\n      pin = p;\n      try { localStorage.setItem('kaiRemotePin', p); } catch (e) {}\n      document.body.classList.remove('locked');\n      status('Connected', 'ok');\n      refreshNow();\n      return true;\n    });\n  }\n  document.getElementById('pinGo').onclick = function () { unlock(document.getElementById('pin').value.trim()); };\n  document.getElementById('pin').onkeydown = function (e) { if (e.key === 'Enter') unlock(this.value.trim()); };\n\n  function post(url, body) {\n    return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'pin=' + encodeURIComponent(pin), { method: 'POST', body: body || '' })\n      .then(function (r) {\n        if (r.status === 401) { status('PIN changed: enter it again', 'bad'); document.body.classList.add('locked'); }\n        else status('Connected', 'ok');\n      })\n      .catch(function () { status('TV not reachable', 'bad'); });\n  }\n\n  // Holding an arrow repeats it, like the real remote.\n  Array.prototype.forEach.call(document.querySelectorAll('[data-key]'), function (b) {\n    var code = b.getAttribute('data-key');\n    var repeat = null, delay = null;\n    var arrow = /^3[7-9]$|^40$/.test(code);\n    function stop() { clearTimeout(delay); clearInterval(repeat); delay = repeat = null; }\n    b.addEventListener('pointerdown', function (e) {\n      e.preventDefault();\n      if (navigator.vibrate) navigator.vibrate(10);\n      post('/api/key?code=' + code);\n      if (arrow) delay = setTimeout(function () { repeat = setInterval(function () { post('/api/key?code=' + code); }, 140); }, 400);\n    });\n    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });\n  });\n\n  document.getElementById('typeForm').onsubmit = function (e) {\n    e.preventDefault();\n    var input = document.getElementById('text');\n    if (!input.value) return;\n    post('/api/text?submit=1', input.value).then(function () { input.value = ''; });\n  };\n\n  // ---- Browse: Continue watching, New episodes and Library from the TV; tap to open on the TV ----\n  var browseEl = document.getElementById('browse');\n  Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) {\n    b.onclick = function () {\n      var browse = b.getAttribute('data-tab') === 'browse';\n      document.body.classList.toggle('tab-browse', browse);\n      browseEl.hidden = !browse;\n      Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (x) { x.classList.toggle('on', x === b); });\n      if (browse) loadBrowse();\n    };\n  });\n  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }\n  function item(it) {\n    var b = el('button', 'item');\n    if (it.poster) { var im = el('img'); im.loading = 'lazy'; im.alt = ''; im.src = it.poster; b.appendChild(im); } else b.appendChild(el('div', 'ph'));\n    b.appendChild(el('div', 't', it.name));\n    if (it.sub) b.appendChild(el('div', 's', it.sub));\n    if (it.progress) { var bar = el('div', 'bar'), fill = el('i'); fill.style.width = Math.round(it.progress * 100) + '%'; bar.appendChild(fill); b.appendChild(bar); }\n    b.onclick = function () {\n      if (navigator.vibrate) navigator.vibrate(15);\n      post('/api/open?type=' + encodeURIComponent(it.type) + '&id=' + encodeURIComponent(it.id) + (it.video ? '&video=' + encodeURIComponent(it.video) : ''))\n        .then(function () { status('Opening on the TV…', 'ok'); });\n    };\n    return b;\n  }\n  function loadBrowse() {\n    fetch('/api/browse?pin=' + encodeURIComponent(pin)).then(function (r) { return r.json(); }).then(function (d) {\n      browseEl.innerHTML = '';\n      var labels = d.labels || {};\n      var any = false;\n      [['continueWatching', 'strip'], ['newEpisodes', 'strip'], ['library', 'grid']].forEach(function (sec) {\n        var list = d[sec[0]] || [];\n        if (!list.length) return;\n        any = true;\n        browseEl.appendChild(el('h2', '', labels[sec[0]] || sec[0]));\n        var box = el('div', sec[1]);\n        list.forEach(function (it) { box.appendChild(item(it)); });\n        browseEl.appendChild(box);\n      });\n      if (!any) browseEl.appendChild(el('div', 'empty', 'Nothing yet: open the app on the TV and sign in to your Stremio account.'));\n    }).catch(function () { status('TV not reachable', 'bad'); });\n  }\n\n  // Volume: the TV's own volume, through the TV.\n  Array.prototype.forEach.call(document.querySelectorAll('[data-vol]'), function (b) {\n    b.addEventListener('click', function () {\n      if (navigator.vibrate) navigator.vibrate(10);\n      fetch('/api/volume?dir=' + b.getAttribute('data-vol') + '&pin=' + encodeURIComponent(pin), { method: 'POST' })\n        .then(function (r) { return r.json(); })\n        .then(function (r) { if (r.ok) status('Connected', 'ok'); else status(/allow/.test(r.error || '') ? 'Allow the remote on the TV' : 'Volume not available', 'bad'); })\n        .catch(function () { status('TV not reachable', 'bad'); });\n    });\n  });\n\n  // Now playing: poster, title and a progress bar you can drag to jump.\n  var nowEl = document.getElementById('now'), seek = document.getElementById('npSeek'), dragging = false, lastPoster = '';\n  function fmt(sec) {\n    sec = Math.max(0, Math.floor(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;\n    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;\n  }\n  function refreshNow() {\n    if (!pin || document.body.classList.contains('locked') || document.hidden) return;\n    fetch('/api/state?pin=' + encodeURIComponent(pin)).then(function (r) { return r.json(); }).then(function (r) {\n      var p = r.playing;\n      nowEl.hidden = !p;\n      if (!p) return;\n      document.getElementById('npTitle').textContent = p.title;\n      document.getElementById('npEp').textContent = p.episode || '';\n      if (p.poster && p.poster !== lastPoster) { document.getElementById('npPoster').src = lastPoster = p.poster; }\n      document.getElementById('npDur').textContent = fmt(p.duration);\n      document.getElementById('npPlay').textContent = p.paused ? '▶' : '⏸';\n      if (!dragging && p.duration) {\n        // The TV reports every few seconds; move the bar along in between.\n        var pos = p.paused ? p.position : p.position + (Date.now() - r.at) / 1000;\n        seek.max = p.duration; seek.value = Math.min(pos, p.duration);\n        document.getElementById('npPos').textContent = fmt(pos);\n      }\n    }).catch(function () {});\n  }\n  seek.addEventListener('input', function () { dragging = true; document.getElementById('npPos').textContent = fmt(seek.value); });\n  seek.addEventListener('change', function () {\n    dragging = false;\n    post('/api/seek?to=' + Math.floor(seek.value));\n  });\n  setInterval(refreshNow, 2000);\n\n  // Search on the TV from anywhere in the app (typed, keyboard dictation, or the mic button).\n  var query = document.getElementById('query');\n  function search(q) {\n    q = (q || '').trim();\n    if (q.length < 2) return;\n    post('/api/search', q).then(function () { query.value = ''; status('Searching on the TV…', 'ok'); });\n  }\n  document.getElementById('searchForm').onsubmit = function (e) { e.preventDefault(); search(query.value); };\n\n  // The browser's speech recognition only runs on secure (https) pages; on the TV's local\n  // address the keyboard's own dictation button does the same job, so the hint stays.\n  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;\n  if (!(Rec && window.isSecureContext)) document.getElementById('voiceHint').textContent = \"Speak your search: tap 🎤 on your phone's keyboard, then Search.\";\n  if (Rec && window.isSecureContext) {\n    var mic = document.getElementById('mic');\n    mic.hidden = false;\n    mic.onclick = function () {\n      var r = new Rec();\n      r.lang = navigator.language || 'en-US';\n      r.interimResults = false;\n      mic.classList.add('on');\n      r.onresult = function (e) { var q = e.results[0][0].transcript; query.value = q; search(q); };\n      r.onend = function () { mic.classList.remove('on'); };\n      r.onerror = function () { mic.classList.remove('on'); status('Mic not available: use the keyboard 🎤', 'bad'); };\n      r.start();\n    };\n  }\n\n  if (pin) unlock(pin); else status('Locked');\n})();\n</script>\n</body>\n</html>\n";
var SETUP_PAGE = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Stremio Kai · المفاتيح</title>\n<style>\n  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Tahoma, sans-serif; background: #0d0b14; color: #fff; }\n  main { max-width: 560px; margin: 0 auto; padding: 18px 16px 60px; }\n  h1 { font-size: 22px; margin: 6px 0 4px; }\n  p.lead { color: rgba(255,255,255,0.7); font-size: 14px; line-height: 1.6; margin: 0 0 14px; }\n  section { background: rgba(255,255,255,0.06); border-radius: 14px; padding: 14px; margin-bottom: 12px; }\n  h2 { font-size: 17px; margin: 0 0 4px; }\n  .help { font-size: 13px; color: rgba(255,255,255,0.6); margin: 0 0 10px; line-height: 1.6; }\n  .help a { color: #c9bbff; }\n  label { display: block; font-size: 13px; color: rgba(255,255,255,0.75); margin: 8px 0 4px; }\n  input { width: 100%; box-sizing: border-box; padding: 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.18); background: #17131f; color: #fff; font-size: 15px; direction: ltr; text-align: left; }\n  code { background: rgba(255,255,255,0.1); padding: 1px 6px; border-radius: 6px; direction: ltr; display: inline-block; }\n  button { width: 100%; padding: 15px; border: 0; border-radius: 12px; background: #7b5bf5; color: #fff; font-size: 17px; font-weight: 700; position: sticky; bottom: 12px; }\n  #msg { text-align: center; margin: 12px 0; font-size: 15px; min-height: 20px; }\n  .ok { color: #6ee7a0; } .err { color: #ff8a8a; }\n  #pinbox { display: none; }\n</style>\n</head>\n<body>\n<main>\n  <h1>مفاتيح Stremio Kai</h1>\n  <p class=\"lead\">اللي تكتبه هنا يروح للتلفزيون مباشرة عن طريق شبكة البيت، ويبقى في التلفزيون بس. الخانات الفاضية ما تغيّر شي.</p>\n\n  <section id=\"pinbox\">\n    <h2>الرقم السري</h2>\n    <p class=\"help\">اكتب الرقم السري اللي يطلع في التلفزيون (الإعدادات ← التكاملات).</p>\n    <input id=\"pin\" inputmode=\"numeric\" maxlength=\"4\" placeholder=\"1234\">\n  </section>\n\n  <section>\n    <h2>Trakt</h2>\n    <p class=\"help\">افتح <a href=\"https://developer.trakt.tv/apps\" target=\"_blank\" rel=\"noopener\">developer.trakt.tv/apps</a>، اضغط على تطبيقك (أو Create app وحط في Redirect URIs <code>urn:ietf:wg:oauth:2.0:oob</code>)، وانسخ <b>Client ID</b>. التطبيقات الجديدة ما فيها Client Secret، وهذا عادي.</p>\n    <label>Client ID</label><input data-k=\"traktClientId\" autocomplete=\"off\">\n    <label>Client Secret (بس إذا تطبيقك قديم وفيه واحد)</label><input data-k=\"traktClientSecret\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>Simkl</h2>\n    <p class=\"help\">افتح <a href=\"https://simkl.com/settings/developer/new/\" target=\"_blank\" rel=\"noopener\">simkl.com/settings/developer</a>، سوّ تطبيق، وحط في Redirect URI <code>urn:ietf:wg:oauth:2.0:oob</code>، وانسخ Client ID.</p>\n    <label>Client ID</label><input data-k=\"simklClientId\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>البيانات والتقييمات</h2>\n    <label>TMDB API key (v3) — <a href=\"https://www.themoviedb.org/settings/api\" target=\"_blank\" rel=\"noopener\">themoviedb.org</a></label><input data-k=\"tmdbKey\" autocomplete=\"off\">\n    <label>MDBList API key — <a href=\"https://mdblist.com/preferences/\" target=\"_blank\" rel=\"noopener\">mdblist.com</a></label><input data-k=\"mdblistKey\" autocomplete=\"off\">\n    <label>RPDB key — <a href=\"https://ratingposterdb.com/\" target=\"_blank\" rel=\"noopener\">ratingposterdb.com</a></label><input data-k=\"rpdbKey\" autocomplete=\"off\">\n    <label>Seekr key (seek previews) — <a href=\"https://app.seekr.tv/\" target=\"_blank\" rel=\"noopener\">app.seekr.tv</a></label><input data-k=\"seekrKey\" autocomplete=\"off\">\n    <label>ComicVine key (الكوميكس) — <a href=\"https://comicvine.gamespot.com/api/\" target=\"_blank\" rel=\"noopener\">comicvine.gamespot.com</a></label><input data-k=\"comicvineKey\" autocomplete=\"off\">\n    <label>OMDb key (الجوائز) — <a href=\"https://www.omdbapi.com/apikey.aspx\" target=\"_blank\" rel=\"noopener\">omdbapi.com</a></label><input data-k=\"omdbKey\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>الترجمة والتخطي</h2>\n    <label>SubDL API key — <a href=\"https://subdl.com/panel/api\" target=\"_blank\" rel=\"noopener\">subdl.com</a></label><input data-k=\"subdlKey\" autocomplete=\"off\">\n    <label>Anime-Skip Client ID — <a href=\"https://anime-skip.com/\" target=\"_blank\" rel=\"noopener\">anime-skip.com</a></label><input data-k=\"animeSkipClientId\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>IPTV (البث المباشر)</h2>\n    <p class=\"help\">بيانات اشتراك Xtream Codes حقك. تنرسل للتلفزيون مباشرة على شبكة البيت وتتحفظ فيه بس.</p>\n    <label>Host (مثال http://example.com:80)</label><input data-k=\"iptvHost\" autocomplete=\"off\">\n    <label>Username</label><input data-k=\"iptvUser\" autocomplete=\"off\">\n    <label>Password</label><input data-k=\"iptvPass\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>مانجا</h2>\n    <label>رابط مستودع إضافات (repo.json)</label><input data-k=\"mangaRepo\" autocomplete=\"off\">\n  </section>\n\n  <section>\n    <h2>Debrid</h2>\n    <label>Real-Debrid — <a href=\"https://real-debrid.com/apitoken\" target=\"_blank\" rel=\"noopener\">real-debrid.com/apitoken</a></label><input data-k=\"realDebridKey\" autocomplete=\"off\">\n    <label>TorBox — <a href=\"https://torbox.app/settings\" target=\"_blank\" rel=\"noopener\">torbox.app/settings</a></label><input data-k=\"torboxKey\" autocomplete=\"off\">\n    <label>Premiumize — <a href=\"https://www.premiumize.me/account\" target=\"_blank\" rel=\"noopener\">premiumize.me/account</a></label><input data-k=\"premiumizeKey\" autocomplete=\"off\">\n  </section>\n\n  <div id=\"msg\"></div>\n  <button id=\"save\">إرسال للتلفزيون</button>\n</main>\n<script>\n(function () {\n  var pin = (location.hash.match(/pin=(\\d{4})/) || [])[1] || '';\n  // Opened from one service's QR on the TV: show only that service, with a button to its key page.\n  var only = (location.hash.match(/only=(\\w+)/) || [])[1] || '';\n  if (only) {\n    var field = document.querySelector('input[data-k=\"' + only + '\"]');\n    if (field) {\n      var secs = document.querySelectorAll('section');\n      for (var q = 0; q < secs.length; q++) if (secs[q].id !== 'pinbox' && !secs[q].contains(field)) secs[q].style.display = 'none';\n      var mates = field.parentNode.querySelectorAll('input[data-k]');\n      for (var w = 0; w < mates.length; w++) {\n        if (mates[w] === field) continue;\n        mates[w].style.display = 'none';\n        if (mates[w].previousElementSibling) mates[w].previousElementSibling.style.display = 'none';\n      }\n      var label = field.previousElementSibling;\n      var link = label && label.querySelector('a');\n      var help = field.parentNode.querySelector('.help a');\n      var target = (link || help);\n      if (target) {\n        var go = document.createElement('a');\n        go.href = target.href;\n        go.target = '_blank';\n        go.rel = 'noopener';\n        go.textContent = '١) افتح صفحة المفتاح وانسخه';\n        go.style.cssText = 'display:block;text-align:center;padding:14px;border-radius:12px;background:#2b2440;color:#fff;font-weight:700;margin:6px 0 12px;text-decoration:none';\n        field.parentNode.insertBefore(go, field.parentNode.querySelector('h2').nextSibling);\n      }\n      field.placeholder = '٢) الصق المفتاح هنا';\n      document.getElementById('save').textContent = '٣) إرسال للتلفزيون';\n    }\n  }\n  var pinBox = document.getElementById('pinbox');\n  var pinInput = document.getElementById('pin');\n  if (!pin) pinBox.style.display = 'block';\n  var msg = document.getElementById('msg');\n  function say(text, cls) { msg.textContent = text; msg.className = cls || ''; }\n  document.getElementById('save').onclick = function () {\n    var p = pin || pinInput.value.trim();\n    if (!/^\\d{4}$/.test(p)) return say('اكتب الرقم السري (4 أرقام)', 'err');\n    var keys = {};\n    var n = 0;\n    var inputs = document.querySelectorAll('input[data-k]');\n    for (var i = 0; i < inputs.length; i++) {\n      var v = inputs[i].value.trim();\n      if (v) { keys[inputs[i].getAttribute('data-k')] = v; n++; }\n    }\n    if (!n) return say('ما كتبت أي مفتاح', 'err');\n    say('جاري الإرسال...');\n    var x = new XMLHttpRequest();\n    x.open('POST', '/api/keys?pin=' + encodeURIComponent(p));\n    x.setRequestHeader('Content-Type', 'application/json');\n    x.onload = function () {\n      if (x.status === 200) {\n        say('وصلت للتلفزيون ✓ (' + n + ')', 'ok');\n        for (var j = 0; j < inputs.length; j++) inputs[j].value = '';\n      } else if (x.status === 401) say('الرقم السري غلط', 'err');\n      else say('ما وصلت، جرّب مرة ثانية', 'err');\n    };\n    x.onerror = function () { say('ما قدرت أوصل للتلفزيون. تأكد إنك على نفس الواي فاي', 'err'); };\n    x.send(JSON.stringify(keys));\n  };\n})();\n</script>\n</body>\n</html>\n";
var BACKUP_PAGE = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Stremio 7M · النسخة الاحتياطية</title>\n<style>\n  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Tahoma, sans-serif; background: #0b0f19; color: #fff; }\n  main { max-width: 560px; margin: 0 auto; padding: 18px 16px 60px; }\n  h1 { font-size: 22px; margin: 6px 0 4px; }\n  p.lead { color: rgba(255,255,255,0.7); font-size: 14px; line-height: 1.7; margin: 0 0 14px; }\n  section { background: rgba(255,255,255,0.06); border-radius: 14px; padding: 14px; margin-bottom: 12px; }\n  h2 { font-size: 17px; margin: 0 0 4px; }\n  .help { font-size: 13px; color: rgba(255,255,255,0.6); margin: 0 0 10px; line-height: 1.6; }\n  input[type=text] { width: 100%; box-sizing: border-box; padding: 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.18); background: #141a29; color: #fff; font-size: 15px; direction: ltr; text-align: left; }\n  input[type=file] { width: 100%; color: #fff; margin-bottom: 10px; }\n  .btn { display: block; box-sizing: border-box; width: 100%; padding: 15px; border: 0; border-radius: 12px; background: #2f5bd3; color: #fff; font-size: 17px; font-weight: 700; text-align: center; text-decoration: none; }\n  .btn.alt { background: #7b5bf5; }\n  #msg { text-align: center; margin: 12px 0; font-size: 15px; min-height: 20px; }\n  .ok { color: #6ee7a0; } .err { color: #ff8a8a; }\n  #pinbox { display: none; }\n</style>\n</head>\n<body>\n<main>\n  <h1>النسخة الاحتياطية</h1>\n  <p class=\"lead\">فيها كل إعداداتك: الملفات الشخصية، المفاتيح، المصادر، وين وقفت في القراءة والاستماع، والقنوات. احفظها في جوالك عشان لو حذفت التطبيق أو ثبّته من جديد ترجعها بضغطة. <b>فيها مفاتيحك وكلمات سر القنوات، لا ترسلها لأحد.</b></p>\n\n  <section id=\"pinbox\">\n    <h2>الرقم السري</h2>\n    <p class=\"help\">اكتب الرقم السري اللي يطلع في التلفزيون.</p>\n    <input id=\"pin\" type=\"text\" inputmode=\"numeric\" maxlength=\"4\" placeholder=\"1234\">\n  </section>\n\n  <section>\n    <h2>⬇️ نزّل النسخة لجوالك</h2>\n    <p class=\"help\">أول سوّ \"احفظ نسخة الحين\" في التلفزيون (الإعدادات ← حول ← النسخة الاحتياطية)، بعدين اضغط هنا.</p>\n    <a id=\"down\" class=\"btn\" href=\"#\">نزّل الملف</a>\n  </section>\n\n  <section>\n    <h2>⬆️ رجّع نسخة للتلفزيون</h2>\n    <p class=\"help\">اختر ملف <code>stremio7m-backup.json</code> من جوالك. التلفزيون بيسألك قبل ما يرجعها.</p>\n    <input id=\"file\" type=\"file\" accept=\".json,application/json\">\n    <button id=\"send\" class=\"btn alt\">أرسل للتلفزيون</button>\n  </section>\n\n  <div id=\"msg\"></div>\n</main>\n<script>\n(function () {\n  var m = /[?&#]pin=(\\d{4})/.exec(location.href);\n  var pin = m ? m[1] : '';\n  var pinBox = document.getElementById('pinbox');\n  var pinInput = document.getElementById('pin');\n  if (!pin) pinBox.style.display = 'block';\n  var msg = document.getElementById('msg');\n  function say(text, cls) { msg.textContent = text; msg.className = cls || ''; }\n  function thePin() {\n    var p = pin || pinInput.value.trim();\n    if (!/^\\d{4}$/.test(p)) { say('اكتب الرقم السري (4 أرقام)', 'err'); return ''; }\n    return p;\n  }\n  document.getElementById('down').onclick = function (e) {\n    e.preventDefault();\n    var p = thePin();\n    if (!p) return;\n    var x = new XMLHttpRequest();\n    x.open('GET', '/api/backup-file?pin=' + encodeURIComponent(p));\n    x.onload = function () {\n      if (x.status === 401) return say('الرقم السري غلط', 'err');\n      if (x.status !== 200) return say('ما في نسخة. سوّ \"احفظ نسخة الحين\" في التلفزيون أول', 'err');\n      var blob = new Blob([x.responseText], { type: 'application/json' });\n      var a = document.createElement('a');\n      a.href = URL.createObjectURL(blob);\n      a.download = 'stremio7m-backup.json';\n      document.body.appendChild(a);\n      a.click();\n      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);\n      say('تم التنزيل ✓ احفظه في مكان آمن', 'ok');\n    };\n    x.onerror = function () { say('ما قدرت أوصل للتلفزيون. تأكد إنك على نفس الواي فاي', 'err'); };\n    x.send();\n  };\n  document.getElementById('send').onclick = function () {\n    var p = thePin();\n    if (!p) return;\n    var f = document.getElementById('file').files[0];\n    if (!f) return say('اختر ملف النسخة أول', 'err');\n    var r = new FileReader();\n    r.onload = function () {\n      var text = String(r.result || '');\n      try {\n        var o = JSON.parse(text);\n        if (!o || o.app !== 'stremio7m') throw new Error('x');\n      } catch (e) { return say('هذا مو ملف نسخة Stremio 7M', 'err'); }\n      say('جاري الإرسال...');\n      var x = new XMLHttpRequest();\n      x.open('POST', '/api/restore?pin=' + encodeURIComponent(p));\n      x.setRequestHeader('Content-Type', 'application/json');\n      x.onload = function () {\n        if (x.status === 200) say('وصلت ✓ وافق في التلفزيون عشان ترجع', 'ok');\n        else if (x.status === 401) say('الرقم السري غلط', 'err');\n        else say('ما وصلت، جرّب مرة ثانية', 'err');\n      };\n      x.onerror = function () { say('ما قدرت أوصل للتلفزيون. تأكد إنك على نفس الواي فاي', 'err'); };\n      x.send(text);\n    };\n    r.readAsText(f);\n  };\n})();\n</script>\n</body>\n</html>\n";
var LEKTOR_WERSJA = "0.4.12";
// Phone remote: a TizenBrew service (Node.js 4 on the TV, so plain ES5).
// - Serves the remote page to phones on the same Wi-Fi at http://<TV IP>:8095
// - Phones send key presses and text, guarded by a 4-digit PIN shown in the app's Settings.
// - The app on the TV long-polls /api/events from 127.0.0.1 and replays them as remote keys.
'use strict';

var http = require('http');
var os = require('os');

// Bump when the service changes: a running copy compares it with the newest one on GitHub.
var SERVICE_VERSION = 20;
var PORT = 8095;
var HOLD_MS = 25000; // long-poll hold time
var KEEP = 50; // events kept for late pollers
var PIN = String(1000 + Math.floor(Math.random() * 9000));

var events = [];
var browseData = null;
var nowPlaying = null;
var nowPlayingAt = 0;
var nextId = 1;
var waiting = [];

// The address phones reach the TV on: a home-network (private) IPv4 first, any other IPv4 after.
function tvIp() {
  var nets = os.networkInterfaces();
  var names = Object.keys(nets);
  var other = '';
  for (var i = 0; i < names.length; i++) {
    var list = nets[names[i]];
    for (var j = 0; j < list.length; j++) {
      var a = list[j];
      if (a.family !== 'IPv4' || a.internal) continue;
      if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)) return a.address;
      if (!other) other = a.address;
    }
  }
  return other;
}

function isLocal(req) {
  var a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}

// Only the AniSkip client id is forwarded (nothing else from the app).
function fetchHeaders(req) {
  var h = { Accept: 'application/json', 'User-Agent': 'stremio-kai-tizen' };
  var id = String(req.headers['x-client-id'] || '').trim();
  if (id && /^[\w.\-]{1,128}$/.test(id)) h['X-Client-ID'] = id;
  return h;
}

// The Seekr key (seek previews) goes only to api.seekr.tv.
function seekrHeaders(req, host, h) {
  var k = String(req.headers['x-api-key'] || '').trim();
  if (host === 'api.seekr.tv' && k && /^[\w.\-]{1,200}$/.test(k)) h['X-API-Key'] = k;
  return h;
}

// GET a small binary file (follows up to 5 redirects, http or https, max 5 MB).
function fetchBinary(target, hops, done) {
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var port = target.port || (target.protocol === 'http:' ? 80 : 443);
  var r = mod.get({ hostname: target.hostname, port: port, path: target.path, headers: { 'User-Agent': 'stremio-7m-tizen' }, timeout: 15000 }, function (resp) {
    if (resp.statusCode >= 300 && resp.statusCode < 400 && resp.headers.location && hops < 5) {
      resp.resume();
      var resolved = require('url').resolve((target.protocol || 'https:') + '//' + target.hostname + target.path, resp.headers.location);
      var next = require('url').parse(resolved);
      return fetchBinary(next, hops + 1, done);
    }
    if (resp.statusCode !== 200) { resp.resume(); return done(new Error('HTTP ' + resp.statusCode)); }
    var chunks = [], size = 0;
    resp.on('data', function (c) { size += c.length; if (size > 5242880) { r.abort(); return; } chunks.push(c); });
    resp.on('end', function () { done(null, Buffer.concat(chunks)); });
  });
  r.on('error', function (e) { done(e); });
  r.on('timeout', function () { r.abort(); });
}

// Windows-1256 (Arabic) bytes 0x80-0xFF.
var CP1256 = '€پ‚ƒ„…†‡ˆ‰ٹ‹Œچژڈگ‘’“”•–—ک™ڑ›œ‌‍ں ،¢£¤¥¦§¨©ھ«¬­®¯°±²³´µ¶·¸¹؛»¼½¾؟ہءآأؤإئابةتثجحخدذرزسشصض×طظعغـفقكàلâمنهوçèéêëىيîïًٌٍَôُِ÷ّùْûü‎‏ے';

function decodeSub(buf) {
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) return buf.slice(2).toString('utf16le');
  var utf = buf.toString('utf8');
  if (utf.indexOf('�') < 0) return utf.replace(/^﻿/, '');
  var out = '';
  for (var i = 0; i < buf.length; i++) out += buf[i] < 128 ? String.fromCharCode(buf[i]) : CP1256.charAt(buf[i] - 128);
  return out;
}

// Reads a ZIP's central directory and returns the best .srt/.vtt/.ass as text (null if none).
function subFromZip(buf, ep) {
  try {
    var eocd = -1;
    for (var i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
      if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return null;
    var count = buf.readUInt16LE(eocd + 10);
    var pos = buf.readUInt32LE(eocd + 16);
    var files = [];
    for (var n = 0; n < count && pos + 46 <= buf.length; n++) {
      if (buf.readUInt32LE(pos) !== 0x02014b50) break;
      var method = buf.readUInt16LE(pos + 10);
      var csize = buf.readUInt32LE(pos + 20);
      var nameLen = buf.readUInt16LE(pos + 28);
      var extraLen = buf.readUInt16LE(pos + 30);
      var commentLen = buf.readUInt16LE(pos + 32);
      var local = buf.readUInt32LE(pos + 42);
      var name = buf.slice(pos + 46, pos + 46 + nameLen).toString('utf8');
      if (/\.(srt|vtt|ass|ssa)$/i.test(name)) files.push({ name: name, method: method, csize: csize, local: local });
      pos += 46 + nameLen + extraLen + commentLen;
    }
    if (!files.length) return null;
    var pick = files[0];
    var m = /^S(\d+)E(\d+)$/i.exec(ep);
    if (m && files.length > 1) {
      var re = new RegExp('(s0*' + (+m[1]) + '[ ._-]*e0*' + (+m[2]) + '(?!\\d))|(\\b' + (+m[1]) + 'x0*' + (+m[2]) + '(?!\\d))', 'i');
      for (var k = 0; k < files.length; k++) if (re.test(files[k].name)) { pick = files[k]; break; }
    }
    var lh = pick.local;
    if (buf.readUInt32LE(lh) !== 0x04034b50) return null;
    var start = lh + 30 + buf.readUInt16LE(lh + 26) + buf.readUInt16LE(lh + 28);
    var data = buf.slice(start, start + pick.csize);
    var raw = pick.method === 8 ? require('zlib').inflateRawSync(data) : pick.method === 0 ? data : null;
    return raw ? decodeSub(raw) : null;
  } catch (e) {
    return null;
  }
}

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'x-client-id, x-api-key, content-type',
    'Cache-Control': 'no-store'
  });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function push(ev) {
  ev.id = nextId++;
  events.push(ev);
  if (events.length > KEEP) events.shift();
  var w = waiting;
  waiting = [];
  w.forEach(function (fn) { fn(); });
}

function since(id) {
  return events.filter(function (e) { return e.id > id; });
}

// ---- Backup of the app's settings (Settings → About → Backup) ----
// Kept in memory and in a file in the TV's home folder, which reinstalling the app does not touch
// (the service belongs to TizenBrew). The phone can download it and send one back (PIN).
var BACKUP_MAX = 6 * 1024 * 1024;
var backupBlob = null;
var restoreBlob = null;
function backupFiles() {
  var path = require('path');
  var dirs = [
    process.env.HOME,
    '/opt/usr/home/owner/apps_rw/St7MSmsung/data',
    '/home/owner/apps_rw/St7MSmsung/data',
    '/home/owner',
    '/opt/usr/home/owner'
  ].filter(function (d, i, a) { return d && a.indexOf(d) === i; });
  return dirs.map(function (d) { return path.join(d, '.stremio7m-backup.json'); });
}
// The copy before is kept too (".prev"), so one bad save can never wipe a good backup.
function saveBackupFile(text) {
  var fs = require('fs');
  var list = backupFiles();
  for (var i = 0; i < list.length; i++) {
    try {
      try { fs.writeFileSync(list[i] + '.prev', fs.readFileSync(list[i])); } catch (e0) { /* first copy */ }
      fs.writeFileSync(list[i], text);
      return list[i];
    } catch (e) { /* not writable: try the next folder */ }
  }
  return '';
}
function backupInfo() {
  var fs = require('fs');
  var list = backupFiles();
  var at = function (t) { try { return JSON.parse(t).at || 0; } catch (e) { return 0; } };
  for (var i = 0; i < list.length; i++) {
    try {
      var cur = fs.readFileSync(list[i], 'utf8');
      var prev = '';
      try { prev = fs.readFileSync(list[i] + '.prev', 'utf8'); } catch (e1) { /* none */ }
      return { file: list[i], at: at(cur), prevAt: prev ? at(prev) : 0 };
    } catch (e) { /* not here */ }
  }
  return { file: '', at: backupBlob ? at(backupBlob) : 0, prevAt: 0 };
}
function loadBackupFile() {
  var fs = require('fs');
  var list = backupFiles();
  for (var i = 0; i < list.length; i++) {
    try { return fs.readFileSync(list[i], 'utf8'); } catch (e) { /* not there */ }
  }
  return null;
}
function isBackup(text) {
  try {
    var o = JSON.parse(text);
    return !!(o && o.app === 'stremio7m' && o.data && typeof o.data === 'object');
  } catch (e) {
    return false;
  }
}

function readBody(req, cb, limit) {
  var data = '';
  req.on('data', function (c) {
    data += c;
    if (data.length > (limit || 4096)) req.destroy();
  });
  req.on('end', function () { cb(data); });
}

// ---- Web requests of manga plugins (see /api/phttp) ----
var BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
// ---------- Subtitle timeline of a video file (for automatic subtitle sync) ----------
// A Matroska (.mkv) file keeps an index ("Cues") that mkvmerge fills with one entry per subtitle line:
// when it starts and how long it stays. Reading only the file's start and that index (a few hundred KB,
// with HTTP range requests) gives the timing of every line of the film's own subtitles, without
// downloading the film. The app lines its add-on subtitle up against it. Written from the Matroska spec.
var MKV = {
  EBML: 0x1A45DFA3, SEGMENT: 0x18538067, SEEKHEAD: 0x114D9B74, SEEK: 0x4DBB, SEEKID: 0x53AB, SEEKPOS: 0x53AC,
  INFO: 0x1549A966, TIMESCALE: 0x2AD7B1, TRACKS: 0x1654AE6B, TRACK: 0xAE, TNUM: 0xD7, TTYPE: 0x83, CODEC: 0x86,
  LANG: 0x22B59C, LANGBCP: 0x22B59D, TNAME: 0x536E, FORCED: 0x55AA, CUES: 0x1C53BB6B, CUEPOINT: 0xBB,
  CUETIME: 0xB3, CUEPOS: 0xB7, CUETRACK: 0xF7, CUEDUR: 0xB2, CLUSTER: 0x1F43B675
};
var subTimelineCache = {};
var subTimelineOrder = [];

function rangeGet(target, start, end, hops, done) {
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var finished = false;
  var finish = function (err, buf, total) {
    if (finished) return;
    finished = true;
    done(err, buf, total);
  };
  var r = mod.request({ method: 'GET', hostname: target.hostname, port: target.port || (target.protocol === 'http:' ? 80 : 443), path: target.path, headers: { 'User-Agent': BROWSER_UA, Range: 'bytes=' + start + '-' + end, Accept: '*/*' }, timeout: 20000 }, function (resp) {
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && hops < 6) {
      resp.resume();
      return rangeGet(require('url').parse(require('url').resolve(target.protocol + '//' + target.host + target.path, loc)), start, end, hops + 1, finish);
    }
    if (resp.statusCode !== 206 && resp.statusCode !== 200) {
      resp.resume();
      return finish(new Error('HTTP ' + resp.statusCode));
    }
    var total = 0;
    var cr = /\/(\d+)\s*$/.exec(String(resp.headers['content-range'] || ''));
    if (cr) total = +cr[1];
    else if (resp.statusCode === 200) total = +resp.headers['content-length'] || 0;
    var want = end - start + 1;
    var chunks = [];
    var size = 0;
    resp.on('data', function (c) {
      chunks.push(c);
      size += c.length;
      // A server that ignores Range sends the whole file: stop once we have the part we asked for.
      if (size >= want) {
        try { r.abort(); } catch (e) {}
        var b = Buffer.concat(chunks);
        finish(null, resp.statusCode === 200 ? b.slice(start, start + want) : b.slice(0, want), total);
      }
    });
    resp.on('end', function () { finish(null, Buffer.concat(chunks).slice(0, want), total); });
    resp.on('error', function (e) { finish(e); });
  });
  r.on('timeout', function () { r.abort(); finish(new Error('timeout')); });
  r.on('error', function (e) { finish(e); });
  r.end();
}

// EBML variable-length numbers. Ids keep their marker bits; sizes drop them.
function ebmlId(b, p) {
  var f = b[p];
  if (f === undefined) return null;
  var len = f & 0x80 ? 1 : f & 0x40 ? 2 : f & 0x20 ? 3 : f & 0x10 ? 4 : 0;
  if (!len || p + len > b.length) return null;
  var v = 0;
  for (var i = 0; i < len; i++) v = v * 256 + b[p + i];
  return { v: v, len: len };
}
function ebmlSize(b, p) {
  var f = b[p];
  if (f === undefined) return null;
  var len = 1;
  var mask = 0x80;
  while (len <= 8 && !(f & mask)) { len++; mask >>= 1; }
  if (len > 8 || p + len > b.length) return null;
  var v = f & (mask - 1);
  var all = v === mask - 1;
  for (var i = 1; i < len; i++) { v = v * 256 + b[p + i]; if (b[p + i] !== 0xff) all = false; }
  return { v: all ? -1 : v, len: len };
}
// Elements between `from` and `to`: [{ id, start (data), end }]; stops at the first one cut off.
function ebmlChildren(b, from, to) {
  var out = [];
  var p = from;
  while (p < to) {
    var id = ebmlId(b, p);
    if (!id) break;
    var sz = ebmlSize(b, p + id.len);
    if (!sz) break;
    var ds = p + id.len + sz.len;
    var de = sz.v < 0 ? to : ds + sz.v;
    out.push({ id: id.v, start: ds, end: de, cut: de > b.length });
    if (de > b.length) break;
    p = de;
  }
  return out;
}
function ebmlUint(b, e) {
  var v = 0;
  for (var i = e.start; i < e.end && i < b.length; i++) v = v * 256 + b[i];
  return v;
}
function ebmlStr(b, e) {
  return b.slice(e.start, Math.min(e.end, b.length)).toString('utf8').replace(/\u0000+$/, '');
}
function firstOf(list, id) {
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function parseTracks(b, el) {
  var out = [];
  ebmlChildren(b, el.start, Math.min(el.end, b.length)).forEach(function (te) {
    if (te.id !== MKV.TRACK) return;
    var k = ebmlChildren(b, te.start, Math.min(te.end, b.length));
    var g = function (id) { return firstOf(k, id); };
    var type = g(MKV.TTYPE) ? ebmlUint(b, g(MKV.TTYPE)) : 0;
    if (type !== 17) return; // subtitles only
    out.push({
      number: g(MKV.TNUM) ? ebmlUint(b, g(MKV.TNUM)) : 0,
      codec: g(MKV.CODEC) ? ebmlStr(b, g(MKV.CODEC)) : '',
      lang: g(MKV.LANGBCP) ? ebmlStr(b, g(MKV.LANGBCP)) : g(MKV.LANG) ? ebmlStr(b, g(MKV.LANG)) : 'eng',
      name: g(MKV.TNAME) ? ebmlStr(b, g(MKV.TNAME)) : '',
      forced: g(MKV.FORCED) ? ebmlUint(b, g(MKV.FORCED)) === 1 : false
    });
  });
  return out;
}

// done(err, { tracks: [{ number, codec, lang, name, forced, cues: [[startMs, durationMs], ...] }] })
function subtitleTimeline(mediaUrl, done) {
  if (subTimelineCache[mediaUrl]) return done(null, subTimelineCache[mediaUrl]);
  var target = require('url').parse(mediaUrl);
  if ((target.protocol !== 'http:' && target.protocol !== 'https:') || !target.hostname) return done(new Error('bad url'));
  var HEAD = 262143;
  rangeGet(target, 0, HEAD, 0, function (err, b, total) {
    if (err) return done(err);
    var top = ebmlChildren(b, 0, b.length);
    if (!top.length || top[0].id !== MKV.EBML) return done(new Error('not a Matroska file'));
    var seg = firstOf(top, MKV.SEGMENT);
    if (!seg) return done(new Error('no segment'));
    var segStart = seg.start;
    var kids = ebmlChildren(b, segStart, b.length);
    var scale = 1000000;
    var info = firstOf(kids, MKV.INFO);
    if (info && !info.cut) {
      var ts = firstOf(ebmlChildren(b, info.start, info.end), MKV.TIMESCALE);
      if (ts) scale = ebmlUint(b, ts) || scale;
    }
    var seeks = {};
    var sh = firstOf(kids, MKV.SEEKHEAD);
    if (sh) {
      ebmlChildren(b, sh.start, Math.min(sh.end, b.length)).forEach(function (s) {
        if (s.id !== MKV.SEEK) return;
        var k = ebmlChildren(b, s.start, s.end);
        var idEl = firstOf(k, MKV.SEEKID);
        var posEl = firstOf(k, MKV.SEEKPOS);
        if (idEl && posEl) seeks[ebmlUint(b, idEl)] = segStart + ebmlUint(b, posEl);
      });
    }
    // Read an element at an absolute position (its header first, then the whole thing, up to 12 MB).
    function readAt(pos, cb) {
      rangeGet(target, pos, pos + 31, 0, function (e1, h) {
        if (e1 || !h || h.length < 4) return cb(e1 || new Error('short'));
        var id = ebmlId(h, 0);
        var sz = id && ebmlSize(h, id.len);
        if (!sz || sz.v < 0 || sz.v > 12582912) return cb(new Error('bad element'));
        var hl = id.len + sz.len;
        rangeGet(target, pos, pos + hl + sz.v - 1, 0, function (e2, full) {
          if (e2 || !full) return cb(e2 || new Error('read'));
          cb(null, full, { id: id.v, start: hl, end: hl + sz.v });
        });
      });
    }
    function withTracks(cb) {
      var tr = firstOf(kids, MKV.TRACKS);
      if (tr && !tr.cut) return cb(parseTracks(b, tr));
      if (!seeks[MKV.TRACKS]) return cb([]);
      readAt(seeks[MKV.TRACKS], function (e, buf, el) { cb(e ? [] : parseTracks(buf, el)); });
    }
    withTracks(function (tracks) {
      tracks = tracks.filter(function (t) { return !/PGS|VOBSUB|DVB/i.test(t.codec); });
      if (!tracks.length) return done(new Error('no text subtitles in the file'));
      var cuesPos = seeks[MKV.CUES];
      if (!cuesPos) return done(new Error('no index'));
      readAt(cuesPos, function (e, buf, el) {
        if (e) return done(e);
        if (el.id !== MKV.CUES) return done(new Error('index not found'));
        var byTrack = {};
        tracks.forEach(function (t) { byTrack[t.number] = t; t.cues = []; });
        var ms = scale / 1000000;
        ebmlChildren(buf, el.start, el.end).forEach(function (cp) {
          if (cp.id !== MKV.CUEPOINT) return;
          var k = ebmlChildren(buf, cp.start, cp.end);
          var timeEl = firstOf(k, MKV.CUETIME);
          if (!timeEl) return;
          var tm = ebmlUint(buf, timeEl) * ms;
          k.forEach(function (p) {
            if (p.id !== MKV.CUEPOS) return;
            var pk = ebmlChildren(buf, p.start, p.end);
            var trEl = firstOf(pk, MKV.CUETRACK);
            var t = trEl && byTrack[ebmlUint(buf, trEl)];
            if (!t) return;
            var durEl = firstOf(pk, MKV.CUEDUR);
            t.cues.push([Math.round(tm), durEl ? Math.round(ebmlUint(buf, durEl) * ms) : 0]);
          });
        });
        var out = { tracks: tracks.filter(function (t) { return t.cues.length >= 20; }) };
        if (!out.tracks.length) return done(new Error('the index has no subtitle lines'));
        out.tracks.forEach(function (t) { t.cues.sort(function (a, c) { return a[0] - c[0]; }); });
        subTimelineCache[mediaUrl] = out;
        subTimelineOrder.push(mediaUrl);
        if (subTimelineOrder.length > 4) delete subTimelineCache[subTimelineOrder.shift()];
        done(null, out);
      });
    });
  });
}

var SKIP_HEADERS = { host: 1, 'content-length': 1, connection: 1, 'accept-encoding': 1, 'transfer-encoding': 1 };

// ---- 4K Pause-to-Buffer Disk Ring-Buffer Proxy (local only, Samsung TV) ----
// Keeps a fixed-size temporary ring file on USB (when plugged in & writable) or internal TV storage
// (25% behind playback for instant rewind, 75% ahead so pausing for 10+ minutes prefetches ahead).
// Uses ONE persistent full-speed HTTP/HTTPS stream (zero per-chunk TLS handshakes, zero CDN throttling)
// with async non-blocking sequential USB writes (zero exFAT sparse holes). Deleted on stop/exit.
var CACHE_CHUNK = 256 * 1024; // 256 KB slots
var READ_RAM_MAX = 48; // 12 MB RAM cushion right at AVPlay's playback position
var READ_AHEAD_TARGET = 32; // pre-load 8 MB from USB into RAM ahead of readChunk
var WRITE_Q_MAX = 24; // max 6 MB queued USB writes in RAM
var WRITE_HOLD_MS = 250; // yield USB 100% to AVPlay reads for 250ms after seek/resume
var cacheSess = null;

function allocBuf(n) {
  return Buffer.alloc ? Buffer.alloc(n) : new Buffer(n);
}

function usbMountDirs() {
  var fs = require('fs');
  var path = require('path');
  var out = [];
  var add = function (p) { if (p && out.indexOf(p) < 0) out.push(p); };
  // 1) Parse /proc/mounts to discover real USB mount points on any Samsung Tizen version.
  try {
    var lines = fs.readFileSync('/proc/mounts', 'utf8').split('\n');
    for (var m = 0; m < lines.length; m++) {
      var parts = lines[m].trim().split(/\s+/);
      if (parts.length < 3) continue;
      var dev = parts[0];
      var mp = parts[1].replace(/\\040/g, ' ');
      var fstype = parts[2].toLowerCase();
      if (/^\/dev\/sd[a-z]/i.test(dev) || /usb/i.test(mp) || fstype === 'exfat' || fstype === 'vfat' || fstype === 'ntfs' || fstype === 'fuseblk') {
        if (/^\/(opt\/usr\/media|opt\/storage|dtv\/usb|mnt|media|run\/media)/i.test(mp)) add(mp);
      }
    }
  } catch (eM) {}
  // 2) Scan known Samsung Tizen USB parent folders as well.
  var roots = ['/opt/usr/media/USB', '/opt/storage/usb', '/dtv/usb', '/mnt/usb', '/media'];
  for (var i = 0; i < roots.length; i++) {
    try {
      var list = fs.readdirSync(roots[i]);
      for (var j = 0; j < list.length; j++) {
        var p = path.join(roots[i], list[j]);
        try {
          if (fs.statSync(p).isDirectory()) add(p);
        } catch (e1) {}
      }
    } catch (e0) {}
  }
  return out;
}

function internalCacheDirs() {
  var path = require('path');
  var baseDir = typeof __dirname === 'string' && __dirname && __dirname !== '.' ? __dirname : '';
  var cwd = '';
  try { cwd = process.cwd(); } catch (e) {}
  var list = [
    // Samsung Tizen sandbox-writable app data directories (allowed without extra privileges).
    '/opt/usr/home/owner/apps_rw/St7MSmsung/data',
    '/home/owner/apps_rw/St7MSmsung/data',
    '/opt/usr/home/owner/apps_rw/St7MSmsung/shared/data',
    '/home/owner/apps_rw/St7MSmsung/shared/data',
    '/opt/usr/apps/St7MSmsung/data',
    baseDir ? path.resolve(baseDir, '../data') : '',
    baseDir ? path.resolve(baseDir, '../../data') : '',
    baseDir ? path.resolve(baseDir, '../shared/data') : '',
    cwd ? path.resolve(cwd, 'data') : '',
    cwd ? path.resolve(cwd, '../data') : '',
    cwd,
    process.env.HOME,
    '/home/owner',
    '/opt/usr/home/owner',
    '/tmp',
    os.tmpdir && os.tmpdir()
  ];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] && out.indexOf(list[i]) < 0) out.push(list[i]);
  }
  return out;
}

function cacheFileCandidates(useUsb) {
  var path = require('path');
  var out = [];
  if (useUsb) {
    usbMountDirs().forEach(function (d) { out.push({ file: path.join(d, '.stremio7m-cache.bin'), dir: d, storage: 'usb' }); });
  }
  internalCacheDirs().forEach(function (d) { out.push({ file: path.join(d, '.stremio7m-cache.bin'), dir: d, storage: 'internal' }); });
  return out;
}

// Clean up any leftover temp cache file from a previous crash/power-off (both USB and internal).
(function cleanStaleCache() {
  var fs = require('fs');
  cacheFileCandidates(true).forEach(function (item) {
    try { fs.unlinkSync(item.file); } catch (e) {}
  });
})();

function finalizeCacheClose(sess) {
  if (!sess) return;
  if (sess.writeHoldTimer) { clearTimeout(sess.writeHoldTimer); sess.writeHoldTimer = null; }
  if (sess.fd !== null) {
    try { require('fs').closeSync(sess.fd); } catch (e) {}
    sess.fd = null;
  }
  if (sess.file) {
    try { require('fs').unlinkSync(sess.file); } catch (e) {}
    sess.file = '';
  }
  sess.pendingMem = {};
  sess.readCache = {};
  sess.readCacheCount = 0;
  sess.readQ = [];
  sess.readInFlight = {};
  sess.writeQ = [];
  sess.memSlots = null;
  sess.chunkToSlot = {};
}

function stopUpstream(sess) {
  if (!sess) return;
  if (sess.retryTimer) { clearTimeout(sess.retryTimer); sess.retryTimer = null; }
  var req = sess.upReq;
  sess.upReq = null;
  sess.upResp = null;
  sess.upPaused = false;
  sess.streamBuf = null;
  sess.streamFilled = 0;
  sess.streamChunk = -1;
  sess.speedBps = 0;
  if (req) { try { req.abort(); } catch (e) {} }
}

function destroyCacheSess(sess) {
  if (!sess || sess.closed) return;
  sess.closed = true;
  stopUpstream(sess);
  if (sess.writeHoldTimer) { clearTimeout(sess.writeHoldTimer); sess.writeHoldTimer = null; }
  sess.writeQ = [];
  var rq = sess.readQ || [];
  sess.readQ = [];
  sess.readInFlight = {};
  rq.forEach(function (job) {
    (job.cbs || []).forEach(function (fn) { try { fn(new Error('closed'), null); } catch (e) {} });
  });
  var w = sess.waiters;
  sess.waiters = [];
  w.forEach(function (fn) { try { fn(); } catch (e) {} });
  var rw = sess.readyWaiters || [];
  sess.readyWaiters = [];
  rw.forEach(function (fn) { try { fn(new Error('closed')); } catch (e) {} });
  if (cacheSess === sess) cacheSess = null;
  if (!sess.diskBusy) finalizeCacheClose(sess);
}

function notifyCacheWaiters(sess) {
  var w = sess.waiters;
  sess.waiters = [];
  for (var i = 0; i < w.length; i++) {
    try { w[i](); } catch (e) {}
  }
}

function openCacheFile(useUsb) {
  var fs = require('fs');
  var list = cacheFileCandidates(useUsb);
  for (var i = 0; i < list.length; i++) {
    try {
      var fd = fs.openSync(list[i].file, 'w+');
      return { fd: fd, file: list[i].file, storage: list[i].storage };
    } catch (e) { /* try next writable folder */ }
  }
  // Fallback: service-side RAM ring buffer (up to 80 MB, separate from the browser's RAM).
  return { fd: null, file: '', storage: 'ram' };
}

function probeDiskCache(useUsb) {
  var fs = require('fs');
  var path = require('path');
  var usbDirs = useUsb ? usbMountDirs() : [];
  var all = usbDirs.map(function (d) { return { dir: d, storage: 'usb' }; }).concat(
    internalCacheDirs().map(function (d) { return { dir: d, storage: 'internal' }; })
  );
  var testBuf = allocBuf(1024 * 1024); // 1 MB write probe
  var usbErr = '';
  var firstErr = '';
  for (var i = 0; i < all.length; i++) {
    var f = path.join(all[i].dir, '.stremio7m-probe.tmp');
    try {
      var t0 = Date.now();
      var fd = fs.openSync(f, 'w+');
      fs.writeSync(fd, testBuf, 0, testBuf.length, 0);
      fs.closeSync(fd);
      fs.unlinkSync(f);
      var ms = Math.max(1, Date.now() - t0);
      return {
        ok: true,
        version: SERVICE_VERSION,
        storage: all[i].storage,
        usbFound: usbDirs.length > 0,
        usbMounts: usbDirs.slice(0, 4),
        usbErr: usbErr,
        path: all[i].dir,
        writeMbps: Math.round((testBuf.length * 8) / (ms / 1000) / 1e6)
      };
    } catch (e) {
      var msg = (e && (e.code || e.message)) || 'err';
      if (all[i].storage === 'usb' && !usbErr) usbErr = all[i].dir + ': ' + msg;
      if (!firstErr) firstErr = all[i].dir + ': ' + msg;
      try { fs.unlinkSync(f); } catch (e2) {}
    }
  }
  // Disk paths unavailable: RAM ring-buffer fallback (80 MB) still works in the Node service!
  return {
    ok: true,
    version: SERVICE_VERSION,
    storage: 'ram',
    usbFound: usbDirs.length > 0,
    usbMounts: usbDirs.slice(0, 4),
    usbErr: usbErr,
    firstErr: firstErr,
    path: 'RAM (80 MB)',
    writeMbps: 0
  };
}

function probeMediaUrl(rawUrl, hops, done) {
  var target = require('url').parse(rawUrl);
  if ((target.protocol !== 'http:' && target.protocol !== 'https:') || !target.hostname) return done(new Error('bad url'));
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var finished = false;
  var finish = function (err, info) {
    if (finished) return;
    finished = true;
    done(err, info);
  };
  var r = mod.request({
    method: 'GET',
    hostname: target.hostname,
    port: target.port || (target.protocol === 'http:' ? 80 : 443),
    path: target.path,
    headers: { 'User-Agent': BROWSER_UA, Range: 'bytes=0-0', Accept: '*/*' },
    timeout: 15000
  }, function (resp) {
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && hops < 6) {
      resp.resume();
      var next = require('url').resolve(target.protocol + '//' + target.host + target.path, loc);
      return probeMediaUrl(next, hops + 1, finish);
    }
    resp.resume();
    if (resp.statusCode !== 206 && resp.statusCode !== 200) return finish(new Error('HTTP ' + resp.statusCode));
    var total = 0;
    var cr = /\/(\d+)\s*$/.exec(String(resp.headers['content-range'] || ''));
    if (cr) total = +cr[1];
    else if (resp.statusCode === 200) total = +resp.headers['content-length'] || 0;
    if (!(total > 0)) return finish(new Error('unknown size'));
    finish(null, {
      url: rawUrl,
      totalBytes: total,
      contentType: resp.headers['content-type'] || 'video/x-matroska',
      acceptRanges: resp.statusCode === 206 || String(resp.headers['accept-ranges'] || '').toLowerCase() === 'bytes'
    });
  });
  r.on('error', function (e) { finish(e); });
  r.on('timeout', function () { r.abort(); finish(new Error('timeout')); });
  r.end();
}

function cacheHasChunk(sess, c) {
  if (sess.readCache && sess.readCache[c]) return true;
  var slot = sess.chunkToSlot[c];
  return slot !== undefined && sess.slotChunk[slot] === c && sess.slotLen[slot] > 0;
}

function pruneReadCache(sess) {
  if (!sess.readCache || sess.readCacheCount <= READ_RAM_MAX) return;
  var keys = Object.keys(sess.readCache);
  var rc = sess.readChunk;
  // Drop chunks behind playback first, then chunks farthest ahead.
  keys.sort(function (a, b) {
    var ca = +a;
    var cb = +b;
    var aBack = ca < rc - 2 ? 1 : 0;
    var bBack = cb < rc - 2 ? 1 : 0;
    if (aBack !== bBack) return bBack - aBack;
    return Math.abs(cb - rc) - Math.abs(ca - rc);
  });
  var i = 0;
  while (sess.readCacheCount > READ_RAM_MAX && i < keys.length) {
    var k = keys[i++];
    if (sess.readCache[k]) {
      delete sess.readCache[k];
      sess.readCacheCount--;
    }
  }
}

function putReadCache(sess, c, buf) {
  if (!sess.readCache) return;
  if (c < sess.readChunk - 2 || c > sess.readChunk + READ_RAM_MAX) return;
  if (!sess.readCache[c]) sess.readCacheCount++;
  sess.readCache[c] = buf;
  if (sess.readCacheCount > READ_RAM_MAX) pruneReadCache(sess);
}

function nextMissingChunk(sess, fromC) {
  var startC = fromC !== undefined ? fromC : sess.readChunk;
  var end = Math.min(sess.lastChunk, sess.readChunk + sess.aheadSlots);
  for (var c = startC; c <= end; c++) {
    if (!cacheHasChunk(sess, c)) return c;
  }
  return -1;
}

function evictCacheSlot(sess) {
  var minKeep = sess.readChunk - sess.backSlots;
  var maxKeep = sess.readChunk + sess.aheadSlots;
  var n = sess.numSlots;
  for (var step = 0; step < n; step++) {
    var s = (sess.evictCursor + step) % n;
    if (sess.pendingMem && sess.pendingMem[s]) continue;
    var oldC = sess.slotChunk[s];
    if (oldC < 0 || oldC < minKeep || oldC > maxKeep) {
      if (oldC >= 0 && sess.chunkToSlot[oldC] === s) delete sess.chunkToSlot[oldC];
      sess.slotChunk[s] = -1;
      sess.slotLen[s] = 0;
      sess.evictCursor = (s + 1) % n;
      return s;
    }
  }
  return -1;
}

function maybeResumeUpstream(sess) {
  if (!sess || sess.closed || sess.broken) return;
  if (sess.upResp && sess.upPaused) {
    if (sess.writeQ.length <= Math.floor(WRITE_Q_MAX / 2) && sess.streamChunk <= sess.readChunk + sess.aheadSlots) {
      sess.upPaused = false;
      try { sess.upResp.resume(); } catch (e) {}
    }
    return;
  }
  if (!sess.upReq && !sess.retryTimer) {
    var miss = nextMissingChunk(sess);
    if (miss >= 0) startStreamAt(sess, miss, 0);
  }
}

function enqueueReadChunk(sess, c, cb, urgent) {
  if (sess.closed || sess.broken) { if (cb) cb(new Error('closed'), null); return; }
  if (sess.readCache[c]) { if (cb) cb(null, sess.readCache[c]); return; }
  var slot = sess.chunkToSlot[c];
  if (slot === undefined || sess.slotChunk[slot] !== c || sess.slotLen[slot] <= 0) {
    if (cb) cb(new Error('missing'), null);
    return;
  }
  var mem = (sess.pendingMem && sess.pendingMem[slot]) || (sess.memSlots && sess.memSlots[slot]);
  if (mem) {
    putReadCache(sess, c, mem);
    if (cb) cb(null, mem);
    return;
  }
  if (sess.readInFlight[c]) {
    if (cb) sess.readInFlight[c].cbs.push(cb);
    return;
  }
  var job = { c: c, slot: slot, len: sess.slotLen[slot], cbs: cb ? [cb] : [] };
  sess.readInFlight[c] = job;
  if (urgent) sess.readQ.unshift(job);
  else sess.readQ.push(job);
  pumpDisk(sess);
}

function fillReadAhead(sess) {
  if (sess.closed || sess.broken || sess.fd === null || sess.diskBusy || sess.readQ.length > 0) return false;
  var limit = Math.min(sess.lastChunk, sess.readChunk + READ_AHEAD_TARGET);
  for (var c = sess.readChunk; c <= limit; c++) {
    if (sess.readCache[c] || sess.readInFlight[c]) continue;
    var slot = sess.chunkToSlot[c];
    if (slot === undefined || sess.slotChunk[slot] !== c || sess.slotLen[slot] <= 0) break;
    if (sess.pendingMem && sess.pendingMem[slot]) {
      putReadCache(sess, c, sess.pendingMem[slot]);
      continue;
    }
    enqueueReadChunk(sess, c, null, false);
    return true;
  }
  return false;
}

// Strict 1-op-at-a-time USB flash I/O scheduler:
// Priority 1: Direct AVPlay read -> Priority 2: Pre-load 8 MB Read-Head RAM cushion -> Priority 3: USB write.
// Prevents half-duplex USB flash drives from ever locking out AVPlay reads behind queued NAND writes!
function pumpDisk(sess) {
  if (!sess || sess.diskBusy || sess.fd === null) return;
  if (sess.closed) { finalizeCacheClose(sess); return; }
  if (sess.broken) return;

  // Priority 1: Serve active AVPlay read requests immediately!
  if (sess.readQ.length > 0) {
    var rJob = sess.readQ.shift();
    sess.diskBusy = true;
    var rBuf = allocBuf(rJob.len);
    require('fs').read(sess.fd, rBuf, 0, rJob.len, rJob.slot * CACHE_CHUNK, function (rErr, bytesRead) {
      sess.diskBusy = false;
      delete sess.readInFlight[rJob.c];
      if (sess.closed) {
        rJob.cbs.forEach(function (fn) { try { fn(new Error('closed'), null); } catch (e) {} });
        finalizeCacheClose(sess);
        return;
      }
      if (!rErr && bytesRead > 0) {
        var exact = bytesRead === rJob.len ? rBuf : rBuf.slice(0, bytesRead);
        putReadCache(sess, rJob.c, exact);
        sess.usbHits++;
        rJob.cbs.forEach(function (fn) { try { fn(null, exact); } catch (e) {} });
      } else {
        rJob.cbs.forEach(function (fn) { try { fn(rErr || new Error('eof'), null); } catch (e) {} });
      }
      pumpDisk(sess);
    });
    return;
  }

  // Priority 2: Keep 8 MB ahead of AVPlay's playback cursor pre-loaded in RAM!
  if (fillReadAhead(sess)) return;

  // Priority 3: Flush ONE queued 256 KB write to USB when no reads are needed and cooldown passed.
  if (sess.writeQ.length > 0) {
    var waitMs = sess.writeHoldUntil - Date.now();
    if (waitMs > 0) {
      if (!sess.writeHoldTimer) {
        sess.writeHoldTimer = setTimeout(function () {
          sess.writeHoldTimer = null;
          pumpDisk(sess);
        }, waitMs);
      }
      return;
    }
    var wJob = sess.writeQ.shift();
    sess.diskBusy = true;
    require('fs').write(sess.fd, wJob.buf, 0, wJob.len, wJob.slot * CACHE_CHUNK, function (wErr) {
      sess.diskBusy = false;
      if (sess.pendingMem && sess.pendingMem[wJob.slot] === wJob.buf) delete sess.pendingMem[wJob.slot];
      if (sess.closed) { finalizeCacheClose(sess); return; }
      if (wErr) {
        if (sess.chunkToSlot[wJob.c] === wJob.slot) delete sess.chunkToSlot[wJob.c];
        if (sess.slotChunk[wJob.slot] === wJob.c) {
          sess.slotChunk[wJob.slot] = -1;
          sess.slotLen[wJob.slot] = 0;
        }
        if (sess.allocCursor >= 64) {
          sess.numSlots = Math.min(sess.numSlots, Math.max(64, sess.allocCursor - 1));
          sess.backSlots = Math.max(8, Math.floor(sess.numSlots * 0.25));
          sess.aheadSlots = Math.max(16, sess.numSlots - sess.backSlots - 2);
          sess.evictCursor = sess.evictCursor % sess.numSlots;
        } else {
          sess.broken = true;
        }
        notifyCacheWaiters(sess);
      }
      if (Date.now() - sess.lastReadAt < 1000) {
        var nextPace = Date.now() + 12;
        if (nextPace > sess.writeHoldUntil) sess.writeHoldUntil = nextPace;
      }
      maybeResumeUpstream(sess);
      pumpDisk(sess);
    });
  }
}

function storeChunkAsync(sess, c, buf, len) {
  if (sess.closed || sess.broken || (sess.fd === null && !sess.memSlots)) return false;
  var exactBuf = len === buf.length ? buf : buf.slice(0, len);
  // If this chunk is near AVPlay's playback head, keep it immediately in the Read-Head RAM cushion!
  putReadCache(sess, c, exactBuf);
  if (sess.chunkToSlot[c] !== undefined) {
    notifyCacheWaiters(sess);
    return true;
  }
  if (c < sess.readChunk - sess.backSlots || c > sess.readChunk + sess.aheadSlots) {
    notifyCacheWaiters(sess);
    return true;
  }
  // Sequential slot allocation starting at file offset 0 (never sparse on exFAT/FAT32!).
  var slot = sess.chunkToSlot[c];
  var isFresh = false;
  if (slot === undefined) {
    if (sess.allocCursor < sess.numSlots) {
      slot = sess.allocCursor;
      isFresh = true;
    } else {
      slot = evictCacheSlot(sess);
      if (slot < 0) {
        notifyCacheWaiters(sess);
        return false;
      }
    }
  }
  if (sess.memSlots) {
    sess.memSlots[slot] = exactBuf;
    if (isFresh) sess.allocCursor++;
    sess.slotChunk[slot] = c;
    sess.slotLen[slot] = len;
    sess.chunkToSlot[c] = slot;
    notifyCacheWaiters(sess);
    return true;
  }
  // Queue onto the serialized USB write queue; pendingMem serves reads at 0.01ms until flushed!
  sess.pendingMem[slot] = exactBuf;
  if (isFresh) sess.allocCursor++;
  sess.slotChunk[slot] = c;
  sess.slotLen[slot] = len;
  sess.chunkToSlot[c] = slot;
  sess.writeQ.push({ c: c, slot: slot, buf: exactBuf, len: len });
  notifyCacheWaiters(sess);
  pumpDisk(sess);
  return true;
}

function startStreamAt(sess, startChunk, hops) {
  stopUpstream(sess);
  if (sess.closed || sess.broken || (sess.fd === null && !sess.memSlots)) return;
  if (startChunk < 0 || startChunk > sess.lastChunk) return;
  sess.upResets++;
  var startByte = startChunk * CACHE_CHUNK;
  var target = require('url').parse(sess.finalUrl);
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  sess.streamChunk = startChunk;
  sess.streamBuf = allocBuf(CACHE_CHUNK);
  sess.streamFilled = 0;
  sess.upPaused = false;
  sess.speedAt = Date.now();
  sess.bytesWindow = 0;

  var req = mod.request({
    method: 'GET',
    hostname: target.hostname,
    port: target.port || (target.protocol === 'http:' ? 80 : 443),
    path: target.path,
    headers: { 'User-Agent': BROWSER_UA, Range: 'bytes=' + startByte + '-', Accept: '*/*' }
  }, function (resp) {
    if (sess.upReq !== req || sess.closed || sess.broken) { resp.resume(); return; }
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && (hops || 0) < 5) {
      resp.resume();
      sess.finalUrl = require('url').resolve(target.protocol + '//' + target.host + target.path, loc);
      return startStreamAt(sess, startChunk, (hops || 0) + 1);
    }
    if (resp.statusCode !== 206 && !(resp.statusCode === 200 && startByte === 0)) {
      resp.resume();
      sess.upReq = null;
      sess.upResp = null;
      sess.speedBps = 0;
      if (resp.statusCode === 200 && startByte > 0) sess.broken = true;
      notifyCacheWaiters(sess);
      if (!sess.closed && !sess.broken && !sess.retryTimer) {
        sess.retryTimer = setTimeout(function () { sess.retryTimer = null; maybeResumeUpstream(sess); }, 1000);
      }
      return;
    }
    sess.upResp = resp;
    resp.on('data', function (pkt) {
      if (sess.upReq !== req || sess.closed || sess.broken) { try { req.abort(); } catch (e) {} return; }
      sess.bytesWindow += pkt.length;
      var now = Date.now();
      if (now - sess.speedAt >= 500) {
        sess.speedBps = Math.round((sess.bytesWindow * 1000) / (now - sess.speedAt));
        sess.speedAt = now;
        sess.bytesWindow = 0;
      }
      var off = 0;
      while (off < pkt.length && sess.streamChunk <= sess.lastChunk) {
        var targetLen = sess.streamChunk === sess.lastChunk ? (sess.totalBytes - sess.streamChunk * CACHE_CHUNK) : CACHE_CHUNK;
        var take = Math.min(pkt.length - off, targetLen - sess.streamFilled);
        if (take <= 0) break;
        pkt.copy(sess.streamBuf, sess.streamFilled, off, off + take);
        sess.streamFilled += take;
        off += take;
        if (sess.streamFilled === targetLen) {
          var fullBuf = sess.streamBuf;
          var doneC = sess.streamChunk;
          sess.streamChunk++;
          sess.streamBuf = sess.streamChunk <= sess.lastChunk ? allocBuf(CACHE_CHUNK) : null;
          sess.streamFilled = 0;
          storeChunkAsync(sess, doneC, fullBuf, targetLen);
        }
      }
      // Wake AVPlay immediately on EVERY packet (zero wait for chunk completion!).
      notifyCacheWaiters(sess);
      if (sess.streamChunk > sess.lastChunk) {
        sess.upReq = null;
        sess.upResp = null;
        sess.speedBps = 0;
        try { req.abort(); } catch (e) {}
        return;
      }
      if (cacheHasChunk(sess, sess.streamChunk)) {
        // Reached an already-cached section (e.g. after a backward seek): jump to next gap or pause.
        var nextGap = nextMissingChunk(sess, sess.streamChunk);
        if (nextGap < 0) {
          sess.upPaused = true;
          sess.speedBps = 0;
          try { resp.pause(); } catch (e) {}
          return;
        }
        if (nextGap > sess.streamChunk + 6) {
          return startStreamAt(sess, nextGap, 0);
        }
      }
      if (sess.streamChunk > sess.readChunk + sess.aheadSlots || sess.writeQ.length >= WRITE_Q_MAX) {
        sess.upPaused = true;
        if (sess.streamChunk > sess.readChunk + sess.aheadSlots) sess.speedBps = 0;
        try { resp.pause(); } catch (e) {}
      }
    });
    resp.on('end', function () {
      if (sess.upReq !== req) return;
      if (sess.streamChunk === sess.lastChunk && sess.streamBuf && sess.streamFilled > 0) {
        var lastTarget = sess.totalBytes - sess.lastChunk * CACHE_CHUNK;
        if (sess.streamFilled === lastTarget) {
          storeChunkAsync(sess, sess.lastChunk, sess.streamBuf, lastTarget);
          sess.streamChunk++;
          sess.streamBuf = null;
          sess.streamFilled = 0;
        }
      }
      sess.upReq = null;
      sess.upResp = null;
      sess.upPaused = false;
      sess.speedBps = 0;
      notifyCacheWaiters(sess);
      if (!sess.closed && !sess.broken && nextMissingChunk(sess) >= 0 && !sess.retryTimer) {
        sess.retryTimer = setTimeout(function () { sess.retryTimer = null; maybeResumeUpstream(sess); }, 800);
      }
    });
    resp.on('error', function () {
      if (sess.upReq !== req) return;
      sess.upReq = null;
      sess.upResp = null;
      sess.upPaused = false;
      sess.speedBps = 0;
      notifyCacheWaiters(sess);
      if (!sess.closed && !sess.broken && !sess.retryTimer) {
        sess.retryTimer = setTimeout(function () { sess.retryTimer = null; maybeResumeUpstream(sess); }, 800);
      }
    });
  });
  req.on('error', function () {
    if (sess.upReq !== req) return;
    sess.upReq = null;
    sess.upResp = null;
    sess.upPaused = false;
    sess.speedBps = 0;
    notifyCacheWaiters(sess);
    if (!sess.closed && !sess.broken && !sess.retryTimer) {
      sess.retryTimer = setTimeout(function () { sess.retryTimer = null; maybeResumeUpstream(sess); }, 800);
    }
  });
  if (typeof req.setTimeout === 'function') req.setTimeout(30000, function () { if (!sess.upPaused) try { req.abort(); } catch (e) {} });
  sess.upReq = req;
  req.end();
}

function ensureStreamFor(sess, targetChunk) {
  if (!sess || sess.closed || sess.broken) return;
  if (sess.upReq) {
    // Keep the persistent stream alive if it's already at or just behind targetChunk, or ahead within window!
    if (sess.streamChunk >= targetChunk - 8 && sess.streamChunk <= targetChunk) {
      if (sess.upPaused && sess.upResp) {
        sess.upPaused = false;
        try { sess.upResp.resume(); } catch (e) {}
      }
      return;
    }
    if (cacheHasChunk(sess, targetChunk) && sess.streamChunk >= sess.readChunk && sess.streamChunk <= sess.readChunk + sess.aheadSlots + 1) {
      maybeResumeUpstream(sess);
      return;
    }
  }
  var miss = nextMissingChunk(sess, targetChunk);
  if (miss >= 0) startStreamAt(sess, miss, 0);
}

function pipeDirectRange(finalUrl, rangeHeader, contentType, res, hops) {
  var target = require('url').parse(finalUrl);
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var h = { 'User-Agent': BROWSER_UA, Accept: '*/*' };
  if (rangeHeader) h.Range = rangeHeader;
  var r = mod.request({ method: 'GET', hostname: target.hostname, port: target.port || (target.protocol === 'http:' ? 80 : 443), path: target.path, headers: h }, function (resp) {
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && (hops || 0) < 5) {
      resp.resume();
      var next = require('url').resolve(target.protocol + '//' + target.host + target.path, loc);
      return pipeDirectRange(next, rangeHeader, contentType, res, (hops || 0) + 1);
    }
    var outH = {
      'Content-Type': resp.headers['content-type'] || contentType || 'video/x-matroska',
      'Accept-Ranges': 'bytes',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    };
    if (resp.headers['content-length']) outH['Content-Length'] = resp.headers['content-length'];
    if (resp.headers['content-range']) outH['Content-Range'] = resp.headers['content-range'];
    res.writeHead(resp.statusCode || 200, outH);
    resp.pipe(res);
  });
  r.on('error', function () { try { send(res, 502, { error: 'upstream' }); } catch (e) {} });
  if (typeof r.setTimeout === 'function') r.setTimeout(25000, function () { try { r.abort(); } catch (e) {} });
  r.end();
}

function pipeRemainderDirect(finalUrl, pos, end, res, req, hops) {
  var target = require('url').parse(finalUrl);
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var closed = false;
  var r = mod.request({
    method: 'GET',
    hostname: target.hostname,
    port: target.port || (target.protocol === 'http:' ? 80 : 443),
    path: target.path,
    headers: { 'User-Agent': BROWSER_UA, Range: 'bytes=' + pos + '-' + end, Accept: '*/*' }
  }, function (resp) {
    if (closed) { resp.resume(); return; }
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && (hops || 0) < 5) {
      resp.resume();
      var next = require('url').resolve(target.protocol + '//' + target.host + target.path, loc);
      return pipeRemainderDirect(next, pos, end, res, req, (hops || 0) + 1);
    }
    if (resp.statusCode !== 206 && !(resp.statusCode === 200 && pos === 0)) {
      resp.resume();
      try { res.end(); } catch (e) {}
      return;
    }
    resp.pipe(res);
  });
  req.on('close', function () { closed = true; try { r.abort(); } catch (e) {} });
  res.on('error', function () { closed = true; try { r.abort(); } catch (e) {} });
  r.on('error', function () { if (!closed) try { res.end(); } catch (e) {} });
  if (typeof r.setTimeout === 'function') r.setTimeout(25000, function () { try { r.abort(); } catch (e) {} });
  r.end();
}

function serveFromCache(req, res, sess) {
  sess.lastTouch = Date.now();
  sess.httpReqs++;
  // Never let Node's 2-minute idle socket timeout kill AVPlay while paused buffering on USB!
  if (typeof req.setTimeout === 'function') { try { req.setTimeout(0); } catch (e) {} }
  if (typeof res.setTimeout === 'function') { try { res.setTimeout(0); } catch (e) {} }
  if (req.socket) {
    if (typeof req.socket.setNoDelay === 'function') { try { req.socket.setNoDelay(true); } catch (e) {} }
    if (typeof req.socket.setTimeout === 'function') { try { req.socket.setTimeout(0); } catch (e) {} }
    if (typeof req.socket.setKeepAlive === 'function') { try { req.socket.setKeepAlive(true, 15000); } catch (e) {} }
  }
  if (sess.broken || (sess.fd === null && !sess.memSlots)) return pipeDirectRange(sess.finalUrl, req.headers.range, sess.contentType, res, 0);
  var total = sess.totalBytes;
  var hasRange = !!req.headers.range;
  var hasExplicitEnd = false;
  var start = 0;
  var end = total - 1;
  if (hasRange) {
    var m = /bytes=(\d*)-(\d*)/.exec(String(req.headers.range));
    if (m) {
      if (m[1] === '' && m[2] !== '') {
        start = Math.max(0, total - parseInt(m[2], 10));
        hasExplicitEnd = true;
      } else {
        if (m[1] !== '') start = parseInt(m[1], 10);
        if (m[2] !== '') {
          end = Math.min(total - 1, parseInt(m[2], 10));
          hasExplicitEnd = true;
        }
      }
    }
  }
  if (!(start >= 0 && start <= end && end < total)) {
    res.writeHead(416, { 'Content-Range': 'bytes */' + total });
    return res.end();
  }
  if (req.method === 'HEAD') {
    res.writeHead(200, {
      'Content-Type': sess.contentType,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(total),
      'Access-Control-Allow-Origin': '*'
    });
    return res.end();
  }
  // Metadata probes near EOF (MKV Cues / MP4 moov — even open-ended!) or ANY small bounded probe
  // > 4 MB away from current playback: pass straight through without disturbing readChunk or
  // resetting the continuous upstream stream!
  var reqChunk = Math.floor(start / CACHE_CHUNK);
  var reqLen = end - start + 1;
  var nearEof = total > 32 * 1024 * 1024 && (total - start) <= 8 * 1024 * 1024;
  var smallFarProbe = hasRange && hasExplicitEnd && reqLen <= 2 * 1024 * 1024 && sess.readByte > 0 && Math.abs(start - sess.readByte) > 4 * 1024 * 1024;
  if (nearEof || smallFarProbe) {
    return pipeDirectRange(sess.finalUrl, 'bytes=' + start + '-' + end, sess.contentType, res, 0);
  }

  var myGen = ++sess.streamGen;
  sess.readByte = start;
  sess.readChunk = reqChunk;
  // Hold USB writes briefly so AVPlay's seek/resume burst gets 100% exclusive USB read bandwidth!
  sess.writeHoldUntil = Date.now() + WRITE_HOLD_MS;
  pruneReadCache(sess);
  ensureStreamFor(sess, reqChunk);
  pumpDisk(sess);

  var headers = {
    'Content-Type': sess.contentType,
    'Accept-Ranges': 'bytes',
    'Content-Length': String(reqLen),
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  };
  if (hasRange) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + total;
  res.writeHead(hasRange ? 206 : 200, headers);

  var pos = start;
  var done = false;
  var readingDisk = false;
  var SLICE = 262144;
  req.on('aborted', function () { done = true; });
  res.on('close', function () { done = true; });
  res.on('error', function () { done = true; });

  function pump() {
    if (readingDisk) return;
    while (!done && pos <= end) {
      if (sess.closed || sess.broken || (sess.fd === null && !sess.memSlots)) { done = true; try { res.end(); } catch (e) {} return; }
      sess.lastReadAt = Date.now();
      var c = Math.floor(pos / CACHE_CHUNK);
      var off = pos - c * CACHE_CHUNK;
      if (myGen === sess.streamGen) {
        sess.readByte = pos;
        if (c !== sess.readChunk) {
          sess.readChunk = c;
          pruneReadCache(sess);
          pumpDisk(sess);
          maybeResumeUpstream(sess);
        }
      }
      // 1) Serve from Read-Head RAM cushion (0.01 ms, ZERO USB latency!)
      var hot = sess.readCache && sess.readCache[c];
      if (hot && off < hot.length) {
        var hWant = Math.min(SLICE, end - pos + 1, hot.length - off);
        var hOut = off === 0 && hWant === hot.length ? hot : hot.slice(off, off + hWant);
        pos += hWant;
        sess.ramHits++;
        if (!res.write(hOut)) {
          res.once('drain', function () { if (!done) pump(); });
          return;
        }
        continue;
      }
      // 2) Serve from USB / pendingMem / RAM-fallback via serialized read-priority queue!
      var slot = sess.chunkToSlot[c];
      if (slot !== undefined && sess.slotChunk[slot] === c && sess.slotLen[slot] > 0) {
        var avail = sess.slotLen[slot] - off;
        var want = Math.min(SLICE, end - pos + 1, avail);
        if (want <= 0) { done = true; try { res.end(); } catch (e) {} return; }
        var mem = (sess.pendingMem && sess.pendingMem[slot]) || (sess.memSlots && sess.memSlots[slot]);
        if (mem) {
          var mOut = off === 0 && want === mem.length ? mem : mem.slice(off, off + want);
          pos += want;
          sess.ramHits++;
          if (!res.write(mOut)) {
            res.once('drain', function () { if (!done) pump(); });
            return;
          }
          continue;
        }
        readingDisk = true;
        enqueueReadChunk(sess, c, function (rErr, chunkBuf) {
          readingDisk = false;
          if (done || sess.closed) return;
          if (rErr || !chunkBuf || off >= chunkBuf.length) {
            done = true;
            try { res.end(); } catch (e2) {}
            return;
          }
          var got = Math.min(SLICE, end - pos + 1, chunkBuf.length - off);
          var out = off === 0 && got === chunkBuf.length ? chunkBuf : chunkBuf.slice(off, off + got);
          pos += got;
          if (!res.write(out)) res.once('drain', function () { if (!done) pump(); });
          else pump();
        }, true);
        return;
      }
      // 3) Live fast-path: chunk is actively streaming right now -> forward bytes on the VERY FIRST packet!
      if (c === sess.streamChunk && sess.streamBuf && off < sess.streamFilled) {
        var liveWant = Math.min(SLICE, end - pos + 1, sess.streamFilled - off);
        if (liveWant > 0) {
          var liveOut = allocBuf(liveWant);
          sess.streamBuf.copy(liveOut, 0, off, off + liveWant);
          pos += liveWant;
          sess.ramHits++;
          if (!res.write(liveOut)) {
            res.once('drain', function () { if (!done) pump(); });
            return;
          }
          continue;
        }
      }
      // 4) Wait for the single continuous upstream stream to deliver the next TCP packet.
      // If a newer seek/playback socket took over the ring buffer (myGen !== sess.streamGen) and
      // this secondary socket needs uncached bytes, stream its remainder directly instead of hanging
      // or killing the socket!
      if (myGen !== sess.streamGen) {
        done = true;
        pipeRemainderDirect(sess.finalUrl, pos, end, res, req, 0);
        return;
      }
      ensureStreamFor(sess, c);
      sess.waiters.push(function () { if (!done) pump(); });
      return;
    }
    if (!done) {
      done = true;
      try { res.end(); } catch (e) {}
    }
  }
  pump();
}

function cacheStatusObj(sess) {
  if (!sess || sess.closed) return { active: false };
  var ahead = 0;
  var back = 0;
  var startC = sess.readChunk;
  var curOff = Math.max(0, sess.readByte - startC * CACHE_CHUNK);
  var end = Math.min(sess.lastChunk, startC + sess.aheadSlots);
  for (var c = startC; c <= end; c++) {
    var hot = sess.readCache && sess.readCache[c];
    var sA = sess.chunkToSlot[c];
    if (hot) {
      ahead += c === startC ? Math.max(0, hot.length - curOff) : hot.length;
    } else if (sA !== undefined && sess.slotChunk[sA] === c && sess.slotLen[sA] > 0) {
      ahead += c === startC ? Math.max(0, sess.slotLen[sA] - curOff) : sess.slotLen[sA];
    } else if (c === sess.streamChunk && sess.streamFilled > 0) {
      ahead += c === startC ? Math.max(0, sess.streamFilled - curOff) : sess.streamFilled;
      break;
    } else {
      break;
    }
  }
  var startBack = Math.max(0, startC - sess.backSlots);
  for (var b = startC - 1; b >= startBack; b--) {
    var hotB = sess.readCache && sess.readCache[b];
    var sB = sess.chunkToSlot[b];
    if (hotB) back += hotB.length;
    else if (sB !== undefined && sess.slotChunk[sB] === b && sess.slotLen[sB] > 0) back += sess.slotLen[sB];
    else break;
  }
  return {
    active: !sess.broken,
    storage: sess.storage || 'internal',
    workers: sess.upReq && !sess.upPaused ? 1 : 0,
    totalBytes: sess.totalBytes,
    readByte: sess.readByte,
    cachedAheadBytes: ahead,
    cachedBackBytes: back,
    speedBps: sess.speedBps,
    maxBytes: sess.numSlots * CACHE_CHUNK,
    httpReqs: sess.httpReqs,
    upResets: sess.upResets,
    ramHits: sess.ramHits,
    usbHits: sess.usbHits
  };
}

// Auto-cleanup if the player closed or crashed without calling /api/cache-stop (no heartbeat for 60s).
setInterval(function () {
  if (cacheSess && Date.now() - cacheSess.lastTouch > 60000) destroyCacheSess(cacheSess);
}, 15000);
function pluginFetch(target, o, hops, done) {
  var mod = target.protocol === 'http:' ? require('http') : require('https');
  var headers = { 'User-Agent': BROWSER_UA, Accept: '*/*', 'Accept-Encoding': 'gzip, deflate' };
  var src = o.headers && typeof o.headers === 'object' ? o.headers : {};
  Object.keys(src).forEach(function (k) {
    if (!SKIP_HEADERS[k.toLowerCase()]) headers[k] = String(src[k]);
  });
  var method = String(o.method || 'GET').toUpperCase();
  var body = typeof o.body === 'string' ? o.body : null;
  if (body !== null) headers['Content-Length'] = Buffer.byteLength(body);
  var finished = false;
  var finish = function (err, out) {
    if (finished) return;
    finished = true;
    done(err, out);
  };
  var r = mod.request({ method: method, hostname: target.hostname, port: target.port || (target.protocol === 'http:' ? 80 : 443), path: target.path, headers: headers, timeout: Math.min(Number(o.timeoutMs) || 20000, 40000) }, function (resp) {
    var loc = resp.headers.location;
    if (resp.statusCode >= 300 && resp.statusCode < 400 && loc && o.redirect !== 'manual' && hops < 6) {
      resp.resume();
      var next = require('url').parse(require('url').resolve(target.protocol + '//' + target.host + target.path, loc));
      // 303 (and 301/302 after a POST) continue as GET, like a browser
      var o2 = o;
      if (resp.statusCode === 303 || ((resp.statusCode === 301 || resp.statusCode === 302) && method === 'POST')) o2 = { headers: o.headers, method: 'GET', responseType: o.responseType, timeoutMs: o.timeoutMs };
      return pluginFetch(next, o2, hops + 1, finish);
    }
    var chunks = [];
    var size = 0;
    resp.on('data', function (c) {
      size += c.length;
      if (size > 15728640) {
        r.abort();
        return finish(new Error('too big'));
      }
      chunks.push(c);
    });
    resp.on('end', function () {
      var buf = Buffer.concat(chunks);
      var enc = String(resp.headers['content-encoding'] || '').toLowerCase();
      try {
        if (enc === 'gzip') buf = require('zlib').gunzipSync(buf);
        else if (enc === 'deflate') buf = require('zlib').inflateSync(buf);
      } catch (e) {}
      var h = {};
      Object.keys(resp.headers).forEach(function (k) { h[k] = String(resp.headers[k]); });
      finish(null, {
        status: resp.statusCode,
        ok: resp.statusCode >= 200 && resp.statusCode < 300,
        headers: h,
        body: o.responseType === 'base64' ? buf.toString('base64') : buf.toString('utf8'),
        url: target.protocol + '//' + target.host + target.path
      });
    });
  });
  r.on('error', function (e) { finish(e); });
  r.on('timeout', function () { r.abort(); finish(new Error('timeout')); });
  if (body !== null) r.write(body);
  r.end();
}

var page = null;
function remotePage() {
  if (page === null) {
    // Served from the module on jsDelivr next to this file, or inlined by the build.
    page = typeof REMOTE_PAGE === 'string' ? REMOTE_PAGE : '';
  }
  return page;
}

// Volume: the app can't change it itself, so it presses the TV's own volume keys through
// Samsung's remote-control API (the one phone remote apps use), on this TV only. The first time,
// the TV may ask to allow "Stremio Kai Remote".
var tvWs = null;
var tvQueue = [];
function tvKey(keyName, cb) {
  var WebSocket;
  try {
    WebSocket = require('ws');
  } catch (e) {
    return cb('no websocket module');
  }
  var msg = JSON.stringify({
    method: 'ms.remote.control',
    params: { Cmd: 'Click', DataOfCmd: keyName, Option: 'false', TypeOfRemote: 'SendRemoteKey' }
  });
  if (tvWs && tvWs.readyState === 1) {
    tvWs.send(msg);
    return cb(null);
  }
  tvQueue.push({ msg: msg, cb: cb });
  if (tvWs) return;
  var name = new Buffer('Stremio Kai Remote').toString('base64');
  tvWs = new WebSocket('ws://127.0.0.1:8001/api/v2/channels/samsung.remote.control?name=' + name);
  var flush = function (err) {
    var q = tvQueue;
    tvQueue = [];
    q.forEach(function (item) {
      if (!err && tvWs && tvWs.readyState === 1) tvWs.send(item.msg);
      item.cb(err);
    });
  };
  tvWs.on('message', function (data) {
    // The TV answers ms.channel.connect once the connection is allowed.
    if (String(data).indexOf('ms.channel.connect') >= 0) flush(null);
    else if (String(data).indexOf('ms.channel.unauthorized') >= 0) flush('not allowed on the TV');
  });
  tvWs.on('error', function () {
    tvWs = null;
    flush('TV remote API unreachable');
  });
  tvWs.on('close', function () {
    tvWs = null;
  });
  setTimeout(function () {
    if (tvQueue.length) flush('waiting for the TV to allow the remote');
  }, 15000);
}

var server = http.createServer(function (req, res) {
  try {
    handle(req, res);
  } catch (e) {
    try { send(res, 500, { error: String(e && e.message) }); } catch (e2) { /* already answered */ }
  }
});
// Disable Node 4's default 2-minute idle socket timeout so long 4K pauses never kill AVPlay's stream.
if (typeof server.setTimeout === 'function') server.setTimeout(0);
server.timeout = 0;

function handle(req, res) {
  var url = require('url').parse(req.url, true);
  var q = url.query;

  // Kopia z lektorem: strony otwarte w innych programach telewizora nie mogą korzystać z tej usługi.
  var from = req.headers.origin;
  if (!isLocal(req) || (from && from !== 'null' && !/^(file:\/\/.*|http:\/\/(127\.0\.0\.1|localhost)(:\d+)?)$/.test(from))) return send(res, 403, { error: 'local only' });
  if (req.method === 'OPTIONS') return send(res, 204, '');

  // ---- TV side (app on the same TV only) ----
  // Fetches a skip-times API for the app (those sites refuse requests from the app's own origin).
  // Local only, GET only, and only these hosts: it is not a general proxy.
  if (url.pathname === '/api/fetch') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var target = require('url').parse(String(q.url || ''));
    var okHosts = ['api.introdb.app', 'api.aniskip.com', 'arm.haglund.dev', 'api.anime-skip.com', 'api.tiffara.com', 'api.mdblist.com', 'api.subdl.com', 'api.torbox.app', 'api.mangadex.org', 'www.animefillerlist.com'];
    var seekrHost = /(^|\.)seekr\.tv$/.test(target.hostname || '');
    if (target.protocol !== 'https:' || (okHosts.indexOf(target.hostname) < 0 && !seekrHost)) return send(res, 400, { error: 'host not allowed' });
    var isPost = req.method === 'POST';
    // POST only for the Anime-Skip GraphQL endpoint.
    // POST only for the Anime-Skip GraphQL endpoint and TorBox's device sign-in.
    var postOk = (target.hostname === 'api.anime-skip.com' && target.pathname === '/graphql') || (target.hostname === 'api.torbox.app' && target.pathname === '/v1/api/user/auth/device/token');
    if (isPost && !postOk) return send(res, 400, { error: 'post not allowed' });
    var run = function (payload) {
      var headers = seekrHeaders(req, target.hostname, fetchHeaders(req));
      if (isPost) {
        headers['Content-Type'] = 'application/json';
        headers['Content-Length'] = Buffer.byteLength(payload);
      }
      var upstream = require('https').request({ method: isPost ? 'POST' : 'GET', hostname: target.hostname, path: target.path, headers: headers, timeout: 8000 }, function (r) {
        var chunks = [];
        r.on('data', function (c) { chunks.push(c); });
        r.on('end', function () { send(res, r.statusCode || 502, Buffer.concat(chunks).toString('utf8')); });
      });
      upstream.on('error', function () { send(res, 502, { error: 'upstream failed' }); });
      upstream.on('timeout', function () { upstream.abort(); });
      if (isPost) upstream.write(payload);
      upstream.end();
    };
    if (isPost) return readBody(req, function (body) { run(typeof body === 'string' ? body : JSON.stringify(body)); });
    return run('');
  }
  // ---- Manga plugins (Harbor format) ----
  // A plugin runs in a sandboxed worker in the app; its web requests come here because the sites refuse
  // the app's origin. Local only (the app on this TV). Any http(s) site, GET or POST, the plugin's
  // headers (Referer, Cookie, User-Agent...), redirects followed, 15 MB at most.
  // Subtitle timing of a video file (automatic subtitle sync): local only.
  if (url.pathname === '/api/subtimeline') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return subtitleTimeline(String(url.query.url || ''), function (err, out) {
      if (err) return send(res, 200, { error: String(err.message || err) });
      send(res, 200, out);
    });
  }
  if (url.pathname === '/api/phttp' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return readBody(req, function (raw) {
      var o;
      try { o = JSON.parse(raw || '{}'); } catch (e) { return send(res, 400, { error: 'bad json' }); }
      var u = require('url').parse(String(o.url || ''));
      if ((u.protocol !== 'https:' && u.protocol !== 'http:') || !u.hostname) return send(res, 400, { error: 'bad url' });
      pluginFetch(u, o, 0, function (err, out) {
        if (err) return send(res, 502, { error: String(err.message || err) });
        send(res, 200, out);
      });
    }, 2097152);
  }
  // Chapter pages and covers that need the plugin's Referer: the image is fetched here and passed on.
  if (url.pathname === '/api/pimg') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var iu = require('url').parse(String(q.u || ''));
    if ((iu.protocol !== 'https:' && iu.protocol !== 'http:') || !iu.hostname) return send(res, 400, { error: 'bad url' });
    var ih = { 'User-Agent': String(q.ua || BROWSER_UA), Accept: 'image/*,*/*;q=0.8' };
    if (q.r) ih.Referer = String(q.r);
    var pipeImg = function (target, hops) {
      var mod = target.protocol === 'http:' ? require('http') : require('https');
      var r = mod.get({ hostname: target.hostname, port: target.port || (target.protocol === 'http:' ? 80 : 443), path: target.path, headers: ih, timeout: 20000 }, function (resp) {
        if (resp.statusCode >= 300 && resp.statusCode < 400 && resp.headers.location && hops < 5) {
          resp.resume();
          return pipeImg(require('url').parse(require('url').resolve(target.protocol + '//' + target.host + target.path, resp.headers.location)), hops + 1);
        }
        res.writeHead(resp.statusCode || 502, { 'Content-Type': resp.headers['content-type'] || 'image/jpeg', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'max-age=86400' });
        resp.pipe(res);
      });
      r.on('error', function () { send(res, 502, { error: 'upstream failed' }); });
      r.on('timeout', function () { r.abort(); });
    };
    return pipeImg(iu, 0);
  }
  // SubDL subtitles come as ZIP files (often Windows-1256 Arabic): download, unzip the .srt
  // (the one for ?ep=S01E02 when there are several) and return it as UTF-8 text.
  if (url.pathname === '/api/subzip') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var zt = require('url').parse(String(q.url || ''));
    if (zt.protocol !== 'https:' || zt.hostname !== 'dl.subdl.com') return send(res, 400, { error: 'host not allowed' });
    return fetchBinary(zt, 0, function (err, buf) {
      if (err) return send(res, 502, { error: 'download failed' });
      var text = subFromZip(buf, String(q.ep || ''));
      if (text === null) return send(res, 404, { error: 'no subtitle in zip' });
      send(res, 200, text, 'text/plain; charset=utf-8');
    });
  }
  // ---- 4K Disk Ring-Buffer Proxy (local only) ----
  if (url.pathname === '/api/cache-probe') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return send(res, 200, probeDiskCache(String(q.usb || '1') !== '0'));
  }
  if (url.pathname === '/api/cache-stream' || url.pathname.indexOf('/api/cache-stream/') === 0) {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var cSid = String(q.id || '');
    var cUrl = String(q.url || '');
    var cUsb = String(q.usb || '1') !== '0';
    var cMb = Math.max(64, Math.min(65536, parseInt(q.mb, 10) || 512));
    if (!cSid || !cUrl) return send(res, 400, { error: 'bad params' });
    if (cacheSess && cacheSess.id === cSid) {
      var curSess = cacheSess;
      if (curSess.ready) return serveFromCache(req, res, curSess);
      curSess.readyWaiters.push(function (err) {
        if (err || curSess.closed) return pipeDirectRange(cUrl, req.headers.range, 'video/x-matroska', res, 0);
        serveFromCache(req, res, curSess);
      });
      return;
    }
    if (cacheSess) destroyCacheSess(cacheSess);
    var numSlots = Math.max(32, Math.floor((cMb * 1048576) / CACHE_CHUNK));
    // 25% behind playback, 75% ahead.
    var backSlots = Math.max(8, Math.floor(numSlots * 0.25));
    var aheadSlots = Math.max(16, numSlots - backSlots - 2);
    var slotChunkArr = typeof Int32Array === 'function' ? new Int32Array(numSlots) : new Array(numSlots);
    var slotLenArr = typeof Int32Array === 'function' ? new Int32Array(numSlots) : new Array(numSlots);
    var sObj = {
      id: cSid, rawUrl: cUrl, finalUrl: cUrl, totalBytes: 0, lastChunk: 0, contentType: 'video/x-matroska',
      numSlots: numSlots, backSlots: backSlots, aheadSlots: aheadSlots,
      slotChunk: slotChunkArr, slotLen: slotLenArr, chunkToSlot: {}, allocCursor: 0, evictCursor: 0,
      pendingMem: {}, readCache: {}, readCacheCount: 0, readQ: [], readInFlight: {}, writeQ: [],
      diskBusy: false, writeHoldUntil: 0, writeHoldTimer: null, lastReadAt: 0,
      httpReqs: 0, upResets: 0, ramHits: 0, usbHits: 0,
      readByte: 0, readChunk: 0, streamGen: 0,
      upReq: null, upResp: null, upPaused: false, streamChunk: -1, streamBuf: null, streamFilled: 0, retryTimer: null,
      speedBps: 0, bytesWindow: 0, speedAt: Date.now(), waiters: [], ready: false, readyWaiters: [],
      fd: null, file: '', storage: 'internal', broken: false, closed: false, lastTouch: Date.now()
    };
    for (var si = 0; si < numSlots; si++) { sObj.slotChunk[si] = -1; sObj.slotLen[si] = 0; }
    cacheSess = sObj;
    sObj.readyWaiters.push(function (err) {
      if (err || sObj.closed) return pipeDirectRange(cUrl, req.headers.range, 'video/x-matroska', res);
      serveFromCache(req, res, sObj);
    });
    probeMediaUrl(cUrl, 0, function (err, info) {
      if (sObj.closed) return;
      var opened = !err && info && info.acceptRanges ? openCacheFile(cUsb) : null;
      if (err || !info || !opened) {
        sObj.broken = true;
        var rw0 = sObj.readyWaiters; sObj.readyWaiters = [];
        rw0.forEach(function (fn) { fn(err || new Error('no disk cache')); });
        destroyCacheSess(sObj);
        return;
      }
      sObj.finalUrl = info.url;
      sObj.totalBytes = info.totalBytes;
      sObj.lastChunk = Math.floor((info.totalBytes - 1) / CACHE_CHUNK);
      sObj.contentType = info.contentType;
      sObj.fd = opened.fd;
      sObj.file = opened.file;
      sObj.storage = opened.storage;
      if (opened.storage === 'ram') {
        // Cap service-side RAM ring buffer at 80 MB (320 x 256 KB slots) to stay safe on TVs.
        var ramSlots = Math.min(sObj.numSlots, 320);
        sObj.numSlots = ramSlots;
        sObj.backSlots = Math.max(8, Math.floor(ramSlots * 0.25));
        sObj.aheadSlots = Math.max(16, ramSlots - sObj.backSlots - 2);
        sObj.slotChunk = typeof Int32Array === 'function' ? new Int32Array(ramSlots) : new Array(ramSlots);
        sObj.slotLen = typeof Int32Array === 'function' ? new Int32Array(ramSlots) : new Array(ramSlots);
        sObj.memSlots = new Array(ramSlots);
        for (var ri = 0; ri < ramSlots; ri++) { sObj.slotChunk[ri] = -1; sObj.slotLen[ri] = 0; sObj.memSlots[ri] = null; }
      }
      sObj.ready = true;
      var rw = sObj.readyWaiters; sObj.readyWaiters = [];
      rw.forEach(function (fn) { fn(null); });
    });
    return;
  }
  if (url.pathname === '/api/cache-status') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    if (cacheSess && (!q.id || cacheSess.id === String(q.id))) {
      cacheSess.lastTouch = Date.now();
      return send(res, 200, cacheStatusObj(cacheSess));
    }
    return send(res, 200, { active: false });
  }
  if (url.pathname === '/api/cache-stop') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    if (cacheSess && (!q.id || cacheSess.id === String(q.id))) destroyCacheSess(cacheSess);
    return send(res, 200, { ok: true });
  }

  // The app asks an old copy of this service to quit, so the new one can start (updates).
  if (url.pathname === '/api/exit') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    if (cacheSess) destroyCacheSess(cacheSess);
    send(res, 200, { ok: true });
    return setTimeout(function () { process.exit(0); }, 300);
  }
  if (url.pathname === '/api/info') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return send(res, 200, { ip: tvIp(), port: PORT, pin: PIN, last: nextId - 1, version: SERVICE_VERSION });
  }
  if (url.pathname === '/api/events') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var after = parseInt(q.since, 10) || 0;
    if (after > nextId) after = 0; // the service restarted
    var ready = since(after);
    if (ready.length) return send(res, 200, { events: ready, last: nextId - 1 });
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      send(res, 200, { events: since(after), last: nextId - 1 });
    };
    var timer = setTimeout(finish, HOLD_MS);
    waiting.push(finish);
    req.on('close', function () { done = true; clearTimeout(timer); });
    return;
  }

  if (url.pathname === '/api/state' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return readBody(req, function (body) {
      try {
        nowPlaying = JSON.parse(body);
      } catch (e) {
        nowPlaying = null;
      }
      nowPlayingAt = Date.now();
      send(res, 200, { ok: true });
    });
  }

  if (url.pathname === '/api/browse' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return readBody(req, function (body) {
      try {
        browseData = JSON.parse(body);
      } catch (e) {
        /* keep the last good lists */
      }
      send(res, 200, { ok: true });
    }, 500000);
  }

  // The app saves its backup here, and reads it back (this TV only).
  if (url.pathname === '/api/backup' && req.method === 'POST') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return readBody(req, function (body) {
      if (!isBackup(body)) return send(res, 400, { ok: false });
      backupBlob = body;
      var where = saveBackupFile(body);
      send(res, 200, { ok: true, onTv: !!where });
    }, BACKUP_MAX);
  }
  if (url.pathname === '/api/backup') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var b = backupBlob || loadBackupFile();
    return b ? send(res, 200, b) : send(res, 404, { error: 'no backup' });
  }
  if (url.pathname === '/api/backup-info') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    return send(res, 200, backupInfo());
  }
  // The copy before the last one (in case the last save was a mistake).
  if (url.pathname === '/api/backup-prev') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var pv = null;
    backupFiles().some(function (f) { try { pv = require('fs').readFileSync(f + '.prev', 'utf8'); return true; } catch (e) { return false; } });
    return pv ? send(res, 200, pv) : send(res, 404, { error: 'none' });
  }
  // A backup sent from the phone, waiting for the app to take it.
  if (url.pathname === '/api/restore-data') {
    if (!isLocal(req)) return send(res, 403, { error: 'local only' });
    var r = restoreBlob;
    restoreBlob = null;
    return r ? send(res, 200, r) : send(res, 404, { error: 'nothing' });
  }

  // ---- Phone side ----
  if (url.pathname === '/backup' || url.pathname === '/backup.html') {
    return send(res, 200, typeof BACKUP_PAGE === 'string' ? BACKUP_PAGE : 'Backup page missing', 'text/html; charset=utf-8');
  }
  // The phone downloads the last backup as a file.
  if (url.pathname === '/api/backup-file') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    var f = backupBlob || loadBackupFile();
    if (!f) return send(res, 404, { ok: false });
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="stremio7m-backup.json"', 'Cache-Control': 'no-store' });
    return res.end(f);
  }
  // The phone sends a backup file back: the app is told and asks for it.
  if (url.pathname === '/api/restore' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    return readBody(req, function (body) {
      if (!isBackup(body)) return send(res, 400, { ok: false });
      restoreBlob = body;
      push({ type: 'restore' });
      send(res, 200, { ok: true });
    }, BACKUP_MAX);
  }
  if (url.pathname === '/' || url.pathname === '/index.html') {
    return send(res, 200, remotePage(), 'text/html; charset=utf-8');
  }
  // Key setup from the phone (the QR in Settings): the keys go to the app on this TV only.
  if (url.pathname === '/setup' || url.pathname === '/setup.html') {
    return send(res, 200, typeof SETUP_PAGE === 'string' ? SETUP_PAGE : 'Setup page missing', 'text/html; charset=utf-8');
  }
  if (url.pathname === '/api/keys' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    return readBody(req, function (body) {
      var allowed = ['traktClientId', 'traktClientSecret', 'simklClientId', 'tmdbKey', 'mdblistKey', 'rpdbKey', 'omdbKey', 'comicvineKey', 'subdlKey', 'animeSkipClientId', 'seekrKey', 'realDebridKey', 'torboxKey', 'premiumizeKey'];
      var keys = {};
      var n = 0;
      try {
        var data = JSON.parse(body || '{}');
        allowed.forEach(function (k) {
          var v = typeof data[k] === 'string' ? data[k].trim() : '';
          if (v && v.length <= 200 && /^[\w.\-:]+$/.test(v)) { keys[k] = v; n++; }
        });
        // Links (IPTV server, manga repository) and IPTV login: other characters allowed.
        ['iptvHost', 'mangaRepo'].forEach(function (k) {
          var v = typeof data[k] === 'string' ? data[k].trim() : '';
          if (v && v.length <= 500 && /^https?:\/\/[^\s"'<>]+$/i.test(v)) { keys[k] = v; n++; }
        });
        ['iptvUser', 'iptvPass'].forEach(function (k) {
          var v = typeof data[k] === 'string' ? data[k].trim() : '';
          if (v && v.length <= 200 && !/[\s"'<>]/.test(v)) { keys[k] = v; n++; }
        });
      } catch (e) {
        return send(res, 400, { ok: false });
      }
      if (!n) return send(res, 400, { ok: false });
      push({ type: 'keys', keys: keys });
      send(res, 200, { ok: true, count: n });
    }, 8192);
  }
  if (url.pathname === '/api/check') {
    return send(res, q.pin === PIN ? 200 : 401, { ok: q.pin === PIN });
  }
  if (url.pathname === '/api/key' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    var code = parseInt(q.code, 10);
    if (!(code > 0 && code < 70000)) return send(res, 400, { ok: false });
    push({ type: 'key', code: code });
    return send(res, 200, { ok: true });
  }
  if (url.pathname === '/api/search' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    return readBody(req, function (text) {
      push({ type: 'search', text: String(text).slice(0, 200) });
      send(res, 200, { ok: true });
    });
  }
  if (url.pathname === '/api/browse') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    return send(res, 200, browseData || { continueWatching: [], newEpisodes: [], library: [] });
  }
  if (url.pathname === '/api/open' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    if (!q.id || (q.type !== 'movie' && q.type !== 'series')) return send(res, 400, { ok: false });
    push({ type: 'open', kind: q.type, item: String(q.id).slice(0, 200), video: q.video ? String(q.video).slice(0, 200) : '' });
    return send(res, 200, { ok: true });
  }
  if (url.pathname === '/api/state') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    // The player reports every few seconds; a stale report means it's no longer playing.
    var fresh = nowPlaying && Date.now() - nowPlayingAt < 45000;
    return send(res, 200, { playing: fresh ? nowPlaying : null, at: nowPlayingAt });
  }
  if (url.pathname === '/api/seek' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    var to = parseInt(q.to, 10);
    if (!(to >= 0)) return send(res, 400, { ok: false });
    push({ type: 'seek', to: to });
    return send(res, 200, { ok: true });
  }
  if (url.pathname === '/api/volume' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    var keyName = { up: 'KEY_VOLUP', down: 'KEY_VOLDOWN', mute: 'KEY_MUTE' }[q.dir];
    if (!keyName) return send(res, 400, { ok: false });
    return tvKey(keyName, function (err) {
      send(res, err ? 502 : 200, { ok: !err, error: err || undefined });
    });
  }
  if (url.pathname === '/api/text' && req.method === 'POST') {
    if (q.pin !== PIN) return send(res, 401, { ok: false });
    return readBody(req, function (text) {
      push({ type: 'text', text: String(text).slice(0, 500), submit: q.submit === '1' });
      send(res, 200, { ok: true });
    });
  }
  send(res, 404, { error: 'not found' });
}

// Port busy: an older copy may still be letting go of it; try again for a minute.
var tries = 0;
server.on('error', function () {
  if (++tries < 12) setTimeout(function () { server.listen(PORT, '127.0.0.1'); }, 5000);
});
// Kopia z lektorem: bez pobierania nowszego kodu z internetu i tylko dla tego telewizora (127.0.0.1).
function startHere() { server.listen(PORT, '127.0.0.1'); }
startHere();


;/* Lektor PL dla Stremio – program głosu na telewizorze (Node.js, bez zależności).
   127.0.0.1:8098 – głos dla aplikacji.   Sieć domowa :8099 – ustawienia i podgląd zapisu.
   Osobne porty niż w dodatku do YouTube (8096, 8097), wspólny token Home Assistant.
   Token Home Assistant zapisuje się tylko na telewizorze i nigdy nie jest pokazywany. */
(function(){'use strict';
var http=require('http'),https=require('https'),url=require('url'),fs=require('fs'),os=require('os'),crypto=require('crypto');
var env=(typeof process!=='undefined'&&process.env)||{},FILE=env.LEKTOR_CONFIG||'/home/owner/share/lektorPL.json',P1=+(env.LEKTOR_P1||8098),P2=+(env.LEKTOR_P2||8099),NAME=FILE.replace(/\.json$/,''),SETF=NAME+'-ustawienia-stremio.json',GF=NAME+'-google-stremio.json',GF2=NAME+'-google.json';
var ORIGINS=['http://127.0.0.1:8081'].concat(env.LEKTOR_ORIGIN||[]),pin=newPin(),wrong=0,log=[],cfg=null,last='';
// Osobna aplikacja nie ma adresu http: nie podaje go wcale albo przedstawia się jako null, file:// itp.
// Przyjmujemy to tylko od telewizora; strony internetowe zawsze podają swój adres http(s).
function osobna(q){return !/^https?:/i.test(q.headers.origin||'')&&/Tizen/.test(q.headers['user-agent']||'');}
function newPin(){return String(100000+crypto.randomBytes(4).readUInt32BE(0)%900000);}
// ustawienia: [najmniej, najwięcej, domyślnie] w procentach
var RANGE={glos:[80,130,100],nadganianie:[0,50,20],film:[0,100,45],lektor:[30,100,100]},set={};
function clean(o){var r={},k;for(k in RANGE){var v=Math.round(+(o&&o[k]));r[k]=o&&o[k]!==undefined&&o[k]!==''&&isFinite(v)?Math.min(RANGE[k][1],Math.max(RANGE[k][0],v)):(set[k]===undefined?RANGE[k][2]:set[k]);}r.mowa=o&&VOICES[o.mowa]?o.mowa:(set.mowa||'marek');r.noc=o&&o.noc!==undefined?(+o.noc?1:0):(set.noc||0);
 // serwer 5.1: pusty = ten sam komputer co Home Assistant
 var a=o&&o.serwer!==undefined?String(o.serwer).trim().replace(/\/+$/,''):null;r.serwer=a===''||/^http:\/\/\d{1,3}(\.\d{1,3}){3}:\d{2,5}$/.test(a||'x')?a:(set.serwer||'');return r;}
// klucz TMDB wklejony na stronie ustawień: tylko w pamięci, do chwili odebrania przez aplikację
var tmdb='';
function serwer(){if(set.serwer)return set.serwer;var h=cfg&&url.parse(cfg.url).hostname;return /^[\d.]+$/.test(h||'')?'http://'+h+':8100':'';}
// głosy: grupa cloud = Home Assistant Cloud, google = Google Cloud w Home Assistant, piper = lokalny
var VOICES={marek:{n:'Marek',g:'cloud',v:'MarekNeural'},zofia:{n:'Zofia',g:'cloud',v:'ZofiaNeural'},agnieszka:{n:'Agnieszka',g:'cloud',v:'AgnieszkaNeural'},piper:{n:'Piper',g:'piper'}};
var GM='Charon Orus Achird Algenib Algieba Alnilam Enceladus Fenrir Iapetus Puck Rasalgethi Sadachbia Sadaltager Schedar Umbriel Zubenelgenubi'.split(' '),GK='Kore Achernar Aoede Autonoe Callirrhoe Despina Erinome Gacrux Laomedeia Leda Pulcherrima Sulafat Vindemiatrix Zephyr'.split(' ');
GM.concat(GK).forEach(function(n){VOICES['g-'+n]={n:n,g:'google',v:'pl-PL-Chirp3-HD-'+n};});
// Google: darmowy jest pierwszy milion znaków miesięcznie, zatrzymujemy się wcześniej. Bez sprawnego licznika Google nie czyta.
var LIMIT=+(env.LEKTOR_LIMIT||900000),gEnt=null,gAt=0;
function month(){return new Date(Date.now()-8*3600000).toISOString().slice(0,7);}
// wspólny limit z dodatkiem do YouTube: liczymy oba pliki; uszkodzony plik = limit wyczerpany
function readCount(f){try{var x=JSON.parse(fs.readFileSync(f,'utf8'));if(!/^\d{4}-\d\d$/.test(x.m)||!(x.n>=0))return LIMIT;return x.m===month()?x.n:0;}catch(e){return e&&e.code==='ENOENT'?0:LIMIT;}}
function count(n){var own=readCount(GF),all=own+readCount(GF2);if(!n)return Math.min(all,LIMIT);if(all+n>LIMIT)return -1;
 try{fs.writeFileSync(GF+'.tmp',JSON.stringify({m:month(),n:own+n}));fs.renameSync(GF+'.tmp',GF);}catch(e){return -1;}return all+n;}
set=clean();
// pierwsze uruchomienie: ustawienia z dodatku do YouTube
try{set=clean(JSON.parse(fs.readFileSync(fs.existsSync(SETF)?SETF:NAME+'-ustawienia.json','utf8')));}catch(e){}
var bad='';function readCfg(){try{var c=JSON.parse(fs.readFileSync(FILE,'utf8'));if(c.token!==bad)cfg=c;}catch(e){}}readCfg();
// zajęty port nie może wywrócić całego TizenBrew; próbujemy przez minutę
function listen(srv,port,host){var n=0;srv.on('error',function(e){if(++n<12)setTimeout(go,5000);else note({port:port,blad:e.code});});function go(){srv.listen(port,host);}go();}
// Plik Samsunga z odtwarzaczem AVPlay: TizenBrew nie daje go stronie aplikacji, a leży na telewizorze.
var WA=null;function webapis(){if(WA)return WA;var P=[env.LEKTOR_WEBAPIS||'/usr/share/webapis/webapis/webapis.js','/usr/share/webapis/webapis.js','/usr/tizen/webapis/webapis/webapis.js','/usr/lib/webapis/webapis/webapis.js'],i,e1=[];
 for(i=0;i<P.length;i++){try{var t=fs.readFileSync(P[i],'utf8');note({webapis:P[i],znaki:t.length,poczatek:t.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').slice(0,160)});return WA=t;}catch(e){e1.push(e.code||String(e.message).slice(0,40));}}
 var d={};['/usr/share','/usr/share/webapis','/usr/lib'].forEach(function(k){try{d[k]=fs.readdirSync(k).filter(function(n){return /webapi|avplay/i.test(n);}).slice(0,6);}catch(e){d[k]=e.code||'?';}});
 note({webapis:'brak',powody:e1,katalogi:d});return 'window.__webapisBrak=1;';}
function note(o){var j=JSON.stringify(o);if(j===last)return;last=j;log.push(new Date().toISOString().slice(11,19)+' '+JSON.stringify(o).slice(0,400));if(log.length>300)log.shift();}
function body(q,cb){var a=[],n=0;q.on('data',function(d){n+=d.length;if(n>16384){q.destroy();return;}a.push(d);});q.on('end',function(){cb(Buffer.concat(a).toString('utf8'));});}
function ha(c,method,path,data,cb){var u=url.parse(c.url),lib=u.protocol==='https:'?https:http,done=false,b=data?JSON.stringify(data):'';function fin(e,s,buf,t){if(done)return;done=true;cb(e,s,buf,t);}
 var h={Authorization:'Bearer '+c.token};if(b){h['Content-Type']='application/json';h['Content-Length']=Buffer.byteLength(b);}
 var r=lib.request({hostname:u.hostname,port:u.port||(u.protocol==='https:'?443:80),path:path,method:method,headers:h},function(s){var a=[];s.on('data',function(d){a.push(d);});s.on('end',function(){fin(null,s.statusCode,Buffer.concat(a),s.headers['content-type']);});s.on('error',fin);});
 r.setTimeout(12000,function(){r.abort();fin(new Error('timeout'));});r.on('error',fin);r.end(b);}
function speak(v,t,cb){ha(cfg,'POST','/api/tts_get_url',{engine_id:v.engine_id,language:v.language,options:v.options||{},message:t,cache:false},function(e,s,b){if(!e&&s===401){bad=cfg&&cfg.token;cfg=null;pin=newPin();wrong=0;note({token:'odrzucony przez Home Assistant'});}if(e||s!==200)return cb(e||new Error('HA '+s));var p;try{p=JSON.parse(b.toString()).path;}catch(x){}
  if(!/^\/api\/tts_proxy\/[\w.\-]+$/.test(p||''))return cb(new Error('zła odpowiedź HA'));ha(cfg,'GET',p,null,function(e2,s2,b2,ct){if(e2||s2!==200||!b2.length)return cb(e2||new Error('nagranie '+s2));cb(null,b2,ct);});});}
// najwyżej dwa nagrania naraz
var queue=[],busy=0;function next(){if(busy>=2||!queue.length)return;var j=queue.shift();busy++;j(function(){busy--;next();});next();}
// czy w Home Assistant jest integracja Google Cloud (nie mylić z Google Translate)
function google(cb){if(!cfg)return cb(null);if(Date.now()-gAt<60000)return cb(gEnt);ha(cfg,'GET','/api/states',null,function(e,s,b){if(!e&&s===200){try{gEnt=(JSON.parse(b.toString()).map(function(x){return x.entity_id;}).filter(function(x){return /^tts\.\w*google\w*$/.test(x)&&!/translate/.test(x);})[0])||null;gAt=Date.now();}catch(x){}}cb(gEnt);});}
function say(k,t,cb){var v=VOICES[k];if(v.g==='piper')return speak({engine_id:'tts.piper',language:'pl_PL'},t,cb);if(v.g==='cloud')return speak({engine_id:'tts.home_assistant_cloud',language:'pl-PL',options:{voice:v.v}},t,cb);
 google(function(id){if(!id)return cb(new Error('brak integracji Google Cloud'));if(count(t.length)<0)return cb(new Error('koniec darmowego limitu Google'));speak({engine_id:id,language:'pl-PL',options:{voice:v.v,preferred_format:'mp3'}},t,cb);});}
// gdy głos zawodzi: Google -> Marek -> Piper; po 3 błędach z rzędu przerwa 30 minut
var fails={},pause={};
function voice(t,cb){queue.push(function(free){if(!cfg){free();return cb(new Error('brak konfiguracji'));}function out(e,b,ct){free();cb(e,b,ct);}
 var c=[set.mowa];if(VOICES[set.mowa].g==='google')c.push('marek');if(set.mowa!=='piper')c.push('piper');
 (function go(i,err){if(i>=c.length)return out(err);var k=c[i],g=VOICES[k].g;if(i<c.length-1&&Date.now()<(pause[g]||0))return go(i+1,err);
  say(k,t,function(e,b,ct){if(!e){fails[g]=0;return out(null,b,ct);}if(!cfg)return out(e);note({glos:VOICES[k].n,blad:e.message});if((fails[g]=(fails[g]||0)+1)>=3&&i<c.length-1){fails[g]=0;pause[g]=Date.now()+30*60000;note({glos:VOICES[c[i+1]].n+' przez 30 minut'});}go(i+1,e);});})(0);});next();}
// próbka głosu dla strony ustawień; zapamiętana, żeby nie zużywać limitu
var demo={};function sample(k,cb){if(demo[k])return cb(null,demo[k].b,demo[k].t);queue.push(function(free){if(!cfg){free();return cb(new Error('brak konfiguracji'));}say(k,'Dzień dobry. Tak będzie brzmiał lektor w Twoich filmach. Czy ten głos Ci odpowiada?',function(e,b,ct){free();if(!e)demo[k]={b:b,t:ct||'audio/mpeg'};cb(e,b,ct||'audio/mpeg');});});next();}
function send(r,s,t,b,h){h=h||{};h['Content-Type']=t;h['Content-Length']=Buffer.byteLength(b);h['Cache-Control']='no-store';r.writeHead(s,h);r.end(b);}
function lan(){var n=os.networkInterfaces(),k,i;for(k in n)for(i=0;i<n[k].length;i++)if(n[k][i].family==='IPv4'&&!n[k][i].internal)return n[k][i].address;return '127.0.0.1';}
var J='application/json';
// ---- aktualizacja aplikacji: paczka z domowego serwera, instalacja przez tryb programisty telewizora (Host PC IP = 127.0.0.1) ----
// Telewizor sam sprawdza podpis: przyjmie tylko paczkę podpisaną tym samym kluczem autora co zainstalowana.
var WER=typeof LEKTOR_WERSJA==='string'?LEKTOR_WERSJA:'0',PAK='/home/owner/share/tmp/sdk_tools/lektor.wgt',akt={trwa:false,stan:''};
function nowsza(a,b){a=String(a).split('.');b=String(b).split('.');for(var i=0;i<3;i++){var d=(+a[i]||0)-(+b[i]||0);if(d)return d>0;}return false;}
function pobierz(adres,max,cb){var done=false,r;function fin(e,b){if(done)return;done=true;cb(e,b);}
 r=http.get(url.parse(adres),function(s){var a=[],n=0;if(s.statusCode!==200){s.resume();return fin(new Error('serwer lektora: '+s.statusCode));}s.on('data',function(d){n+=d.length;if(n>max){r.abort();return fin(new Error('za duży plik'));}a.push(d);});s.on('end',function(){fin(null,Buffer.concat(a));});});
 r.setTimeout(20000,function(){r.abort();fin(new Error('serwer lektora nie odpowiada'));});r.on('error',function(){fin(new Error('serwer lektora nie odpowiada'));});}
function dostepna(cb){var s=serwer();if(!s)return cb(new Error('brak adresu serwera lektora'));pobierz(s+'/apka',4096,function(e,b){if(e)return cb(e);var x;try{x=JSON.parse(b.toString());}catch(f){}
 if(!x||!/^\d+\.\d+\.\d+$/.test(x.wersja||'')||!/^[0-9a-f]{64}$/.test(x.sha256||''))return cb(new Error('na serwerze nie ma aplikacji'));cb(null,x);});}
// minimalny klient SDB (protokół ADB): wysłanie pliku i jedno polecenie
function sdb(gotowe){var k=require('net').connect(+(env.LEKTOR_SDB||26101),'127.0.0.1'),buf=Buffer.alloc(0),nr=0,max=4096,str=null,koniec=false,na=null;
 function zle(m){if(koniec)return;koniec=true;k.destroy();var f=na||gotowe;f(new Error(m));}
 function tx(c,a,b,d){d=d||Buffer.alloc(0);var h=Buffer.alloc(24),n,i,s=0;h.write(c,0,4,'latin1');n=h.readUInt32LE(0);for(i=0;i<d.length;i++)s+=d[i];h.writeUInt32LE(a,4);h.writeUInt32LE(b,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(s%4294967296,16);h.writeUInt32LE((n^0xffffffff)>>>0,20);k.write(Buffer.concat([h,d]));}
 k.setTimeout(90000,function(){zle('telewizor nie odpowiada');});k.on('error',function(e){zle('tryb programisty niedostępny ('+(e.code||'błąd')+')');});k.on('close',function(){zle('telewizor przerwał połączenie');});
 k.on('connect',function(){tx('CNXN',0x01000000,4096,Buffer.from('host::\0'));});
 k.on('data',function(d){buf=Buffer.concat([buf,d]);while(buf.length>=24){var l=buf.readUInt32LE(12);if(buf.length<24+l)return;var c=buf.toString('latin1',0,4),a=buf.readUInt32LE(4),b=buf.readUInt32LE(8),x=buf.slice(24,24+l);buf=buf.slice(24+l);
  if(c==='CNXN'){max=Math.min(a&&b||4096,4096);gotowe(null,{otworz:otworz,koniec:function(){koniec=true;k.destroy();}});continue;}
  if(c==='AUTH')return zle('telewizor wymaga zgody na połączenie');
  if(!str||b!==str.l)continue;
  if(c==='OKAY'){str.r=a;str.kolej();}else if(c==='WRTE'){tx('OKAY',str.l,a);str.dane(x);}else if(c==='CLSE'){tx('CLSE',str.l,a);var s=str;str=null;s.zamkniety();}}});
 function otworz(nazwa,dane,zamkniety,blad){na=blad;var q=[],wolne=false,me={l:++nr,r:0,dane:dane,zamkniety:zamkniety,kolej:function(){wolne=true;dalej();},pisz:function(d){for(var i=0;i<d.length;i+=max)q.push(d.slice(i,i+max));dalej();},zamknij:function(){tx('CLSE',me.l,me.r);}};
  function dalej(){if(wolne&&q.length){wolne=false;tx('WRTE',me.l,me.r,q.shift());}}str=me;tx('OPEN',me.l,0,Buffer.from(nazwa+'\0'));return me;}}
function le(n){var b=Buffer.alloc(4);b.writeUInt32LE(n,0);return b;}
function instaluj(plik,cb){var juz=false;function fin(e,t){if(juz)return;juz=true;cb(e,t);}
 sdb(function(e,c){if(e)return fin(e);var odp=Buffer.alloc(0),s,cel=PAK+','+0x81ed,i,a=[Buffer.concat([Buffer.from('SEND'),le(cel.length),Buffer.from(cel)])];
  for(i=0;i<plik.length;i+=4000){var x=plik.slice(i,i+4000);a.push(Buffer.concat([Buffer.from('DATA'),le(x.length),x]));}a.push(Buffer.concat([Buffer.from('DONE'),le(Math.floor(Date.now()/1000))]));
  function wyslany(){if(s===null)return;s=null;if(odp.toString('latin1',0,4)!=='OKAY'){c.koniec();return fin(new Error('telewizor nie przyjął pliku'));}
   akt.stan='instaluję';note({aktualizacja:'plik na telewizorze, instaluję'});var w='',po=function(){c.koniec();w=w.replace(/\s+/g,' ').trim();note({aktualizacja:'odpowiedź telewizora',tekst:w.slice(-240)});fin(/fail|error|not |invalid/i.test(w)||!/install completed|successfully|key\[end\] val\[ok\]/i.test(w)?new Error('telewizor odrzucił: '+w.slice(-120)):null);};
   setTimeout(function(){c.otworz('shell:0 vd_appinstall LektorSt51 '+PAK,function(d){w+=d.toString('utf8');if(/spend time/.test(w)&&po){var p=po;po=null;p();}},function(){if(po){var p=po;po=null;p();}},fin);},200);}
  s=c.otworz('sync:',function(d){odp=Buffer.concat([odp,d]);if(odp.length>=8&&s){var q=s;q.zamknij();wyslany();}},wyslany,fin);a.forEach(function(x){s.pisz(x);});});}
function aktualizuj(cb){if(akt.trwa)return cb(null,akt.stan);dostepna(function(e,x){if(e)return cb(e);if(!nowsza(x.wersja,WER))return cb(null,'Masz najnowszą wersję: '+WER);
  if(akt.trwa)return cb(null,akt.stan);akt.trwa=true;akt.stan='pobieram '+x.wersja;note({aktualizacja:WER+' -> '+x.wersja});cb(null,'Pobieram wersję '+x.wersja+'. Aplikacja zamknie się sama; potem otwórz ją ponownie.');
  function kon(f){akt.trwa=false;akt.stan=f?'Nie udało się: '+f.message:'Zainstalowano '+x.wersja+'. Zamknij i otwórz aplikację.';note({aktualizacja:akt.stan});}
  pobierz(serwer()+'/apka/plik',30e6,function(f,b){if(f)return kon(f);if(crypto.createHash('sha256').update(b).digest('hex')!==x.sha256)return kon(new Error('plik uszkodzony'));akt.stan='wysyłam do telewizora';instaluj(b,kon);});});}
function wersje(cb){dostepna(function(e,x){cb({wersja:WER,nowa:x&&nowsza(x.wersja,WER)?x.wersja:'',blad:e?e.message:'',trwa:akt.trwa,stan:akt.stan});});}
// szukanie wpisane lub podyktowane na telefonie; aplikacja odbiera je raz
var szukane='',szukaneAt=0;
// pilot w telefonie: polecenia czekają na aplikację, aplikacja podaje, co gra i co jest zaczęte
var polecenia=[],czeka=null,byla=0,film=null,filmAt=0,dalej=null;
function oddaj(){if(!czeka)return;var c=czeka;czeka=null;clearTimeout(c.t);byla=Date.now();var l=polecenia.filter(function(x){return Date.now()-x.at<x.wazne;}).map(function(x){return{c:x.c,v:x.v};});polecenia=[];send(c.r,200,J,JSON.stringify(l),c.h);}
function poslij(c,v,wazne){polecenia.push({c:c,v:v,at:Date.now(),wazne:wazne||10000});if(polecenia.length>30)polecenia.shift();oddaj();}
function otwarta(){return !!czeka||Date.now()-byla<8000;}
// aplikacja zamknięta: telewizor otwiera ją przez własny, lokalny interfejs
function otworzAplikacje(){var r=http.request({host:lan(),port:+(env.LEKTOR_TV||8001),path:'/api/v2/applications/LektorSt51.StremioLektor',method:'POST',headers:{'Content-Length':0}},function(s){s.resume();note({otwieramAplikacje:s.statusCode});});r.setTimeout(8000,function(){r.abort();});r.on('error',function(e){note({otwieramAplikacje:e.code||'błąd'});});r.end();}
function tekst(x,n){return String(x===undefined||x===null?'':x).replace(/[\u0000-\u001f]/g,' ').slice(0,n);}
function liczba(x){x=Math.round(+x);return isFinite(x)&&x>0?x:0;}
function pilotStan(){return{otwarta:otwarta(),noc:!!set.noc,film:film&&otwarta()?{tytul:film.tytul,odc:film.odc,poz:Math.min(film.dl||1e9,film.poz+(film.pauza?0:Math.min(60,Math.round((Date.now()-filmAt)/1000)))),dl:film.dl,pauza:film.pauza,lektor:film.lektor,serwer:film.serwer}:null};}
listen(http.createServer(function(q,r){var o=q.headers.origin;if(ORIGINS.indexOf(o)<0&&!osobna(q)){note({odmowa:String(o).slice(0,60),telewizor:/Tizen/.test(q.headers['user-agent']||'')});return send(r,403,'text/plain','');}var h={'Access-Control-Allow-Origin':o||'*','Vary':'Origin'};
 if(q.method==='OPTIONS'){h['Access-Control-Allow-Headers']='Content-Type';h['Access-Control-Allow-Private-Network']='true';return send(r,204,'text/plain','',h);}
 if(q.method==='GET'&&q.url==='/webapis.js')return send(r,200,'text/javascript; charset=utf-8',webapis(),h);
 if(q.method==='GET'&&q.url==='/stan'){if(!cfg)readCfg();return send(r,200,J,JSON.stringify(cfg?{gotowy:true,serwer:serwer(),ustawienia:set,imie:VOICES[set.mowa].n,adres:'http://'+lan()+':'+P2}:{ustawienia:set,serwer:serwer(),gotowy:false,pin:pin,adres:'http://'+lan()+':'+P2}),h);}
 if(q.method==='GET'&&q.url==='/klucz')return send(r,200,J,JSON.stringify({tmdb:tmdb}),h);
 if(q.method==='POST'&&q.url==='/klucz')return body(q,function(){if(tmdb)note({kluczTMDB:'zapisany w aplikacji'});tmdb='';send(r,204,'text/plain','',h);});
 if(q.method==='GET'&&q.url==='/szukaj'){var fr=Date.now()-szukaneAt<300000?szukane:'';szukane='';return send(r,200,J,JSON.stringify({q:fr}),h);}
 if(q.method==='GET'&&q.url==='/wersja')return wersje(function(x){send(r,200,J,JSON.stringify(x),h);});
 if(q.method==='GET'&&q.url==='/pilot'){if(czeka)oddaj();var me=czeka={r:r,h:h,t:setTimeout(function(){if(czeka===me)oddaj();},20000)};r.on('close',function(){if(czeka===me){clearTimeout(me.t);czeka=null;byla=Date.now()-4000;}});if(polecenia.length)oddaj();return;}
 if(q.method==='POST'&&q.url==='/film')return body(q,function(b){var x=null;try{x=JSON.parse(b);}catch(e){}filmAt=Date.now();film=x&&typeof x==='object'?{tytul:tekst(x.tytul,120),odc:tekst(x.odc,120),poz:liczba(x.poz),dl:liczba(x.dl),pauza:!!x.pauza,lektor:!!x.lektor,serwer:!!x.serwer}:null;send(r,204,'text/plain','',h);});
 if(q.method==='POST'&&q.url==='/dalej')return body(q,function(b){var x;try{x=JSON.parse(b);}catch(e){}if(!Array.isArray(x))return send(r,400,'text/plain','',h);dalej=x.slice(0,20).map(function(i){i=i||{};return{id:tekst(i.id,120),n:tekst(i.n,120),e:tekst(i.e,20),p:Math.min(100,liczba(i.p)),img:/^https:\/\/[^\s"'<>]+$/.test(i.img||'')?tekst(i.img,300):''};}).filter(function(i){return i.id;});send(r,204,'text/plain','',h);});
 if(q.method==='POST'&&q.url==='/aktualizuj')return body(q,function(){aktualizuj(function(e,m){send(r,200,J,JSON.stringify({tekst:e?'Nie udało się: '+e.message:m}),h);});});
 if(q.method==='POST'&&q.url==='/log')return body(q,function(b){try{note(JSON.parse(b));}catch(e){}send(r,204,'text/plain','',h);});
 if(q.method==='POST'&&q.url==='/glos')return body(q,function(b){var t;try{t=String(JSON.parse(b).t).slice(0,400).trim();}catch(e){}if(!cfg||!t)return send(r,400,'text/plain','',h);
  voice(t,function(e,buf,ct){if(e){note({glosBlad:e.message});return send(r,502,'text/plain','',h);}h['Content-Type']=ct||'audio/mpeg';h['Content-Length']=buf.length;r.writeHead(200,h);r.end(buf);});});
 send(r,404,'text/plain','',h);}),P1,'127.0.0.1');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';';});}
var LABEL={glos:['Szybkość głosu','Zwykłe tempo czytania'],nadganianie:['Nadganianie filmu','O ile lektor może przyspieszyć, gdy nie nadąża. 0% oznacza stałe tempo, ale część zdań może zostać pominięta'],film:['Głośność filmu pod lektorem','Jak głośno słychać oryginał, gdy lektor mówi'],lektor:['Głośność lektora','']};
function opts(a){return a.map(function(k){return '<option value="'+k+'"'+(k===set.mowa?' selected':'')+'>'+VOICES[k].n+'</option>';}).join('');}
function gopts(a){return opts(a.map(function(n){return 'g-'+n;}));}
function sliders(){var h='<label>Głos lektora<select name="mowa"><optgroup label="Home Assistant">'+opts(['marek','zofia','agnieszka','piper'])+'</optgroup><optgroup label="Google, męskie" class="g">'+gopts(GM)+'</optgroup><optgroup label="Google, żeńskie" class="g">'+gopts(GK)+'</optgroup></select><small id="g"></small></label><p><button type="button" id="p">Posłuchaj</button></p>',k;for(k in LABEL)h+='<label>'+LABEL[k][0]+' <output id="o-'+k+'">'+set[k]+'%</output><input type="range" name="'+k+'" min="'+RANGE[k][0]+'" max="'+RANGE[k][1]+'" step="5" value="'+set[k]+'"><small>'+LABEL[k][1]+'</small></label>';return h+'<label>Serwer 5.1<input name="serwer" placeholder="'+esc(cfg?(serwer()||'http://192.168.1.10:8100'):'http://192.168.1.10:8100')+'" value="'+esc(set.serwer||'')+'"><small>Puste pole: ten sam komputer co Home Assistant</small></label>';}
var JS="var f=document.getElementById('u'),s=document.getElementById('s'),t;function save(){var b=[];[].forEach.call(f.querySelectorAll('input,select'),function(i){b.push(i.name+'='+i.value);});fetch('/ustawienia',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:b.join('&')}).then(function(r){s.textContent=r.ok?'Zapisano. Zmiana zadziała od następnego zdania.':'Nie udało się zapisać.';}).catch(function(){s.textContent='Telewizor nie odpowiada.';});}function out(i){var o=document.getElementById('o-'+i.name);if(o)o.textContent=i.value+'%';}f.addEventListener('input',function(e){out(e.target);clearTimeout(t);t=setTimeout(save,300);});document.getElementById('r').addEventListener('click',function(){[].forEach.call(f.querySelectorAll('input,select'),function(i){i.value=D[i.name];out(i);});save();});"
+"var au=new Audio();document.getElementById('p').addEventListener('click',function(){s.textContent='Wczytuję próbkę…';au.src='/probka?'+f.elements.mowa.value;au.defaultPlaybackRate=au.playbackRate=f.elements.glos.value/100;au.play().then(function(){s.textContent='';}).catch(function(e){if(e.name!=='AbortError')s.textContent='Nie udało się odtworzyć tego głosu.';});});"
+"function stan(){fetch('/glosy').then(function(r){return r.json();}).then(function(x){[].forEach.call(f.querySelectorAll('.g'),function(o){o.disabled=!x.google;});document.getElementById('g').textContent=x.google?'Google w tym miesiącu: '+x.znaki.toLocaleString('pl')+' z '+x.limit.toLocaleString('pl')+' znaków. Potem czyta Marek.':'Głosy Google pojawią się po dodaniu integracji Google Cloud w Home Assistant.';}).catch(function(){});}stan();setInterval(stan,15000);";
var JST="var tf=document.getElementById('t'),ts=document.getElementById('ts');function czeka(n){fetch('/klucz').then(function(r){return r.json();}).then(function(x){if(!x.czeka)ts.textContent='Klucz zapisany na telewizorze.';else if(n)setTimeout(function(){czeka(n-1);},2000);else ts.textContent='Klucz czeka. Otwórz Stremio z lektorem na telewizorze.';}).catch(function(){ts.textContent='Telewizor nie odpowiada.';});}tf.addEventListener('submit',function(e){e.preventDefault();var k=tf.elements.tmdb.value.trim();fetch('/klucz',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'tmdb='+encodeURIComponent(k)}).then(function(r){if(!r.ok){ts.textContent='To nie jest klucz TMDB (API Key). Skopiuj krótszy z dwóch: 32 znaki.';return;}tf.reset();ts.textContent='Wysyłam…';czeka(10);}).catch(function(){ts.textContent='Telewizor nie odpowiada.';});});";
var JSK="var sf=document.getElementById('sz'),ss=document.getElementById('sss');sf.addEventListener('submit',function(e){e.preventDefault();var q=sf.elements.q.value.trim();if(q.length<2){ss.textContent='Wpisz co najmniej 2 litery.';return;}sf.elements.q.blur();ss.textContent='Wysyłam…';fetch('/szukaj',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'q='+encodeURIComponent(q)}).then(function(r){if(!r.ok)throw 0;setTimeout(function(){fetch('/szukaj').then(function(r){return r.json();}).then(function(x){ss.textContent=x.czeka?'Otwórz Stremio z lektorem na telewizorze.':'Wyniki są na telewizorze.';});},3500);}).catch(function(){ss.textContent='Telewizor nie odpowiada.';});});"
+"var ab=document.getElementById('ab'),as=document.getElementById('as');function wer(){fetch('/wersja').then(function(r){return r.json();}).then(function(x){as.textContent=(x.stan?x.stan+' · ':'')+'Wersja '+x.wersja+(x.nowa?', dostępna '+x.nowa:x.blad?' ('+x.blad+')':', najnowsza');ab.hidden=!x.nowa||x.trwa;}).catch(function(){as.textContent='Telewizor nie odpowiada.';});}ab.addEventListener('click',function(){ab.hidden=true;fetch('/aktualizuj',{method:'POST'}).then(function(r){return r.text();}).then(function(x){as.textContent=x;}).catch(function(){as.textContent='Telewizor nie odpowiada.';});});wer();setInterval(wer,20000);";
var JSP="(function(){var e=function(i){return document.getElementById(i);},T=null,at=0,ciagne=false,L='';function z(s){s=Math.max(0,Math.round(s));var h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x;}"
+"function poslij(c,v){return fetch('/pilot',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'c='+c+'&v='+encodeURIComponent(v===undefined?'':v)}).then(function(r){if(!r.ok)throw new Error(r.status);return r;});}"
+"function czas(){if(!T||!T.film||ciagne)return;var f=T.film,p=f.poz+(f.pauza?0:(Date.now()-at)/1000);if(f.dl)p=Math.min(f.dl,p);e('pp').value=p;e('pa').textContent=z(p);}"
+"function rys(x){T=x;at=Date.now();var f=x.film;e('pg').hidden=!f;e('pl').hidden=!f;e('pn').hidden=!!f;e('no').setAttribute('aria-pressed',x.noc);e('no').textContent='Tryb nocny: '+(x.noc?'wł.':'wył.');if(!f){e('pn').textContent=x.otwarta?'Teraz nic nie gra.':'Otwórz Stremio z lektorem na telewizorze i wybierz profil.';return;}e('pt').textContent=f.tytul;e('pe').textContent=f.odc;e('pz').textContent=f.pauza?'Odtwórz':'Pauza';e('pl').setAttribute('aria-pressed',f.lektor);e('pl').textContent='Lektor: '+(f.lektor?'wł.':'wył.');e('pp').max=f.dl||1;e('pp').disabled=!f.dl;e('pd').textContent=f.dl?z(f.dl):'';czas();}"
+"function pyt(){return fetch('/pilot').then(function(r){return r.json();}).then(rys).catch(function(){T=null;e('pg').hidden=e('pl').hidden=true;e('pn').hidden=false;e('pn').textContent='Telewizor nie odpowiada.';});}"
+"function lista(){fetch('/dalej').then(function(r){return r.json();}).then(function(l){l=l||[];var t=JSON.stringify(l);if(t===L)return;L=t;e('ob').hidden=!l.length;var o=e('od');o.textContent='';l.forEach(function(i){var b=document.createElement('button'),s=document.createElement('span'),n=document.createElement('b'),k=document.createElement('i'),g;b.type='button';s.className='o';if(i.img){g=new Image();g.loading='lazy';g.alt='';g.onerror=function(){g.remove();};g.src=i.img;s.appendChild(g);}k.style.width=i.p+'%';s.appendChild(k);n.textContent=i.n;b.appendChild(s);b.appendChild(n);if(i.e){g=document.createElement('small');g.textContent=i.e;b.appendChild(g);}b.addEventListener('click',function(){e('os').textContent='Wysyłam…';poslij('otworz',i.id).then(function(r){return r.json();}).then(function(x){e('os').textContent=x.otwarta?'Włączam na telewizorze: '+i.n:'Otwieram Stremio na telewizorze. Wybierz tam profil, a film ruszy sam.';}).catch(function(){e('os').textContent='Telewizor nie odpowiada.';});});o.appendChild(b);});}).catch(function(){});}"
+"[].forEach.call(document.querySelectorAll('[data-c]'),function(b){b.addEventListener('click',function(){poslij(b.dataset.c,b.dataset.v).catch(function(){}).then(function(){setTimeout(pyt,350);});});});e('no').addEventListener('click',function(){poslij('noc',T&&T.noc?0:1).then(function(r){return r.json();}).then(rys).catch(pyt);});"
+"e('pp').addEventListener('input',function(){ciagne=true;e('pa').textContent=z(+e('pp').value);});e('pp').addEventListener('change',function(){poslij('poz',Math.round(e('pp').value)).catch(function(){}).then(function(){setTimeout(function(){ciagne=false;pyt();},350);});});"
+"pyt();lista();setInterval(function(){if(!document.hidden)pyt();},2000);setInterval(czas,500);setInterval(function(){if(!document.hidden)lista();},10000);document.addEventListener('visibilitychange',function(){if(!document.hidden){pyt();lista();}});})();";
function page(m,nonce,addr){var D={},k;for(k in RANGE)D[k]=RANGE[k][2];D.mowa='marek';D.serwer='';
 return '<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lektor PL dla Stremio</title><style>:root{color-scheme:light dark}body{font:17px system-ui,sans-serif;max-width:560px;margin:24px auto;padding:0 16px}label{display:block;margin:0 0 22px}output{float:right;font-weight:600}input,select{width:100%;font:inherit;margin:8px 0 4px;box-sizing:border-box}input:not([type=range]),select{padding:10px}small{opacity:.7}button{font:inherit;padding:12px 22px}#s{min-height:1.4em}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}</style><h1>Lektor PL dla Stremio</h1><p><b>'+esc(m||(cfg?'Połączono z Home Assistant.':'Brak połączenia z Home Assistant.'))+'</b></p>'
 +(cfg?'':'<form method="post" action="/zapisz" autocomplete="off"><label>PIN z ekranu telewizora<input name="pin" inputmode="numeric" required></label><label>Adres Home Assistant<input name="url" placeholder="http://192.168.1.10:8123" value="'+esc(addr||'')+'" required></label><label>Token dostępu<input name="token" type="password" required></label><button>Zapisz</button></form>')
 +'<h2>Ustawienia</h2><form id="u">'+sliders()+'<button type="button" id="r">Przywróć domyślne</button></form><p id="s" role="status"></p>'
 +'<h2>Opisy filmów po polsku</h2><form id="t" autocomplete="off"><label>Klucz TMDB<input name="tmdb" type="password" autocomplete="off" spellcheck="false"><small>API Key: 32 znaki, cyfry i litery od a do f. Aplikacja Stremio na telewizorze musi być otwarta.</small></label><button>Wyślij do telewizora</button></form><p id="ts" role="status"></p>'
 +'<details><summary>Zapis działania</summary><pre>'+esc(log.slice(-120).join('\n'))+'</pre></details>'+(cfg?'<p><small>Aby zmienić token, usuń obecny w Home Assistant. Telewizor poprosi wtedy o nowy.</small></p>':'')+'<script nonce="'+nonce+'">var D='+JSON.stringify(D)+';'+JS+JST+'</script></html>';}
// mały panel do Home Assistant (karta „strona internetowa”): szukanie z telefonu i ustawienia lektora
function karta(nonce){var D={},k;for(k in RANGE)D[k]=RANGE[k][2];D.mowa='marek';D.serwer=set.serwer||'';
 return '<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lektor</title><style>:root{color-scheme:light dark;--k:#6750a4;--t:#fff}@media(prefers-color-scheme:dark){:root{--k:#d0bcff;--t:#381e72}}body{font:16px system-ui,sans-serif;max-width:620px;margin:0 auto;padding:12px 16px 24px}h2{font-size:18px;font-weight:600;margin:20px 0 12px}h2:first-of-type{margin-top:4px}label{display:block;margin:0 0 20px}label:has([name=serwer]){display:none}output{float:right;font-weight:600}input,select{width:100%;font:inherit;margin:8px 0 4px;box-sizing:border-box;accent-color:var(--k)}input:not([type=range]),select{padding:12px;border-radius:12px;border:1px solid #8886}input[type=range]{height:28px}small{opacity:.75}button{font:inherit;padding:12px 20px;border:0;border-radius:24px;background:var(--k);color:var(--t)}#sz{display:flex;gap:8px;align-items:center}#sz input{margin:0;flex:1;min-width:0}p{margin:8px 0;min-height:1.3em}#p{margin:0 0 22px}[hidden]{display:none!important}.w{display:flex;gap:8px;flex-wrap:wrap}.w button{flex:1;padding:12px 8px;white-space:nowrap}.d,[aria-pressed=false]{background:#8883;color:inherit}#pt{font-weight:600;min-height:0;margin:0}#pe{min-height:0;margin:2px 0 0;opacity:.75}#pp{margin:12px 0 0}#pc{display:flex;justify-content:space-between;margin:0 0 10px;font-size:14px;font-variant-numeric:tabular-nums}#ob h2{margin-top:20px}.w+p+.w,#pg+p+.w{margin-top:8px}#od{display:flex;align-items:flex-start;gap:12px;overflow-x:auto;margin:0 -16px;padding:0 16px 8px}#od button{flex:none;width:112px;padding:0;background:none;color:inherit;border-radius:12px;text-align:left;font-size:14px;line-height:1.3}#od .o{display:block;position:relative;height:168px;border-radius:12px;overflow:hidden;background:#8883;margin:0 0 6px}#od img{width:100%;height:100%;object-fit:cover;display:block}#od i{position:absolute;left:0;bottom:0;height:5px;background:var(--k)}#od b{font-weight:500;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#od small{display:block}</style>'
 +'<h2>Pilot</h2><div id="pg" hidden><p id="pt"></p><p id="pe"></p><input id="pp" type="range" min="0" step="1" aria-label="Miejsce w filmie"><p id="pc"><span id="pa"></span><span id="pd"></span></p><div class="w"><button type="button" class="d" data-c="skok" data-v="-30">−30 s</button><button type="button" id="pz" data-c="pauza">Pauza</button><button type="button" class="d" data-c="skok" data-v="30">+30 s</button></div></div><p id="pn" role="status">Sprawdzam telewizor…</p><div class="w"><button type="button" id="pl" data-c="lektor" aria-pressed="false" hidden>Lektor</button><button type="button" id="no" aria-pressed="false">Tryb nocny</button></div><p id="ni"><small>Tryb nocny ścisza głośne sceny i podbija ciche. Głos lektora zostaje bez zmian.</small></p>'
 +'<div id="ob" hidden><h2>Oglądaj dalej</h2><div id="od"></div><p id="os" role="status"></p></div>'
 +'<h2>Szukaj na telewizorze</h2><form id="sz" autocomplete="off"><input name="q" type="search" enterkeyhint="search" maxlength="80" aria-label="Tytuł filmu, serialu lub nazwisko" placeholder="Tytuł lub nazwisko"><button>Szukaj</button></form><p id="sss" role="status"><small>Możesz podyktować tytuł mikrofonem na klawiaturze telefonu.</small></p>'
 +'<h2>Lektor</h2><form id="u">'+sliders()+'<button type="button" id="r">Przywróć domyślne</button></form><p id="s" role="status"></p>'
 +'<h2>Aplikacja</h2><p id="as" role="status"></p><button type="button" id="ab" hidden>Aktualizuj</button><script nonce="'+nonce+'">var D='+JSON.stringify(D)+';'+JS+JSK+JSP+'</script></html>';}
function haOrigin(){var u=cfg&&url.parse(cfg.url);return 'http://homeassistant.local:8123'+(u&&/^[\w.\-]+(:\d+)?$/.test(u.host||'')?' '+u.protocol+'//'+u.host:'');}
listen(http.createServer(function(q,r){var a=String(q.socket.remoteAddress||'').replace('::ffff:',''),H='text/html; charset=utf-8',nonce=crypto.randomBytes(12).toString('hex'),hd={'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; connect-src 'self'; media-src 'self'; form-action 'self'",'X-Frame-Options':'DENY'},host=String(q.headers.host||'');
 if(!/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a))return send(r,403,'text/plain','');
 // tylko wejście po adresie z cyframi i tylko z własnej strony
 if(!/^[\d.]+:\d+$/.test(host)||(q.method==='POST'&&q.headers.origin&&q.headers.origin!=='http://'+host))return send(r,403,'text/plain','');
 if(q.method==='GET'&&q.url==='/')return send(r,200,H,page('',nonce),hd);
 if(q.method==='GET'&&q.url==='/karta')return send(r,200,H,karta(nonce),{'Content-Security-Policy':hd['Content-Security-Policy']+'; img-src https:; frame-ancestors '+haOrigin()});
 if(q.method==='GET'&&q.url==='/szukaj')return send(r,200,J,JSON.stringify({czeka:!!szukane}));
 if(q.method==='POST'&&q.url==='/szukaj')return body(q,function(b){var t=String(require('querystring').parse(b).q||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,80);if(t.length<2)return send(r,400,'text/plain','');szukane=t;szukaneAt=Date.now();send(r,204,'text/plain','');});
 if(q.method==='GET'&&q.url==='/wersja')return wersje(function(x){send(r,200,J,JSON.stringify(x));});
 if(q.method==='GET'&&q.url==='/pilot')return send(r,200,J,JSON.stringify(pilotStan()));
 if(q.method==='GET'&&q.url==='/ustawienia')return send(r,200,J,JSON.stringify({ust:{mowa:set.mowa,glos:set.glos,nadganianie:set.nadganianie,film:set.film,lektor:set.lektor},zakresy:RANGE,opisy:LABEL,glosy:Object.keys(VOICES).map(function(k){var v=VOICES[k];return{k:k,n:v.n,g:v.g==='google'?(GM.indexOf(v.n)<0?'gk':'gm'):v.g};})}));
 if(q.method==='GET'&&q.url==='/dalej')return send(r,200,J,JSON.stringify(dalej));
 if(q.method==='POST'&&q.url==='/pilot')return body(q,function(b){var p=require('querystring').parse(b),c=String(p.c||''),v=String(p.v||'').slice(0,120),ok={pauza:1,lektor:1,skok:1,poz:1,noc:1,otworz:1,pokaz:1,wlacz:1};if(!ok[c]||((c==='skok'||c==='poz')&&!/^-?\d{1,6}$/.test(v)))return send(r,400,'text/plain','');
  if(c==='noc'){set.noc=v==='1'?1:0;try{fs.writeFileSync(SETF,JSON.stringify(set));}catch(x){return send(r,500,'text/plain','');}note({trybNocny:!!set.noc});poslij('noc',set.noc);return send(r,200,J,JSON.stringify(pilotStan()));}
  if((c==='pokaz'||c==='wlacz')&&!/^(movie|series):(tt\d{1,12}|tmdb:\d{1,10})$/.test(v))return send(r,400,'text/plain','');
  if(c==='otworz'||c==='pokaz'||c==='wlacz'){if(c==='otworz'&&!(dalej||[]).some(function(i){return i.id===v;}))return send(r,404,'text/plain','');var bylaOtwarta=otwarta();poslij(c,v,90000);if(!bylaOtwarta)otworzAplikacje();return send(r,200,J,JSON.stringify({otwarta:bylaOtwarta}));}
  if(!film||!otwarta())return send(r,409,'text/plain','');poslij(c,v);send(r,204,'text/plain','');});
 if(q.method==='POST'&&q.url==='/aktualizuj')return body(q,function(){aktualizuj(function(e,m){send(r,200,'text/plain; charset=utf-8',e?'Nie udało się: '+e.message:m);});});
 if(q.method==='GET'&&q.url==='/glosy')return google(function(id){send(r,200,J,JSON.stringify({google:!!id,znaki:count(0),limit:LIMIT}));});
 if(q.method==='GET'&&q.url.indexOf('/probka?')===0){var k=q.url.slice(8);if(!VOICES[k])return send(r,404,'text/plain','');return sample(k,function(e,b,t){if(e){note({probka:VOICES[k].n,blad:e.message});return send(r,502,'text/plain','');}
  // Safari wymaga obsługi zakresów
  var m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||''),x=m?+m[1]:0,y=m&&m[2]?Math.min(+m[2],b.length-1):b.length-1,h={'Accept-Ranges':'bytes'};if(!m)return send(r,200,t,b,h);if(x>y){h['Content-Range']='bytes */'+b.length;return send(r,416,'text/plain','',h);}h['Content-Range']='bytes '+x+'-'+y+'/'+b.length;send(r,206,t,b.slice(x,y+1),h);});}
 if(q.method==='POST'&&q.url==='/ustawienia')return body(q,function(b){var was=set.mowa;set=clean(require('querystring').parse(b));if(set.mowa!==was){fails={};pause={};}try{fs.writeFileSync(SETF,JSON.stringify(set));}catch(x){return send(r,500,'text/plain','');}note({ustawienia:set});send(r,200,'application/json',JSON.stringify(set));});
 if(q.method==='POST'&&q.url==='/klucz')return body(q,function(b){var k=String(require('querystring').parse(b).tmdb||'').trim();if(!/^[0-9a-f]{32}$/i.test(k))return send(r,400,'text/plain','');tmdb=k;send(r,204,'text/plain','');});
 if(q.method==='GET'&&q.url==='/klucz')return send(r,200,J,JSON.stringify({czeka:!!tmdb}));
 if(q.method==='POST'&&q.url==='/zapisz')return body(q,function(b){var f=require('querystring').parse(b);if(cfg)return send(r,403,H,page('Telewizor jest już połączony.',nonce),hd);
  if(wrong>=5)return send(r,429,H,page('Za dużo błędnych PIN-ów. Uruchom ponownie dodatek.',nonce,f.url),hd);if(String(f.pin).trim()!==pin){wrong++;return send(r,403,H,page('Błędny PIN.',nonce,f.url),hd);}
  var c={url:String(f.url||'').trim().replace(/\/+$/,''),token:String(f.token||'').trim()};if(!/^https?:\/\/[^\/\s]+$/.test(c.url)||!/^[\w.\-]+$/.test(c.token))return send(r,400,H,page('Sprawdź adres i token.',nonce,f.url),hd);
  ha(c,'GET','/api/',null,function(e,s){if(e||s!==200)return send(r,400,H,page(e?'Nie mogę połączyć się z Home Assistant. Użyj adresu z cyframi, na przykład http://192.168.1.10:8123. Telewizor zwykle nie zna nazw .local.':'Home Assistant odrzucił token.',nonce,f.url),hd);
   try{fs.writeFileSync(FILE,JSON.stringify(c),{mode:384});}catch(x){return send(r,500,H,page('Nie udało się zapisać: '+x.message,nonce,f.url),hd);}cfg=c;wrong=0;pin=newPin();note({konfiguracja:'zapisana'});send(r,200,H,page('Zapisano. Wróć do filmu na telewizorze.',nonce,f.url),hd);});});
 send(r,404,'text/plain','');}),P2);
})();
