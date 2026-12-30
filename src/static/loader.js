// Kopia z lektorem: uruchamia wyłącznie app.js leżący obok. Niczego nie pobiera z repozytorium autora.
// Plain ES5: it runs before any polyfill.
(function () {
  var started = false;

  function start(base) {
    if (started) return;
    started = true;
    window.__KAI_BASE__ = base;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = base + 'app.css';
    document.head.appendChild(css);
    var js = document.createElement('script');
    js.src = base + 'app.js';
    if (base) {
      js.onerror = function () {
        document.head.removeChild(css);
        document.body.removeChild(js);
        started = false;
        start('');
      };
    }
    document.body.appendChild(js);
  }

  // Installed as a Tizen app (.wgt from TizenBrew Installer): start its own background service,
  // which serves the phone remote and fetches for the app (TizenBrew does this for modules).
  try {
    if (window.tizen && window.tizen.application && location.protocol !== 'http:' && location.protocol !== 'https:') {
      var pkgId = window.tizen.application.getCurrentApplication().appInfo.packageId;
      window.tizen.application.launchAppControl(
        new window.tizen.ApplicationControl('http://tizen.org/appcontrol/operation/service'),
        pkgId + '.Service',
        function () {},
        function () {}
      );
    }
  } catch (e) {
    /* not an installed app */
  }

  // Samsung's webapis (AVPlay: the player that can switch audio tracks). A packaged app gets it
  // from $WEBAPIS; under TizenBrew the page comes from 127.0.0.1, so the TV's own copy is tried
  // too. Whatever happens, the app starts (without AVPlay it uses the browser's <video>).
  var webapisDone = !/Tizen/i.test(navigator.userAgent || '') || !!window.webapis;
  var startArgs = null;
  // Pod TizenBrew strona nie sięgnie do plików telewizora; podaje go nasz program głosu (service/lektor-service.js).
  // Program startuje razem z aplikacją, więc pytamy kilka razy.
  var LOCAL = 'http://127.0.0.1:8098/webapis.js';
  function loadWebapis(list) {
    if (window.webapis || !list.length) {
      webapisDone = true;
      if (startArgs !== null) start(startArgs);
      return;
    }
    var s = document.createElement('script');
    var done = false;
    var next = function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (s.parentNode) s.parentNode.removeChild(s);
      // Program głosu odpowiedział, że telewizor nie ma tego pliku albo go nie udostępnia: dalsze próby nic nie dadzą.
      if (window.__webapisBrak) return loadWebapis([]);
      var rest = list.slice(1);
      setTimeout(function () {
        loadWebapis(rest);
      }, rest[0] === LOCAL && list[0] === LOCAL ? 600 : 0);
    };
    var timer = setTimeout(next, 1500);
    if (list[0] === LOCAL) s.crossOrigin = 'anonymous';
    s.onload = s.onerror = function () {
      if (done) return;
      if (window.webapis) {
        done = true;
        clearTimeout(timer);
        webapisDone = true;
        if (startArgs !== null) start(startArgs);
      } else next();
    };
    s.src = list[0];
    document.head.appendChild(s);
  }
  if (!webapisDone) loadWebapis(location.protocol === 'http:' ? [LOCAL, LOCAL, LOCAL, LOCAL, LOCAL, LOCAL] : ['$WEBAPIS/webapis/webapis.js', 'file:///usr/share/webapis/webapis/webapis.js']);
  var realStart = start;
  start = function (base) {
    if (!webapisDone) {
      startArgs = base;
      return;
    }
    realStart(base);
  };

  start('');
})();
