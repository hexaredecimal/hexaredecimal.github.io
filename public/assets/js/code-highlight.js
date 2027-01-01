(function () {
function highlightCodeBlocks() {
if (!window.hljs) return;
var blocks = document.querySelectorAll('\x70\x72\x65\x20\x63\x6F\x64\x65\x5B\x63\x6C\x61\x73\x73\x2A\x3D\x22\x6C\x61\x6E\x67\x75\x61\x67\x65\x2D\x22\x5D');
Array.prototype.forEach.call(blocks, function (block) {
if (block.dataset && block.dataset.highlighted) return;
var match = /(?:^|\s)language-([A-Za-z0-9_+#.-]+)/.exec(block.className || '');
if (!match) return;

if (!window.hljs.getLanguage(match[0x1])) return;
window.hljs.highlightElement(block);
});
}
if (document.readyState === '\x6C\x6F\x61\x64\x69\x6E\x67') {
document.addEventListener('\x44\x4F\x4D\x43\x6F\x6E\x74\x65\x6E\x74\x4C\x6F\x61\x64\x65\x64', highlightCodeBlocks);
} else {
highlightCodeBlocks();
}
})();
