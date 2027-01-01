// Entry point bundled into assets/js/highlight.min.js by `npm run build:highlight`.
// Loads the common highlight.js language set plus the custom glang grammar.
const hljs = require("highlight.js/lib/common");
const glang = require("./glang.js");

hljs.registerLanguage("glang", glang);

module.exports = hljs;
