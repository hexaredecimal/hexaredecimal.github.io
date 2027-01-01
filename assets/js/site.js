(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function normalizePath(path) {
    var p = (path || '').replace(/\/index\.html$/, '/').replace(/\/+$/, '');
    return p === '' ? '/' : p;
  }
  function markActiveNav() {
    var here = normalizePath(window.location.pathname);
    var links = document.querySelectorAll('#main-header nav a, .mobile-tabbar a');
    Array.prototype.forEach.call(links, function (a) {
      var href = a.getAttribute('href');
      if (!href) return;
      try {
        var url = new URL(href, window.location.href);
        if (normalizePath(url.pathname) === here) {
          a.classList.add('is-active');
          a.setAttribute('aria-current', 'page');
        }
      } catch (err) { /* ignore malformed href */ }
    });
  }
  function setupMobileSearch() {
    var button = document.querySelector('.mobile-tabbar .tabbar-search');
    var input = document.querySelector('#main-header .search-form input[name="q"]');
    if (!button || !input) return;
    var cancel = document.querySelector('#main-header .search-cancel');
    var params = new URLSearchParams(window.location.search);
    function openSearch(selectText) {
      document.body.classList.add('is-searching');
      if (selectText) {
        input.focus();
        input.select();
      }
    }
    function closeSearch() {
      document.body.classList.remove('is-searching');
      input.blur();
    }
    function cancelSearch() {
      if (params.get('q') !== null) {
        var url = new URL(window.location.href);
        url.searchParams.delete('q');
        window.location.href = url.pathname + (url.search || '') + url.hash;
        return;
      }
      input.value = '';
      closeSearch();
    }
    if (params.get('q')) openSearch(false);
    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (document.body.classList.contains('is-searching')) {
        input.focus();
        input.select();
      } else {
        openSearch(true);
      }
    });
    if (cancel) cancel.addEventListener('click', cancelSearch);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') cancelSearch();
    });
  }
  function isMediaTab(link) {
    var href = link.getAttribute('href') || '';
    return /[?&]media=1(?:&|$)/.test(href);
  }
  function markActiveTab(feed, mediaOnly) {
    var tabs = Array.prototype.slice.call(feed.querySelectorAll('.timeline-tabs a'));
    var postsTab = null;
    for (var i = 0; i < tabs.length; i += 1) {
      if (!isMediaTab(tabs[i])) { postsTab = tabs[i]; break; }
    }
    tabs.forEach(function (a) {
      var mediaTab = isMediaTab(a);
      var active = mediaTab ? mediaOnly : (!mediaOnly && a === postsTab);
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  function buildMediaGrid(cards, grid) {
    grid.textContent = '';
    var counts = { photos: 0, videos: 0, total: 0 };
    function addTile(visual, isVideo, href, title) {
      var tile = document.createElement('a');
      tile.className = 'media-tile ' + (isVideo ? 'is-video' : 'is-photo');
      tile.href = href;
      tile.title = title;
      tile.setAttribute('aria-label', (isVideo ? 'Video' : 'Photo') + ' from "' + title + '" \u2014 read article');
      tile.appendChild(visual);
      if (isVideo) {
        var play = document.createElement('span');
        play.className = 'media-play';
        play.setAttribute('aria-hidden', 'true');
        tile.appendChild(play);
        counts.videos += 1;
      } else {
        counts.photos += 1;
      }
      var label = document.createElement('span');
      label.className = 'media-tile-label';
      label.textContent = title;
      tile.appendChild(label);
      grid.appendChild(tile);
      counts.total += 1;
    }
    function makePhotoVisual(src, alt, title) {
      var img = document.createElement('img');
      img.setAttribute('src', src || '');
      img.setAttribute('alt', alt || title);
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      return img;
    }
    function makeVideoVisual(media, posterSrc) {
      if (posterSrc) {
        return makePhotoVisual(posterSrc, '', '');
      }
      var visual = document.createElement('video');
      visual.muted = true;
      visual.setAttribute('muted', '');
      visual.setAttribute('playsinline', '');
      visual.setAttribute('preload', 'auto');
      visual.setAttribute('tabindex', '-1');
      visual.setAttribute('aria-hidden', 'true');
      var src = media.getAttribute('src');
      if (src) visual.setAttribute('src', src);
      var poster = media.getAttribute('poster');
      if (poster) visual.setAttribute('poster', poster);
      Array.prototype.forEach.call(media.querySelectorAll('source'), function (s) {
        visual.appendChild(s.cloneNode(true));
      });
      return visual;
    }
    cards.forEach(function (card) {
      var link = card.querySelector('.tweet-title a') || card.querySelector('.action-read');
      var href = link ? link.getAttribute('href') : '';
      var titleEl = card.querySelector('.tweet-title');
      var title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : 'Post';
      var seenPlayers = [];
      var media = card.querySelectorAll('.tweet-media [data-media-player], .tweet-media img, .tweet-media video');
      Array.prototype.forEach.call(media, function (m) {
        var player = null;
        if (m.hasAttribute && m.hasAttribute('data-media-player')) {
          player = m;
        } else if (m.closest) {
          player = m.closest('[data-media-player]');
        }
        if (player) {
          if (m !== player) return;
          if (seenPlayers.indexOf(player) !== -1) return;
          seenPlayers.push(player);
          if (player.getAttribute('data-kind') !== 'video') return;
          var innerVideo = player.querySelector('video');
          var posterImg = player.querySelector('.mp-poster');
          var posterSrc = posterImg ? posterImg.getAttribute('src') : '';
          if (!innerVideo && !posterSrc) return;
          addTile(makeVideoVisual(innerVideo || player, posterSrc), true, href, title);
          return;
        }
        if (m.tagName === 'VIDEO') {
          addTile(makeVideoVisual(m, m.getAttribute('poster') || ''), true, href, title);
        } else if (m.tagName === 'IMG') {
          addTile(makePhotoVisual(m.getAttribute('src') || '', m.getAttribute('alt') || title, title), false, href, title);
        }
      });
    });
    return counts;
  }
  function countLabel(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }
  function applyFeedFilters() {
    var feed = document.querySelector('[data-feed]');
    if (!feed) return;
    var params = new URLSearchParams(window.location.search);
    var q = (params.get('q') || '').trim();
    var mediaOnly = params.get('media') === '1';
    var searchInput = document.querySelector('#main-header .search-form input[name="q"]');
    if (searchInput && q) searchInput.value = q;
    if (!q && !mediaOnly) return;
    markActiveTab(feed, mediaOnly);
    var list = feed.querySelector('.tweets');
    var cards = Array.prototype.slice.call(feed.querySelectorAll('.tweets .tweet'));
    var needle = q.toLowerCase();
    var matched = [];
    cards.forEach(function (card) {
      var haystack = (card.getAttribute('data-search') || card.textContent || '').toLowerCase();
      var visual = card.getAttribute('data-has-photo') === 'true' || card.getAttribute('data-has-video') === 'true';
      var match = (!needle || haystack.indexOf(needle) !== -1) && (!mediaOnly || visual);
      card.hidden = !match;
      card.style.display = match ? '' : 'none';
      if (match) matched.push(card);
    });
    var shown = matched.length;
    var grid = document.getElementById('feed-media-grid');
    var counts = { photos: 0, videos: 0, total: 0 };
    if (mediaOnly && grid) {
      counts = buildMediaGrid(matched, grid);
      grid.hidden = counts.total === 0;
      if (list) list.hidden = true;
    } else {
      if (grid) { grid.hidden = true; grid.textContent = ''; }
      if (list) list.hidden = false;
    }
    var visible = mediaOnly ? counts.total : shown;
    var note = document.getElementById('feed-filter-note');
    if (note) {
      var summary;
      if (mediaOnly) {
        var parts = [];
        if (counts.photos) parts.push(countLabel(counts.photos, 'photo', 'photos'));
        if (counts.videos) parts.push(countLabel(counts.videos, 'video', 'videos'));
        summary = 'Showing ' + (parts.length ? parts.join(' and ') : '0 photos or videos') +
          ' from ' + shown + ' of ' + cards.length + ' posts';
        if (q) summary += ' \u00b7 matching search "' + q + '"';
        summary += '.';
      } else {
        summary = 'Showing ' + shown + ' of ' + cards.length + ' posts \u00b7 Filtered by search "' + q + '".';
      }
      note.hidden = false;
      note.textContent = '';
      var span = document.createElement('span');
      span.textContent = summary;
      var clear = document.createElement('a');
      clear.href = window.location.pathname;
      clear.textContent = 'Clear filters';
      note.appendChild(span);
      note.appendChild(clear);
    }
    var empty = document.getElementById('feed-empty');
    if (empty) empty.hidden = visible > 0;
    var emptyText = document.getElementById('feed-empty-text');
    if (emptyText) {
      emptyText.textContent = mediaOnly
        ? 'No photos or videos match your filters.'
        : 'No posts match your filters.';
    }
    var emptyState = feed.querySelector('.tweets .empty-state');
    if (emptyState) emptyState.style.display = shown > 0 ? 'none' : '';
  }
  ready(function () {
    markActiveNav();
    setupMobileSearch();
    applyFeedFilters();
  });
})();
