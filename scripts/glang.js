/*
Language: Glang
Description: Glang is a statically typed language with C++-style declarations and a Go backend.
Website: https://github.com/SolarisStudio/glang
Category: system
*/

function glang(hljs) {
  // Keyword list mirrors glang's lexer (glang/src/Lexer.cpp).
  const KEYWORDS = [
    "import", "struct", "union", "enum", "const", "static", "auto",
    "if", "else", "switch", "case", "default", "yield", "return",
    "while", "do", "for", "defer", "sizeof", "as", "type",
    "break", "continue"
  ];

  const TYPES = [
    "void", "bool", "char", "uchar", "short", "ushort",
    "int", "uint", "long", "ulong", "float", "double"
  ];

  const LITERALS = ["true", "false", "nullptr"];

  const RESERVED_NAMES = KEYWORDS.concat(TYPES, LITERALS).join("|");

  const ATTRIBUTE_NAMES = [
    "extern", "runtime", "link_name",
    "infix_operator", "prefix_operator", "postfix_operator",
    "assign_operator", "index_operator", "user_literal"
  ];

  const ATTRIBUTE_KEYS = [
    "kind", "header", "cflags", "cppflags", "pkg_config", "ldflags"
  ];

  const STRING = hljs.QUOTE_STRING_MODE;

  const CHARACTER = {
    className: "string",
    begin: /'(?:\\(?:x[0-9a-fA-F]+|[0-7]{1,3}|[^\n])|[^'\\\n])'/,
    relevance: 0
  };

  // Glang integers are decimal with optional `_` separators and floats are
  // `digits.digits`; there is no hex, binary, octal, or exponent notation.
  const NUMBER = {
    className: "number",
    begin: /\b\d[\d_]*(?:\.\d[\d_]*)?\b/,
    relevance: 0
  };

  // Tuple elements are accessed with `.0`, `.1`, ...; keep the dot with the
  // index so it does not look like a float or a stray operator.
  const TUPLE_INDEX = {
    className: "number",
    begin: /\.\d+\b/,
    relevance: 0
  };

  // [[extern, runtime(kind = Runtime::Golang), link_name("...")]]
  const ATTRIBUTE = {
    className: "meta",
    begin: /\[\[/,
    end: /\]\]/,
    relevance: 5,
    contains: [
      STRING,
      hljs.C_LINE_COMMENT_MODE,
      hljs.C_BLOCK_COMMENT_MODE,
      {
        className: "keyword",
        begin: new RegExp("\\b(?:" + ATTRIBUTE_NAMES.join("|") + ")\\b")
      },
      {
        className: "attr",
        begin: new RegExp("\\b(?:" + ATTRIBUTE_KEYS.join("|") + ")\\b(?=\\s*=)")
      },
      {
        match: [/\bRuntime\b/, /::/, /\b(?:Golang|CGO)\b/],
        scope: { 1: "type", 2: "punctuation", 3: "built_in" }
      },
      NUMBER
    ]
  };

  // import std.string; / import std.container.array;
  const IMPORT_PATH = {
    begin: [/\bimport\b/, /\s+/],
    beginScope: { 1: "keyword" },
    end: /[;\n]/,
    relevance: 0,
    contains: [
      {
        className: "built_in",
        begin: /\b[a-z_][A-Za-z0-9_]*\b/,
        relevance: 0
      },
      {
        className: "punctuation",
        begin: /\./,
        relevance: 0
      }
    ]
  };

  // Backtick-quoted operator names in declarations: Vector `+`(...)
  const OPERATOR_NAME = {
    className: "title.function",
    begin: /`[^`\n]+`/,
    relevance: 0
  };

  // std::string, std::any, std::symbol, std::Array, std::List, ...
  const STD_TYPE = {
    match: [/\bstd\b/, /::/, /\b(?:[A-Z][A-Za-z0-9_]*|string|any|symbol)\b/],
    scope: { 1: "built_in", 2: "punctuation", 3: "type" }
  };

  // Namespace-qualified free function calls: std::println(...), path::join(...),
  // low::asm<int>(...) -- generic arguments are allowed before the call.
  const NAMESPACE_CALL = {
    match: [
      /\b[a-z_][A-Za-z0-9_]*\b/,
      /::/,
      /\b[a-z_][A-Za-z0-9_]*\b(?=\s*(?:<[^<>\n]*>)?\s*\()/
    ],
    scope: { 1: "built_in", 2: "punctuation", 3: "title.function" },
    relevance: 0
  };

  // Associated function calls: Counter::new(...)
  const ASSOCIATED_CALL = {
    match: [
      /\b[A-Z][A-Za-z0-9_]*\b/,
      /::/,
      /\b[a-z_][A-Za-z0-9_]*\b(?=\s*(?:<[^<>\n]*>)?\s*\()/
    ],
    scope: { 1: "type", 2: "punctuation", 3: "title.function" },
    relevance: 0
  };

  // Enum members and associated values: Name::A, Runtime::Golang
  const SCOPED_MEMBER = {
    match: [
      /\b[A-Z][A-Za-z0-9_]*\b/,
      /::/,
      /\b[A-Z][A-Za-z0-9_]*\b/
    ],
    scope: { 1: "type", 2: "punctuation", 3: "built_in" },
    relevance: 0
  };

  // Leading namespace segments, including chains like std::fs::path::join(...)
  const NAMESPACE = {
    match: [/\b[a-z_][A-Za-z0-9_]*\b/, /::/],
    scope: { 1: "built_in", 2: "punctuation" },
    relevance: 0
  };

  // PascalCase identifiers are types: Point, Counter, Value, T
  const TYPE_NAME = {
    className: "type",
    begin: /\b[A-Z][A-Za-z0-9_]*\b/,
    relevance: 0
  };

  // Free function calls and declarations: main(...), increment(...), assert(...)
  const FUNCTION_CALL = {
    className: "title.function",
    begin: new RegExp(
      "\\b(?!(?:" + RESERVED_NAMES + ")\\b)[A-Za-z_][A-Za-z0-9_]*(?=\\s*\\()"
    ),
    relevance: 0
  };

  // Scope resolution that was not part of a qualified name above, such as the
  // `::new` after generic arguments in `std::Array<int, 3>::new()`.
  const SCOPE_OPERATOR = {
    className: "punctuation",
    begin: /::/,
    relevance: 0
  };

  const OPERATOR = {
    className: "operator",
    begin: /=>|->|\.\.\.|\.\.|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=|>>=|&&|\|\||<<|>>|\+\+|--|[+\-*/%&|^~!<>=?:.]/,
    relevance: 0
  };

  const PUNCTUATION = {
    className: "punctuation",
    begin: /[{}()[\];,]/,
    relevance: 0
  };

  return {
    name: "Glang",
    aliases: ["g"],
    keywords: {
      $pattern: /[A-Za-z_][A-Za-z0-9_]*/,
      keyword: KEYWORDS,
      type: TYPES,
      literal: LITERALS
    },
    contains: [
      hljs.C_LINE_COMMENT_MODE,
      hljs.C_BLOCK_COMMENT_MODE,
      ATTRIBUTE,
      IMPORT_PATH,
      STRING,
      CHARACTER,
      OPERATOR_NAME,
      NUMBER,
      TUPLE_INDEX,
      STD_TYPE,
      NAMESPACE_CALL,
      ASSOCIATED_CALL,
      SCOPED_MEMBER,
      NAMESPACE,
      TYPE_NAME,
      FUNCTION_CALL,
      SCOPE_OPERATOR,
      OPERATOR,
      PUNCTUATION
    ]
  };
}

module.exports = glang;
