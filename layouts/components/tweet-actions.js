(function () {
  var INTERACTIONS_KEY = 'twitter-profile:interactions';
  var COMMENTS_KEY = 'twitter-profile:comments';

  function readStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }
  function writeStore(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage unavailable */ }
  }
  function slugState(slug) {
    var all = readStore(INTERACTIONS_KEY, {});
    var state = all[slug];
    return {
      liked: !!(state && state.liked),
      reposted: !!(state && state.reposted)
    };
  }
  function setSlugState(slug, state) {
    var all = readStore(INTERACTIONS_KEY, {});
    all[slug] = { liked: !!state.liked, reposted: !!state.reposted };
    writeStore(INTERACTIONS_KEY, all);
  }
  function slugComments(slug) {
    var all = readStore(COMMENTS_KEY, {});
    var list = all[slug];
    return Array.isArray(list) ? list : [];
  }
  function setSlugComments(slug, list) {
    var all = readStore(COMMENTS_KEY, {});
    all[slug] = list;
    writeStore(COMMENTS_KEY, all);
  }

  function setCount(bar, name, value) {
    var el = bar.querySelector('[data-count="' + name + '"]');
    if (!el) return;
    el.textContent = String(value);
    el.hidden = !(value > 0);
  }
  function updateBar(bar) {
    var slug = bar.getAttribute('data-slug');
    if (!slug) return;
    var state = slugState(slug);
    var commentCount = slugComments(slug).length;
    var likeBtn = bar.querySelector('[data-action="like"]');
    var repostBtn = bar.querySelector('[data-action="repost"]');
    if (likeBtn) {
      likeBtn.classList.toggle('is-active', state.liked);
      likeBtn.setAttribute('aria-pressed', state.liked ? 'true' : 'false');
    }
    if (repostBtn) {
      repostBtn.classList.toggle('is-active', state.reposted);
      repostBtn.setAttribute('aria-pressed', state.reposted ? 'true' : 'false');
    }
    setCount(bar, 'comments', commentCount);
    setCount(bar, 'reposts', state.reposted ? 1 : 0);
    setCount(bar, 'likes', state.liked ? 1 : 0);
  }
  function refreshSlug(slug) {
    var bars = document.querySelectorAll('[data-tweet-actions]');
    Array.prototype.forEach.call(bars, function (bar) {
      if (bar.getAttribute('data-slug') === slug) updateBar(bar);
    });
  }

  var toastEl = null;
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'tweet-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2400);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }
  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function shareUrl(bar) {
    var postUrl = bar.getAttribute('data-post-url');
    if (postUrl) {
      try { return new URL(postUrl, window.location.href).href; } catch (err) { return postUrl; }
    }
    return window.location.href.split('#')[0];
  }
  function handleShare(bar, btn) {
    var url = shareUrl(bar);
    var title = bar.getAttribute('data-title') || document.title;
    var ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) && typeof navigator.share === 'function') {
      try {
        var result = navigator.share({ title: title, url: url });
        if (result && typeof result.catch === 'function') result.catch(function () {});
      } catch (err) { /* ignore */ }
      return;
    }
    copyText(url).then(function (ok) {
      showToast(ok ? 'Link copied to clipboard' : url);
      if (ok) {
        btn.classList.add('is-active');
        setTimeout(function () { btn.classList.remove('is-active'); }, 900);
      }
    });
  }

  function focusCommentInput(section) {
    var input = section.querySelector('[data-comment-input]');
    if (!input) return;
    setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
    }, 260);
  }

  function findAction(target) {
    var node = target;
    while (node && node !== document) {
      if (node.getAttribute && node.getAttribute('data-action')) return node;
      node = node.parentNode;
    }
    return null;
  }
  function bindBar(bar) {
    if (bar.getAttribute('data-bound') === '1') return;
    bar.setAttribute('data-bound', '1');
    updateBar(bar);
    bar.addEventListener('click', function (ev) {
      var btn = findAction(ev.target);
      if (!btn || !bar.contains(btn)) return;
      var action = btn.getAttribute('data-action');
      var slug = bar.getAttribute('data-slug');
      if (!slug) return;
      if (action === 'like' || action === 'repost') {
        ev.preventDefault();
        var state = slugState(slug);
        if (action === 'like') state.liked = !state.liked;
        else state.reposted = !state.reposted;
        setSlugState(slug, state);
        refreshSlug(slug);
      } else if (action === 'share') {
        ev.preventDefault();
        handleShare(bar, btn);
      }
    });
    var commentLink = bar.querySelector('.tw-comment');
    if (commentLink) {
      commentLink.addEventListener('click', function (ev) {
        var href = commentLink.getAttribute('href') || '';
        if (href.charAt(0) !== '#') return;
        var section = document.getElementById('comments');
        if (!section) return;
        ev.preventDefault();
        if (section.scrollIntoView) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else section.scrollIntoView();
        focusCommentInput(section);
      });
    }
  }

  function formatWhen(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) return '';
    var diff = Date.now() - d.getTime();
    if (diff >= 0 && diff < 60000) return 'Just now';
    if (diff >= 0 && diff < 3600000) return Math.floor(diff / 60000) + 'm';
    if (diff >= 0 && diff < 86400000) return Math.floor(diff / 3600000) + 'h';
    try {
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (err) {
      return d.toDateString();
    }
  }

  function renderComments(section) {
    var slug = section.getAttribute('data-slug');
    var list = section.querySelector('[data-comment-list]');
    if (!list) return;
    var items = slugComments(slug);
    var name = section.getAttribute('data-name') || '';
    var handle = section.getAttribute('data-handle') || '';
    var avatar = section.getAttribute('data-avatar') || '';
    list.textContent = '';
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'comment-item';
      var img = document.createElement('img');
      img.className = 'comment-avatar';
      img.src = avatar;
      img.alt = '';
      img.loading = 'lazy';
      var body = document.createElement('div');
      body.className = 'comment-body';
      var meta = document.createElement('div');
      meta.className = 'comment-meta';
      var author = document.createElement('strong');
      author.textContent = name;
      meta.appendChild(author);
      if (handle) {
        var handleEl = document.createElement('span');
        handleEl.textContent = '@' + handle;
        meta.appendChild(handleEl);
      }
      var time = document.createElement('time');
      time.setAttribute('datetime', item.date || '');
      time.textContent = formatWhen(item.date);
      meta.appendChild(time);
      var text = document.createElement('p');
      text.className = 'comment-text';
      text.textContent = item.text || '';
      body.appendChild(meta);
      body.appendChild(text);
      li.appendChild(img);
      li.appendChild(body);
      list.appendChild(li);
    });
    var empty = section.querySelector('[data-comments-empty]');
    if (empty) empty.hidden = items.length > 0;
    var count = section.querySelector('[data-comments-count]');
    if (count) count.textContent = String(items.length);
  }

  function initCommentSection(section) {
    if (section.getAttribute('data-bound') === '1') return;
    section.setAttribute('data-bound', '1');
    var slug = section.getAttribute('data-slug');
    var form = section.querySelector('[data-comment-form]');
    var input = section.querySelector('[data-comment-input]');
    var submit = section.querySelector('.comment-submit');
    var chars = section.querySelector('[data-comment-chars]');
    var max = input ? (parseInt(input.getAttribute('maxlength'), 10) || 280) : 280;

    function syncForm() {
      if (!input) return;
      var remaining = Math.max(0, max - input.value.length);
      if (chars) {
        chars.textContent = String(remaining);
        chars.classList.toggle('is-near', remaining <= 20);
      }
      if (submit) submit.disabled = input.value.trim().length === 0;
    }

    if (input) {
      input.addEventListener('input', function () {
        if (input.value.length > max) input.value = input.value.slice(0, max);
        syncForm();
      });
      input.addEventListener('keydown', function (ev) {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' && input.value.trim() && form) {
          ev.preventDefault();
          if (form.requestSubmit) form.requestSubmit();
          else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      });
    }
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!input || !slug) return;
        var text = input.value.trim();
        if (!text) return;
        var items = slugComments(slug);
        items.push({ id: 'c' + Date.now(), text: text, date: new Date().toISOString() });
        setSlugComments(slug, items);
        input.value = '';
        syncForm();
        renderComments(section);
        refreshSlug(slug);
        showToast('Reply posted');
      });
    }
    renderComments(section);
    syncForm();
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tweet-actions]'), bindBar);
    Array.prototype.forEach.call(document.querySelectorAll('[data-comments]'), initCommentSection);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
