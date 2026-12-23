const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { orderRaidEntries, raidCatalog, raidArtwork } = require('../site/assets/raid-catalog.js');
const { missingWallpapers } = require('../scripts/list_raid_wallpapers.cjs');

test('split the combined zone, order encounters, and keep unknown bosses visible', () => {
  const entries = ["Kith'ix", "Ula'tek", 'Nymrissa Wavecaller', "Nek'zali the Soulcoiler"]
    .map(boss => ({ raid: 'The Venomous Abyss', boss }));
  entries.unshift({ raid: 'Sporefall', boss: 'Rotmire' }, { raid: 'Future', boss: 'Unknown' });
  const ordered = orderRaidEntries(entries);
  assert.deepEqual(ordered.map(row => row.boss), [
    "Kith'ix", "Nek'zali the Soulcoiler", "Ula'tek", 'Nymrissa Wavecaller', 'Rotmire', 'Unknown'
  ]);
  assert.equal(ordered[3].raid, 'The Tidebound Grotto');
  assert.equal(ordered[0].raid, "The Unbinding of Kith'ix");
  assert.equal(entries[2].raid, 'The Venomous Abyss');
});

test('catalog has unique encounters within a raid and its artwork exists', () => {
  assert.equal(new Set(raidCatalog.map(item => item.raid)).size, raidCatalog.length);
  for (const { expansion, raid, bosses } of raidCatalog) {
    assert.equal(new Set(bosses).size, bosses.length, raid);
    const art = raidArtwork(expansion, raid);
    for (const file of [art.expansion, art.patch?.file].filter(Boolean)) {
      assert.ok(fs.existsSync('site/assets/wow/logos/' + file + '.png'), file);
    }
  }
  const visible = orderRaidEntries(require('../site/data/raid-journal.json').entries)
    .filter(entry => entry.difficulty !== 'LFR');
  const usedLogos = new Set();
  for (const { expansion, raid } of visible) {
    const artwork = raidArtwork(expansion, raid);
    assert.ok(artwork.expansion, expansion);
    usedLogos.add(artwork.expansion + '.png');
    if (artwork.patch) usedLogos.add(artwork.patch.file + '.png');
  }
  assert.deepEqual(new Set(fs.readdirSync('site/assets/wow/logos')), usedLogos);
  assert.equal(raidArtwork('Midnight', 'Sporefall').patch.file, 'revelations');
});

test('wallpaper checklist counts a boss once and considers recordings across difficulties', () => {
  const row = { raid: 'Raid', boss: 'One', difficulty: 'Heroic', percentile: 0 };
  const entries = [row, { ...row, spec: 'Fire' }, { ...row, boss: 'Two' },
    { ...row, boss: 'Two', difficulty: 'Mythic', youtube: 'abcdefghijk' },
    { ...row, boss: 'Three', difficulty: 'LFR' }, { ...row, boss: 'Four', percentile: null }];
  assert.deepEqual(missingWallpapers(entries).map(item => item.boss), ['One']);
});

test('The Dreamrift follows The Voidspire in the displayed raid order', () => {
  const raids = raidCatalog.map(({ raid }) => raid);
  assert.ok(raids.includes('The Voidspire'));
  assert.equal(raids[raids.indexOf('The Voidspire') + 1], 'The Dreamrift');
});

test('the checklist recognizes local wallpapers without changing imported records', () => {
  const kill = { raid: 'The Venomous Abyss', difficulty: 'Heroic', percentile: 90 };
  assert.deepEqual(missingWallpapers([{ ...kill, boss: 'Sszorak' }, { ...kill, boss: 'The Coiled Altar' }]), []);
});

test('Amirdrassil is excluded from the journal and wallpaper checklist', () => {
  const entries = [{ raid: "Amirdrassil, the Dream's Hope", boss: 'Gnarlroot', difficulty: 'Heroic', percentile: 90 }];
  assert.deepEqual(orderRaidEntries(entries), []);
  assert.deepEqual(missingWallpapers(entries), []);
});
