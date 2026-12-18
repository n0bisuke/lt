/* IoTLT LT Slides: deck runtime. Call IoTLT.Deck.mount() from a deck page; loading alone does nothing. */
window.IoTLT = (function () {
  function mount(root) {
    var deck = root || document.querySelector('.lt-deck');
    if (!deck) return null;
    // 手書き HTML のスライドと、Marp が出力するスライド（svg）の両方を扱う
    var slides = Array.prototype.slice.call(deck.querySelectorAll('.lt-slide, svg[data-marpit-svg]'));
    var html = document.documentElement;
    var wholeLock = deck.hasAttribute('data-lt-gated');
    var wholeLockId = deck.getAttribute('data-lt-lock-id') || '';
    var wholeStorageKey = 'lt-access:' + wholeLockId;
    if (wholeLock) {
      try { if (sessionStorage.getItem(wholeStorageKey) === '1') deck.classList.add('lt-access-open'); } catch (e) {}
    }
    var gate = null;
    var gateInput = null;
    var gateError = null;
    var pendingLockedIndex = null;
    var lockStorageKey = 'lt-unlocked-slides:' + location.pathname;
    var unlocked = {};
    try {
      unlocked = JSON.parse(sessionStorage.getItem(lockStorageKey) || '{}') || {};
      slides.forEach(function (slide, index) {
        if (slide.hasAttribute('data-lt-locked') && unlocked[index]) slide.classList.add('lt-lock-open');
      });
    } catch (e) {}
    function lockGate() {
      if (gate) return gate;
      gate = document.createElement('div');
      gate.className = 'lt-lock-gate';
      gate.hidden = true;
      gate.innerHTML = '<form class="lt-lock-card"><h2>限定スライド</h2><p>閲覧用の合言葉を入力してください。</p><label>合言葉<input type="password" autocomplete="current-password" required></label><p class="lt-lock-error" role="alert" aria-live="polite"></p><div class="lt-lock-actions"><button type="button" data-action="back">戻る</button><button type="submit">開く</button></div></form>';
      document.body.appendChild(gate);
      gateInput = gate.querySelector('input');
      gateError = gate.querySelector('.lt-lock-error');
      gate.querySelector('[data-action="back"]').addEventListener('click', function () {
        gate.hidden = true;
        pendingLockedIndex = null;
      });
      gate.addEventListener('submit', function (event) {
        event.preventDefault();
        var index = pendingLockedIndex;
        var slide = slides[index];
        if (!slide) return;
        var verifier = wholeLock ? deck : slide;
        var saltHex = verifier.getAttribute('data-lt-lock-salt') || '';
        var expected = (verifier.getAttribute('data-lt-lock-hash') || '').toLowerCase();
        var salt = new Uint8Array(saltHex.match(/.{2}/g).map(function (part) { return parseInt(part, 16); }));
        var encoded = new TextEncoder().encode(gateInput.value);
        gateError.textContent = '';
        crypto.subtle.importKey('raw', encoded, 'PBKDF2', false, ['deriveBits']).then(function (key) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 210000, hash: 'SHA-256' }, key, 256);
        }).then(function (bits) {
          var actual = Array.prototype.map.call(new Uint8Array(bits), function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
          if (actual !== expected) throw new Error('wrong-key');
          if (wholeLock) {
            deck.classList.add('lt-access-open');
            try { sessionStorage.setItem(wholeStorageKey, '1'); } catch (e) {}
          } else {
            slide.classList.add('lt-lock-open');
            unlocked[index] = true;
            try { sessionStorage.setItem(lockStorageKey, JSON.stringify(unlocked)); } catch (e) {}
          }
          gate.hidden = true;
          gateInput.value = '';
          show(index);
          if (wholeLock && window.parent !== window) window.parent.postMessage({ type: 'lt-lock-unlocked', id: wholeLockId }, location.origin);
        }).catch(function () {
          gateError.textContent = '合言葉が違います。もう一度入力してください。';
          gateInput.select();
          if (wholeLock && window.parent !== window) window.parent.postMessage({ type: 'lt-lock-denied', id: wholeLockId }, location.origin);
        });
      });
      return gate;
    }
    window.addEventListener('message', function (event) {
      if (event.origin !== location.origin || !event.data || event.data.type !== 'lt-lock-check'
        || !wholeLock || event.data.id !== wholeLockId || typeof event.data.phrase !== 'string') return;
      pendingLockedIndex = parseInt(location.hash.slice(1), 10) - 1 || 0;
      var modal = lockGate();
      modal.hidden = false;
      gateInput.value = event.data.phrase;
      gate.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    // デッキに書いた発表時間（duration）と1枚ごとの時間（<!-- time: 1:30 -->）。ビルド時に埋め込まれる
    var timing = null;
    try {
      var timingEl = document.getElementById('lt-timing');
      if (timingEl) timing = JSON.parse(timingEl.textContent);
    } catch (e) { timing = null; }
    var timerApi = null;
    // mode: 'stopwatch' / 'timer10' などの URL 指定、または 'auto'（デッキの duration を使う）
    function mountTimer(mode) {
      if (window.LT_PREVIEW_DECK || document.getElementById('lt-presentation-timer')) return null;
      var minutes = /^timer(\d{1,3})$/.exec(mode);
      // talk: 話す時間、qa: 質疑の時間。カウントダウンは talk + qa を数え、予定とペースは talk で立てる
      var talk = null;
      if (minutes && Number(minutes[1]) > 0) talk = Number(minutes[1]) * 60 * 1000;
      else if (mode === 'auto' && timing && timing.duration) talk = timing.duration * 1000;
      var qa = mode === 'auto' && timing && timing.qa > 0 ? timing.qa * 1000 : 0;
      var duration = talk === null ? null : talk + qa;
      var key = 'lt-presentation-timer:' + location.pathname + ':' + mode + (mode === 'auto' ? duration : '');
      var timer = document.createElement('div');
      timer.id = 'lt-presentation-timer';
      timer.setAttribute('role', 'group');
      timer.setAttribute('aria-label', duration === null ? 'ストップウォッチ' : clock(duration) + 'のタイマー');
      timer.innerHTML = '<span class="lt-timer-mode"></span><button type="button" data-action="toggle"></button><time aria-live="off"></time><button type="button" data-action="reset" aria-label="タイマーをリセット" title="タイマーをリセット">↺</button><button type="button" class="lt-timer-pace-toggle" data-action="pace" title="ペース表示の切り替え（P キー）">ペース</button><span class="lt-timer-pace" aria-live="off"></span>';
      document.body.appendChild(timer);
      var modeLabel = timer.querySelector('.lt-timer-mode');
      var toggle = timer.querySelector('[data-action="toggle"]');
      var display = timer.querySelector('time');
      var paceToggle = timer.querySelector('[data-action="pace"]');
      var paceLabel = timer.querySelector('.lt-timer-pace');
      // ペース表示の ON/OFF は全デッキ共通で覚える
      var paceKey = 'lt-presentation-pace';
      var paceOn = true;
      try { paceOn = localStorage.getItem(paceKey) !== 'off'; } catch (e) {}
      var talkLabel = talk === null ? '計測' : Math.round(talk / 60000) + '分';
      modeLabel.textContent = talkLabel;
      var fresh = function () { return duration === null ? { elapsed: 0, startedAt: null } : { remaining: duration, startedAt: null }; };
      var state = fresh();
      try {
        var saved = JSON.parse(localStorage.getItem(key) || 'null');
        if (saved && Number.isFinite(duration === null ? saved.elapsed : saved.remaining)) state = saved;
      } catch (e) {}
      // 各スライドを話し終える予定の時刻（ms）。時間を書いていないスライドは、残りの時間を均等に分ける。
      // タイマーは表紙から進んだときに始まるので、表紙は0秒として数える
      var plan = (function () {
        var n = slides.length;
        var times = (timing && Array.isArray(timing.times) && timing.times.length === n ? timing.times : []).slice();
        for (var k = 0; k < n; k++) if (!(times[k] > 0)) times[k] = null;
        if (n > 1) times[0] = 0;
        var known = 0, unset = 0;
        for (var i = 0; i < n; i++) { if (times[i] === null) unset++; else known += times[i] * 1000; }
        var total = talk;
        if (total === null) {
          if (!known) return null; // ストップウォッチで時間の指定もなければ、予定は立てない
          var timed = n - unset - (n > 1 ? 1 : 0);
          total = unset && timed > 0 ? known + known / timed * unset : known;
        }
        var each = unset ? Math.max(0, total - known) / unset : 0;
        var ends = [], sum = 0;
        for (var j = 0; j < n; j++) { sum += times[j] === null ? each : times[j] * 1000; ends.push(sum); }
        return ends;
      })();
      function valueNow() {
        var passed = state.startedAt ? Date.now() - state.startedAt : 0;
        return duration === null ? state.elapsed + passed : Math.max(0, state.remaining - passed);
      }
      function elapsedNow() { return duration === null ? valueNow() : duration - valueNow(); }
      function render() {
        var value = valueNow();
        if (duration !== null && value <= 0 && state.startedAt) {
          state.remaining = 0;
          state.startedAt = null;
          value = 0;
          try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
        }
        // 質疑があるときは、話す時間の残りを出す。話す時間を過ぎたら、最後の1枚なら質疑の残り、まだ途中なら超過を出す
        var phase = 'talk';
        var shown = value;
        if (qa) {
          var talkLeft = value - qa;
          var onLast = (index || 0) >= slides.length - 1;
          if (talkLeft > 0) shown = talkLeft;
          else if (onLast) { phase = 'qa'; shown = value; }
          else { phase = 'over'; shown = -talkLeft; }
        }
        timer.setAttribute('data-phase', phase);
        modeLabel.textContent = phase === 'qa' ? '質疑' : talkLabel;
        // 話す時間の残り2分で、まとめに入る合図として全体を赤くする
        timer.toggleAttribute('data-wrap-up', talk !== null && phase === 'talk' && (qa ? value - qa : value) <= 120000 && (qa ? value - qa : value) > 0 && state.startedAt !== null);
        var seconds = Math.floor(shown / 1000);
        display.textContent = (phase === 'over' ? '+' : '') + String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
        var running = Boolean(state.startedAt);
        toggle.textContent = running ? 'Ⅱ' : '▶';
        toggle.setAttribute('aria-label', running ? 'タイマー一時停止' : 'タイマー開始');
        toggle.title = running ? 'タイマー一時停止' : 'タイマー開始';
        renderPace(value, phase);
      }
      // 予定と比べて、遅れ・先行・この1枚の残り時間を出す
      function renderPace(value, phase) {
        paceToggle.setAttribute('aria-pressed', String(paceOn));
        paceLabel.hidden = !paceOn;
        timer.removeAttribute('data-pace');
        var i = Math.max(0, Math.min(slides.length - 1, index || 0));
        if (phase === 'over') {
          // 話しすぎで質疑の時間を使っている。ペース表示を消していても出す
          timer.setAttribute('data-pace', 'behind');
          paceLabel.hidden = false;
          paceLabel.textContent = '話しすぎ・質疑あと' + clock(value) + '・残り' + (slides.length - i) + '枚';
          return;
        }
        if (!paceOn) return;
        if (phase === 'qa') {
          paceLabel.textContent = '質疑応答';
          return;
        }
        if (!plan) {
          paceLabel.textContent = i > 0 ? '1枚平均 ' + clock(value / i) : (i + 1) + '/' + slides.length + '枚';
          return;
        }
        if (duration !== null && value <= 0 && !qa) {
          paceLabel.textContent = '時間切れ・残り' + (slides.length - i) + '枚';
          timer.setAttribute('data-pace', 'behind');
          return;
        }
        var e = elapsedNow();
        var begin = i > 0 ? plan[i - 1] : 0;
        var end = plan[i];
        if (e > end + 3000) {
          paceLabel.textContent = clock(e - end) + ' 遅れ';
          timer.setAttribute('data-pace', 'behind');
        } else if (e < begin - 3000) {
          paceLabel.textContent = clock(begin - e) + ' 先行';
          timer.setAttribute('data-pace', 'ahead');
        } else if (!state.startedAt && e === 0) {
          paceLabel.textContent = i === 0 ? '次へ進むと開始' : 'この1枚 ' + clock(end - begin);
        } else {
          paceLabel.textContent = 'この1枚 あと' + clock(Math.max(0, end - e));
        }
      }
      paceToggle.addEventListener('click', function () {
        paceOn = !paceOn;
        try { localStorage.setItem(paceKey, paceOn ? 'on' : 'off'); } catch (e) {}
        render();
      });
      addEventListener('keydown', function (e) {
        if (e.metaKey || e.ctrlKey || e.altKey || (gate && !gate.hidden)) return;
        if (e.key === 'p' || e.key === 'P') paceToggle.click();
        // T でタイマーごと隠す・出す
        if (e.key === 't' || e.key === 'T') timer.hidden = !timer.hidden;
      });
      function saveAndRender() {
        try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
        render();
      }
      function start() {
        if (state.startedAt || (duration !== null && state.remaining <= 0)) return;
        state.startedAt = Date.now();
        saveAndRender();
      }
      toggle.addEventListener('click', function () {
        if (state.startedAt) {
          if (duration === null) state.elapsed = valueNow();
          else state.remaining = valueNow();
          state.startedAt = null;
          saveAndRender();
        } else start();
      });
      timer.querySelector('[data-action="reset"]').addEventListener('click', function () {
        state = fresh();
        saveAndRender();
      });
      render();
      window.setInterval(render, 250);
      return {
        // 表紙から次へ進んだら、まだ一度も動かしていないタイマーを自動で始める
        onSlide: function (i) {
          if (i > 0 && !state.startedAt && elapsedNow() === 0) start();
          else render();
        }
      };
    }
    function clock(ms) {
      var sec = Math.max(0, Math.round(ms / 1000));
      return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    }
    // ページ送りで URL が #3 などに変わるので、再読み込みしても同じタブではタイマーを出し続ける
    var timerModeKey = 'lt-presentation-timer-mode:' + location.pathname;
    var timerMode = location.hash.slice(1);
    var isTimerMode = function (m) { return m === 'stopwatch' || /^timer\d{1,3}$/.test(m); };
    var timerOff = timerMode === 'notimer';
    if (timerOff) { try { sessionStorage.setItem(timerModeKey, 'off'); } catch (e) {} timerMode = ''; }
    if (!isTimerMode(timerMode)) {
      try { var remembered = sessionStorage.getItem(timerModeKey) || ''; if (remembered === 'off') timerOff = true; else timerMode = remembered; } catch (e) { timerMode = ''; }
    }
    if (isTimerMode(timerMode)) {
      try { sessionStorage.setItem(timerModeKey, timerMode); } catch (e) {}
      timerApi = mountTimer(timerMode);
    } else if (!timerOff && timing && timing.duration && window.parent === window) {
      // 発表の当日か、自分のPC（localhost）で開いたときは、設定なしでタイマーを出す
      var today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
      var local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
      if (local || timing.date === today) timerApi = mountTimer('auto');
    }
    if (/[?&]overview\b/.test(location.search)) {
      html.classList.add('lt-deck-overview');
      deck.classList.add('lt-deck--overview');
      slides.forEach(function (s) {
        // Marp のテーマは div.marpit > svg を前提にしているので、svg は包まない
        if (s.tagName.toLowerCase() === 'svg') return;
        var w = document.createElement('div');
        w.className = 'lt-slide-wrap';
        s.parentNode.insertBefore(w, s);
        w.appendChild(s);
      });
      return { slides: slides };
    }
    html.classList.add('lt-deck-root');
    deck.classList.add('lt-deck--mounted');
    var index = 0;
    function fit() {
      var k = Math.min(innerWidth / 1920, innerHeight / 1080);
      slides.forEach(function (s) {
        if (s.tagName.toLowerCase() === 'svg') return; // svg は CSS で画面に合わせる
        s.style.transform = 'translate(-50%, -50%) scale(' + k + ')';
      });
    }
    function show(i) {
      index = Math.max(0, Math.min(slides.length - 1, i));
      if (wholeLock && !deck.classList.contains('lt-access-open')) {
        pendingLockedIndex = index;
        var pageGate = lockGate();
        pageGate.hidden = false;
        gateError.textContent = '';
        if (window.parent === window) window.setTimeout(function () { gateInput.focus(); }, 0);
        return;
      }
      if (slides[index].hasAttribute('data-lt-locked') && !slides[index].classList.contains('lt-lock-open')) {
        pendingLockedIndex = index;
        var modal = lockGate();
        modal.hidden = false;
        gateError.textContent = '';
        window.setTimeout(function () { gateInput.focus(); }, 0);
        return;
      }
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === index); });
      history.replaceState(null, '', '#' + (index + 1));
      if (timerApi) timerApi.onSlide(index);
    }
    addEventListener('resize', fit);
    addEventListener('keydown', function (e) {
      if (e.metaKey && e.key === 'ArrowLeft' && index === 0) return;
      if (gate && !gate.hidden) {
        if (e.key === 'Escape') { gate.hidden = true; pendingLockedIndex = null; e.preventDefault(); return; }
        if (e.target.closest && e.target.closest('.lt-lock-card')) return;
        e.preventDefault();
        return;
      }
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); show(index + 1); }
      if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); show(index - 1); }
      if (e.key === 'Home') show(0);
      if (e.key === 'End') show(slides.length - 1);
      if (e.key === 'f' && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });
    deck.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      show(index + (e.clientX < innerWidth / 3 ? -1 : 1));
    });
    fit();
    show((parseInt(location.hash.slice(1), 10) || 1) - 1);
    return { slides: slides, show: show };
  }
  return { Deck: { mount: mount } };
})();
