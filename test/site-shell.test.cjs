const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

function legacyRedirect(href) {
  let redirected = null;
  vm.runInNewContext(fs.readFileSync('site/assets/legacy-reference.js', 'utf8'), {
    URL,
    window: { location: { href, replace: (target) => { redirected = target; } } }
  });
  return redirected;
}

test('legacy documentation links preserve query and fragments under a hosting prefix', () => {
  for (const query of ['family=bear_trap', 'feature=kingshot-quick-guides', 'server=noactualplan-2496']) {
    const original = new URL(`https://example.test/brob-pages/?${query}&vscode-livepreview=true#method-bear_trap-stop`);
    const next = new URL(legacyRedirect(original.href));
    assert.equal(next.pathname, '/brob-pages/ulfgar-bot/');
    assert.equal(next.search, original.search);
    assert.equal(next.hash, original.hash);
  }
  assert.equal(new URL(legacyRedirect('http://localhost:3000/site/index.html?family=wow')).pathname, '/site/ulfgar-bot/');
  assert.ok(legacyRedirect('https://example.test/#method-reminder-create'));
});

test('normal homepage links, anchors, and preview queries do not redirect', () => {
  for (const suffix of ['', '#work', '#wow', '#kingshot', '?vscode-livepreview=true']) {
    assert.equal(legacyRedirect(`https://example.test/${suffix}`), null);
  }
});

test('home and reference share navigation and keep the reference assets relative to the site root', () => {
  const home = fs.readFileSync('site/index.html', 'utf8');
  const reference = fs.readFileSync('site/ulfgar-bot/index.html', 'utf8');
  for (const html of [home, reference]) {
    assert.match(html, /Benjamin Robinson/);
    assert.match(html, /aria-label="Main navigation"/);
    for (const label of ['Home', 'Development', 'WoW', 'Kingshot', 'Bot Reference']) {
      assert.ok(html.includes(`>${label}</a>`));
    }
  }
  assert.match(home, /id="work"/);
  assert.match(home, /id="wow"/);
  assert.match(home, /id="kingshot"/);
  assert.ok(!home.includes('src="assets/app.js"'));
  assert.match(reference, /data-documentation-base="\.\.\/"/);
  assert.match(reference, /src="\.\.\/assets\/app.js"/);
});

test('static checker validates query links and cross-page anchors', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'brob-site-links-'));
  try {
    for (const file of ['index.html', 'ulfgar-bot/index.html', '404.html', 'assets/app.js',
      'assets/legacy-reference.js', 'assets/styles.css', 'data/commands.json', 'data/features.json']) {
      fs.mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
      fs.writeFileSync(path.join(directory, file), '');
    }
    const home = path.join(directory, 'index.html');
    fs.writeFileSync(home, '<a href="ulfgar-bot/?family=wow&amp;server=eternal-defiance">WoW</a><a href="#work">Work</a><section id="work"></section>');
    fs.writeFileSync(path.join(directory, 'ulfgar-bot/index.html'), '<a href="../#work">Work</a>');
    const check = () => spawnSync('ruby', ['scripts/check_site.rb', directory], { encoding: 'utf8' });
    assert.equal(check().status, 0);
    fs.writeFileSync(home, '<a href="ulfgar-bot/#missing">Missing anchor</a>');
    let result = check();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /missing anchor/);
    fs.writeFileSync(home, '<a href="missing/?family=wow">Missing page</a>');
    result = check();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /missing/);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});


test('project display name is Ulfgar-Bot while the directory remains ulfgar-bot', () => {
  const home = fs.readFileSync('site/index.html', 'utf8');
  const reference = fs.readFileSync('site/ulfgar-bot/index.html', 'utf8');
  const app = fs.readFileSync('site/assets/app.js', 'utf8');
  assert.match(home, /<h3>Ulfgar-Bot<\/h3>/);
  assert.match(home, /href="ulfgar-bot\//);
  assert.match(reference, /<title>Ulfgar-Bot Reference<\/title>/);
  assert.match(reference, /class="project-name"[^>]*>Ulfgar-Bot<\/a>/);
  assert.match(app, /'Ulfgar-Bot Reference'/);
  assert.ok(!app.includes('ulfgar-bot Reference'));
});


test('shared headers use the BR home logo and Developer subtitle', () => {
  for (const file of ['site/index.html', 'site/ulfgar-bot/index.html', 'site/404.html']) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /class="site-brand"[^>]*><img class="home-logo" src="(?:\.\.\/)?assets\/PFP\.png"/);
    assert.match(html, /class="site-subtitle">Developer<\/span>/);
  }
});

