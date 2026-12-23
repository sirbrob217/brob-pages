const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const journalPath = path.join(__dirname, '../site/data/raid-journal.json');
const identityFields = ['raid', 'boss', 'difficulty', 'character', 'spec', 'metric'];
const optionalFields = ['firstKill', 'firstLog', 'bestLog', 'percentile', 'expansion', 'youtube'];
const entryFields = new Set([...identityFields, ...optionalFields]);

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function isLogUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://') || /\s/.test(value)) return false;

  if (!URL.canParse(value)) return false;

  const url = new URL(value);
  return (
    url.hostname === 'warcraftlogs.com' || url.hostname === 'www.warcraftlogs.com'
  ) && url.protocol === 'https:' && !url.port && !url.username && !url.password;
}

function validateJournal(journal) {
  assert.deepEqual(Object.keys(journal), ['entries']);
  assert.ok(Array.isArray(journal.entries), 'entries must be an array');

  const entriesByIdentity = new Map();
  journal.entries.forEach((entry, index) => {
    const label = `entries[${index}]`;
    assert.ok(entry && typeof entry === 'object' && !Array.isArray(entry), `${label} must be an object`);

    for (const field of Object.keys(entry)) {
      assert.ok(entryFields.has(field), `${label} has an unsupported field: ${field}`);
    }
    for (const field of identityFields) {
      assert.ok(
        typeof entry[field] === 'string' && entry[field].trim().length > 0,
        `${label}.${field} must be a nonempty string`
      );
    }
    assert.equal(entry.metric, 'DPS');
    assert.ok(['LFR', 'Normal', 'Heroic', 'Mythic'].includes(entry.difficulty), label);

    if (entry.youtube != null) assert.match(entry.youtube, /^[a-zA-Z0-9_-]{11}$/);
    if (entry.expansion != null) assert.ok(typeof entry.expansion === 'string' && entry.expansion.trim());
    if (entry.firstKill != null) {
      assert.ok(isCalendarDate(entry.firstKill), `${label}.firstKill must be a valid YYYY-MM-DD date`);
    }
    for (const field of ['firstLog', 'bestLog']) {
      if (entry[field] != null) {
        assert.ok(isLogUrl(entry[field]), `${label}.${field} must be a public HTTPS Warcraft Logs URL`);
      }
    }
    if (entry.percentile != null) {
      assert.ok(
        Number.isFinite(entry.percentile) && entry.percentile >= 0 && entry.percentile <= 100,
        `${label}.percentile must be an number between 0 and 100`
      );
    }

    const key = JSON.stringify(identityFields.map((field) => entry[field].trim().toLowerCase()));
    assert.ok(!entriesByIdentity.has(key), `${label} duplicates entries[${entriesByIdentity.get(key)}]`);
    entriesByIdentity.set(key, index);
  });
}

test('public raid journal records are valid and unique', () => {
  validateJournal(JSON.parse(fs.readFileSync(journalPath, 'utf8')));
});

test('raid journal accepts incomplete records and rejects invalid public data', () => {
  const entry = {
    raid: 'Example Raid',
    boss: 'Example Boss',
    difficulty: 'Normal',
    character: 'Example Character',
    spec: 'Example Spec',
    metric: 'DPS',
    firstKill: null,
    firstLog: null,
    bestLog: null,
    percentile: 0
  };

  validateJournal({ entries: [entry] });

  assert.throws(() => validateJournal({ entries: [entry, { ...entry, character: ' example character ' }] }),
    /duplicates/);
  assert.throws(() => validateJournal({ entries: [{ ...entry, firstKill: '2026-02-29' }] }),
    /valid YYYY-MM-DD/);
  assert.throws(() => validateJournal({ entries: [{ ...entry, firstLog: 'https://warcraftlogs.com.example/' }] }),
    /public HTTPS/);
  assert.throws(() => validateJournal({ entries: [{ ...entry, percentile: 100.5 }] }),
    /number between 0 and 100/);
});
