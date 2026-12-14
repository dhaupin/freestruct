---
title: Configuration
description: Configure Freestruct for your doc site - site metadata, CDN hooks, cache busting and the output directory, with a quick example and the supported SSGs
nav_order: 2
---

# Configuration

## Overview

See the [Freestruct.config.yml Reference](/guides/freestruct-config) for complete options. Newer surface it covers: `hooks.postBuild` (general post-build commands behind the `runHooks` gate), `indexNow` (key emission + the `freestruct indexnow` post-deploy submission), `ogImageGeneration` (per-page branded OG images), and the slug-glob scoped maps (`jsonLd: {"/blog/**": [...], ...}` plus `og.scoped` image variants).

## Quick Example

```yaml
outputDir: _site

site:
  url: https://example.com
  name: My Docs
  description: Documentation for my project

twitter:
  username: "@handle"
  card: summary

og:
  image: /assets/og-image.png
```

## The identity file (a shell's `site.config.js`)

A site built on coreforge already carries one authored identity file, `site.config.js` at the tree root. When there is no `docs/freestruct.config.yml`, freestruct reads that file instead of refusing to run: `name`, `url`, `description` and `author` are the keys it uses, and every other key in the file belongs to the shell or another engine and is ignored rather than carried onto a page.

```js
// site.config.js
export default {
  name: 'My Docs',
  url: 'https://docs.example.com',
  description: 'Documentation for my project',
  author: { name: 'Example', url: 'https://example.com' },
};
```

The engine config still wins wherever it declares a key, because this engine's own knobs (`linkCheck`, `twitter`, `jsonLd`, `basePath`, `outputDir`) are decisions the site made for this engine, not identity. So a tree can keep both: identity in `site.config.js`, engine behavior in `docs/freestruct.config.yml`.

One consequence worth knowing: `loadConfig()` stays synchronous and YAML-only, and `loadConfigAsync()` is what reads an identity file, because an ES module can only be loaded asynchronously. The CLI uses the async one everywhere.

## Supported SSGs

| SSG | outputDir |
|-----|-----------|
| Jekyll | `_site` |
| Hugo | `public` |
| Docusaurus | `build` |
| VitePress | `.vitepress/dist` |
| MkDocs | `site` |

## Related

- [Getting Started](/getting-started) - Install and set up Freestruct
- [Freestruct.config.yml Reference](/guides/freestruct-config) - All available options
