(function () {
function ready(fn) {
if (document.readyState === '\x6C\x6F\x61\x64\x69\x6E\x67') document.addEventListener('\x44\x4F\x4D\x43\x6F\x6E\x74\x65\x6E\x74\x4C\x6F\x61\x64\x65\x64', fn);
else fn();
}
function normalizePath(path) {
var p = (path || '').replace(/\/index\.html$/, '\x2F').replace(/\/+$/, '');
return p === '' ? '\x2F' : p;
}
function markActiveNav() {
var here = normalizePath(window.location.pathname);
var links = document.querySelectorAll('\x23\x6D\x61\x69\x6E\x2D\x68\x65\x61\x64\x65\x72\x20\x6E\x61\x76\x20\x61\x2C\x20\x2E\x6D\x6F\x62\x69\x6C\x65\x2D\x74\x61\x62\x62\x61\x72\x20\x61');
Array.prototype.forEach.call(links, function (a) {
var href = a.getAttribute('\x68\x72\x65\x66');
if (!href) return;
try {
var url = new URL(href, window.location.href);
if (normalizePath(url.pathname) === here) {
a.classList.add('\x69\x73\x2D\x61\x63\x74\x69\x76\x65');
a.setAttribute('\x61\x72\x69\x61\x2D\x63\x75\x72\x72\x65\x6E\x74', '\x70\x61\x67\x65');
}
} catch (err) {   }
});
}
function setupMobileSearch() {
var button = document.querySelector('\x2E\x6D\x6F\x62\x69\x6C\x65\x2D\x74\x61\x62\x62\x61\x72\x20\x2E\x74\x61\x62\x62\x61\x72\x2D\x73\x65\x61\x72\x63\x68');
var input = document.querySelector('\x23\x6D\x61\x69\x6E\x2D\x68\x65\x61\x64\x65\x72\x20\x2E\x73\x65\x61\x72\x63\x68\x2D\x66\x6F\x72\x6D\x20\x69\x6E\x70\x75\x74\x5B\x6E\x61\x6D\x65\x3D\x22\x71\x22\x5D');
if (!button || !input) return;
var cancel = document.querySelector('\x23\x6D\x61\x69\x6E\x2D\x68\x65\x61\x64\x65\x72\x20\x2E\x73\x65\x61\x72\x63\x68\x2D\x63\x61\x6E\x63\x65\x6C');
var params = new URLSearchParams(window.location.search);
function openSearch(selectText) {
document.body.classList.add('\x69\x73\x2D\x73\x65\x61\x72\x63\x68\x69\x6E\x67');
if (selectText) {
input.focus();
input.select();
}
}
function closeSearch() {
document.body.classList.remove('\x69\x73\x2D\x73\x65\x61\x72\x63\x68\x69\x6E\x67');
input.blur();
}
function cancelSearch() {
if (params.get('\x71') !== null) {
var url = new URL(window.location.href);
url.searchParams.delete('\x71');
window.location.href = url.pathname + (url.search || '') + url.hash;
return;
}
input.value = '';
closeSearch();
}
if (params.get('\x71')) openSearch(false);
button.addEventListener('\x63\x6C\x69\x63\x6B', function () {
window.scrollTo({ top: 0x0, behavior: '\x73\x6D\x6F\x6F\x74\x68' });
if (document.body.classList.contains('\x69\x73\x2D\x73\x65\x61\x72\x63\x68\x69\x6E\x67')) {
input.focus();
input.select();
} else {
openSearch(true);
}
});
if (cancel) cancel.addEventListener('\x63\x6C\x69\x63\x6B', cancelSearch);
input.addEventListener('\x6B\x65\x79\x64\x6F\x77\x6E', function (ev) {
if (ev.key === '\x45\x73\x63\x61\x70\x65') cancelSearch();
});
}
function isMediaTab(link) {
var href = link.getAttribute('\x68\x72\x65\x66') || '';
return /[?&]media=1(?:&|$)/.test(href);
}
function markActiveTab(feed, mediaOnly) {
var tabs = Array.prototype.slice.call(feed.querySelectorAll('\x2E\x74\x69\x6D\x65\x6C\x69\x6E\x65\x2D\x74\x61\x62\x73\x20\x61'));
var postsTab = null;
for (var i = 0x0; i < tabs.length; i += 0x1) {
if (!isMediaTab(tabs[i])) { postsTab = tabs[i]; break; }
}
tabs.forEach(function (a) {
var mediaTab = isMediaTab(a);
var active = mediaTab ? mediaOnly : (!mediaOnly && a === postsTab);
a.classList.toggle('\x61\x63\x74\x69\x76\x65', active);
if (active) a.setAttribute('\x61\x72\x69\x61\x2D\x63\x75\x72\x72\x65\x6E\x74', '\x70\x61\x67\x65');
else a.removeAttribute('\x61\x72\x69\x61\x2D\x63\x75\x72\x72\x65\x6E\x74');
});
}
function buildMediaGrid(cards, grid) {
grid.textContent = '';
var counts = { photos: 0x0, videos: 0x0, total: 0x0 };
function addTile(visual, isVideo, href, title) {
var tile = document.createElement('\x61');
tile.className = '\x6D\x65\x64\x69\x61\x2D\x74\x69\x6C\x65\x20' + (isVideo ? '\x69\x73\x2D\x76\x69\x64\x65\x6F' : '\x69\x73\x2D\x70\x68\x6F\x74\x6F');
tile.href = href;
tile.title = title;
tile.setAttribute('\x61\x72\x69\x61\x2D\x6C\x61\x62\x65\x6C', (isVideo ? '\x56\x69\x64\x65\x6F' : '\x50\x68\x6F\x74\x6F') + '\x20\x66\x72\x6F\x6D\x20\x22' + title + '\x22\x20\u2014\x20\x72\x65\x61\x64\x20\x61\x72\x74\x69\x63\x6C\x65');
tile.appendChild(visual);
if (isVideo) {
var play = document.createElement('\x73\x70\x61\x6E');
play.className = '\x6D\x65\x64\x69\x61\x2D\x70\x6C\x61\x79';
play.setAttribute('\x61\x72\x69\x61\x2D\x68\x69\x64\x64\x65\x6E', '\x74\x72\x75\x65');
tile.appendChild(play);
counts.videos += 0x1;
} else {
counts.photos += 0x1;
}
var label = document.createElement('\x73\x70\x61\x6E');
label.className = '\x6D\x65\x64\x69\x61\x2D\x74\x69\x6C\x65\x2D\x6C\x61\x62\x65\x6C';
label.textContent = title;
tile.appendChild(label);
grid.appendChild(tile);
counts.total += 0x1;
}
function makePhotoVisual(src, alt, title) {
var img = document.createElement('\x69\x6D\x67');
img.setAttribute('\x73\x72\x63', src || '');
img.setAttribute('\x61\x6C\x74', alt || title);
img.setAttribute('\x6C\x6F\x61\x64\x69\x6E\x67', '\x6C\x61\x7A\x79');
img.setAttribute('\x64\x65\x63\x6F\x64\x69\x6E\x67', '\x61\x73\x79\x6E\x63');
return img;
}
function makeVideoVisual(media, posterSrc) {
if (posterSrc) {
return makePhotoVisual(posterSrc, '', '');
}
var visual = document.createElement('\x76\x69\x64\x65\x6F');
visual.muted = true;
visual.setAttribute('\x6D\x75\x74\x65\x64', '');
visual.setAttribute('\x70\x6C\x61\x79\x73\x69\x6E\x6C\x69\x6E\x65', '');
visual.setAttribute('\x70\x72\x65\x6C\x6F\x61\x64', '\x61\x75\x74\x6F');
visual.setAttribute('\x74\x61\x62\x69\x6E\x64\x65\x78', '\x2D\x31');
visual.setAttribute('\x61\x72\x69\x61\x2D\x68\x69\x64\x64\x65\x6E', '\x74\x72\x75\x65');
var src = media.getAttribute('\x73\x72\x63');
if (src) visual.setAttribute('\x73\x72\x63', src);
var poster = media.getAttribute('\x70\x6F\x73\x74\x65\x72');
if (poster) visual.setAttribute('\x70\x6F\x73\x74\x65\x72', poster);
Array.prototype.forEach.call(media.querySelectorAll('\x73\x6F\x75\x72\x63\x65'), function (s) {
visual.appendChild(s.cloneNode(true));
});
return visual;
}
cards.forEach(function (card) {
var link = card.querySelector('\x2E\x74\x77\x65\x65\x74\x2D\x74\x69\x74\x6C\x65\x20\x61') || card.querySelector('\x2E\x61\x63\x74\x69\x6F\x6E\x2D\x72\x65\x61\x64');
var href = link ? link.getAttribute('\x68\x72\x65\x66') : '';
var titleEl = card.querySelector('\x2E\x74\x77\x65\x65\x74\x2D\x74\x69\x74\x6C\x65');
var title = titleEl ? titleEl.textContent.replace(/\s+/g, '\x20').trim() : '\x50\x6F\x73\x74';
var seenPlayers = [];
var media = card.querySelectorAll('\x2E\x74\x77\x65\x65\x74\x2D\x6D\x65\x64\x69\x61\x20\x5B\x64\x61\x74\x61\x2D\x6D\x65\x64\x69\x61\x2D\x70\x6C\x61\x79\x65\x72\x5D\x2C\x20\x2E\x74\x77\x65\x65\x74\x2D\x6D\x65\x64\x69\x61\x20\x69\x6D\x67\x2C\x20\x2E\x74\x77\x65\x65\x74\x2D\x6D\x65\x64\x69\x61\x20\x76\x69\x64\x65\x6F');
Array.prototype.forEach.call(media, function (m) {
var player = null;
if (m.hasAttribute && m.hasAttribute('\x64\x61\x74\x61\x2D\x6D\x65\x64\x69\x61\x2D\x70\x6C\x61\x79\x65\x72')) {
player = m;
} else if (m.closest) {
player = m.closest('\x5B\x64\x61\x74\x61\x2D\x6D\x65\x64\x69\x61\x2D\x70\x6C\x61\x79\x65\x72\x5D');
}
if (player) {
if (m !== player) return;
if (seenPlayers.indexOf(player) !== -0x1) return;
seenPlayers.push(player);
if (player.getAttribute('\x64\x61\x74\x61\x2D\x6B\x69\x6E\x64') !== '\x76\x69\x64\x65\x6F') return;
var innerVideo = player.querySelector('\x76\x69\x64\x65\x6F');
var posterImg = player.querySelector('\x2E\x6D\x70\x2D\x70\x6F\x73\x74\x65\x72');
var posterSrc = posterImg ? posterImg.getAttribute('\x73\x72\x63') : '';
if (!innerVideo && !posterSrc) return;
addTile(makeVideoVisual(innerVideo || player, posterSrc), true, href, title);
return;
}
if (m.tagName === '\x56\x49\x44\x45\x4F') {
addTile(makeVideoVisual(m, m.getAttribute('\x70\x6F\x73\x74\x65\x72') || ''), true, href, title);
} else if (m.tagName === '\x49\x4D\x47') {
addTile(makePhotoVisual(m.getAttribute('\x73\x72\x63') || '', m.getAttribute('\x61\x6C\x74') || title, title), false, href, title);
}
});
});
return counts;
}
function countLabel(n, one, many) {
return n + '\x20' + (n === 0x1 ? one : many);
}
function applyFeedFilters() {
var feed = document.querySelector('\x5B\x64\x61\x74\x61\x2D\x66\x65\x65\x64\x5D');
if (!feed) return;
var params = new URLSearchParams(window.location.search);
var q = (params.get('\x71') || '').trim();
var mediaOnly = params.get('\x6D\x65\x64\x69\x61') === '\x31';
var searchInput = document.querySelector('\x23\x6D\x61\x69\x6E\x2D\x68\x65\x61\x64\x65\x72\x20\x2E\x73\x65\x61\x72\x63\x68\x2D\x66\x6F\x72\x6D\x20\x69\x6E\x70\x75\x74\x5B\x6E\x61\x6D\x65\x3D\x22\x71\x22\x5D');
if (searchInput && q) searchInput.value = q;
if (!q && !mediaOnly) return;
markActiveTab(feed, mediaOnly);
var list = feed.querySelector('\x2E\x74\x77\x65\x65\x74\x73');
var cards = Array.prototype.slice.call(feed.querySelectorAll('\x2E\x74\x77\x65\x65\x74\x73\x20\x2E\x74\x77\x65\x65\x74'));
var needle = q.toLowerCase();
var matched = [];
cards.forEach(function (card) {
var haystack = (card.getAttribute('\x64\x61\x74\x61\x2D\x73\x65\x61\x72\x63\x68') || card.textContent || '').toLowerCase();
var visual = card.getAttribute('\x64\x61\x74\x61\x2D\x68\x61\x73\x2D\x70\x68\x6F\x74\x6F') === '\x74\x72\x75\x65' || card.getAttribute('\x64\x61\x74\x61\x2D\x68\x61\x73\x2D\x76\x69\x64\x65\x6F') === '\x74\x72\x75\x65';
var match = (!needle || haystack.indexOf(needle) !== -0x1) && (!mediaOnly || visual);
card.hidden = !match;
card.style.display = match ? '' : '\x6E\x6F\x6E\x65';
if (match) matched.push(card);
});
var shown = matched.length;
var grid = document.getElementById('\x66\x65\x65\x64\x2D\x6D\x65\x64\x69\x61\x2D\x67\x72\x69\x64');
var counts = { photos: 0x0, videos: 0x0, total: 0x0 };
if (mediaOnly && grid) {
counts = buildMediaGrid(matched, grid);
grid.hidden = counts.total === 0x0;
if (list) list.hidden = true;
} else {
if (grid) { grid.hidden = true; grid.textContent = ''; }
if (list) list.hidden = false;
}
var visible = mediaOnly ? counts.total : shown;
var note = document.getElementById('\x66\x65\x65\x64\x2D\x66\x69\x6C\x74\x65\x72\x2D\x6E\x6F\x74\x65');
if (note) {
var summary;
if (mediaOnly) {
var parts = [];
if (counts.photos) parts.push(countLabel(counts.photos, '\x70\x68\x6F\x74\x6F', '\x70\x68\x6F\x74\x6F\x73'));
if (counts.videos) parts.push(countLabel(counts.videos, '\x76\x69\x64\x65\x6F', '\x76\x69\x64\x65\x6F\x73'));
summary = '\x53\x68\x6F\x77\x69\x6E\x67\x20' + (parts.length ? parts.join('\x20\x61\x6E\x64\x20') : '\x30\x20\x70\x68\x6F\x74\x6F\x73\x20\x6F\x72\x20\x76\x69\x64\x65\x6F\x73') +
'\x20\x66\x72\x6F\x6D\x20' + shown + '\x20\x6F\x66\x20' + cards.length + '\x20\x70\x6F\x73\x74\x73';
if (q) summary += '\x20\u00b7\x20\x6D\x61\x74\x63\x68\x69\x6E\x67\x20\x73\x65\x61\x72\x63\x68\x20\x22' + q + '\x22';
summary += '\x2E';
} else {
summary = '\x53\x68\x6F\x77\x69\x6E\x67\x20' + shown + '\x20\x6F\x66\x20' + cards.length + '\x20\x70\x6F\x73\x74\x73\x20\u00b7\x20\x46\x69\x6C\x74\x65\x72\x65\x64\x20\x62\x79\x20\x73\x65\x61\x72\x63\x68\x20\x22' + q + '\x22\x2E';
}
note.hidden = false;
note.textContent = '';
var span = document.createElement('\x73\x70\x61\x6E');
span.textContent = summary;
var clear = document.createElement('\x61');
clear.href = window.location.pathname;
clear.textContent = '\x43\x6C\x65\x61\x72\x20\x66\x69\x6C\x74\x65\x72\x73';
note.appendChild(span);
note.appendChild(clear);
}
var empty = document.getElementById('\x66\x65\x65\x64\x2D\x65\x6D\x70\x74\x79');
if (empty) empty.hidden = visible > 0x0;
var emptyText = document.getElementById('\x66\x65\x65\x64\x2D\x65\x6D\x70\x74\x79\x2D\x74\x65\x78\x74');
if (emptyText) {
emptyText.textContent = mediaOnly
? '\x4E\x6F\x20\x70\x68\x6F\x74\x6F\x73\x20\x6F\x72\x20\x76\x69\x64\x65\x6F\x73\x20\x6D\x61\x74\x63\x68\x20\x79\x6F\x75\x72\x20\x66\x69\x6C\x74\x65\x72\x73\x2E'
: '\x4E\x6F\x20\x70\x6F\x73\x74\x73\x20\x6D\x61\x74\x63\x68\x20\x79\x6F\x75\x72\x20\x66\x69\x6C\x74\x65\x72\x73\x2E';
}
var emptyState = feed.querySelector('\x2E\x74\x77\x65\x65\x74\x73\x20\x2E\x65\x6D\x70\x74\x79\x2D\x73\x74\x61\x74\x65');
if (emptyState) emptyState.style.display = shown > 0x0 ? '\x6E\x6F\x6E\x65' : '';
}
ready(function () {
markActiveNav();
setupMobileSearch();
applyFeedFilters();
});
})();
