# Changelog

All notable changes to freestruct will be documented here.

## [Unreleased]

## [1.7.0] - 2026-12-21

### Changed (2026-12-21): the engine validates the identity through `site-identity` (#376)

`loadConfigAsync` used to hand-check the identity it read (`if (!config.site.url || !config.site.name)`), which caught a missing field and nothing else - a `url` of `https://u:p@e.test` loaded cleanly and was then joined into every canonical, `og:url` and sitemap entry the engine writes. It now runs `validateSite` from `site-identity` and refuses with the package's own sentences, so the shell, prestruct and this engine name one cause in one way. `site-identity` moves from devDependencies to dependencies (it is imported at load time now), pinned `1.0.1`.

Two behaviour changes follow, both deliberate: an identity whose `url` or `docs.host` carries credentials, a query, a fragment or a path is a fatal config error at load, and an identity that declares an optional field (`description`, `author`) as an empty string is refused instead of tolerated. A tree that only ever wrote real values sees no difference. The battery's identity fixture had been asserting an `author` object (`{ name, url }`), a shape no tree in the family uses - corrected to the string the contract requires - and a new leg proves the credential refusal happens at load, not only in a test of the package.

### Added (2026-12-20): the suite launcher in the docs header (#102)

The docs were a dead end: a reader who landed on them had no path to the sibling products, and the family's crosslink mesh only works where every site carries the same list from the same source. The header now carries the launcher the other family sites carry - a 3x3 grid button, left of the search trigger, that opens the suite's product list.

- **`docs/_includes/apps-menu.html`** is the coreforge include verbatim: a native `<details>` disclosure, so it opens with Enter/Space and no JavaScript, and survives a static build.
- **`docs/_config.yml` gains `apps:`** - 21 entries transcribed from the family roster (railyard `packs/public/family/members/*.json`, rendered by `govstruct render apps`, manifest `sha256:3efaa43f...`), with a comment saying re-render rather than hand-type. An empty list renders nothing.
- **`docs/assets/apps-menu.css`** rides the theme tokens for every colour (`--surface`, `--line`, `--ink`, `--ink-soft`, `--accent`, `--raised`). Spacing and radii follow this layout's own idiom: the shell's `--space-*` / `--radius-*` scale is not in this theme, and adding it for one component would be a second palette.
- **Escape and click-outside close it.** A `<details>` gives away neither, and the two listeners live with the existing search-modal keydown handler.
- Cherry-pickers must act: the layout renders the include as the first child of `.header-right`, so a fork of `default.html` needs that line and the four scoping rules that make the toggle read as a header button.

### Added (2026-12-20): the site identity is one file, and the battery refuses drift

- **`site.config.js` is the declaration; `site-identity` (exact devDependency) is the contract.** The name, url, description, author, repo and docs mount of this site now live in one place instead of being restated in `docs/_config.yml` and `docs/freestruct.config.yml`.
- **`test/site-identity.test.cjs` is the drift leg.** It holds the declaration to the published contract, then reads the two files the docs lane actually serves: the engine config's `site:` block must carry the identity's name, url and description, and `_config.yml`'s `title` plus `url` + `baseurl` must resolve to the mount the identity declares. Both files are hand-kept, so nothing else noticed when one moved.
- **The docs meta description is deliberately not compared.** `_config.yml`'s description is sized for the docs pages' meta window; the identity's is the site's one line. Forcing them equal would make one of the two files lie.

### Changed (2026-12-02)

