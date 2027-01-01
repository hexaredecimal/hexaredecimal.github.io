(function () {
  var RATES = [1, 1.25, 1.5, 2];
  var HIDE_DELAY = 2600;

  function formatTime(value) {
    if (!isFinite(value) || value < 0) value = 0;
    var total = Math.floor(value);
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    if (hours > 0) return hours + ':' + pad(minutes) + ':' + pad(seconds);
    return minutes + ':' + pad(seconds);
  }
  function formatRate(rate) {
    return String(rate) + '\u00d7';
  }
  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }
  function pauseOtherPlayers(currentMedia) {
    var players = document.querySelectorAll('[data-media-player]');
    Array.prototype.forEach.call(players, function (root) {
      var media = root.querySelector('[data-mp-media]');
      if (media && media !== currentMedia && !media.paused) {
        try { media.pause(); } catch (err) { /* ignore */ }
      }
    });
  }

  function enhance(root) {
    if (!root || root.getAttribute('data-mp-ready') === '1') return null;
    var media = root.querySelector('[data-mp-media]');
    if (!media) return null;
    root.setAttribute('data-mp-ready', '1');

    var isVideo = root.getAttribute('data-kind') !== 'audio';
    var noun = isVideo ? 'video' : 'audio';
    var playBtn = root.querySelector('[data-mp-play]');
    var bigPlay = root.querySelector('[data-mp-bigplay]');
    var seek = root.querySelector('[data-mp-seek]');
    var currentEls = root.querySelectorAll('[data-mp-current]');
    var durationEls = root.querySelectorAll('[data-mp-duration]');
    var badge = root.querySelector('[data-mp-duration-badge]');
    var muteBtn = root.querySelector('[data-mp-mute]');
    var volInput = root.querySelector('[data-mp-volume]');
    var rateBtn = root.querySelector('[data-mp-rate]');
    var fullBtn = root.querySelector('[data-mp-fullscreen]');
    var stage = root.querySelector('[data-mp-stage]') || root;
    var errorEl = root.querySelector('[data-mp-error]');
    var baseBigLabel = bigPlay ? (bigPlay.getAttribute('aria-label') || ('Play ' + noun)) : '';
    var lastVolume = media.volume > 0 ? media.volume : 1;
    var hideTimer = null;
    var dragSeek = false;

    function clearHideTimer() {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
    }
    function scheduleHide() {
      clearHideTimer();
      if (!isVideo) return;
      if (!root.classList.contains('is-playing')) return;
      hideTimer = window.setTimeout(function () {
        hideTimer = null;
        if (root.classList.contains('is-playing')) root.classList.remove('is-controls-visible');
      }, HIDE_DELAY);
    }
    function revealControls() {
      if (!isVideo) return;
      root.classList.add('is-controls-visible');
      scheduleHide();
    }

    function setTextAll(nodes, text) {
      Array.prototype.forEach.call(nodes, function (el) { el.textContent = text; });
    }
    function updateProgressUI(current, duration) {
      var pct = 0;
      if (isFinite(duration) && duration > 0) {
        pct = clamp((current / duration) * 100, 0, 100);
      }
      if (seek) {
        if (!dragSeek) seek.value = String(pct);
        seek.style.setProperty('--mp-progress', pct.toFixed(2) + '%');
        seek.setAttribute('aria-valuetext', formatTime(current) + ' of ' + formatTime(duration));
      }
      setTextAll(currentEls, formatTime(current));
    }
    function updateBufferUI() {
      if (!seek) return;
      var pct = 0;
      var duration = media.duration;
      try {
        if (media.buffered && media.buffered.length && isFinite(duration) && duration > 0) {
          var t = media.currentTime;
          for (var i = media.buffered.length - 1; i >= 0; i -= 1) {
            if (media.buffered.start(i) <= t && media.buffered.end(i) >= t) {
              pct = clamp((media.buffered.end(i) / duration) * 100, 0, 100);
              break;
            }
          }
          if (pct === 0) {
            pct = clamp((media.buffered.end(media.buffered.length - 1) / duration) * 100, 0, 100);
          }
        }
      } catch (err) { pct = 0; }
      seek.style.setProperty('--mp-buffer', pct.toFixed(2) + '%');
    }
    function syncDuration() {
      var d = media.duration;
      if (isFinite(d) && d > 0) {
        root.classList.add('has-duration');
        setTextAll(durationEls, formatTime(d));
        if (badge) badge.textContent = formatTime(d);
        if (seek) seek.disabled = false;
        updateProgressUI(media.currentTime, d);
        updateBufferUI();
      } else {
        root.classList.remove('has-duration');
        setTextAll(durationEls, '0:00');
        if (badge) badge.textContent = '';
        if (seek) seek.disabled = true;
      }
    }
    function syncPlayState() {
      var playing = !media.paused && !media.ended;
      root.classList.toggle('is-playing', playing);
      if (playBtn) {
        var label = playing ? 'Pause ' + noun : (media.ended ? 'Replay ' + noun : 'Play ' + noun);
        playBtn.setAttribute('aria-label', label);
        playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      }
      if (bigPlay) {
        bigPlay.setAttribute('aria-label', media.ended ? baseBigLabel.replace(/^Play\b/, 'Replay') : baseBigLabel);
      }
    }
    function syncVolumeUI() {
      var muted = media.muted || media.volume === 0;
      root.classList.toggle('is-muted', muted);
      var effective = muted ? 0 : media.volume;
      if (volInput) {
        volInput.value = String(effective);
        volInput.style.setProperty('--mp-volume', Math.round(effective * 100) + '%');
        volInput.setAttribute('aria-valuetext', Math.round(effective * 100) + '%');
      }
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', muted ? 'Unmute ' + noun : 'Mute ' + noun);
      }
    }
    function syncRateUI() {
      var rate = media.playbackRate || 1;
      if (rateBtn) {
        rateBtn.textContent = formatRate(rate);
        rateBtn.classList.toggle('is-alt-rate', Math.abs(rate - 1) > 0.001);
        rateBtn.setAttribute('aria-label', 'Playback speed: ' + formatRate(rate));
        rateBtn.setAttribute('title', 'Playback speed: ' + formatRate(rate));
      }
    }
    function fullscreenElement() {
      return document.fullscreenElement || document.webkitFullscreenElement || null;
    }
    function syncFullscreenUI() {
      var fsEl = fullscreenElement();
      var active = false;
      if (fsEl) {
        active = fsEl === root || (root.contains && root.contains(fsEl)) || (fsEl.contains && fsEl.contains(root));
      }
      root.classList.toggle('is-fullscreen', active);
      if (fullBtn) {
        fullBtn.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
        fullBtn.setAttribute('title', active ? 'Exit fullscreen' : 'Fullscreen');
      }
    }
    function toggleFullscreen() {
      var fsEl = fullscreenElement();
      if (fsEl && (fsEl === root || (root.contains && root.contains(fsEl)) || (fsEl.contains && fsEl.contains(root)))) {
        if (document.exitFullscreen) {
          var exitPromise = document.exitFullscreen();
          if (exitPromise && exitPromise.catch) exitPromise.catch(function () {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }
      if (root.requestFullscreen) {
        var reqPromise = root.requestFullscreen();
        if (reqPromise && reqPromise.catch) reqPromise.catch(function () {});
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      } else if (media.webkitEnterFullscreen) {
        media.webkitEnterFullscreen();
      }
    }
    function requestPlay() {
      if (media.ended) {
        try { media.currentTime = 0; } catch (err) { /* ignore */ }
      }
      try {
        var promise = media.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () { syncPlayState(); });
        }
      } catch (err) { /* ignore */ }
    }
    function togglePlay() {
      if (media.paused || media.ended) requestPlay();
      else media.pause();
    }

    root.classList.add('is-enhanced');
    if (media.hasAttribute('controls')) media.removeAttribute('controls');
    if (isVideo) media.setAttribute('playsinline', '');
    if (errorEl) errorEl.hidden = true;
    root.classList.remove('has-error', 'is-ended', 'is-controls-visible');

    media.addEventListener('loadedmetadata', syncDuration);
    media.addEventListener('durationchange', syncDuration);
    media.addEventListener('timeupdate', function () {
      if (!dragSeek) {
        updateProgressUI(media.currentTime, media.duration);
      }
      if (media.duration && media.currentTime >= media.duration) updateBufferUI();
    });
    media.addEventListener('progress', updateBufferUI);
    media.addEventListener('play', function () {
      root.classList.remove('is-ended', 'has-error');
      if (errorEl) errorEl.hidden = true;
      root.classList.add('is-started');
      pauseOtherPlayers(media);
      if (seek) dragSeek = false;
      updateProgressUI(media.currentTime, media.duration);
      syncPlayState();
      revealControls();
    });
    media.addEventListener('playing', function () {
      root.classList.remove('has-error');
      if (errorEl) errorEl.hidden = true;
      syncPlayState();
    });
    media.addEventListener('pause', function () {
      clearHideTimer();
      root.classList.remove('is-controls-visible');
      syncPlayState();
    });
    media.addEventListener('ended', function () {
      clearHideTimer();
      root.classList.remove('is-playing', 'is-controls-visible');
      root.classList.add('is-ended');
      var d = media.duration || 0;
      if (seek) {
        seek.value = '100';
        seek.style.setProperty('--mp-progress', '100%');
        seek.setAttribute('aria-valuetext', formatTime(d) + ' of ' + formatTime(d));
      }
      setTextAll(currentEls, formatTime(d));
      syncPlayState();
    });
    media.addEventListener('volumechange', syncVolumeUI);
    media.addEventListener('ratechange', syncRateUI);
    media.addEventListener('error', function () {
      if (!media.getAttribute('src') && !media.querySelector('source')) return;
      clearHideTimer();
      root.classList.add('has-error');
      root.classList.remove('is-playing', 'is-controls-visible');
      if (errorEl) errorEl.hidden = false;
      syncPlayState();
    });
    media.addEventListener('loadeddata', function () {
      root.classList.remove('has-error');
      if (errorEl) errorEl.hidden = true;
    });
    media.addEventListener('canplay', function () {
      root.classList.remove('has-error');
      if (errorEl) errorEl.hidden = true;
    });

    if (playBtn) {
      playBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        togglePlay();
      });
    }
    if (bigPlay) {
      bigPlay.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        togglePlay();
      });
    }
    if (muteBtn) {
      muteBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (media.muted || media.volume === 0) {
          media.muted = false;
          media.volume = lastVolume > 0 ? lastVolume : 1;
        } else {
          lastVolume = media.volume;
          media.muted = true;
        }
        syncVolumeUI();
      });
    }
    if (volInput) {
      volInput.addEventListener('input', function () {
        var value = clamp(parseFloat(volInput.value) || 0, 0, 1);
        if (value > 0) {
          media.muted = false;
          media.volume = value;
          lastVolume = value;
        } else {
          media.muted = true;
        }
        syncVolumeUI();
      });
    }
    if (rateBtn) {
      rateBtn.addEventListener('click', function () {
        var current = media.playbackRate || 1;
        var idx = 0;
        for (var i = 0; i < RATES.length; i += 1) {
          if (Math.abs(RATES[i] - current) < 0.001) { idx = i; break; }
        }
        var next = RATES[(idx + 1) % RATES.length];
        try { media.playbackRate = next; } catch (err) { /* ignore */ }
        syncRateUI();
      });
    }
    if (fullBtn) {
      var canFullscreen = !!(root.requestFullscreen || root.webkitRequestFullscreen || media.webkitEnterFullscreen);
      if (!canFullscreen) {
        fullBtn.hidden = true;
      } else {
        fullBtn.addEventListener('click', function (ev) {
          ev.preventDefault();
          toggleFullscreen();
        });
      }
    }
    document.addEventListener('fullscreenchange', syncFullscreenUI);
    document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

    if (seek) {
      seek.value = '0';
      seek.style.setProperty('--mp-progress', '0%');
      seek.style.setProperty('--mp-buffer', '0%');
      seek.setAttribute('aria-valuetext', '0:00 of 0:00');
      var endDrag = function () { dragSeek = false; };
      seek.addEventListener('pointerdown', function () { dragSeek = true; });
      seek.addEventListener('pointerup', endDrag);
      seek.addEventListener('pointercancel', endDrag);
      seek.addEventListener('mouseup', endDrag);
      seek.addEventListener('touchend', endDrag);
      seek.addEventListener('change', endDrag);
      seek.addEventListener('input', function () {
        var d = media.duration;
        if (!isFinite(d) || d <= 0) return;
        var value = parseFloat(seek.value);
        if (!isFinite(value)) return;
        var target = (clamp(value, 0, 100) / 100) * d;
        try { media.currentTime = target; } catch (err) { /* ignore */ }
        updateProgressUI(target, d);
        if (isVideo) revealControls();
      });
    }

    if (isVideo) {
      stage.addEventListener('click', function (ev) {
        var target = ev.target;
        if (target && target.closest && target.closest('button, input, a, .mp-controls, .mp-bigplay')) return;
        togglePlay();
      });
      root.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'touch') return;
        revealControls();
      });
      root.addEventListener('pointerdown', function (ev) {
        if (ev.pointerType === 'touch') revealControls();
      });
      root.addEventListener('focusin', clearHideTimer);
      root.addEventListener('focusout', scheduleHide);
    }

    var initialDuration = media.duration;
    if (isFinite(initialDuration) && initialDuration > 0) {
      syncDuration();
    } else {
      root.classList.remove('has-duration');
      setTextAll(durationEls, '0:00');
      if (badge) badge.textContent = '';
      if (seek) seek.disabled = true;
    }
    syncPlayState();
    syncVolumeUI();
    syncRateUI();
    syncFullscreenUI();
    return root;
  }

  function enhanceAll(scope) {
    var container = scope || document;
    if (container.nodeType === 1 && container.matches && container.matches('[data-media-player]')) {
      enhance(container);
    }
    if (!container.querySelectorAll) return;
    var players = container.querySelectorAll('[data-media-player]');
    Array.prototype.forEach.call(players, enhance);
  }

  window.WCMediaPlayer = { enhance: enhance, enhanceAll: enhanceAll };
  enhanceAll(document);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { enhanceAll(document); });
  }
})();
