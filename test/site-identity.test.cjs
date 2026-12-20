'use strict'

// One identity, three files that carry it.
//
// site.config.js is the declaration; docs/_config.yml is what Jekyll serves and
// docs/freestruct.config.yml is what the engine injects. Both are hand-kept, so
// nothing else notices when one drifts - a renamed site would deploy a docs
// lane still announcing the old name, and the engine would inject JSON-LD for a
// site the identity no longer describes.
//
// The docs description is not compared: `_config.yml`'s is the meta description
// for the docs pages (and is sized for the meta window), while the identity's
// is the site's one line. Comparing them would force one file to lie.

const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join, resolve } = require('node:path')
const yaml = require('js-yaml')

const ROOT = resolve(__dirname, '..')
const yamlAt = (path) => yaml.load(readFileSync(join(ROOT, path), 'utf8'))
const identity = async () => (await import(join(ROOT, 'site.config.js'))).default

test('identity: site.config.js satisfies the published contract', async () => {
  const { validateSite } = await import('site-identity')
  assert.deepEqual(validateSite(await identity()), [])
})

test('identity: the engine config carries the identity, not a copy of it', async () => {
  const site = await identity()
  const config = yamlAt('docs/freestruct.config.yml')
  assert.equal(config.site.name, site.name)
  assert.equal(config.site.url, site.url)
  assert.equal(config.site.description, site.description)
})

test('identity: the docs lane serves the identity at the mount it declares', async () => {
  const site = await identity()
  const docs = yamlAt('docs/_config.yml')
  assert.equal(docs.title, site.name)
  assert.equal(String(docs.url ?? '') + String(docs.baseurl ?? ''), site.docs.url)
})
