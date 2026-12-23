const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

class Element {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
    this.value = '';
    this.classes = new Set();
    this.classList = {
      toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name)
    };
  }
  setAttribute(key, value) { this.attrs[key] = value; }
  focus() { this.focused = true; }
  addEventListener(name, fn) { this[name] = fn; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  set textContent(value) { this.text = value; }
  get textContent() { return (this.text || '') + this.children.map(node => node.textContent).join(''); }
  all(tag) { return [...(this.tag === tag ? [this] : []), ...this.children.flatMap(node => node.all(tag))]; }
}

async function render(entries, query = '') {
  const journal = new Element('div');
  const layout = new Element('div');
  const cards = new Element('button');
  const table = new Element('button');
  const elements = {
    '#raid-journal-content': journal,
    '#journal-layout': layout,
    '#journal-view-cards': cards,
    '#journal-view-table': table
  };
  const document = {
    querySelector: selector => elements[selector],
    createElement: tag => new Element(tag)
  };
  const fetch = async path => ({ ok: path === '../data/raid-journal.json', json: async () => ({ entries }) });
  const window = {
    location: new URL('https://example.test/raid-journal/' + query),
    history: { pushState: (_state, _unused, url) => { window.location.href = url.href; } },
    addEventListener(name, fn) { this[name] = fn; }
  };
  const context = vm.createContext({ URL, document, fetch, window });
  for (const script of ['raid-catalog.js', 'raid-journal.js']) {
    vm.runInContext(fs.readFileSync(`site/assets/${script}`, 'utf8'), context, { filename: script });
  }
  await new Promise(resolve => setImmediate(resolve));
  return Object.assign(journal, { cards, table, window });
}

const kill = {
  raid: 'Example', boss: 'Watcher', difficulty: 'Heroic', character: 'One', spec: 'Frost', metric: 'DPS',
  firstKill: '2026-03-01', firstLog: 'https://www.warcraftlogs.com/reports/Example?fight=1',
  bestLog: 'https://www.warcraftlogs.com/reports/Example?fight=5', percentile: 97
};

test('journal keeps distinct fights, preserves zero percentiles and combines filters', async () => {
  const journal = await render([kill, { ...kill, character: 'Two', spec: 'Fire', metric: 'DPS', percentile: 0 },
    { ...kill, difficulty: 'Mythic', bestLog: 'https://warcraftlogs.com.example/' }], '?view=table');
  assert.match(journal.textContent, /2 boss kills/);
  assert.equal(journal.all('a').length, 5);
  assert.deepEqual(journal.all('a').slice(1, 3).map(a => a.attrs.href), [kill.firstLog, kill.bestLog]);
  assert.equal(journal.all('time')[0].attrs.datetime, kill.firstKill);
  const filter = (field, value) => {
    const select = journal.all('select').find(node => node.attrs.id === 'raid-journal-' + field);
    select.value = value;
    select.change();
  };
  filter('character', 'Two');
  assert.match(journal.textContent, /DPS · 0th percentile/);
  assert.equal(journal.all('tbody')[0].children.length, 1);
  filter('difficulty', 'Mythic');
  assert.equal(journal.all('table').length, 0);
  filter('character', '');
  assert.match(journal.textContent, /DPS · 97th percentile/);
});

test('empty and invalid journals have distinct status messages', async () => {
  assert.match((await render([])).textContent, /No raid kills have been published/);
  assert.match((await render(null)).textContent, /could not be loaded/);
});

test('highest clear wins before percentile and the best spec retains the first kill', async () => {
  const journal = await render([
    { ...kill, difficulty: 'Normal', percentile: 100 },
    { ...kill, percentile: 15 },
    { ...kill, spec: 'Fire', percentile: 89, firstKill: '2026-03-02', firstLog: kill.bestLog }
  ], '?view=table');
  const rows = () => journal.all('tbody')[0].children;
  assert.equal(rows().length, 1);
  assert.match(rows()[0].textContent, /Heroic.*Fire.*89th/);
  assert.equal(journal.all('time')[0].attrs.datetime, '2026-03-01');
  assert.equal(journal.all('a')[0].attrs.href, kill.firstLog);
  const spec = journal.all('select').find(select => select.attrs.id === 'raid-journal-spec');
  spec.value = 'Frost';
  spec.change();
  assert.match(rows()[0].textContent, /Heroic.*Frost.*15th/);
});

