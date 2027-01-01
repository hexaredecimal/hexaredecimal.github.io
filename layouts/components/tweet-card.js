(function () {
  function isAbsoluteUrl(url) {
<<<<<<< HEAD
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(url);
=======
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url);
>>>>>>> b791646 (Publish site update)
  }
  function withPrefix(url, prefix) {
    if (!url) return url;
    if (isAbsoluteUrl(url)) return url;
<<<<<<< HEAD
=======
    if (/^\/(?:assets|uploads)\//i.test(url)) {
      return prefix + url.replace(/^\/+/, '');
    }
    if (/^\//.test(url)) return url;
>>>>>>> b791646 (Publish site update)
    var clean = url.replace(/^\.\//, '');
    if (clean.indexOf('../') === 0) return clean;
    return prefix + clean;
  }
  function fixElement(el, prefix) {
    if (!el || el.nodeType !== 1) return;
    var tag = el.tagName;
    ['src', 'poster'].forEach(function (attr) {
      var v = el.getAttribute(attr);
      if (v) el.setAttribute(attr, withPrefix(v, prefix));
    });
    if (tag === 'SOURCE') {
      var srcset = el.getAttribute('srcset');
      if (srcset) el.setAttribute('srcset', withPrefix(srcset, prefix));
    }
    if (tag === 'VIDEO' || tag === 'AUDIO') {
      el.setAttribute('controls', '');
      if (!el.getAttribute('preload')) el.setAttribute('preload', tag === 'VIDEO' ? 'auto' : 'metadata');
    }
    if (tag === 'VIDEO') {
      el.setAttribute('playsinline', '');
      el.removeAttribute('autoplay');
      el.removeAttribute('muted');
    }
    if (tag === 'IMG') {
      el.setAttribute('loading', 'lazy');
      el.setAttribute('decoding', 'async');
    }
    if (tag === 'A') {
      var href = el.getAttribute('href');
      if (href) el.setAttribute('href', withPrefix(href, prefix));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    }
  }
  function fixPlayer(root, prefix) {
    if (!root || root.nodeType !== 1) return;
    root.setAttribute('data-mp-ready', '0');
    Array.prototype.forEach.call(root.querySelectorAll('img, source'), function (el) {
      var v = el.getAttribute('src');
      if (v) el.setAttribute('src', withPrefix(v, prefix));
      if (el.tagName === 'SOURCE') {
        var srcset = el.getAttribute('srcset');
        if (srcset) el.setAttribute('srcset', withPrefix(srcset, prefix));
      }
    });
    Array.prototype.forEach.call(root.querySelectorAll('video, audio'), function (el) {
      var v = el.getAttribute('src');
      if (v) el.setAttribute('src', withPrefix(v, prefix));
      var poster = el.getAttribute('poster');
      if (poster) el.setAttribute('poster', withPrefix(poster, prefix));
    });
    var posterImg = root.querySelector('.mp-poster');
    if (posterImg) {
      posterImg.setAttribute('loading', 'lazy');
      posterImg.setAttribute('decoding', 'async');
    }
  }
  function enhanceCard(card) {
    if (card.getAttribute('data-enhanced') === '1') return;
    card.setAttribute('data-enhanced', '1');
    var tpl = card.querySelector('template.tweet-raw');
    if (!tpl) return;
    var prefix = tpl.getAttribute('data-prefix') || '';
    var mediaSlot = card.querySelector('.tweet-media');
    var textEl = card.querySelector('.tweet-text');

    if (mediaSlot) {
      var mediaFrag = tpl.content.cloneNode(true);
      Array.prototype.forEach.call(mediaFrag.querySelectorAll('script, style'), function (n) { n.remove(); });
      var picked = [];
      var seen = [];
      Array.prototype.forEach.call(mediaFrag.querySelectorAll('[data-media-player], img, video, audio, iframe'), function (el) {
        var playerRoot = null;
        if (el.hasAttribute && el.hasAttribute('data-media-player')) {
          playerRoot = el;
        } else if (el.closest) {
          playerRoot = el.closest('[data-media-player]');
        }
        if (playerRoot) {
          if (!mediaFrag.contains(playerRoot)) return;
          if (seen.indexOf(playerRoot) !== -1) return;
          seen.push(playerRoot);
          picked.push(playerRoot);
          return;
        }
        var fig = el.closest ? el.closest('figure') : null;
        var node = (fig && mediaFrag.contains(fig)) ? fig : el;
        if (seen.indexOf(node) !== -1) return;
        seen.push(node);
        picked.push(node);
      });
      if (picked.length) {
        picked.forEach(function (node) {
          var clone = node.cloneNode(true);
          var isPlayer = clone.nodeType === 1 && clone.hasAttribute && clone.hasAttribute('data-media-player');
          if (isPlayer) {
            fixPlayer(clone, prefix);
          } else {
            fixElement(clone, prefix);
            Array.prototype.forEach.call(clone.querySelectorAll('img, video, audio, iframe, source, a'), function (inner) {
              fixElement(inner, prefix);
            });
          }
          mediaSlot.appendChild(clone);
        });
        mediaSlot.hidden = false;
        if (picked.length > 1) mediaSlot.classList.add('is-grid');
        card.setAttribute('data-has-media', 'true');
        if (mediaSlot.querySelector('img:not(.mp-poster):not(.mp-art-img)')) card.setAttribute('data-has-photo', 'true');
        if (mediaSlot.querySelector('video')) card.setAttribute('data-has-video', 'true');
        if (mediaSlot.querySelector('audio')) card.setAttribute('data-has-audio', 'true');
        if (window.WCMediaPlayer && window.WCMediaPlayer.enhanceAll) {
          window.WCMediaPlayer.enhanceAll(mediaSlot);
        }
      }
    }

    var textFrag = tpl.content.cloneNode(true);
    Array.prototype.forEach.call(textFrag.querySelectorAll('[data-media-player], figure, img, video, audio, source, iframe, script, style'), function (n) { n.remove(); });
    var holder = document.createElement('div');
    holder.appendChild(textFrag);
    Array.prototype.forEach.call(holder.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td, th'), function (block) {
      block.appendChild(document.createTextNode(' '));
    });
    var text = (holder.textContent || '').replace(/\s+/g, ' ').trim();
    if (textEl && text) textEl.textContent = text;

    var titleEl = card.querySelector('.tweet-title');
    var searchText = ((titleEl ? titleEl.textContent : '') + ' ' + (textEl ? textEl.textContent : '')).toLowerCase();
    card.setAttribute('data-search', searchText);
  }
  function enhanceAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.tweet'), enhanceCard);
  }
  function enhancePlayers() {
    if (window.WCMediaPlayer && window.WCMediaPlayer.enhanceAll) {
      window.WCMediaPlayer.enhanceAll(document);
    }
  }
  enhanceAll();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      enhanceAll();
      enhancePlayers();
    });
  } else {
    enhancePlayers();
  }
})();
