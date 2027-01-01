(function () {
  function highlightCodeBlocks() {
    if (!window.hljs) return;
    var blocks = document.querySelectorAll('pre code[class*="language-"]');
    Array.prototype.forEach.call(blocks, function (block) {
      if (block.dataset && block.dataset.highlighted) return;
      var match = /(?:^|\s)language-([A-Za-z0-9_+#.-]+)/.exec(block.className || '');
      if (!match) return;
      // Leave unknown languages as plain code: no auto-detection, no warnings.
      if (!window.hljs.getLanguage(match[1])) return;
      window.hljs.highlightElement(block);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', highlightCodeBlocks);
  } else {
    highlightCodeBlocks();
  }
})();