test('Heroic and Mythic stay separate with the matching videos and historical scores', async () => {
  const journal = await render([
    { ...kill, percentile: 98.99, youtube: 'abcdefghijk' },
    { ...kill, difficulty: 'Mythic', percentile: 47.63, youtube: 'invalid/' },
    { ...kill, difficulty: 'Normal', percentile: 100 }
  ], '?view=table');
  const rows = journal.all('tbody')[0].children;
  assert.equal(rows.length, 2);
  assert.match(rows[0].textContent, /Mythic.*47th/);
  assert.match(rows[1].textContent, /Heroic.*98th/);
  const videos = journal.all('a').filter(a => a.attrs.href.includes('youtube.com'));
  assert.deepEqual(videos.map(a => a.attrs.href), ['https://www.youtube.com/watch?v=abcdefghijk']);
  const difficulty = journal.all('select').find(select => select.attrs.id === 'raid-journal-difficulty');
  difficulty.value = 'Heroic';
  difficulty.change();
  assert.equal(journal.all('tbody')[0].children.length, 1);
  assert.match(journal.all('tbody')[0].textContent, /Heroic/);
});

test('LFR records never populate the filters or boss results', async () => {
  const lfr = { ...kill, difficulty: 'LFR', boss: 'Hidden', raid: 'Hidden Raid' };
  const journal = await render([lfr, kill]);
  assert.doesNotMatch(journal.textContent, /LFR|Hidden/);
  assert.match((await render([lfr])).textContent, /No raid kills/);
});

test('default cards group difficulties and activate only a selected YouTube player', async () => {
  const journal = await render([
    { ...kill, expansion: 'Midnight', difficulty: 'Mythic', youtube: 'abcdefghijk' },
    { ...kill, expansion: 'Midnight' },
    { ...kill, boss: 'Other', youtube: 'invalid/' }
  ]);
  const cards = journal.all('article');
  assert.equal(cards.length, 2);
  assert.match(cards[0].textContent, /Mythic.*Heroic/);
  assert.equal(journal.all('button').length, 1);
  assert.equal(journal.all('iframe').length, 0);
  journal.all('button')[0].click();
  assert.equal(journal.all('iframe')[0].attrs.src, 'https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1');
});

test('the layout controls preserve filters and reflect the current URL', async () => {
  const journal = await render([kill, { ...kill, boss: 'Other', difficulty: 'Mythic' }], '?view=cards&source=wow#main');
  const filter = journal.all('select').find(select => select.attrs.id === 'raid-journal-difficulty');
  filter.value = 'Heroic';
  filter.change();
  assert.equal(journal.cards.attrs['aria-pressed'], 'true');
  assert.equal(journal.all('article').length, 1);

  const cardsUrl = journal.window.location.href;
  journal.table.click();
  assert.equal(journal.window.location.href, 'https://example.test/raid-journal/?view=table&source=wow#main');
  assert.equal(journal.table.attrs['aria-pressed'], 'true');
  assert.equal(journal.cards.attrs['aria-pressed'], 'false');
  assert.equal(journal.all('tbody')[0].children.length, 1);
  assert.match(journal.all('tbody')[0].textContent, /Watcher/);

  journal.window.location.href = cardsUrl;
  journal.window.popstate();
  assert.equal(journal.cards.attrs['aria-pressed'], 'true');
  assert.equal(journal.table.attrs['aria-pressed'], 'false');
  assert.equal(filter.value, 'Heroic');
  assert.equal(journal.all('article').length, 1);
  assert.match(journal.all('article')[0].textContent, /Watcher/);
});

