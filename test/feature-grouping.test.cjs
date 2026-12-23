const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');

// A small DOM substitute tests rendered content and links without dependencies.
class Node {
  constructor(tag) {
    this.tag = tag; this.children = []; this.attributes = {}; this.value = '';
    this.listeners = {}; this.isConnected = true; this.scrollTop = 0;
    const classes = new Set();
    this.classList = {
      remove: name => classes.delete(name),
      toggle(name) {
        if (classes.has(name)) classes.delete(name);
        else classes.add(name);
        return classes.has(name);
      }
    };
  }
  get open() { return 'open' in this.attributes; }
  set open(value) { if (value) this.attributes.open = ''; else delete this.attributes.open; }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolledIntoView = true; }
  setAttribute(key, value) { this.attributes[key] = value; }
  getAttribute(key) { return this.attributes[key] ?? null; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(name, listener) { this.listeners[name] = listener; }
}

function setup(documentationBase = '') {
  const nodes = new Map();
  const requests = [];
  const windowEvents = {};
  const documentEvents = {};
  const historyEntries = [];
  const browser = {
    location: new URL('https://example.test/'), scrollY: 0,
    addEventListener: (name, listener) => { windowEvents[name] = listener; },
    scrollTo() {},
    history: {
      replaceState(state, unused, target) { browser.location = new URL(target, browser.location); historyEntries.push({ type: 'replace', state, url: browser.location.href }); },
      pushState(state, unused, target) { browser.location = new URL(target, browser.location); historyEntries.push({ type: 'push', state, url: browser.location.href }); }
    }
  };
  const context = vm.createContext({
    URL, URLSearchParams, console,
    document: {
      querySelector: (selector) => {
        if (!nodes.has(selector)) {
          const node = new Node('div');
          if (selector === '#documentation') node.setAttribute('data-documentation-base', documentationBase);
          nodes.set(selector, node);
        }
        return nodes.get(selector);
      },
      getElementById: (id) => [...nodes.values()].flatMap(descendants).find((node) => node.attributes.id === id),
      createElement: (tag) => new Node(tag),
      createTextNode: (text) => { const node = new Node('#text'); node.textContent = text; return node; },
      addEventListener(name, listener) { documentEvents[name] = listener; }
    },
    window: browser,
    fetch: (url) => { requests.push(url); return new Promise(() => {}); }
  });
  vm.runInContext(fs.readFileSync('site/assets/reference-examples.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('site/assets/app.js', 'utf8'), context);
  const data = JSON.parse(fs.readFileSync('site/data/features.json', 'utf8'));
  context.fixture = data.features;
  vm.runInContext('automaticFeatures = fixture;', context);
  return { context, nodes, browser, windowEvents, documentEvents, historyEntries, requests, run: (code) => vm.runInContext(code, context) };
}

function descendants(node) {
  return [node, ...node.children.flatMap(descendants)];
}

test('all published features appear exactly once and retain their detail links', () => {
  const { run } = setup();
  const sections = run('[featureCards(groupAutomaticFeatures(automaticFeatures).general), ...automaticFeatureSections(automaticFeatures)]');
  const nodes = Array.from(sections).flatMap(descendants);
  const links = nodes.filter((node) => node.tag === 'a');
  const expected = JSON.parse(fs.readFileSync('site/data/features.json', 'utf8')).features;
  assert.equal(links.length, expected.length);
  assert.equal(new Set(links.map((link) => link.attributes.href)).size, expected.length);
  assert.deepEqual(nodes.filter((node) => node.tag === 'h3' && node.className === 'game-badge').map((node) => node.textContent), ['Kingshot', 'World of Warcraft']);
  for (const feature of expected) {
    assert.ok(links.some((link) => new URL(link.attributes.href, 'https://example.test').searchParams.get('feature') === feature.key));
  }
});

test('search includes full game names, abbreviations, feature details, and current selection', () => {
  const { run, nodes } = setup();
  run("appendFeatureNavigation('world of warcraft', 'wow-dungeon-signups')");
  let rendered = descendants(nodes.get('#family-list'));
  assert.equal(rendered.filter((node) => node.tag === 'a').length, 1);
  assert.ok(rendered.some((node) => node.attributes['aria-current'] === 'page'));
  assert.ok(!rendered.some((node) => node.textContent === 'Kingshot'));
  run("elements.familyList.replaceChildren(); appendFeatureNavigation('wow', '')");
  assert.equal(descendants(nodes.get('#family-list')).filter((node) => node.tag === 'a').length, 1);
  run("elements.familyList.replaceChildren(); appendFeatureNavigation('00:15 UTC'.toLowerCase(), '')");
  rendered = descendants(nodes.get('#family-list'));
  assert.ok(rendered.some((node) => node.attributes.href?.includes('kingshot-gathering-reminders')));
});

test('server filtering removes empty game groups and keeps non-game features', () => {
  const { run, nodes } = setup();
  // Use explicit allocations: upstream Kingshot exports still require allocation synchronization.
  run("automaticFeatures = automaticFeatures.map(feature => ({ ...feature, server_keys: feature.key.startsWith('kingshot-') ? ['kingshot'] : feature.server_keys })); elements.serverFilter.value = 'eternal-defiance'; appendFeatureNavigation('', '')");
  let rendered = descendants(nodes.get('#family-list'));
  assert.ok(!rendered.some((node) => node.textContent === 'Kingshot'));
  assert.ok(rendered.some((node) => node.textContent === 'World of Warcraft'));
  assert.ok(rendered.some((node) => node.textContent === 'Birthday Celebrations'));
  run("elements.familyList.replaceChildren(); appendFeatureNavigation('no such feature', '')");
  assert.equal(nodes.get('#family-list').children.length, 0);
});

test('unmapped future features stay visible outside game groups', () => {
  const { run } = setup();
  assert.equal(run("groupAutomaticFeatures([{ key: 'future-feature' }]).general.length"), 1);
  assert.equal(run('groupAutomaticFeatures([]).games.length'), 0);
});


test('index and navigation separate general commands and game automation with collapsed families', () => {
  const { run, context, nodes } = setup();
  context.commandFixture = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8')).commands;
  run('commands = commandFixture; renderIndex(); renderNavigation()');
  const index = descendants(nodes.get('#documentation'));
  assert.deepEqual(index.filter((node) => node.tag === 'h2').map((node) => node.textContent),
    ['App Interactions', 'General Commands', 'Automated Features', 'Gaming Automation']);
  const navigation = descendants(nodes.get('#family-list'));
  const wow = navigation.find((node) => node.tag === 'summary' && descendants(node).some((child) => child.textContent === '/wow'));
  assert.ok(wow);
  const disclosures = navigation.filter((node) => node.tag === 'details');
  assert.ok(disclosures.length > 1);
  assert.ok(disclosures.every((node) => !('open' in node.attributes)));
  assert.equal(index.filter((node) => node.tag === 'a' && node.textContent === '/wow').length, 1);
  const gaming = index.find((node) => node.className === 'game-feature-group' &&
    descendants(node).some((child) => child.textContent === 'World of Warcraft'));
  assert.ok(descendants(gaming).some((node) => node.tag === 'a' && node.textContent === '/wow'));
  assert.ok(!descendants(gaming).some((node) => node.textContent === 'Games'));
});


test('game children are contained in collapsed parents and selected feature opens its parent', () => {
  const { run, nodes } = setup();
  run("appendFeatureNavigation('', '')");
  let rendered = descendants(nodes.get('#family-list'));
  const games = rendered.filter((node) => node.className === 'game-disclosure');
  assert.equal(games.length, 2);
  assert.ok(games.every((node) => !('open' in node.attributes)));
  assert.equal(games[0].children[0].tag, 'summary');
  assert.equal(games[0].children[0].textContent, 'Kingshot');
  assert.equal(descendants(games[0]).filter((node) => node.tag === 'a').length, 6);
  run("elements.familyList.replaceChildren(); appendFeatureNavigation('', 'kingshot-gift-codes')");
  rendered = descendants(nodes.get('#family-list'));
  const selected = rendered.find((node) => node.className === 'game-disclosure' &&
    descendants(node).some((child) => child.attributes['aria-current'] === 'page'));
  assert.ok('open' in selected.attributes);
});


test('expanded command families use an overview link without repeating their name', () => {
  const { run, context, nodes } = setup();
  context.commandFixture = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8')).commands;
  run('commands = commandFixture; renderNavigation()');
  const disclosures = descendants(nodes.get('#family-list')).filter((node) => node.className === 'command-disclosure');
  for (const disclosure of disclosures) {
    const summary = disclosure.children[0];
    const familyName = descendants(summary).find((node) => node.className === 'family-name').textContent;
    assert.equal(descendants(disclosure).filter((node) => node.textContent === familyName).length, 1);
    const overview = disclosure.children.find((node) => node.tag === 'a');
    assert.equal(overview.className, 'family-overview-link');
    assert.ok(descendants(overview).some((node) => node.textContent === 'Overview'));
    assert.ok(overview.attributes.href.includes('family='));
  }
});

test('Kingshot automation is restricted to NoActualPlan#2496 in published data and navigation', () => {
  const { run, nodes } = setup();
  const commandData = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8'));
  const server = commandData.server_aliases.find((entry) => entry.key === 'noactualplan-2496');
  assert.equal(server.alias, 'NoActualPlan#2496');
  assert.ok(fs.existsSync(`site/${server.icon}`));
  const features = JSON.parse(fs.readFileSync('site/data/features.json', 'utf8')).features.filter((feature) => feature.key.startsWith('kingshot-'));
  assert.equal(features.length, 6);
  for (const feature of features) {
    assert.deepEqual(feature.server_keys, ['noactualplan-2496']);
    assert.equal(feature.availability, server.alias);
  }
  run("elements.serverFilter.value = 'eternal-defiance'; appendFeatureNavigation('', '')");
  assert.ok(!descendants(nodes.get('#family-list')).some((node) => node.textContent === 'Kingshot'));
  run("elements.familyList.replaceChildren(); elements.serverFilter.value = 'noactualplan-2496'; appendFeatureNavigation('', '')");
  assert.equal(descendants(nodes.get('#family-list')).filter((node) => node.tag === 'a' && node.attributes.href.includes('feature=kingshot-')).length, 6);
});


test('automated features use complete non-overlapping buckets with collapsed sidebar parents', () => {
  const { run, nodes } = setup();
  const buckets = run('bucketAutomatedFeatures(groupAutomaticFeatures(automaticFeatures).general)');
  assert.deepEqual(Array.from(buckets, (bucket) => bucket.name), ['Community', 'Events & Reminders', 'Entertainment']);
  const features = Array.from(buckets).flatMap((bucket) => Array.from(bucket.features));
  assert.equal(features.length, 9);
  assert.equal(new Set(features.map((feature) => feature.key)).size, 9);
  const entertainment = buckets.find((bucket) => bucket.name === 'Entertainment');
  assert.ok(entertainment.features.some((feature) => feature.key === 'wordle-reminders'));
  assert.ok(entertainment.features.some((feature) => feature.key === 'instagram-embed-fixes'));
  run("appendFeatureNavigation('', '')");
  const disclosures = descendants(nodes.get('#family-list')).filter((node) => node.className === 'automated-feature-disclosure');
  assert.equal(disclosures.length, 3);
  assert.ok(disclosures.every((node) => !('open' in node.attributes)));
  run("elements.familyList.replaceChildren(); appendFeatureNavigation('events & reminders', '')");
  const results = descendants(nodes.get('#family-list')).filter((node) => node.className === 'automated-feature-disclosure');
  assert.equal(results.length, 1);
  assert.ok('open' in results[0].attributes);
  assert.equal(run("bucketAutomatedFeatures([{ category: 'New Category', key: 'future' }])[0].name"), 'New Category');
});


test('Kingshot prioritizes quick guides and clearly documents live city placements', () => {
  const { run } = setup();
  const group = run("groupAutomaticFeatures(automaticFeatures).games.find((game) => game.name === 'Kingshot')");
  const keys = Array.from(group.features, (feature) => feature.key);
  assert.equal(keys[0], 'kingshot-quick-guides');
  assert.ok(keys.indexOf('kingshot-quick-guides') < keys.indexOf('kingshot-limited-guides'));
  const placements = group.features.find((feature) => feature.key === 'kingshot-canonical-placements');
  assert.equal(placements.name, 'Kingshot live city placements');
  assert.match(placements.details, /snapshot/);
  assert.match(placements.details, /rather than tracking movement in real time/);
  assert.equal(keys.filter((key) => key.includes('placements')).length, 1);
});


test('manual expansion survives navigation rerenders and search does not overwrite it', () => {
  const { run, nodes } = setup();
  run('renderNavigation()');
  let community = descendants(nodes.get('#family-list')).find((node) => node.attributes['data-navigation-group'] === 'bucket:Community');
  community.open = true;
  community.listeners.toggle();
  run('renderNavigation()');
  community = descendants(nodes.get('#family-list')).find((node) => node.attributes['data-navigation-group'] === 'bucket:Community');
  assert.ok(community.open);
  community.open = false;
  community.listeners.toggle();
  run("renderNavigation('community')");
  const searched = descendants(nodes.get('#family-list')).find((node) => node.attributes['data-navigation-group'] === 'bucket:Community');
  assert.ok(searched.open);
  searched.listeners.toggle();
  run('renderNavigation()');
  community = descendants(nodes.get('#family-list')).find((node) => node.attributes['data-navigation-group'] === 'bucket:Community');
  assert.equal(community.open, false);
});

test('subcommand description search reveals matching deep links and hides unrelated siblings', () => {
  const { run, context, nodes } = setup();
  context.commandFixture = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8')).commands;
  run("commands = commandFixture; renderNavigation('add threads')");
  const rendered = descendants(nodes.get('#family-list'));
  const family = rendered.find((node) => node.attributes['data-navigation-group'] === 'family:threads');
  assert.ok(family.open);
  const matches = descendants(family).filter((node) => node.className === 'search-match');
  assert.equal(matches.length, 1);
  const link = matches[0].children[0];
  assert.ok(link.attributes.href.includes('family=threads'));
  assert.ok(link.attributes.href.endsWith('#method-threads-add'));
  assert.ok(!descendants(family).some((node) => node.textContent === '/threads remove'));
});

test('retired Bear Trap links return to the filtered index', () => {
  const { run, browser, context } = setup();
  context.data = require('../site/data/commands.json');
  browser.location = new URL('https://example.test/?family=bear_trap&server=noactualplan-2496#method-bear_trap-stop');
  run('commands = data.commands; serverAliases = new Map(data.server_aliases.map(s => [s.key, s])); renderCurrentRoute()');
  assert.equal(browser.location.href, 'https://example.test/?server=noactualplan-2496');
});

test('all public command and feature routes render their details', () => {
  const { run, browser, context, nodes } = setup();
  context.data = require('../site/data/commands.json');
  run('commands = data.commands; serverAliases = new Map(data.server_aliases.map(s => [s.key, s]))');
  for (const command of context.data.commands) {
    browser.location.search = new URLSearchParams({ family: command.path });
    run('renderCurrentRoute()');
    const rendered = descendants(nodes.get('#documentation'));
    assert.ok(rendered.some(node => node.tag === 'h1' && node.textContent === command.name));
    for (const child of command.subcommands.length ? command.subcommands : [command]) {
      const detail = context.document.getElementById(run('commandAnchor')(child.path));
      assert.ok(detail, child.path);
      const parameters = descendants(detail).filter(node => node.className === 'parameter-name');
      assert.deepEqual(parameters.map(node => node.textContent), child.options.map(option => option.name), child.path);
    }
  }
  for (const feature of context.fixture) {
    browser.location.search = new URLSearchParams({ feature: feature.key });
    run('renderCurrentRoute()');
    assert.ok(descendants(nodes.get('#documentation')).some(node => node.textContent === feature.description), feature.key);
  }
});

test('filter navigation creates history and back/forward restores filter, route, and scroll', () => {
  const { run, context, nodes, browser, windowEvents, historyEntries } = setup();
  context.commandFixture = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8'));
  run("commands = commandFixture.commands; serverAliases = new Map(commandFixture.server_aliases.map(server => [server.key, server])); renderCurrentRoute(); renderNavigation()");
  const filter = nodes.get('#server-filter');
  filter.value = 'the-boys';
  filter.listeners.change();
  assert.equal(browser.location.search, '?server=the-boys');
  assert.ok(historyEntries.some((entry) => entry.type === 'push'));
  run("navigateWithinDocumentation('/?family=threads&server=the-boys#method-threads-add')");
  assert.ok(descendants(nodes.get('#documentation')).some((node) => node.textContent === '/threads'));
  assert.ok(descendants(nodes.get('#documentation')).some((node) => node.attributes.id === 'method-threads-add' && node.scrolledIntoView));
  browser.location = new URL('https://example.test/?server=eternal-defiance');
  windowEvents.popstate({ state: { navigationScrollTop: 42, documentScrollTop: 20 } });
  assert.equal(filter.value, 'eternal-defiance');
  assert.equal(nodes.get('.nav-panel').scrollTop, 42);
  assert.ok(!descendants(nodes.get('#family-list')).some((node) => node.attributes['data-navigation-group'] === 'family:threads'));
  browser.location = new URL('https://example.test/?family=threads&server=the-boys');
  windowEvents.popstate({ state: { navigationScrollTop: 15 } });
  assert.equal(filter.value, 'the-boys');
  assert.ok(descendants(nodes.get('#family-list')).some((node) => node.attributes['data-navigation-group'] === 'family:threads' && node.open));
});


test('nested reference fetches data and server icons from the shared site root', () => {
  const { run, context, requests, browser } = setup('../');
  browser.location = new URL('https://example.test/brob-pages/ulfgar-bot/');
  assert.equal(run("familyUrl('wow')"), '/brob-pages/ulfgar-bot/?family=wow');
  assert.equal(run("featureUrl('kingshot-quick-guides')"), '/brob-pages/ulfgar-bot/?feature=kingshot-quick-guides');
  assert.deepEqual(requests, ['../data/commands.json', '../data/features.json']);
  context.commandFixture = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8'));
  run('serverAliases = new Map(commandFixture.server_aliases.map(server => [server.key, server]))');
  const pills = run("serverPills({server_keys: ['noactualplan-2496']})");
  const image = descendants(pills).find((node) => node.tag === 'img');
  assert.equal(image.attributes.src, '../assets/servers/noactualplan-2496.webp');
});


test('all reference examples exist, map to valid routes, and render accessible full-size links', () => {
  const { run, context } = setup('../');
  const examples = run('referenceExamples');
  const features = JSON.parse(fs.readFileSync('site/data/features.json', 'utf8')).features;
  const commands = JSON.parse(fs.readFileSync('site/data/commands.json', 'utf8')).commands;
  const commandPaths = commands.flatMap((command) => [command.path, ...command.subcommands.map((child) => child.path)]);
  assert.equal(new Set(Array.from(examples, (example) => example.id)).size, examples.length);
  for (const example of examples) {
    const buffer = fs.readFileSync(`site/${example.src}`);
    if (example.src.endsWith('.webp')) {
      assert.equal(buffer.toString('ascii', 8, 16), 'WEBPVP8L');
      const dimensions = buffer.readUInt32LE(21);
      assert.equal((dimensions & 0x3fff) + 1, example.width);
      assert.equal(((dimensions >>> 14) & 0x3fff) + 1, example.height);
    } else {
      assert.equal(buffer.readUInt32BE(16), example.width);
      assert.equal(buffer.readUInt32BE(20), example.height);
    }
    for (const key of example.features) assert.ok(features.some((feature) => feature.key === key));
    for (const key of example.commands) assert.ok(commandPaths.includes(key));
    for (const kind of ['features', 'commands']) {
      for (const key of example[kind]) {
        context.exampleKey = key;
        context.exampleKind = kind;
        const section = run('exampleSections(exampleKind, exampleKey)[0]');
        const rendered = descendants(section);
        const src = `../${example.src}`;
        const image = rendered.find((node) => node.tag === 'img' && node.attributes.src === src);
        const link = rendered.find((node) => node.tag === 'a' && node.attributes.href === src);
        assert.equal(image.attributes.loading, 'lazy');
        assert.ok(image.attributes.alt.length > 20);
        assert.equal(link.attributes.target, '_blank');
        assert.equal(link.attributes.rel, 'noopener noreferrer');
      }
    }
  }
  assert.equal(run("exampleSections('commands', 'misc/changelog').length"), 0);
});

test('quick-guide and conversational-joke examples are not misrepresented as limited guides or slash-command output', () => {
  const { run } = setup();
  assert.equal(run("exampleSections('features', 'kingshot-limited-guides').length"), 0);
  assert.equal(run("exampleSections('commands', 'misc/dad_jokes').length"), 0);
  assert.equal(run("exampleSections('features', 'kingshot-quick-guides').length"), 1);
  assert.equal(run("exampleSections('features', 'ambient-responses').length"), 1);
});

test('the bot reference displays the renamed Kingshot server for legacy exports', () => {
  const { run } = setup();
  assert.equal(run("displayServerName('NoActualPlan#2496')"), 'NotActualHuman#2496');
  assert.equal(run("displayServerName('Eternal Defiance')"), 'Eternal Defiance');
});

test('documentation drawer focuses search and restores the opener on dismissal', () => {
  const { nodes, documentEvents } = setup();
  const toggle = nodes.get('#nav-toggle');
  const search = nodes.get('#family-search');
  for (const dismiss of [
    () => documentEvents.keydown({ key: 'Escape', preventDefault() {} }),
    () => nodes.get('#nav-close').listeners.click()
  ]) {
    toggle.focused = search.focused = false;
    toggle.listeners.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(search.focused, true);
    dismiss();
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(toggle.focused, true);
  }
});
