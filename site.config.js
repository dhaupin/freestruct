// The site's identity, declared once.
//
// `site-identity` (devDependency) validates this shape, and the docs lane reads
// the same facts out of docs/_config.yml and docs/freestruct.config.yml. Two
// hand-maintained files cannot be trusted to agree with a third, so
// test/site-identity.test.cjs refuses any of them that drifts from this one.
// The docs description is deliberately NOT one of those facts: it is the meta
// description for the docs pages, not the site's one-line identity.
export default {
  name: 'freestruct',
  url: 'https://freestruct.creadev.org',
  description: 'Post-build SEO layer for static docs',
  author: 'Creadev.org',
  repo: 'https://github.com/dhaupin/freestruct',
  docs: {
    // The docs ARE this site: the lane deploys to the root, so baseurl is "".
    host: 'https://freestruct.creadev.org',
    baseurl: '',
    url: 'https://freestruct.creadev.org',
  },
}