test('raid choices and both layouts share chronology and artwork', async () => {
  const entries = [
    ['The Dreamrift', 'Chimaerus, the Undreamt God'],
    ['The Voidspire', 'Vorasius'],
    ['The Voidspire', 'Imperator Averzian'],
    ['The Venomous Abyss', 'Nymrissa Wavecaller'],
    ['The Venomous Abyss', "Kith'ix"]
  ].map(([raid, boss]) => ({ ...kill, expansion: 'Midnight', raid, boss }));
  const journal = await render(entries);
  const expected = ["The Unbinding of Kith'ix", 'The Tidebound Grotto', 'The Voidspire', 'The Dreamrift'];
  const filter = journal.all('select').find(select => select.attrs.id === 'raid-journal-raid');
  assert.deepEqual(filter.all('option').slice(1).map(node => node.textContent), expected);
  const bosses = journal.all('h3').map(node => node.textContent);
  assert.deepEqual(bosses.slice(2, 4), ['Imperator Averzian', 'Vorasius']);
  for (const button of [journal.cards, journal.table]) {
    button.click();
    assert.deepEqual(journal.all('h2').map(node => node.textContent), expected);
    const logos = journal.all('header')[0].all('img').map(node => node.attrs.src);
    assert.deepEqual(logos, ['../assets/wow/logos/midnight.png', '../assets/wow/logos/curse-of-ulatek.png']);
  }
  const rows = journal.all('tbody').flatMap(body => body.all('tr'));
  assert.deepEqual(rows.map(row => row.all('td')[0].textContent), bosses);
});

test('Venomous Abyss wallpapers appear once per boss and yield to recordings', async () => {
  const entry = { ...kill, raid: 'The Venomous Abyss', boss: 'Sszorak' };
  const journal = await render([entry, { ...entry, difficulty: 'Mythic' }, { ...entry, boss: 'The Coiled Altar' }]);
  const images = journal.all('article').flatMap(card => card.all('img'));
  assert.deepEqual(images.map(img => img.attrs.src), [
    '../assets/wow/wallpapers/sszorak.png', '../assets/wow/wallpapers/the-coiled-altar.png'
  ]);
  for (const image of images) assert.ok(fs.existsSync('site/raid-journal/' + image.attrs.src));
  assert.equal(journal.all('button').length, 0);
  const recorded = await render([{ ...entry, youtube: 'abcdefghijk' }]);
  assert.equal(recorded.all('button').length, 1);
  assert.ok(!recorded.all('img').some(img => img.attrs.class === 'boss-wallpaper'));
});

test('Soulrender uses a click-to-load Twitch embed and retains the direct link', async () => {
  const journal = await render([{ ...kill, raid: 'Sanctum of Domination', boss: 'Soulrender Dormazain', difficulty: 'Mythic' }]);
  const card = journal.all('article')[0];
  assert.equal(card.all('iframe').length, 0);
  assert.ok(card.all('a').some(link => link.attrs.href === 'https://www.twitch.tv/videos/1142310680'));
  assert.ok(card.all('a').some(link => link.attrs.href === 'https://www.twitch.tv/videos/1080977590'));
  assert.match(card.all('img')[0].attrs.src, /^https:\/\/static-cdn\.jtvnw\.net\//);
  card.all('button')[0].click();
  const embed = new URL(card.all('iframe')[0].attrs.src);
  assert.equal(embed.origin, 'https://player.twitch.tv');
  assert.equal(embed.searchParams.get('video'), 'v1142310680');
  assert.equal(embed.searchParams.get('parent'), 'example.test');
  const picker = card.all('select')[0];
  picker.value = 'https://www.twitch.tv/videos/1080977590';
  picker.change();
  card.all('button')[0].click();
  assert.equal(new URL(card.all('iframe')[0].attrs.src).searchParams.get('video'), 'v1080977590');
});
