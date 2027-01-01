---
title: "Tagged unions in Glang: errors without the friction"
slug: "tagged-unions-in-glang"
kind: "post"
status: "publish"
date: "2026-12-26"
author: "Gama Sibusiso"
category: "Articles"
tags: "glang,tagged-unions,error-handling"
excerpt: "Glang treats failure as a value: tagged unions let a function return either a result or the reason it failed, and matching on it keeps both paths in view. Here is how unions, std::Result and std::Option fit together."
layout: "post"
---

Every language has a story about failure. Some throw exceptions and hope someone up the stack remembers to catch them. Some return error codes and hope the caller remembers to check. Glang takes a third route: errors are values, and values have a shape the type system can describe. The feature that makes this work is the tagged union.

## One type, several shapes

A tagged union is a type that holds exactly one of a fixed list of alternatives, plus a hidden tag that says which one is active. In Glang you declare one with `union` and list the alternatives as types:

```glang
import std.print;
import std.string;

struct Text {
    std::string body;
}

struct Number {
    int value;
}

union Value { Text, Number };

std::string describe(Value value) =>
    switch (value) {
        case Text text -> text.body
        case Number number -> std::format("number {}", number.value)
    };
```

There is no base class or inheritance hierarchy to design, and no nullable pointer to inspect. A `Value` is either a `Text` or a `Number`; the initializer picks the variant (`Value v = Text{body: "hi"};`), and `switch` is how you take it apart. Each case can bind the active payload, so the data you need arrives together with the branch that knows how to use it: `case Text text -> text.body`. Because `switch` and `if` are expressions in Glang, the whole match produces the result directly instead of filling in a temporary variable.

## The standard library is built on unions

This is not a corner of the language reserved for user code. `std::Result<T>` — the type behind file operations, parsers, codecs and most of the fallible standard library — is itself a tagged union. Stripped down to its types, its definition in `std/result.g` looks like this:

```glang
struct std::Ok<T> {
    T value;
}

struct std::Err {
    std::string message;
}

union std::Result<T> { std::Ok<T>, std::Err };
```

`std::Option<T>` is the same idea for values that may be absent, built from `std::Some<T>` and `std::None`. The filesystem helpers in `std::fs` return `std::Result<T>` rather than panicking: `read_file` gives you `std::Result<std::string>`, `write_file` gives you `std::Result<bool>`, and so on. Hash map indexing returns a `(value, found)` tuple, and container methods such as `List::pop` return an `Option`.

Because `Result` is an ordinary union, everything you know about unions applies. You can `switch` on it directly and bind `std::Ok<T>` or `std::Err`, and the standard library has already written the common matches for you: `is_ok`, `is_error`, `unwrap`, `unwrap_or`, `unwrap_or_else`, `unwrap_error`, `map`, `map_err`, `and_then`, `or_else` and their siblings. Each helper is written once in `std/result.g`, many of them as small matches over the union, so callers do not have to repeat them.

## Failure with context

Here is a small example: parsing a network port from a string. The failure path is not an afterthought or a panic; it is part of the return type.

```glang
import std.convert;
import std.print;
import std.result;
import std.string;

std::Result<int> parse_port(std::string raw) {
    std::Result<int> parsed = std::convert::parse_int(raw);
    if (is_error(parsed)) {
        return err<int>("port must be a number: " + raw);
    }
    int port = unwrap(parsed);
    if (port < 1 || port > 65535) {
        return err<int>(std::format("port out of range: {}", port));
    }
    return ok(port);
}
```

At the call site, a `switch` expression spells out both outcomes in one place:

```glang
std::Result<int> port = parse_port("8080");
std::string label = switch (port) {
    case std::Ok<int> value -> std::format("listening on {}", value.value)
    case std::Err failure -> std::format("bad config: {}", failure.message)
};
```

Compare that with exceptions, where the type of `parse_port` says nothing about failure, the error path is invisible where the function is called, and a forgotten `try` turns into a crash. Compare it with error codes, where the happy path disappears under status checks and the error detail ends up in an out parameter or a global. With `std::Result<int>` the signature says "an `int`, or an error message", and the match keeps both branches together.

> A `Result` is not a promise that nothing goes wrong. It is a promise that the caller can see what went wrong without hunting for it.

## When a string is not enough

`std::Err` carries a human-readable message, which covers most programs. Sometimes a caller needs to react differently depending on what failed, though, and that is where the real payoff of tagged unions shows up. A union can carry whatever payload each failure needs:

