---
version: 1.5.0
permalink: /discussions/announcing-freestruct-v1.5.0/
layout: default
title: "Announcing freestruct v1.5.0"
description: The v1.5.0 Discussions release post, per the Creadev family release-post convention
---

# freestruct v1.5.0

freestruct is a post-build SEO layer for static doc sites. v1.5.0 is the correctness round: the audit now grades a site instead of grading one page at a time, a `site.url` carrying a query or fragment can no longer swallow every appended slug, and the npm parity gate that claimed to prove the package is discoverable proved nothing until now. The fixture battery holds at 201. This post ships with the v1.5.0 tag:

```bash
npm i -D freestruct
```

## One thing to check before you update

**A `site.url` carrying a query or fragment corrupted every canonical.** `canonicalBase` was `config.site.url.replace(/\/$/, '')`, so `https://e.test/?x=1` joined with `/about` produced `https://e.test/?x=1/about` - which resolves to the HOME page with a junk query, not to `/about`. Every canonical, sitemap `<loc>`, feed link and hreflang on such a site claimed the same URL, so the site could not rank even though every page had a distinct head.

The join now parses the URL, clears `search` and `hash`, and keeps the path, so a subdirectory install (`https://e.test/sub/`) still resolves to `https://e.test/sub/about` - a bare-origin fix would have broken those deploys, which is why the path survives. `collectConfigDiagnostics` warns when `site.url` carries the shape, because a config that "works" here is a config whose whole site shares one canonical. A well-formed `site.url` needs no config change, and no new refusal was added.

## The audit now grades the site, not one page at a time

Every class the audit owned was a property of a single baked head, so the failures that only exist BETWEEN pages were invisible. Measured before the fix: a fixture with three pages sharing a `<title>`, a sitemap `<loc>` pointing at a page that was never baked, and a noindex page listed in the sitemap produced **0 failures**. The site could not rank and the audit called it clean.

Four site-level checks now ride the same report. A duplicate `<title>` across pages is a FAIL, because Google picks one and suppresses the rest - a page that cannot be shown is a lost page. A canonical claimed by more than one page is a FAIL, because two URLs asserting one identity means one gets deindexed. A duplicate meta description is a WARN, not a FAIL: Google rewrites snippets from page content and applies no suppression penalty, so failing it would claim a harm that does not exist. Every sitemap `<loc>` must resolve to a page this build baked or it FAILs, since a `<loc>` with no file behind it is a 404 we invited - `basePath` is honoured and the `<loc>` text is entity-decoded first. A noindex page listed in the sitemap warns, because the sitemap says "index this" and the page says "do not". Six fixtures prove each one bites.

## The npm parity gate had teeth, and it was biting nothing

The gate claimed to prove every surface advertises the package on npm, but it asked only whether *any* of several surfaces carried a link. A footer rewrite or a rebrand sweep that drops the link from the docs layout left the test green, because a nav file still had one. Measured, not assumed: deleting the npm link from the docs layout and rerunning the old gate gave 3 pass, 0 fail.

It is now one predicate over an explicit list of required surfaces, so each named surface is checked on its own, and it resolves all three lawful link shapes to their real source of truth. A templated link is only accepted while the value it interpolates names the package. Two mutation tests prove it bites: a stripped surface is refused, and a link naming another package is refused.

## Quality layer

Battery 198 -> 201. The docs audit, template sync lockstep, the tarball e2e, the crashtest pack selftest, and a live docs deploy that dogfoods freestruct against its own freshly built site all run on every push and pull request. A genuine engine run still audits 0 failures.

## Links

- Repo and docs: https://github.com/dhaupin/freestruct / https://freestruct.creadev.org
- Config reference: https://freestruct.creadev.org/guides/freestruct-config
- CLI reference: https://freestruct.creadev.org/guides/cli
- Changelog: https://github.com/dhaupin/freestruct/blob/main/CHANGELOG.md
- Issues: https://github.com/dhaupin/freestruct/issues