- **Agent time is a house rule.** `AGENTS.md` carries the maintainer policy near the top: stop when done, stop when stuck, spend budget on understanding, leave the trail. It is prose policy, not a battery check (railyard#125).

## [1.6.0] - 2026-12-14

The identity file. A site built on coreforge already carries one authored identity file, `site.config.js`, and `sync` derives this engine's YAML from it. That derivation made the engine unable to run without the derived copy, which is backwards: the identity is the source, and an engine should read it. Now it does.

**One action item for a consumer that calls the engine as a library:** `runInject()` returns a promise. An ES module cannot be loaded synchronously, so the run is async. The bin shim awaits it, and the module deliberately carries no top-level await, because the package entry is an ES module that CommonJS consumers `require()` and Node refuses that shape - the pack ladder's consumer probe caught the first attempt. A caller that invoked `runInject()` and returned would now return before the first write.

### A tree with only an identity could not run at all

`loadConfig()` walked upward for `docs/freestruct.config.yml`, and finding nothing it exited with a config error. A coreforge tree has both files today because `sync` writes the YAML, but the YAML is derived: delete it, or stamp a tree that ships only the identity, and the docs pass refuses to run on a site that states its own name and url in one file.

`loadConfigAsync()` reads the identity when there is no engine config. It carries `name`, `url`, `description` and `author`, and nothing else: every other key in `site.config.js` belongs to the shell or another engine, so it is ignored rather than passed through, and a change to that file's surface can never reach a page by accident. A malformed identity refuses by name (`name and url are required`), and a missing one still names both files it looked for.

### The engine config's precedence is a law, and it is tested

A tree with both files reads the YAML and never consults the identity: `linkCheck`, `twitter`, `jsonLd`, `basePath` and `outputDir` are decisions the site made for this engine, not identity. That makes deleting the YAML a real behavior change, so the fallback announces itself on stdout (`[freestruct] identity: site.config.js (no engine config; linkCheck, twitter, jsonLd, basePath and outputDir stay at their defaults)`) rather than quietly turning a site that checked its links into one that does not. The battery pins all of it: identity-only runs and bakes the right name and url and prints that line, both-present reads the YAML and ignores the identity, and a nameless identity refuses.

## [1.5.0] - 2026-11-03

The correctness round. The audit learned to grade a site instead of grading one page at a time, a `site.url` carrying a query or fragment can no longer swallow every appended slug, and the npm parity gate that claimed to prove the package is discoverable proved nothing until now. Each fix was reproduced through the real engine before it was fixed, and each carries a test that fails without it.

**Cherry-pickers must act on one of these.** If `site.url` carries a query or fragment, every canonical, sitemap `<loc>`, feed link and hreflang on that site claimed one URL. The join now clears the query and fragment and keeps the path, so a subdirectory install still resolves under its prefix; `collectConfigDiagnostics` warns on the shape. No config change is required for a well-formed `site.url`, and no new refusal was added.

### The audit could not see a site-wide duplicate, and it advertised 404s

The audit graded one page at a time. Every class it owned was a property of a
single baked head, so the failures that only exist BETWEEN pages were invisible:
pages shipping one `<title>`, pages claiming one canonical, a sitemap pointing
at pages that were never baked. A fixture with three pages sharing a title, a
`<loc>` with no file behind it, and a noindex page listed in the sitemap
produced **0 failures**. The site could not rank and the audit called it clean.

Four site-level checks now ride the same report:

- **The same `<title>` on more than one page is a FAIL.** Google picks one and
  suppresses the rest; a page that cannot be shown is a lost page. One finding
  per collision, naming every page that carried it.
- **The same canonical claimed by more than one page is a FAIL.** Two URLs
  asserting one identity means one gets deindexed.
- **The same meta description is a WARN, not a FAIL.** Google rewrites snippets
  from page content and applies no suppression penalty, so failing it would
  claim a harm that does not exist. Report-grade copy advice.
- **Every sitemap `<loc>` must resolve to a page this build baked, or it FAILs.**
  The sitemap is a promise to the crawler; a `<loc>` with no file behind it is a
  404 we invited. Pretty URLs resolve through the directory index, `basePath` is
  honoured (resolution reuses `sitePathInfo`, so the prefix contract stays in one
  place), and the `<loc>` text is entity-decoded first (a route carrying `&` is
  advertised as `&amp;`, and resolving the escaped form would look for a literal
  `a&amp;b`). A noindex page listed in the sitemap is a WARN: the sitemap says
  "index this", the page says "do not".
- **`og:url` disagreeing with the canonical is a WARN.** The social card and the
  search result advertise different addresses.

Six fixtures prove each one bites, and a genuine engine run still audits 0
failures.

### Fixed: the npm parity gate had no teeth (it passed with the link deleted)

The gate claimed to prove every surface advertises the package on npm, but it
asked only whether *any* of several surfaces carried a link
(`hits.length > 0`). A footer rewrite or a rebrand sweep that drops the link
from the docs layout left the test green, because a nav file still had one.
Measured, not assumed: deleting the npm link from `docs/_layouts/default.html`
and rerunning the old gate gave 3 pass, 0 fail.

The gate is now one predicate over an explicit `REQUIRED` list, so each named
surface is checked on its own, and it resolves all three lawful link shapes to
their real source of truth: the literal URL, `{ site.npm_url }` against
`docs/_config.yml`, and `{ site.title }` against the docs title. A templated
link is only accepted while the value it interpolates names the package.
Two mutation tests prove it bites: a stripped surface is refused, and a link
naming another package is refused.

Measured after the change: clean tree 6 pass / 0 fail, and the same deleted-link
fixture now gives 2 fail. freestruct is ESM but keeps its node:test files as .cjs in test/; the gate follows that.

### 2026-11-14 - the npm package link joins every surface (parity pass)

The docs footer already linked npm; the docs nav did not. The nav now carries a `Surfaces` group (npm + GitHub), and `test/npm-parity.test.cjs` proves the docs link the published `package.json` name, so a rename or a dropped surface reds instead of shipping a package nobody can find. No version bump.

### 2026-11-03 - a site.url carrying a query corrupted every canonical

`canonicalBase` was `config.site.url.replace(/\/$/, '')`, so a `site.url` written with a query joined with a route path produced `https://e.test/?x=1/about` - which resolves to the home page with a junk query, not to `/about`. Every canonical, sitemap `<loc>`, feed link and hreflang on such a site would have claimed the same URL, and the site would have been indexed as one page.

- **The fix keeps the path.** `canonicalBase` now parses the URL and clears `search` and `hash` while keeping the path, so a subdirectory install (`https://e.test/sub/`) still resolves to `https://e.test/sub/about`. Stripping to the bare origin would have broken those deploys, which is why the path survives.
- **The config now says so.** `collectConfigDiagnostics` warns when `site.url` carries a query or fragment, because a config that "works" here is a config whose whole site shares one canonical.
- **`escAttr` leaves a raw `&`, and that is deliberate.** Re-checked against a real HTML parser rather than the comment: a plain `&` round-trips unchanged, `&copy=`/`&reg=` inside attribute values are not decoded, and the characters that can break out of an attribute (`"`, `<`, `>`, `'`) are all escaped. Escaping `&` would double-encode values already carrying `&amp;`, so the behavior is pinned as a contract.

Battery 198 -> 201. The issue #43 count census derived the new total from source, so the docs moved 198 -> 201 with it.

## [1.4.1] - 2026-11-13

The pack-distribution fix: the `freestruct-docs-shapes` pack now rides the published tarball (poststruct#79). No engine-surface change; the battery holds at 192.

### Fixed (2026-11-13)

- **The pack now rides the published tarball (poststruct#79).** `package.json` `files` listed `bin/`, `engine/`, `init/` (plus the two `!init` negations) but not `packs/`, so `npm pack` shipped zero pack bytes and `npm i freestruct` (and a `github:` dependency, which honours `files` too) installed a tree with no `node_modules/freestruct/packs/`. The family arms every verdict by an EXACT npm pin, so the `freestruct-docs-shapes` pack (static-host wire truths: hostile-traversal refusal, generated-404 noindex, noindex artifact leaks, query-independent canonicals, XML artifact shape) was committed and green yet undeliverable.
  - `packs/` joins the whitelist (`!init/node_modules` / `!init/dist` still exclude the kit's build products), so a consumer arms `node_modules/freestruct/packs/public/freestruct-docs-shapes` from the pin. `test/distribution.test.cjs` pins the contract: `files` carries `packs/` and every committed pack dir is delivered.
  - The publish lane's verify job passes `--allowed "packs/"` (the family default forbids `packs/` in the served-tarball scan, so without the flag the ladder would refuse the new bytes by prefix); `test/run.js` invokes the same ladder with `--allow packs/`, the flag the publish lane passes.
  - The patch cut 1.4.0 -> 1.4.1 moves the version-truth surfaces in the same commit (README current-release line + `## v1.4.1` section, AGENTS/CONTRIBUTING/DEPLOY pins, the labs reminder, the `publish.yml` tag example, the docs-lane `freestruct-version` default, `init/VERSION`, and the battery pin + tarball e2e refs).

## [1.4.0] - 2026-11-13

The presentation and family-plumbing round since v1.3.0 - no engine-surface change; the battery holds at 192. The product and docs sites flip to light-first, the init kit turns on the breadcrumb trail, and the family's shared plumbing (the staging fast-forward sync, the Dependabot flow) lands. Every change is CI-green on `main`.

### 2026-11-12 - the Dependabot flow lands (railyard#31)

`.github/dependabot.yml` now carries the family flow: a weekly (Monday) pass, grouped minor/patch updates in one pull request, majors alone, and the `github-actions` ecosystem so the SHA-pinned refs move without a hand-edit. npm directories `/`. The config header names the family caveat - a tool whose output is committed as canon can have a "minor" release that changes the canon (the eyestruct 1.1.0 overlay case), so a bump arrives as a pull request that runs CI. The shape is proved and guarded on the parent (`dhaupin/creadev` PR #38; `dhaupin/railyard#31`). No version bump.

### 2026-11-12 - the staging fast-forward sync (family plumbing)

`staging` is a permanent mirror of `main`, so a merge-commit promotion drifts the two by one every time. This repo carried no sync job, so each promotion needed a manual fast-forward. `.github/workflows/staging-ff-sync.yml` now closes that gap: on every push to `main` it runs `git push origin origin/main:refs/heads/staging` - a fast-forward-only refspec, never a merge, never a force-push, and it fails loudly if `staging` ever moves ahead of `main`. The same canon ships in every family repo (and the coreforge site template). No version bump.

### 2026-11-10 - light mode by default (web + docs)

Owner directive: the family defaults to light. The product sites and docs sites shipped dark-first (a persisted `light` was the opt-in); now light is the first paint and a persisted `dark` theme is the opt-in. Shape: `<html>` pins `data-theme="light"`, the pre-paint bootstrap applies only a persisted `dark`, and the `theme-color` meta flips to the light paper. The CSS token blocks are untouched (the light block is already the second half of one set), so no palette, toggle handler, or gate changed.

- `docs/_layouts/default.html` - `<html data-theme="light">`; bootstrap applies only a persisted `dark`; `color-scheme` `light dark`.
- Receipts: `npm test` 11/11; `npm run check` green (all docs gates).


### 2026-11-03 - breadcrumbs in the init kit

Google Search Console showed the family's properties under a breadcrumbs enhancement with 0 results. freestruct has carried auto `BreadcrumbList` since 1.1.0, but the init kit did not turn it on, so a freshly scaffolded site shipped without the trail. `init/docs/freestruct.config.yml` now carries `breadcrumb: true` (the starter is the family default, so a new site is discoverable from birth). `breadcrumb` is a known key, so the kit stays schema-clean (the issue #33 starter-config test asserts exactly that).

- Receipts: `node test/run.js` 192/192, including the init-kit schema-clean assertion.
- No version bump; a starter-config default.

### Changed

- **The pack teeth and the manifest lint move to the current family cuts.** `test.yml` and `docs.yml` re-pin their crashtest checkout from `dc80a7c7` (v1.0.0-era) to `8738287` (v1.3.0), and `test.yml`'s packstruct install moves `f7f4fe29` (v1.0.0-era) to `5e473120` (v1.1.0). The install-cache keys move with the pins. Re-run: `packs-selftest` holds the hardened tree (8/8 REFUSED) and trips every planted regression, and `packstruct lint packs --deep` censuses the one pack (9 ids) clean.
- **The family prestruct floor moves to `^1.3.0`.** `scripts/check-prestruct-pins.cjs` refuses any declaration below 1.3.0 (the SSRF-guard security round), and the guard's own battery gains the inverse case - the old `^1.2.0` floor now fails.

### Fixed

- **The `.gitignore` docs block carries the in-tree Jekyll + pagefind products (2026-11-10 sweep, coreforge#48).** Propagated from the coreforge adopter sweep (dhaupin/coreforge#52): a local `bundle exec jekyll build` + pagefind run drops its products beside the source, and the belt-and-suspenders block named only some of them. It now carries `docs/.jekyll-cache/`, `docs/.jekyll-metadata`, `docs/pagefind/`, and `docs/pagefind*`, so a local build leaves no untracked noise. No version bump.

## [1.3.0] - 2026-11-06

The security round since v1.2.0. The opt-in external audit lane - the pass that fetches the URLs a baked tree names - learned to refuse a private host before any socket and to re-check the host on every redirect hop, closing the SSRF primitive in the one lane that dials. The family's docs lane folded into this repo as THE one reusable lane, and a prestruct-pin guard joined the battery. Every fix is battery-pinned; the battery grew 173 -> 192.

### Changed

- **The docs lane is now THE one docs lane (the family consolidation).** Every repo that builds docs calls this file; the forks are gone. `coreforge`'s `docs-build.yml` and `govstruct`'s copy were the same runbook under a second name, and the two had already drifted (ruby 3.2 vs 3.4, pagefind `latest` scrape vs npm pin). The lane absorbed the superset of every fork's receipts:
  - **`pagefind-version: latest`** now resolves through the hardened scrape (token auth + a version guard that refuses a non-semver tag) instead of installing a `latest` npm dist-tag; a concrete pin still installs verbatim. The lane's tools ride ONE install, because a second `npm install --no-save` PRUNES the first (measured).
  - **`crashtest-ref` is now opt-in** (empty skips the dogfood campaign), so a site without a `crashtest.config.js` can use the lane. This repo and the other crashtest-carrying sites pass a ref.
  - **`strict` (default true)**, **`freestruct-version`** (exact, never a range - a range floats the engine), and **`freestruct-cmd`** (default installs the pinned npm engine; this repo passes its own bin) are exposed so a consumer needs no local fork.
  - The lane still ships its own `deploy` job, gated to main inside the lane (issue #44) - every caller inherits the guard.
  - **The install is lock-aware and the engine run follows it.** `npm ci` runs when the caller carries a `package-lock.json`, else `npm install` (a library like `packstruct` carries no lock, and `setup-node`'s `cache: npm` errors on a lockless repo - the cache is now conditional on `hashFiles`). `Run freestruct` moved to AFTER the pinned-tool install: the lane installs the npm engine in that step, so a consumer that leaves `freestruct-cmd` at its default now has the binary when the run executes.
  - **All ten family repos call this one lane** at the same pinned SHA: coreforge, crashtest, eyestruct, gistory, govstruct, monoforge, packstruct, poststruct, prestruct (plus this repo's own dogfood). coreforge's `docs-build.yml` fork and govstruct's copy are deleted; coreforge's template stamps the thin caller with a `__LANE_REPO__` token so the fixed `dhaupin/freestruct` ref is never rewritten to the adopter's author.

- **The rename (govstruct PRD 16.5): `flowforge` -> `coreforge`.** Living references to the rig this repo carries now name `coreforge` (comments and docs); the rig itself is renamed, not forked, so nothing behavioral moves. Frozen receipts keep saying `flowforge` (citations like `flowforge#N`, `labs/`, and the rig extraction SHAs in `MANIFEST.md`), because that is what happened.

### Security

- **`audit --external` refuses private hosts before any socket (SSRF guard).** The opt-in external pass fetches the URLs a baked tree names, and a baked tree can be attacker-influenced (a CMS field, a scraped page, a dependency's demo HTML), so the pass was a server-side request forgery primitive: a link to `http://169.254.169.254/...` (cloud metadata), `http://127.0.0.1:<port>/` (a co-located service), or an internal `http://10.0.0.5/` made the run probe a host the tree's author cannot reach directly and report the status in the findings. `engine/hostpolicy.js` (the family shape poststruct's external lane carries) classifies each URL's host **literal** and `engine/audit.js` refuses a private, loopback, link-local, unique-local, or otherwise non-public address before any probe - a network-free, deterministic call. The classifier covers every spelling a parser accepts (dotted quad, bare integer, octal, hex, short forms, IPv6, the IPv4-mapped/translated/compatible/NAT64/6to4 v6 carriers the URL parser rewrites to hex, and the explicit-root trailing dot), plus the reserved names `localhost`/`*.local`. A refused URL is a WARN finding (`refused: ... SSRF guard`), never a silent skip, and it does not count as `checked`; the summary line and the returned `blocked` count name it. A public name that DNS-rebinds to a private address is a separate class (TOCTOU at resolution time) a literal check cannot see - noted, not claimed. `test/run.js` gains a hermetic leg (classifier table + no-socket refusal).

- **`audit --external` re-checks the host on EVERY redirect hop (redirect SSRF guard).** The literal guard above checks the URL the pass is handed - not where the server points it. `headCheck` used `redirect: 'follow'`, so a public URL could answer `302 Location: http://169.254.169.254/latest/meta-data/` and the runtime would open the socket to the metadata IP before the guard ever saw the target, then report the status in the findings - the same SSRF primitive, reached one hop later. `headCheck` now follows redirects MANUALLY (`redirect: 'manual'`), resolving each `Location` against the current hop and re-running `isPrivateHostLiteral` on every hop's host; a hop that lands on a private host is a WARN finding naming the refusal, a public->public redirect still resolves to its final answer, and `MAX_REDIRECTS` (5) bounds the chain. `headCheck` is exported so the battery drives it against a real loopback redirect server (`test/run.js`): a 302 to the metadata IP refuses by name; a relative `Location` resolves against the hop and is then guarded.

- **Pins, never floats (packstruct#69).** Every GitHub Action `uses:` in `.github/workflows/` names a 40-hex commit SHA (tag kept in the trailing comment), never a floating `@v4`/`@v1`. A new guard, `scripts/check-action-pins.cjs`, refuses any floating ref, a branch, or a `docker://` image; it runs as `npm run lint:pins` inside `npm run check` (composed into the `gate` loop) and CI, and its own battery (`test/check-action-pins.test.js`) proves it bites both ways.

### Fixed

- **The release ladder no longer parses `npm pack --dry-run --json`.** The phone's npm answers that probe with empty stdout (a config warning, no JSON) even under `--loglevel=error`, so the ladder's `JSON.parse` failed and read as a capability failure - exit 2 - on a clean tree. The ladder now derives the expected set from a REAL `npm pack` of the checkout, listed by the same `tarList` the served tarball already goes through.

- **The staged publish `.npmrc` no longer writes the deprecated `always-auth` line.** npm >=9 warns `Unknown project config "always-auth"` on it, and that warning reaches the child processes the `prepublishOnly` gate spawns. The staged file is now exactly one line (the `${NPM_TOKEN}` expansion).

### Changed

- **Changelog + release-notes standardized to the family shape.** `CHANGELOG.md` is now Keep-a-Changelog end to end (a `## [Unreleased]` block over `## [version] - date` sections) and `scripts/release-notes.cjs` is the family's single superset extractor: it reads the KAC heading, still reads the older bare (`## 1.2.0`) and v-prefixed (`## v1.2.0`) forms, closes the version token so `## [1.2.0]` never matches a `## [1.2.0-rc.1]`, and refuses a version with no section by name. One extractor across the family means one release-body shape everywhere.

### Changed (2026-11-02, the release lane folds into one 3-job ladder)

- `publish.yml` is now the family's single tag lane (publish -> release -> verify), folding in the retired `release.yml`. A second workflow minting the same GitHub release from the same tag let the release body and the changelog drift; one lane makes them one artifact.
- The `release` job attaches the **served** tarball (`npm pack freestruct@<version>`) to the GitHub release, and the `verify` job asserts its sha512 equals the registry integrity metadata (`scripts/verify-release.cjs --gh --asset`). The GH release and the npm artifact are now the SAME bytes, so a consumer downloads one artifact either way.
- The `verify` job re-runs the trust ladder against what is already served and released: registry latest == the packaged version, the served tarball's sha512 == the registry integrity, provenance present, the full pack ladder on the served tarball, and the release object's asset hashing to the registry bytes. One disconnect reads red after a green publish, which is the point.
- `scripts/verify-release.cjs` and `scripts/release-notes.cjs` arrive as the family's generic-core copies (the script reads name/version/bin from the caller's `package.json`, so it drops in with zero edits).
- Every action ref in `publish.yml` is pinned to a commit SHA (pins, never floats).

### Fixed

- **The release ladder's `verify` job no longer races `release`.** `verify` now declares `needs: [publish, release]`, so it waits for the GH release object and its attached tarball before judging them. A bare `needs: publish` ran `verify` CONCURRENTLY with `release`: on a fresh cut the registry read replicas had not settled and the asset was not yet attached, so a publish that in fact succeeded failed red and needed a manual re-run (the packstruct 1.1.0 first cut). `verify` still stands alone in verify-only mode (`publish` and `release` both skipped). The propagation poll budgets also widened: the release-attach poll 120s -> 300s, and the registry poll in `scripts/verify-release.cjs` 120s -> 360s. `test/run.js` pins the dependency so a regression fails by name.

## [1.2.0] - 2026-10-28

Everything landed since the v1.1.0 tag (2026-10-25): the family sweep and the docs/tooling wave that followed the tag, then the post-queue engine sweep - with the GitHub issue queue fully closed (#1-#40), the engine corners the queue-era waves never probed got nine real fixes, each with a red-checked battery pin (battery 121 -> 130), plus the issue #41 version-truth census leg (two more pins, 130 -> 132), the issue #43 count-census leg (one pin, 132 -> 133), the post-merge staging pass (one more pin, 133 -> 134), the repo-wide gap walk (twenty-six more pins, 134 -> 160), and the prestruct port pass (two more pins, 160 -> 162), then the docs-audit runner convergence (one more pin, 162 -> 163), then the independence guard (one more pin, 163 -> 164), then the cache-bust same-origin + srcset pass (two more pins, 164 -> 166), the release-walk pre-tag hardening sweep (six more pins, 166 -> 172), the issue #47 docs-lane Jekyll-filter gate (one more pin, 172 -> 173), and the post-1.2.0 walk sweep (six more pins, 173 -> 179), then the crashtest pack-surface walk (one more pin, 179 -> 180).

- Rerun hygiene: `inject-body-start.html` and `inject-footer.html` were appended raw on every pass with no marker, so a second run stacked a duplicate copy and - because the body text then differed - churned the content-derived `freestruct-build` hash every run (defeating the deterministic-hash contract). Both snippets are now marker-wrapped, `stripInjectedRegions()` drops the previous copy at the top of `injectPage`, and `computeBuildHash`'s `stable()` strips the same region, so run 1 = run 2 = run 3
- `minifyHtml` was rewritten to be verbatim-block aware: the old scanner only recognized BARE `<pre>`/`<script>`/`<style>`/`<textarea>` open tags, so `<pre class="highlight">` was not a block - its indentation collapsed and inline JS with a `//` comment flattened onto one line, commenting out the rest of the script. Block CONTENT (attribute forms included) now survives byte-for-byte while whitespace outside blocks still collapses
- Cache busting matched asset extensions by SUBSTRING (`assetExts.includes(ext)`), so `/x.cs` (`.cs` is inside `.css`), `/x.tt` (`.ttf`) and `/x.j` (`.js`) all got a bogus `?v=`, while a genuine `/img.PNG` was missed (case-sensitive). It is now a case-insensitive extension SET
- The link checker only matched double-quoted `href="..."`, so a single-quoted broken link (`href='/gone/'`, valid HTML) sailed through `--strict`; both quote styles are checked now
- Purge hooks ran without the documented `FREESTRUCT_SITE_URL` / `FREESTRUCT_BUILD_HASH` / `FREESTRUCT_OUTPUT_DIR` env on the child (README and the hooks guide both claimed it); `runPurgeHooks` now passes the same env as `hooks.postBuild`
- `addLazyLoading` mangled self-closing images: the append used `/>$/`, so `<img ... />` became `<img ... / loading="lazy">` (malformed). The attribute now lands before the close
- The audit's `grabMeta` used `<meta[^>]` - exactly ONE character before the keyed attribute - so a valid `<meta charset="utf-8" name="description" ...>` was a false `FAIL missing meta description`; it now tolerates a leading attribute
- The audit's `grabMeta`/`grabCanonical` read a quoted attribute with `["']([^"']*)["']`, so a value carrying the OTHER quote kind truncated at that quote - a description holding an apostrophe ("this repo's docs") was measured 25 chars instead of 120 and warned `outside 70-165` on a perfectly good page; both now read to the matching quote (a backreference)
- The audit's `urlToDisk` did not normalize a `basePath` lacking its leading slash (the mirror of #32 on the og:image on-disk check), so a present image false-warned as missing
- `-h` was listed in `KNOWN_DEFAULT_DASHES` (so it passed the unknown-flag guard) but never handled, so it rode as the positional output dir and the run died with "Output directory not found: .../-h"; `-h` now aliases `--help`
- Family sweep: the link checker resolves root-absolute hrefs against the configured `basePath` (a baseurl'd site's nav no longer fails `--strict`), config-gated audit absences collapse to one line each with a page count, and the release gate is composed - `npm run check` plus a `prepublishOnly` hook, with `packs:selftest` degrading to a named skip when no crashtest checkout is present (#32, #28, #37, #29)
- Init kit: the starter config seeds the family JSON-LD identity - the Creadev.org founder `author` block plus a maintainer Person - so scaffolded ports ship ownership from birth instead of rediscovering it later (#33)
- Local docs preview: the DEPLOY guide records the rootless Jekyll recipe (prebuilt ruby-builder toolchain under `$HOME`, shimmed binstubs, scratch-copy build, strict run, local server), with `.gitignore` belt-and-suspenders (`docs/.bundle/`, `docs/vendor/`, `docs/.jekyll-cache/`) and dark+light receipt frames in `labs/receipts/` (#36)
- Docs code fences: the rouge token block on `docs/_layouts/default.html` grew to the full common vocabulary (nb/nf/nv/sb/se/si/cs/ch/kv/nc/nd/fm/gi/gd and friends), so bash/js fences paint every token instead of only the six classes the old block covered; all 121 fences already carry a language tag, so rouge runs everywhere. Battery-pinned so a layout edit cannot re-monochrome the fences (#30)
- CI cache discipline: every `actions/cache` step across the workflows rides one pinned major (v6), so the pagefind-cache straggler that filed #29 cannot drift back (#29)
- Prose flows: the living surfaces (discussions posts + index, README, AGENTS, CHANGELOG, labs memory) are unwrapped, and `scripts/unwrap-prose.cjs` joins hard-wrapped prose mechanically while leaving frontmatter, fences, tables, headings, and blank-line boundaries alone. The 72-column commit-time habit is retired so future agents do not reinstate it (#39)
- Prestruct port pass: four hardenings the sibling repo landed that freestruct had not, all ported after diffing the two surfaces. (1) `npm run gate` composes `sync:check` before `check`, and `prepublishOnly` now runs `gate` - a local `npm publish` from a template-drifted tree previously shipped the drift, because `sync:check` ran in CI only. (2) `scripts/unwrap-prose.cjs` merges prestruct's hardening into freestruct's: a thematic break (`---` / `***` / `___`) now flushes the buffer instead of joining into it (TASKS.md pass separators and CHANGELOG rules were collapsing), frontmatter is detected by a `key: value` probe so a bare top-of-file rule is not mistaken for it, and the module is `require`-able for tests - while keeping freestruct's indented-code and HTML-block verbatim handling. (3) `scripts/check-fiction-signatures.cjs` (the claims gate, `npm run lint:claims`) fails when a living surface presents a retired key (`ssr-config.yml`, `preserveExistingMeta`, `generateNav`, `cacheBusting.hash`) or a non-existent command (`npm run validate`) as current, with a negation/`FICTION-OK:` escape hatch and the same allow-list discipline as the docs audit. (4) the docs layout carries a mobile table CSS guard (`display:block` + `overflow-x:auto`), belt-and-braces for a tree that opts out of the engine's `tableWrap`
- Phone publish lane: `scripts/ship-from-download.cjs` (the generic, family-reusable lane) stages a GitHub-zip-extracted tree into the Termux home, installs, and publishes with the repo's own `prepublishOnly` gate riding unchanged. The token rides env or `--token-file` into a staged one-line `.npmrc` that is unlinked in a finally - never in argv, on disk, or in the log - and named refusals keep exit 0/1/2 with `--clean` scoped to the staged root only (#38)
- Playbooks leg: a new `docs/playbooks/` docs layer - the runbook recipes an agent runs (first run, link triage, baked-output audit, config validation, release gate, phone publish, docs preview, pin bump), each a single-file page indexed in the leg's table and the nav, so the commands live next to the gates they prove (#34)
- Reusable docs lane: the Pages runbook is promoted to `.github/workflows/docs-lane.yml` (`on: workflow_call`, eight inputs with this repo's defaults), and `docs.yml` thins to a caller that dogfoods it - so the rig projects stop hand-porting ~115 drifted lines and call one lane instead; both pagefind cache scopes and every pinned install survive the move (#31)
- Table guard (`tableWrap`, on by default): every `<table>` wraps in a `.fs-table-wrap` scroll container, so a wide docs table scrolls inside its own box instead of pinning the whole page width - mobile-safe by construction on any layout. Nested tables wrap once, a table already inside a consumer `.table-wrap` is left alone, and a table-less page is untouched (issue #35)
- Version-truth census (issue #41): `package.json` is the single version source, and a new leg derives it and refuses every living surface that hand-copied the current version - the README current-release line, the AGENTS/CONTRIBUTING/DEPLOY pin lines, the `labs/TASKS.md` reminder, the `release.yml` tag example, and the `init/VERSION` stamp. Range pins (`^1.0.0`), dated era rows (CHANGELOG sections, the release posts) and other packages' versions stay out of scope by design; a broken claim regex fails loudly instead of degrading to a green pass
- Count census (issue #43): the same trick applied to the other hand-copied numbers - the homepage battery size and the AGENTS/CONTRIBUTING engine module counts are now derived from source (the test file's `test(` count, the `engine/*.js` file count) and refused when they drift. Historical prose ("grew 49 -> 75 -> 103 pins") never matches; a broken claim regex fails loudly
- Doc truthfulness pass: the cache-busting FAQ no longer claims canonical URLs carry `?v=` by default (asset `?v=` is the default; canonical is opt-in via `cacheBusting.hashInCanonicalUrl`), the config reference drops the retired `cacheBusting.hash` key and the nonexistent `enablePurge` flag in favor of the real `assetQueryParam` / `hashInCanonicalUrl` / `runHooks`, the CI guide's `js-yaml` example tracks the shipped `^5.5.0`, the navigation guide stops citing a `header.html` partial that does not exist, and the CLI guide documents the `-h` alias for `--help`
- Doc gaps filled: an environment-variable reference (`docs/guides/environment.md`) and a crashtest-packs page (`docs/guides/packs.md`), both registered in the nav; the homepage is rebuilt as a real landing layout (`docs/_layouts/landing.html`)
- Docs h1 gate: the docs audit's style gate now fails any living page without exactly one top-level `# ` heading. The flowforge rig adoption (`_layouts/page.html` became a passthrough) had left seven pages - configuration, feature roadmap, getting started, cache busting, cache-busting FAQ, CI/CD, and the config reference - shipping with NO h1 because they open on `##` or prose; each gained its heading, and the contributing style guide's stale "h1 from frontmatter title" note is corrected to match
- Entity truth in the page-fact extractors: `extractTitle`/`extractDescription` matched one fixed attribute shape (`name="title" content="..."`) in double quotes only and returned the raw value. A reordered or single-quoted meta was therefore missed, so the page silently fell back to the site-level title/description; and an entity-encoded value (`&amp;`, `&quot;`) flowed verbatim into the generated artifacts. The feed re-escaped the already-escaped `&amp;` into `&amp;amp;` (a reader sees the literal `&amp;`), while search.json/llms.txt carried raw entities into JSON/plain-text contexts that render them literally. Both extractors now tolerate attribute order and either quote kind, and decode entities so downstream consumers receive plain text (feed escapes once, JSON carries `&`)
- `minifyHtml` fused words across a line break: the whitespace pass replaced `[ \t]*\n[ \t]*` with the empty string, so `<p>Hello\nworld</p>` became `<p>Helloworld</p>`. A line break inside text is a word separator, never a joiner; the break now collapses to a single space (the between-tag rule still removes the ones that sit between tags)
- Cache-busting skipped single-quoted assets: the rewrite matched `href="..."`/`src="..."` in double quotes only, so a valid single-quoted `/css/site.css` (common in hand-authored markup) never got its `?v=` and could go stale at the edge after a content change. Both quote styles are rewritten now, preserving the original quote, matching the link checker's both-quote handling
- The audit's on-disk check could resolve outside the output tree: `urlToDisk` joined the output dir with the raw path, so a site-local `og:image` (or a JSON-LD `logo`/`image`) shaped like `/../../../../etc/hostname` resolved off-tree and `existsSync` read back any host file as "present" (a false pass, and an off-tree probe). A path that escapes the output directory is now named as escaping rather than probed
- The audit graded `robots noindex` pages as if they should rank: the per-page content-quality classes (description length band, h1 shape, JSON-LD absence) ran on every non-404 page, so a redirect stub or thank-you page - deliberately out of the index - carried permanent cosmetic warnings (this repo's own `guides/ssr-config` stub had two). A noindex page is now exempt from those three classes; the structural classes (title/canonical presence, duplicate tags, absolute canonical) still apply, and the dogfood audit is `0 failures, 0 warnings`
- The internal-link checker treated a query string as part of the route: `href="/guide?utm_source=x"` resolved against a file literally named `guide?utm_source=x`, so a valid link was reported broken and `--strict` failed the build on any site whose nav carries query params (a utm-tagged or search-fed link). The query is stripped before resolution now; a genuinely missing target is still reported (with its query)
- Cache busting missed assets that already carried a query or fragment: the extension was read off the raw value, so `style.css?foo=bar` had `'.css?foo=bar'` as its "ext" and never matched the asset set, leaving the asset stale at the edge after a content change. The extension is read off the path now, the injected `v=` joins any existing query with `&`, a previous freestruct `v=` is dropped, and a fragment is preserved
- Cache busting rewrote asset links that were merely SHOWN in a docs page: a `<pre><code>&lt;link href="/style.css"&gt;</code></pre>` example (and any `href=`/`src=` literal inside a script body) had its displayed text turned into fiction. Protected regions (`<pre>`/`<code>`/`<textarea>`/`<style>` blocks and script bodies, with a live `<script src>` opening tag still busted) are masked during the pass and restored, matching the link checker's payload-stripping doctrine
- A disabled purge-hook config reported only its first hook: the `runHooks: false` branch `return`ed inside the loop, so a multi-hook config printed one line and silently hid the rest (the same shape hid every `hooks.postBuild` entry after the first). Both loops now report every configured entry, so the operator sees exactly what a later `runHooks: true` would execute
- The default-on `tableWrap` pass churned the content-derived build hash: the wrapper is added AFTER `computeBuildHash` runs, so run 1 hashed the bare table and run 2 saw the wrapper the first run had written - every rerun over an unchanged site flipped the hash and busted every asset `?v=` at the edge (the exact churn the timestamp-free hash exists to prevent). `computeBuildHash`'s stable view now strips the `fs-table-wrap` div before hashing, so a table site is idempotent like every other
- `search.json` shipped raw markup into the index: the content pass stripped tags only, so an inline `<script>` body (JS source) and a `<style>` body (CSS rules) flowed into the indexed text - not page content, and a needless token leak into a consumer-visible JSON - while the heading pass returned the h1's inner HTML verbatim, so `<h1>Title <em>x</em></h1>` landed with its tags intact. The shared `htmlToText` helper drops script/style bodies and comments, strips every tag, and decodes entities for both fields
- The generated `404.html` interpolated the raw `site.name` into its `<title>` and body text and the raw home URL into the search form's `action`/`href`, so a site name carrying a quote broke the title and a name carrying `<script>` injected live markup into the error page (an XSS surface on any consumer whose name came from untrusted config). Both values now ride the shared `escAttr` escaper, matching every other injected value
- The `reading-time` meta counted script, style and comment text as page prose: the estimator stripped tags only, so a page with a 600-word inline `<script>` (or a large `<style>` block, or a long comment) reported a wildly inflated estimate - the docs site's own pages carry inline bundles and styles, so the number it advertised was fiction there too. The estimator and the search index now share one `htmlToText` view in `scan.js` that drops script/style/comment bodies before tag-stripping
- The `indexnow` subcommand posted XML-escaped URLs: it read `<loc>` values straight from the baked sitemap, where the writer escapes `&` to `&amp;`, and submitted them verbatim - so the engines were asked to crawl `.../a&amp;b` instead of `.../a&b`, a URL that does not exist. The values now decode back to the real URL before submission
- `llms.txt` emitted raw markdown link labels: a page title carrying `[` or `]` (a `[preview]` tag, a `Foo] bar` heading) went into `- [title](url)` verbatim, so the first `]` closed the label early and the rest of the title plus the URL spilled into the surrounding prose as broken text - a malformed list entry an LLM consumer misreads. The label now escapes `[`, `]` and the backslash
- The shared entity decoder understood only five named entities (`lt`, `gt`, `quot`, `amp`, `apos`/`#39`), so a typographic title - a smart quote (`&#8217;`), an em dash (`&mdash;`), a copyright sign (`&copy;`) - passed through as literal entity text. Every consumer inherits the miss: the feed re-escaped the `&` into `&amp;#8217;` (which renders as the literal entity, not the character), and the audit graded title/description length on the raw markup (an 80-character description written as 400 characters of `&amp;` runs warned "outside 70-165"). The decoder now resolves decimal, hex and the common named set, and the audit's length graders measure the decoded text
- The `indexnow` submission named its `keyLocation` as `site.url` + '/' + `<key>.txt`, ignoring `basePath`. The key file is emitted into the output root, which a sub-path install serves under the prefix, so the engines probed the domain root (a 404), could not verify the key, and refused the submission. `keyLocation` now rides the same `pageUrlFor` contract the sitemap and robots pointer use
- A site-local `og:image` (and the `twitter:image` beside it) joined onto `site.url` alone, ignoring `basePath`: on a sub-path install the share card pointed at the domain root, where the image 404s and the preview blanks - and the audit's own on-disk check (which does strip the prefix) disagreed with the tag it was grading. The join now rides `pageUrlFor`, so the tag and the check agree, and a src written without its leading slash no longer produces a slashless URL (`https://docs.example.comog.png`)
- Two HTML-attribute regexes were the lone members of their families without the `/i` flag, so valid upper-case markup was mis-handled. The description branch of the missing-only gate missed `<META NAME="description" ...>`, so freestruct injected a SECOND description on such a page - and its own audit then failed the page for the duplicate the engine had just caused. The internal-link checker's `href` matcher missed `<A HREF="/broken/">`, so a broken link shipped green under `--strict`. Both are case-insensitive now
- The lazy-load pass's "already has a loading attribute" guard was a lowercase `includes('loading=')`, so `<img ... LOADING="eager">` (or `loading = "eager"`, both valid HTML) failed it and the pass appended a SECOND `loading="lazy"` - an invalid duplicate attribute that also discarded the author's eager hint. The guard is case- and whitespace-insensitive now
- The 404 pipeline inserted its `noindex` robots meta before calling the injection pass, which places it inside the region the rerun-hygiene strip removes. So the FIRST `freestruct` run passed (the page had no marker yet) but a SECOND run stripped the noindex and did not restore it - the build then failed its own audit on the 404 it had just graded clean. The noindex is now asserted after injection, past the strip, so it holds across reruns
- Feed `pubDate` and sitemap `lastmod` both come from each page's pre-injection mtime (the issue #9 honest-date contract: the date the page last changed, not the build time). But freestruct rewrites every page it decorates, so a SECOND run read its own write back as the page mtime - the whole feed re-stamped on every redeploy with no content change, showing every post as freshly updated. The pre-injection mtime is restored after the writes now, so the dates are stable across reruns and still advance when the SSG rebuilds the page
- CI verified `main` only, so staging work went unverified until promotion, and the Pages deploy job carried no ref guard. `test.yml` and `docs.yml` now trigger on `main` and `staging` (push and pull request), and the reusable `docs-lane.yml`'s deploy job is gated to `main` by ref. The guard lives in the reusable lane on purpose: once `staging` is in a caller's trigger list the trigger no longer keeps staging content out of production, so every caller must inherit the guard rather than re-implement it. A fourth point closes the loop: a merge-commit promotion puts a commit on `main` that `staging` lacks, so the two drift by one every promotion - the flow now requires fast-forwarding `staging` to `main` (`git push origin origin/main:staging`) after every promotion (issue #44)
- Release-walk pass (pre-tag hardening sweep over every feature). Six quiet mistakes, each red-checked against the real CLI and pinned (battery 166 -> 172). (1) The shipped `inject-body-start.html` / `inject-footer.html` templates are comments-only, so stripping comments left whitespace that the engine injected as an EMPTY marker-wrapped region on every page (the footer's dozen blank lines with it); a snippet that strips to whitespace is now treated as absent. (2) A page and site with no description source shipped `content=""` for `name=description` / `og:description` / `twitter:description` - a present-but-empty description is worse to a crawler than none, and the engine's own audit then FAILed the page it had just decorated; those lines are omitted now. (3) The auto `BreadcrumbList` leaf used the segment-join URL (`/guide`) instead of the page's own canonical (`/guide/` for a directory page), so the trail's last item 404'd against the canonical. (4) A page shipping a PARTIAL Open Graph or Twitter set of its own (its `og:url`, no `og:title`) left the group-level missing-only gate false, so the whole config set injected and the page carried TWO `og:url` tags (the audit counts only `og:title`, so the duplicate shipped green); each candidate tag is now filtered per-tag against the page's own head. (5) The share image was starved on any page shipping its own og basics (issue #46): the group gate marks such a page "covered" as soon as it carries `og:title`, so a host layout that hand-writes its own og:title/description/url/type/site_name - a documented convention - never received the config `og:image`, and the share preview blanked on every page while the canonical in the same head was correct. The image slots (`og:image` / `twitter:image`) are now missing-only per SLOT, independent of the group gate, so config-owned imagery coexists with host-owned basics. (6) A staged `docs/_freestruct/inject-brand.html` REPLACES the packaged head template outright (it is the whole head, not a per-slot merge), so a host file carrying only "the layer the layout lacks" silently dropped canonical + the rest on every page; the run now warns and names the omitted core slots. The same walk fixed the audit/engine contradiction it surfaced: the audit's FAIL core class (`og:title`/`og:description`, `twitter:card`/`twitter:title`) failed a partial-set page's missing companions even though the engine backs off the whole group BY DESIGN, so it now FAILs only a page carrying NO tag of the set (the "engine failed to inject on a bare page" case) and warns otherwise, with `og:description`/`twitter:title`/`twitter:card` added to the duplicate probe
- Docs-lane Jekyll-filter gate (issue #47): the docs build with Jekyll, but `lint:docs` did not model Liquid, so a source-level construct that only fails at BUILD time reached CI unchecked - the first signal was Jekyll's stack trace. `scripts/check-jekyll-filters.cjs` (ported from poststruct, commit e53b1e0) now refuses the two-arg single-arg filter trap (`| remove: 'a', ''` throws "wrong number of arguments" and kills the build - crashtest#23) and any `{% tag %}` outside the Jekyll 4.x core + Liquid set (a `{% seo %}` in prose killed a docs build because the docs ship no theme gem and no jekyll-seo-tag; backticks are markdown, not Liquid escaping, so the tag still parsed), with `{% raw %}...{% endraw %}` regions exempted while line count is preserved so `file:line` stays honest. Wired into `lint:docs` as an eighth gate (`jekyllfilters`, shelled out exactly as the language gate is), so the class fails with a file:line instead of in Jekyll's trace (battery 172 -> 173)
- Post-1.2.0 walk sweep (bugs/gaps/edges/vulns over the real CLI). Five fixes, each red-checked and pinned (battery 173 -> 178). (1) The audit FAILed `sitemap.xml`/`robots.txt` as missing even when the config set `generateSitemap: false` / `generateRobots: false` - the run never wrote them BY DESIGN, so a legitimately-configured site could never pass its own audit. The site-level checks now honor those switches (a configless audit keeps the strict missing-artifact check, and a disabled artifact that IS present is still shape-checked). (2) A configless `audit` crashed on a null config (`Cannot read properties of null (reading 'twitter')`); the `config.twitter` / `config.og` reads are null-safe now. (3) A scoped `jsonLd` map keyed on the bare `**` glob (documented "anywhere at all") injected its block but was not recognized as scoped by the generated-article skip, which required every key to start with `/` - so the page shipped the scoped block AND the generated `Article` (two article blocks). Both paths now share one `isScopedJsonLdMap` predicate. (4) A tree carrying both `a.html` and `a.htm` (or `index.html`/`index.htm` in one dir) maps two files onto one URL, and the artifacts listed that URL twice (duplicate sitemap `<loc>`, feed `<link>`, search row, llms line). A `dedupeBySlug` pass collapses the URL listings (both files still get decorated; the artifact lists each URL once). (5) A tree carrying both `404.html` and `404.htm` had only the FIRST processed, so the second shipped with no noindex and the run failed its own audit; every 404 file now gets the treatment
- CLI arg surface closed (Pass 26.44). The flag/positional grammar was open, so a typo did the wrong thing quietly: `init --bogus` scaffolded the kit into a directory literally named `--bogus`, `init a b c` silently dropped `b`/`c`, `audit -x` rode as an output dir (exit 3, "not found"), and `validate --bogus` ran as if clean. One `parseArgs(args, { command, flags, maxPositionals })` helper now backs every command: a dash-word is always a flag (refused by name with the supported set and the `--help` hint), and each command accepts at most one positional (a surplus is `too many arguments`). `validate`/`init` take no flags, `audit` adds `--json`/`--external`, `indexnow` adds `--dry-run`, the default run takes `--strict`/`--tolerant` (battery 178 -> 179)
- Pack oracle false-negative (Pass 26.45, crashtest surface). The `freestruct-docs-shapes` noindex oracles derived their candidate page set from `sitemap.xml` locs ONLY - but a noindex page is absent from the sitemap by design (issue #5), so the feed/search legs were dead code and a leak into `feed.xml` or `search.json` ALONE (clean sitemap) shipped undetected while the attack reported "no artifact can leak". Candidates now come from every artifact's own URL list (sitemap/feed/search/llms) plus an optional declared inventory, and each artifact's own list is the evidence, so the finding names the leaking artifact. The same walk fixed a second bug: `xmlUnescape` was a no-op, so a slug carrying `&` (sitemap loc `/a&amp;b`) never decoded and resolved to the 404 (noindex) page - a false leak on every ampersand page. The selftest now plants a feed/search-ONLY leak (sitemap clean, load-bearing - the old pack fails it) and the battery drives the real attack with a fake harness (battery 179 -> 180; pack manifest 0.1.1 -> 0.1.2)

## [1.1.0] - 2026-10-25

The first post-stable release: the all-items issue sweep (#17-#24 plus the #25 follow-on only here by owner direction) and the CI tooling that came with it, plus the SEO-gap pass landed inside this same untagged version. Every item below is battery-pinned; the battery grew 49 -> 103.

The SEO-gap pass (eight additions, all opt-in, missing-only, pinned):

- Feed autodiscovery: every injected head carries the `rel="alternate" type="application/rss+xml"` link; page-owned alternates win
- SearchAction: `search.url` replaces the hardcoded `?s=` potentialAction default (no config = a bare WebSite block); a URL without the `{search_term_string}` placeholder warns and ships nothing
- Auto BreadcrumbList (`breadcrumb: true`): trail from the URL tree, root gets none, manual JSON-LD pages untouched
- Per-page article JSON-LD (`article.scoped`): typed Article / TechArticle / NewsArticle from the page facts
- Site verification metas (`verification`): engine-owned provider name spellings, unknown providers warn
- hreflang alternates (`locales`): slug-stem swaps across locale trees, including x-default from a configured root-document pattern
- `llms.txt` emission (`llms: true`): the AI-consumable docs summary over the sitemap/feed page set, missing-only
- `freestruct audit --external`: opt-in HEAD-check (GET retry) of up to 50 unique external hrefs, warn-grade, json-digest merged
- `freestruct audit`: independent baked-output verification - per-page head hygiene (attribute-order-tolerant, missing-only-aware FAIL/WARN mapping), the 404 noindex contract, sitemap/robots checks, `--json` digest, exit 0 clean / 1 findings / 3 missing dir (#18)
- `hooks.postBuild`: general post-build hook seam behind the `runHooks` gate - 30s timeout, `$`-placeholders + `FREESTRUCT_SITE_URL` / `FREESTRUCT_BUILD_HASH` / `FREESTRUCT_OUTPUT_DIR` env on the child, a nonzero exit fails the build with the new documented exit code 4 (#21)
- IndexNow: key-file emission during the run (the keyLocation ownership proof; generate-once-and-persist `indexnow-key.txt`), and the `freestruct indexnow [--dry-run]` post-deploy submission (post-deploy: keyLocation must resolve live) (#19)
- Structured `og.image`: `{ src, width, height, alt, allowSvg }` with `og:image:width`/`height`/`alt` companions, string form untouched, the SVG blank-card trap warns on every run and fails under `--strict` (#20)
- Per-page OG-image generation: `ogImageGeneration` renders a branded 1200x630 PNG per page from a consumer SVG template through the optional `@resvg/resvg-js` rasterizer (loud skip when absent; sandbox-safe font buffers; deterministic bytes; missing-only intact) (#22)
- Slug-glob scoped config: `jsonLd` map form (exact, `*` one segment, `**` a sub-tree) and `og.scoped` image variants, most-specific-first, malformed entries warn honestly (a list-valued scoped variant ships NO image, never synthesized garbage) (#25 + follow-on)
- Latent hardening: config/page-carried values ride function replacers everywhere (the `$`-expansion class is dead); `escapeReplacement` contracts documented (#24)
- Docs hygiene: the dead prism line-numbers pair removed from the docs layout (#17); the announcement draft unwrapped + renamed to `announcing-freestruct-v1.0.0.md` (#23)
- CI: packstruct manifest lint joined the push/PR battery beside the crashtest pack selftest (pinned-sha installs, cache-owned)
- Final hardening: the audit grades `twitter:site`/`twitter:creator` absence only when a handle is configured (symmetry with the injector's own no-handle-ships-nothing rule), and the injector refuses to walk an SSG SOURCE tree (config file, `_layouts/` or template staging inside the output dir) - the wrong-positional class that stamped build meta into committed template copies now aborts loudly with exit 3 and the fix spelled out; staged-dirs-only sentinels (a built _site legitimately carries the config file, so that marker never gates) (#18 + Pass 26.15)

## [1.0.0] - 2026-10-22

First stable release. The manual npm bootstrap put the package on npm; from here on, every release publishes from a version tag with provenance (`.github/workflows/publish.yml` + the Trusted Publisher entry). One truth number: `1.0.0` agrees across package.json, README, this changelog and `init/VERSION`, battery-pinned.

This release carries the rehaul-era stack promoted as [0.9.0] plus the prestruct SEO port wave (attribute escaping, og/twitter card parity, `author` -> JSON-LD founder, per-page override comments, custom `jsonLd`, deterministic content hash, the `validate`/`init`/`help` CLI subcommands, the `FREESTRUCT_URL` env override) and the CI/toolchain bump (Node-24-compatible action majors, Jekyll 4.4, Ruby 3.4, js-yaml 5.5, pagefind 1.5.2, prismjs 1.30). Full detail in the entries below.

## [0.9.0] - 2026-10-22

Owner version call: 0.9.0 is the release-truth number for the rehaul-era stack that accumulated under the 0.6.0 freeze. Nothing in this section is a new behavior change - it is the promotion of the committed truth:

- Version truth swept repo-wide to 0.9.0 (package.json, README, CHANGELOG top entry, `init/VERSION`, the battery's agreement pin, and the release runbook example tag); every artifact now names one number.
- Post-0.6.0 work that rides this number: the prestruct-shaped house structure (`engine/` + `init/` + `bin/` shim + template sync gate), the crashtest pack surface (`packs/`, dogfooded in CI), the tarball-e2e and pack-selftest CI gates, the `--strict` graduation into the docs CI (its harvest fixed three production 404s), the docs-audit gate family (frontmatter/links/nav/style/truthfulness/English-only language/ engine-header codefmt), the README/AGENTS/DEPLOY meta rewrite, and the full audit close-outs (stale claims culled, dead exports retired, purge-hook canary pins).

### Added (SEO port wave from prestruct, rides the 0.9.0 number)

- Deterministic, content-derived build hash (prestruct's deploy-id audit ported): identical content now yields an identical `freestruct-build` meta and `?v=` asset params instead of churning CDN caches on every run; the generated head tail, the generated 404 page, late-pass metas and lazy-load attributes are excluded from the hash so reruns stay stable
- CLI subcommands mirroring prestruct's surface: `freestruct validate` (config-only preflight, exit 1 on fatal errors, no output touched), `freestruct init [dir]` (scaffolds the init kit into `<dir>/docs`, never clobbers) and `freestruct help` (with the `--help` flag alias)
- `FREESTRUCT_URL` env override implemented (previously documented but never honored): replaces `site.url` before every canonical/sitemap/feed consumer, announced loudly in the run output
- HTML-attribute escaping for every injected og/twitter/canonical value and JSON-safe literals inside the generated JSON-LD (a raw `<` in a value renders as `\u003c` and can no longer close the script tag early)
- `og:image` ship-when-set parity: no image configured means no `og:image` and no `twitter:image` tag at all (a bare tag pointing at the site root is a broken card); `twitter:description` now accompanies `twitter:title`
- `author` config key: ships a schema.org `Person` under `"founder"` on the Organization JSON-LD block (previously documented but never implemented)
- Per-page data comments (`<!-- freestruct: {...} -->`) implemented: title, description, ogType, ogImage, twitterCard, plus `article:published_time` / `article:author` / `article:section` companions (also previously documented but never implemented); unknown keys and malformed JSON warn loudly, missing-only stays the law
- `jsonLd` config key: a custom JSON-LD object (or array of objects) appended to the injected structured data, gated by the same missing-only rule; a non-object entry is skipped with a loud config warning

### Changed (toolchain + CI bump, rides the 0.9.0 number)

- GitHub Actions on Node-24-compatible majors (GitHub removed the Node 20 action runtime on 2026-09-23): checkout v7, setup-node v7, cache v6, upload-pages-artifact v5, deploy-pages v5; docs/test CI project node 20 -> 22
- Jekyll 4.3 -> 4.4, Ruby 3.3 -> 3.4 in docs CI; Gemfile trimmed of `jekyll-seo-tag` + `jekyll-sitemap` (listed but never loaded by config)
- `js-yaml` 4 -> 5.5.0 (ESM named-import migration, battery-verified); pagefind CI pin 1.5.0 -> 1.5.2 (installer cache key bumped); prismjs CDN 1.29 -> 1.30
- Release packaging validated dry: `npm pack` tarball is exactly the 25-file files whitelist (bin + engine + init + LICENSE/README/package.json); the GitHub release source tar mirrors the tracked tree (the battery fixture's pre-built `_site` ships by design - it is the battery's input state)
- `docs/discussions/announcing-v1.0.0.md` draft added (the prestruct-style Discussions post, ready for the tag)

## [0.6.0] - 2026-10-21

Phase 2 of the v1.0.0 rehaul (PRD: labs/prd-freestruct.md) - the config contract becomes honest: schema-checked, diagnosed, opinionated defaults.

### Changed
- **Config name**: `docs/freestruct.config.yml` is the primary config name; the legacy `docs/ssr-config.yml` is still read for back-compat (discovery walks up looking for the new name first, then the old one).
- **Config schema + diagnostics**: unknown top-level/nested keys, and flags that exist but no longer do anything (`preserveExistingMeta`, `cacheBusting.hash`), produce loud `[freestruct] config warning: ...` lines. Nothing in a config file dies silently anymore.
- **`search.json` is opt-in** (owner call, issue #13 policy): only generated when `searchIndex: true`. Default runs no longer ship a competing search index alongside whatever the site already uses.
- **FAST_FAIL exit codes**: 1 config fatal, 2 template missing, 3 output dir missing; new `--tolerant` flag downgrades fatal config errors to exit 0 (CI tolerance mode, opt-in).
- **README config reference**: every key documented in one table (previous state: flags like `minify`, `hashInCanonicalUrl`, `assetQueryParam`, `runHooks` existed in code but nowhere in docs).

### Fixed
- **Sub-path installs (issue #3, crashtest class)**: `basePath` is now the canonical-prefix contract - canonical/sitemap/feed/search URLs become `site.url + basePath + relative slug`, never stripping the prefix and never doubling it when the output tree nests the deploy directory. A follow-on audit pass found the same class hiding in three more spots now also under the contract: the `robots.txt` sitemap pointer, the RSS channel link and `atom:link` self-reference, and the generated 404's home link (its old hard-coded text/`links` guess never resolves on any layout).
- **Snippet placeholders actually substitute (issue #10)**: custom snippets (`inject-header.html`, `inject-body-start.html`, `inject-footer.html`) now get `{{siteName}}`/`{{siteUrl}}`/`{{buildHash}}`/... replaced, matching what the docs always claimed; comments still stripped before injection.
- **Template comment drift (issue #10)**: `inject-footer.html` no longer claims it is injected after `</body>` (code injects before).

### Batteries
- New pins: renamed-config discovery, legacy back-compat, diagnostics warnings, `--tolerant`, exit codes, basePath one-prefix semantics (both tree shapes), opt-in search - plus (pass 16) the two purge-hook canaries that gave the shell-command surface zero-trust coverage (disabled-by- default proof + truthful substitution proof, battery now 41 pins), and the basePath pin grew robots/feed/404-pointer assertions. `scan.js`'s robots-meta stripper now has its one intended caller (the 404 pipeline had been duplicating its regex).

### Docs (Phase 3 frame port + Phase 4 hardening)
- Single-source nav: `docs/_data/nav.yml` is now THE menu layer (top nav and sidebar both render `site.data.nav`); `_plugins/nav_generator.rb` and the `generateNav`/`nav_sections`/`nav_order` config knobs are deleted (the retired-key diagnostics still catch stragglers).
- Docs-audit gates ported from prestruct (`scripts/run-docs-audit.cjs`, wired into test.yml CI): frontmatter, links, nav symmetry, style, and truthfulness (docs-promised CLI flags and config keys must exist).
- Real docs warts caught by the first audit run are fixed: a missing fence closer in the config reference that had silently flipped parity for the whole file, CDN purge examples that showed top-level `purge:` (invalid nested shape), a `hash: true` example of a retired key, stale `ssr-config.yml` references across guides renamed to `freestruct.config.yml`, emoji in prose, untagged code fences, and a broken layout link in the style guide.
- README rewritten around a working quick start (install - config - build - verify - flags), an honest opt-in search story, and a Releases section; version pinned (0.6.0, frozen per owner call).
- Pagefind indexing in the docs workflow moved to the official npm dist (`npm install --no-save pagefind` + `npx pagefind`); the global install is gone. (Now pinned `pagefind@1.5.0` and cache-guarded by version after step telemetry showed a 355s cold binary resolution on runners.)
- Link-check graduated: the docs CI now runs the injector with `--strict`, so broken internal links fail the GitHub Pages build (report-only stayed the default for consumers).
- **Tarball e2e is a committed CI gate** (`scripts/e2e-install.cjs`, wired into both test.yml and publish.yml): packs the real tarball, installs it fresh, and drives the README quick start through the bin shim.
- Two fresh-install bugs it caught (both invisible in repo-shape runs): template resolution now falls back to the package-shipped `_freestruct/` directory instead of exiting 2 on every consumer install, and the main-module guard is symlink-safe so the npm-installed `freestruct` command actually runs instead of exiting 0 silently.
- The battery version pin now enforces exactly 0.6.0 (owner freeze) across package.json, README, and CHANGELOG.
- First real `--strict` CI run harvested and green: `docs.yml` itself was unparseable YAML (unquoted `cd:` / `--strict:` inside step names), which had silently disabled the Pages verifier for two pushes - workflow files are now battery-pinned to parse, and strict mode's first catch (three production-404 links in the style guide, two of them pretty-permalink `.html`-suffix mistakes, one pointing outside the built tree) is fixed.

### Crashtest pack surface (owner-directed)
- **`packs/` is now a shipped repo surface** (`packs/README.md` covers crashtest, the one-surface pack model, and links; adoption is one `packs:`   line) with the first pack: **`freestruct-docs-shapes` 0.1.1** (0.1.1: the noindex oracles tightened to true content-shape after a docs page that legitimately DISCUSSES noindex false-positived EXPLOITED in the live dogfood - a shape lesson, recorded in the source) - five zero-dependency, zero-socket attacks over a freestruct-built docs tree as served by any static host: hostile-traversal-404, gen404-noindex-canary (#11 contract), noindex-artifact-leak (#5 rule), canonical-query-poison, sitemap-xml-shape-canary (#9 escape class).
- Dogfood wiring: `labs/static-site-target.js` (GitHub Pages-class static host double) + root `crashtest.config.js` (`SITE_ROOT`, default `docs/_site`); docs CI runs the campaign against the built tree after the strict step (EXPLOITED rows fail the Pages build).
- `scripts/packs-selftest.cjs` proves the teeth both ways: the hardened build holds every attack as REFUSED, a deliberately regressed tree trips every planted oracle. The pack surface is battery-pinned (39/39).

### Docs + repo surface (owner-directed)
- **README completely rewritten** around the verified quick start, with the full crosslink surface: the docs site (freestruct.creadev.org), the Creadev docs system, the family sites (prestruct.creadev.org, docs.creadev.org/prestruct, crashtest), and the agent/ops meta files.
- **AGENTS.md + DEPLOY.md added at the repo root**, crosslinked with each other and the README: house rules, gates, phase discipline (AGENTS) and the Pages pipeline + npm release runbook + cache discipline (DEPLOY).
- **Docs-audit gates extended (cherry-picked from the vant/prestruct gate family):** the English-only language gate (`scripts/check-language.cjs`, longest-Unicode-script-run detection with URL/import exemption) and the vant voice/style checks (no em/en dashes in prose with CHANGELOG exempt, tabs, table-row shape, inline-code-as-data posture). A new codefmt gate pins every engine source header to `// engine/<file>.js - <purpose>` so comments tell the reader where they are after any move.
- **Repo hygiene:** `.gitignore` modernized (build outputs, env files, tool caches, crashtest run artifacts, editor noise) and `.ignore` added so search-space stays clean beyond git's own interest.

### House structure (prestruct-pattern, owner-directed)
- **`engine/`** is the shipped runtime (`engine/inject.js` + the eight lib modules, previously `docs/lib/`); `main`/`exports` point at it; the CLI is a thin `bin/freestruct.mjs` shim (prestruct's `bin/cli.mjs` pattern).
- **`engine/_freestruct/`** is the canonical packaged template set; `docs/_freestruct/` (the example site) and **`init/`** (new consumer scaffold kit: `VERSION`, `README`, starter config, template copies) hold synced copies. `scripts/sync-templates.mjs check` is a CI drift gate (the W1 engine-drift lesson, encoded).
- `/docs` stays the example (no new example folder); Jekyll no longer copies source code into `_site` (the `docs/lib` leak is gone).
- `files` whitelist is `bin/`, `engine/`, `init/` (with `node_modules` and dist exclusions); the package now also `exports ./init/*` so the kit is consumable via `cp -r node_modules/freestruct/init/docs .`.
- no compat shims for old paths: the package was never published, and there are no external consumers yet; the version freeze (0.6.0) stays.

## [0.5.0] - 2026-10-21

Phase 1 of the v1.0.0 rehaul (PRD: labs/prd-freestruct.md) - runtime decision lands, the monolith dies, and the behavior-changing wart classes get fixed.

### Changed
- **ESM runtime**: package is now `"type": "module"`, engines `node >= 20` (owner-ratified decision).
- **Module decomposition**: the 577-line `inject.js` monolith is now eight focused modules - `config.js`, `scan.js`, `seo.js`, `xmllike.js`, `notfound.js`, `linkcheck.js`, `search.js`, `hooks.js` - with a single CLI orchestrator (`docs/lib/inject.js`) that composes named steps.
- **Root resolution**: the config is discovered by walking UP from the cwd (running from a repo subdir works); templates/snippets resolve next to the config file; the output dir defaults to `<configDir>/_site`.

### Fixed
- **XML correctness class (issue #9)**: sitemap/RSS values are XML-escaped through one shared helper; sitemap entries carry a real per-page `<lastmod>` (the page's own mtime, not the build time); RSS `pubDate` comes from each page's mtime instead of one shared build stamp.
- **noindex honored by default (issue #5, owner call)**: pages carrying a noindex robots meta no longer ship into sitemap.xml, feed.xml, or search.json. `--strict` retains a tripwire against future leak classes.
- **404 pipeline (issue #11)**: generated 404s get the full SEO injection (canonical, OG, JSON-LD, description) plus the noindex meta the CHANGELOG has claimed since 0.2.2; user-supplied 404.html files get the same treatment instead of a build-tag-only pass; 404 pages feed the late passes (reading-time/last-modified/lazy-load) consistently; they remain excluded from sitemap/feed/search.
- **Plain description meta**: bare pages now actually receive the template's `<meta name="description">` (0.4.x silently dropped it).
- **Root page slugs**: the root `index.html` has canonical/og:url/sitemap loc `/` (was the pageUrl precedence wart `/index`); search.json URLs are built from scanned slugs, ending the `noindex.html` -> `/no` mangling.
- **CLI/flag wiring**: `--strict` and the positional output-dir override no longer collide (was `process.argv[2]` raw-flag capture).

### Wart flips
The battery's Phase 0 wart pins for the above behaviors were consciously flipped to their fixed expectations in the same change. Remaining wart pins (link-check report-only #4, snippet placeholder substitution #10, sitemap basePath handling #3) are Phase 2 work and are still pinned as-is.

## [0.4.0] - 2026-10-21

Phase 0 of the v1.0.0 rehaul (PRD: labs/prd-freestruct.md) - regression-proof the current behavior, make packaging truthful. **Default behavior is unchanged**; the battery pins it, warts included, so Phase 1 refactors cannot silently regress metadata.

### Added
- **Test battery**: `npm test` now runs a real asserting battery (`test/run.js`, Node 20 built-in test runner) against a committed fixture site - SEO injection, missing-only gating, sitemap/robots/feed/search.json, the 404 pipeline (generated + custom), reading-time/last-modified/lazy-load, link check, feature-flag-off run, error-path exits, and CLI flags. Known bugs are pinned as WART assertions (see issues #4, #5, #9, #10, #11).
- **`--version` flag**: prints the package.json version; works with no config present (part of issue #2/#6 packaging truth).
- **`--strict` flag**: opt-in strictness - broken internal links and noindex pages leaking into sitemap/feed/search.json now exit 1 (issue #4 posture; default runs stay report-only).
- **Shebang** on `docs/lib/inject.js` so `npx freestruct` can work (issue #2).
- **CI workflows**: test battery on every push/PR; dormant `publish.yml` (npm Trusted Publisher on `v*` tags, per the prestruct runbook) and `release.yml` (GitHub releases alongside npm publishes).
- **Version truth gate**: the battery pins README == package.json == CHANGELOG versions and parses the README config example as YAML (issues #7, #8).

### Changed
- Engines bumped to Node >= 20 (the pre-ESM step of the runtime decision).

### Wart pins (current behavior, deliberate)
- Root page canonical/og:url/sitemap loc keep a trailing `/index` slug (`pageUrl` precedence bug).
- Search index URLs mangle any page whose filename ends in `index.html` (`noindex.html` -> `.../no`).
- `noindex` pages ship into sitemap/feed/search.json (issue #5).
- XML feeds/sitemaps are assembled without escaping (issue #9) - the fixture's raw-ampersand title pins it.
- Broken links report but exit 0 (issue #4); strict mode opts out.

## [0.3.2] - 2026-05-02

### Added
- **Dynamic Navigation**: Auto-generates nav from docs folder structure. Folders become collapsible sections, files become links. Configure via `nav_sections` and `nav_order` in `_config.yml`.
- **generateNav**: Add config to disable dynamic nav. Set `generateNav: false` to use SSG menu instead (full non-SSG build).
- **Navigation Guide**: New docs/guides/navigation.md covering nav config, sorting, and SSG menu passthrough.
- **Error Handling**: Added validation for config file, YAML parsing, `site` section, output directory, and template file. Exits with clear errors on misconfiguration.
- **Security**: `runHooks` flag - purge hooks disabled by default, must set `runHooks: true` to enable.

### Fixed
- **Purge Hooks**: Code was executing `execSync` but logging "disabled for safety" - inconsistent. Now properly disabled by default.
- **Vant Reference**: Fixed layout comment from "Vant docs" to "Freestruct docs".

### Docs
- Added [Dynamic Navigation](/guides/dynamic-nav) guide
- Updated [ssr-config.yml Reference](/guides/ssr-config) with cacheBusting and runHooks options
- Updated [Cache Busting](/guides/cache-busting) with runHooks documentation
- Updated README Security section with runHooks flag

## [0.3.1] - 2026-05-02

### Added
- **Gap-filling SEO**: freestruct now detects existing SEO from SSG/frontmatter and only injects missing pieces. Avoids duplicating OG, Twitter, JSON-LD, or canonical tags.
- **Frontmatter title**: Extracts title from `<meta name="title">` first (rendered from frontmatter), falls back to `<title>` tag.
- **Description fallback**: Falls back to site config if page has no description (prevents "undefined").

### Fixed
- Description could show as "undefined" when page had no meta description.

### Changed
- Test script now creates output directory automatically.

## [0.3.0] - 2026-04-25

### Added
- **RSS Feed**: Generates feed.xml with all pages. Configure via `generateFeed: true` (on by default).
- **Reading Time**: Injects estimated read time into each page (`<meta name="reading-time">`). Configure via `readingTime: true`.
- **Last Modified**: Injects build timestamp (`<meta name="last-modified">`). Configure via `lastModified: true`.
- **Lazy Loading**: Auto-adds `loading="lazy"` to images. Configure via `lazyLoad: true`.
- **Link Check**: Validates internal links, warns on broken ones. Configure via `linkCheck: true`.
- **Search Index**: Generates search.json for client-side search. Configure via `searchIndex: true`.

### Security
- **Purge Hooks**: Added warning in docs. Commands in `ssr-config.yml` execute via `execSync`. Only run trusted commands.

## [0.2.4] - 2026-04-25

### Added
- **Auto 404 page**: Generates helpful 404.html with search form, links to home/docs, and styled message when no custom 404 exists.
- **Robots.txt**: Auto-generates robots.txt with sitemap reference. Configure via `generateRobots: true` in config.
- **Minify HTML**: Optional HTML minifier (experimental, off by default). Conservative - preserves pre/script/style/textarea content.
- **Custom injection hooks**: Auto-load include files if they exist:
  - `docs/_freestruct/inject-header.html` - before `</head>`
  - `docs/_freestruct/inject-body-start.html` - after `<body>`
  - `docs/_freestruct/inject-footer.html` - before `</body>`
  - Location changed from `_includes` to `_freestruct` to avoid SSG collisions
  - Supports placeholders: `{{siteName}}`, `{{siteUrl}}`, `{{buildHash}}`

### Fixed
- **Asset cache busting consistency**: Fixed bug where assets got stale hash from previous builds. Now properly strips existing `?v=` query params before adding fresh hash. Meta tag and assets always use the same current build hash.
- **Canonical URL injection**: Fixed duplicate canonical tags by removing existing canonical before injecting new one. Each build now has exactly one correct canonical URL.
- **404.html regeneration**: Now properly removes old freestruct-build meta tags when regenerating 404.html.

### Testing Verified
- [x] Build hash updates correctly on each run (different hash each build)
- [x] Assets get same hash as meta tag (consistent across page)
- [x] Old `?v=` params properly stripped (even `?v=old` gets replaced)
- [x] Canonical URL replaced correctly (no duplicates)
- [x] sitemap.xml generates correctly
- [x] 404.html gets fresh hash with search form

## [0.2.3] - 2026-04-25

### Added
- **Asset cache busting**: Automatic `?v={hash}` appended to CSS, JS, images, fonts, icons, wasm, json on every build. Works with any SSG - just scans output HTML and adds query params. Configurable via `cacheBusting.assetQueryParam` (default: true).
- **hashInCanonicalUrl option**: Added `cacheBusting.hashInCanonicalUrl` to optionally add `?v={hash}` to canonical URLs (default: false).
- **Extended asset support**: Now busts fonts (woff, woff2, ttf, otf), icons (ico), and other assets (wasm, json).

### Fixed
- Canonical URLs no longer have `?v=` by default - was causing issues with some setups.

### Docs
- Added "CDN Cache Headers" section with recommended settings for CloudFlare and CloudFront

## [0.2.2] - 2026-04-24

### Added
- **Sitemap generation**: `generateSitemap` option creates `sitemap.xml` automatically (frame-agnostic, no SSG plugins needed)
- **404 page generation**: `generate404` option creates `404.html` with SEO meta tags + noindex
- **Custom 404 support**: If `404.html` exists in output dir, use it instead of generating

### Fixed
- 404.html includes `<meta name="robots" content="noindex, nofollow">` to prevent indexing
- Sitemap excludes 404 page

## [0.2.1] - 2026-04-24

### Fixed
- `injectMissingSeo` return type - was returning full HTML causing duplication
- Update URLs for freestruct.creadev.org deployment

### Added
- `basePath` config option to strip subpath from canonical URLs (e.g., `/freestruct`)

### Changed
- Site URL updated to http://freestruct.creadev.org

## [0.2.0] - 2026-04-24

### Fixed
- Broken `inject.js` refactors causing runtime errors
- Source attribution in injected HTML

### Added
- `preserveExistingMeta` option (default: true) - selectively injects only missing tags
- `injectMissingSeo()` - filters tags that already exist on page
- `removeExistingSeo()` - removes existing SEO before clean injection
- Source comment in injected HTML: `<!-- injected by freestruct: https://github.com/dhaupin/freestruct -->`

### Changed
- Reset inject.js to stable baseline version
- Removed unused `process.argv` require

## [0.1.0] - 2026-04-23

### Added
- Frame-agnostic SEO injection for SSG doc sites
- `outputDir` configurable per SSG (Jekyll, Hugo, Docusaurus, etc.)
- Per-page config via `<!-- freestruct: {...} -->` comments
- `preserveExistingMeta` option for selective injection
- Template-based SEO injection
