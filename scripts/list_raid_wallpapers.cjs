const { orderRaidEntries, raidWallpaper, twitchRecording } = require('../site/assets/raid-catalog.js');

function missingWallpapers(entries) {
  const encounters = new Map();
  for (const entry of orderRaidEntries(entries)) {
    if (entry.difficulty === 'LFR') continue;
    const key = JSON.stringify([entry.raid, entry.boss]);
    if (!encounters.has(key)) encounters.set(key, { raid: entry.raid, boss: entry.boss });
    const encounter = encounters.get(key);
    if (Number.isFinite(entry.percentile)) encounter.parsed = true;
    if (entry.youtube || raidWallpaper(entry) || twitchRecording(entry.raid, entry.boss).length) encounter.hasMedia = true;
  }
  return [...encounters.values()].filter(item => item.parsed && !item.hasMedia);
}

if (require.main === module) {
  const { entries } = require('../site/data/raid-journal.json');
  const missing = missingWallpapers(entries);
  console.log('# Raid Journal Wallpaper Checklist\n');
  console.log(`${missing.length} bosses with a recorded parse and no linked video or wallpaper. LFR is excluded.`);
  let raid;
  for (const item of missing) {
    if (raid !== item.raid) {
      raid = item.raid;
      console.log(`\n## ${raid}\n`);
    }
    console.log(`- [ ] ${item.boss}`);
  }
}

module.exports = { missingWallpapers };