```glang
struct Port {
    int number;
}

struct MissingKey {
    std::string key;
}

struct BadNumber {
    std::string key;
    std::string raw;
}

struct OutOfRange {
    std::string key;
    int value;
}

union PortOutcome { Port, MissingKey, BadNumber, OutOfRange };
```

A loader function returns `PortOutcome` and constructs whichever variant matches the situation:

```glang
PortOutcome load_port(std::string key, std::string raw) {
    if (raw.length == 0) {
        return MissingKey{key: key};
    }
    std::Result<int> parsed = std::convert::parse_int(raw);
    if (is_error(parsed)) {
        return BadNumber{key: key, raw: raw};
    }
    int number = unwrap(parsed);
    if (number < 1 || number > 65535) {
        return OutOfRange{key: key, value: number};
    }
    return Port{number: number};
}
```

Formatting the outcome is then one match. Every branch has the fields it needs, with no casts, no sentinel values, and no picking details back out of a string:

```glang
PortOutcome outcome = load_port("port", "70000");
std::string message = switch (outcome) {
    case Port port -> std::format("port = {}", port.number)
    case MissingKey missing -> std::format("{} is missing", missing.key)
    case BadNumber bad -> std::format("{}: '{}' is not a number", bad.key, bad.raw)
    case OutOfRange range -> std::format("{}: {} is outside 1-65535", range.key, range.value)
};
```

Invalid states are hard to build by accident: a successful `PortOutcome` carries a `number`, a `BadNumber` carries the key and the offending text, and nothing can be a `Port` and a failure at the same time. Adding a new failure mode means adding a struct and an alternative; every place that formats or reacts to the outcome is a single `switch` to update. One caveat worth knowing: Glang does not currently require a union `switch` to cover every alternative, so it is worth listing one case per variant (or an explicit `default`) rather than trusting a catch-all.

## Composing instead of unwrapping

Writing a full `switch` every time would become repetitive, which is its own friction. The helpers on `std::Result` keep common moves to one line because they are ordinary functions over the union: `map` transforms the success value, `map_err` rewrites the error message, `and_then` chains another fallible step, and `unwrap_or` / `unwrap_or_else` supply a fallback. Glang's UFCS (uniform function call syntax) also lets a free function be called with dot syntax, so the helpers read left to right:

```glang
int double_port(int port) => port * 2;

std::string label_error(std::string message) => "config: " + message;

std::Result<int> ensure_reserved(int port) {
    if (port < 1024) {
        return err<int>(std::format("port {} is privileged", port));
    }
    return ok(port);
}

std::Result<int> service_port(std::string raw) =>
    parse_port(raw).and_then(ensure_reserved);
```

With those pieces in place, callers can stay concise without losing the error path:

```glang
int chosen = parse_port("8080").map(double_port).unwrap_or(8080);
std::string problem = parse_port("oops").map_err(label_error).unwrap_error();
```

The calls read like a pipeline, but nothing is hidden: `unwrap_or` acknowledges that an error is possible and chooses a default, `unwrap_error` asks for the failure on purpose, and `unwrap` is the one that panics when it meets an error. When a function needs different handling for different failures, it drops down to a `switch` on the union and gets the typed payload back.

## Why it feels lighter

Tagged unions reduce the friction of error handling in a few ways that compound:

- **Failure is visible in the type.** A function returning `std::Result<int>` cannot be mistaken for one that always succeeds, and nothing is thrown behind your back.
- **Both paths live side by side.** A `switch` puts success and failure in the same expression, while helpers built on the same union keep short cases short.
- **Errors keep their structure.** Instead of flattening everything into a message or an integer, each variant carries exactly the data the handler needs. You only reach for strings when a message is all you want.
- **One mechanism covers absence and failure.** `std::Option<T>`, `std::Result<T>`, filesystem calls, container lookups and custom domain outcomes all speak the same language, so there is no second error system to learn.
- **Nothing is magic.** A union is a tag plus a payload, and matching is ordinary dispatch. It compiles to straightforward Go, which makes the error path easy to step through and reason about.

Error handling gets a reputation for being noisy because most languages make you choose between invisible control flow and piles of boilerplate. Tagged unions sit in the middle: failure is an ordinary value with a shape, it can carry just enough context, and matching on it is an expression rather than a chore. In Glang that idea is not a library convention bolted onto the side; it is the shape of the standard library itself. The next time a function can fail, start with `std::Result<T>`. When a string is not enough, write a union. And when you match on it, list every possibility: each one will already have exactly the data it needs.
