const fs = require('node:fs');

// Pages serves this document at the missing URL, at any nesting depth.
function prepare404(html, siteUrl) {
  const root = new URL(siteUrl);
  root.pathname = root.pathname.replace(/\/?$/, '/');
  return html.replace(/\b(href|src)="(?!#)([^"]+)"/g, (attribute, key, value) => {
    if (/^(?:[a-z]+:|\/)/i.test(value)) return attribute;
    return `${key}="${new URL(value, root).pathname}"`;
  });
}

if (require.main === module) {
  const [, , file, siteUrl] = process.argv;
  fs.writeFileSync(file, prepare404(fs.readFileSync(file, 'utf8'), siteUrl));
}

module.exports = { prepare404 };