test('homepage links to both WoW projects with working section navigation', () => {
  const home = fs.readFileSync('site/index.html', 'utf8');
  const pages = {
    WarbandTracker: ['vault-tracking', 'profession-tracking', 'armor-appearance-tracking'],
    WoWUtils: ['armor-appearance-tracker', 'weekly-vault-compiler'],
  };
  for (const [route, sections] of Object.entries(pages)) {
    assert.ok(home.includes(`href="${route}/"`));
    const html = fs.readFileSync(`site/${route}/index.html`, 'utf8');
    for (const section of sections) {
      assert.ok(html.includes(`href="#${section}"`));
      assert.ok(html.includes(`id="${section}"`));
    }
    const companion = Object.keys(pages).find((project) => project !== route);
    assert.ok(html.includes(`href="../${companion}/"`));
  }
});

test('homepage features the public Kingshot Command Center and mentions Codex', () => {
  const home = fs.readFileSync('site/index.html', 'utf8');
  const work = home.match(/<section id="work"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(work, 'development section is present');
  assert.ok(/<h3\b[^>]*>Kingshot Command Center<\/h3>/.test(work), 'the project has a heading');
  assert.ok(
    /<a\b[^>]*\shref="https:\/\/kingshot-command-center\.iamme217\.chatgpt\.site\/?"[^>]*>/.test(work),
    'the public project URL is linked'
  );
  assert.ok(/\bCodex\b/.test(work), 'Codex is mentioned');
});

test('portfolio navigation stays under the hosting prefix from every page', () => {
  const routes = ['', 'development/', 'wow/', 'kingshot/', 'ulfgar-bot/'];
  const root = new URL('https://example.test/brob-pages/');
  for (const route of [...routes, 'raid-journal/', 'WarbandTracker/', 'WoWUtils/', '404.html']) {
    const file = route.endsWith('.html') ? route : route + 'index.html';
    const html = fs.readFileSync(path.join('site', file), 'utf8');
    const nav = html.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, file);
    const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
    const destinations = links.map(([, href]) => new URL(href, new URL(file, root)).href);
    assert.deepEqual(destinations, routes.map((target) => new URL(target, root).href), file);
    if (routes.includes(route)) {
      const current = links.filter(([tag]) => tag.includes('aria-current="page"'));
      assert.equal(current.length, 1, file);
      assert.equal(current[0], links[routes.indexOf(route)], file);
    }
  }
});

test('game pages link to published features for the right community', () => {
  const { features } = JSON.parse(fs.readFileSync('site/data/features.json', 'utf8'));
  for (const [page, server] of [['wow', 'eternal-defiance'], ['kingshot', 'noactualplan-2496']]) {
    const html = fs.readFileSync('site/' + page + '/index.html', 'utf8');
    const links = [...html.matchAll(/href="\.\.\/ulfgar-bot\/\?([^"]+)"/g)];
    assert.ok(links.length > 0, page);
    for (const [, query] of links) {
      const params = new URLSearchParams(query.replaceAll('&amp;', '&'));
      assert.equal(params.get('server'), server);
      if (params.has('feature')) {
        const feature = features.find(({ key }) => key === params.get('feature'));
        assert.ok(feature?.server_keys.includes(server), query);
      }
    }
  }
});

test('nested Pages errors recover under project and domain roots without breaking skip links', () => {
  const { prepare404 } = require('../scripts/prepare_404.cjs');
  const source = fs.readFileSync('site/404.html', 'utf8');
  for (const prefix of ['', '/brob-pages']) {
    const root = 'https://example.test' + prefix;
    const html = prepare404(source, root);
    const missing = root + '/development/missing/page';
    const targets = text => [...text.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(targets(html).map(link => new URL(link, missing).href),
      targets(source).map(link => new URL(link, link.startsWith('#') ? missing : root + '/').href));
  }
});
