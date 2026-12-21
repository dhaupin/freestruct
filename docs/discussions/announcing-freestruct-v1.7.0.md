---
version: 1.7.0
permalink: /discussions/announcing-freestruct-v1.7.0/
layout: default
title: "Announcing freestruct v1.7.0"
description: "freestruct v1.7.0 validates the site identity it reads through site-identity, so a url carrying credentials is fatal at load instead of published in every canonical and sitemap entry - plus the family's suite launcher in the docs header."
nav_order: 22
---

# freestruct v1.7.0

freestruct is a post-build SEO layer for static doc sites. v1.7.0 is about the identity file the engine reads when a tree has no engine config: what it accepts, and what it refuses.

```bash
npm i -D freestruct
```

## The identity is validated by the contract, not by this engine

`loadConfigAsync` reads `site.config.js` when there is no `docs/freestruct.config.yml`, and it used to check exactly two things: that a name and a URL were present. That is the check for a file that is missing, not for one that is wrong.

A `url` of `https://user:pass@e.test` passed it. So did `https://e.test/?a=1`, `https://e.test/#top` and `https://e.test/sub`. Every one of them is then joined into the canonical link, the `og:url` and the sitemap entry of every page the engine touches, which makes a credential a published fact rather than a formatting mistake.

The engine now runs `validateSite` from `site-identity` and refuses with the package's own sentences, so the shell, prestruct and this engine name one cause in one way instead of three. `site-identity` moves from devDependencies to dependencies at `1.0.1`, because it is imported at load time now - an `npm i` picks it up, nothing to cherry-pick.

Two behaviour changes follow, both deliberate:

- an identity whose `url` or `docs.host` carries credentials, a query, a fragment or a path is a **fatal config error at load**;
- an identity that declares an optional field (`description`, `author`) as an empty string is **refused** rather than tolerated. The contract says "a non-empty string when present", and an empty one is a declaration that says nothing.

A tree that only ever wrote real values sees no difference. If yours fails, the message names the field and the part to remove.

## The suite launcher in the docs header

The docs header now carries the family's suite launcher (#102): a `<details>` disclosure fed by the roster's `apps` list, with scoped styles in `docs/assets/apps-menu.css`. It works with scripting off, and it gives a reader who arrives on one product's docs a path to the others.

## A fixture that was asserting a shape no tree has

While wiring this, the identity leg in the battery failed: its fixture declared `author: { name, url }`. Every `site.config.js` in the family writes `author` as a string, and the contract has always said string, so the fixture had been passing by never being validated - the engine only checked for a name and a URL, and an object author is neither. It is corrected to a string, and a new leg proves the credential refusal happens at load rather than only inside the package's own tests.

The battery holds at 205 tests.
