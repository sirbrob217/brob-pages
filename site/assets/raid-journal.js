(() => {
  const journal = document.querySelector('#raid-journal-content');
  if (!journal) return;

  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
  const filterFields = [
    ['expansion', 'Expansion'],
    ['raid', 'Raid'],
    ['difficulty', 'Difficulty'],
    ['character', 'Character'],
    ['spec', 'Specialization']
  ];
  const percentileColors = [
    [100, 'gold'], [99, 'pink'], [95, 'orange'], [75, 'purple'], [50, 'blue'], [25, 'green'], [0, 'gray']
  ];

  function element(tag, text, attrs = {}) {
    const node = document.createElement(tag);
    if (text !== null) node.textContent = text;
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    return node;
  }

  function logo(file, alt, className) {
    return element('img', null, {
      src: '../assets/wow/logos/' + file + '.png', alt, class: className, loading: 'lazy'
    });
  }

  function reportUrl(value) {
    if (typeof value !== 'string') return null;

    try {
      const url = new URL(value);
      const validHost = url.hostname === 'www.warcraftlogs.com' || url.hostname === 'warcraftlogs.com';
      return url.protocol === 'https:' && validHost && !url.username && !url.password && !url.port
        ? url.href : null;
    } catch {
      return null;
    }
  }

  function appendLog(cell, entry, field, label) {
    const href = reportUrl(entry[field]);
    if (!href) return;

    cell.append(element('a', label, {
      href,
      'aria-label': `${label} for ${entry.character} on ${entry.boss} (${entry.difficulty})`
    }));
  }

  function appendFirstKill(cell, entry) {
    if (typeof entry.firstKill === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.firstKill)) {
      const date = new Date(entry.firstKill);
      if (Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === entry.firstKill) {
        cell.append(element('time', dateFormat.format(date), { datetime: entry.firstKill }));
      }
    }
    appendLog(cell, entry, 'firstLog', 'First Kill Log');
  }

  function appendBestParse(cell, entry) {
    const percentile = Number.isFinite(entry.percentile) ? Math.floor(entry.percentile) : null;
    if (Number.isInteger(percentile) && percentile >= 0 && percentile <= 100) {
      const [, color] = percentileColors.find(([minimum]) => percentile >= minimum);
      const suffix = [11, 12, 13].includes(percentile) ? 'th' : ['th', 'st', 'nd', 'rd'][percentile % 10] || 'th';
      cell.append(element('span', `${entry.metric} · ${percentile}${suffix} percentile`, {
        class: `raid-journal-percentile is-${color}`
      }));
    }
    appendLog(cell, entry, 'bestLog', `Best ${entry.metric} Log`);
  }

  const columns = [
    ['Boss', (cell, entry) => { cell.textContent = entry.boss; }],
    ['Difficulty', (cell, entry) => { cell.textContent = entry.difficulty; }],
    ['Spec', (cell, entry) => { cell.textContent = entry.spec; }],
    ['First Kill', appendFirstKill],
    ['Best Parse', appendBestParse],
    ['Recording', (cell, entry) => {
      if (typeof entry.youtube === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(entry.youtube)) {
        cell.append(element('a', 'YouTube ↗', {
          href: 'https://www.youtube.com/watch?v=' + entry.youtube,
          'aria-label': 'Watch ' + entry.boss + ' (' + entry.difficulty + ') on YouTube'
        }));
      }
    }]
  ];

  function renderTable(entries) {
    const region = element('div', null, {
      class: 'raid-journal-table-wrap',
      role: 'region',
      'aria-label': entries[0].raid + ' boss kills',
      tabindex: '0'
    });
    const table = element('table', null, { class: 'raid-journal-table' });
    const headers = element('tr', null);
    for (const [label] of columns) headers.append(element('th', label, { scope: 'col' }));
    const head = element('thead', null);
    head.append(headers);
    table.append(head);

    const body = element('tbody', null);
    for (const entry of entries) {
      const row = element('tr', null);
      for (const [label, populate] of columns) {
        const cell = element('td', null, { 'data-label': label });
        populate(cell, entry);
        if (!cell.textContent) cell.textContent = '—';
        row.append(cell);
      }
      body.append(row);
    }
    table.append(body);
    region.append(table);
    return region;
  }

  function recording(entry, wallpaper) {
    const title = entry.boss + ' · ' + entry.difficulty + ' Kill';
    const player = element('div', null, { class: 'kill-player' });
    const button = element('button', null, { type: 'button', 'aria-label': 'Play ' + title });
    const poster = element('img', null, {
      src: wallpaper ? '../assets/wow/wallpapers/' + wallpaper :
        'https://i.ytimg.com/vi/' + entry.youtube + '/maxresdefault.jpg',
      loading: 'lazy', alt: '', referrerpolicy: 'no-referrer'
    });
    poster.addEventListener('error', () => {
      poster.src = 'https://i.ytimg.com/vi/' + entry.youtube + '/mqdefault.jpg';
    }, { once: true });
    button.append(poster, element('span', entry.difficulty + ' Kill'));
    button.addEventListener('click', () => {
      const frame = element('iframe', null, {
        title, src: 'https://www.youtube-nocookie.com/embed/' + entry.youtube + '?autoplay=1',
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: ''
      });
      player.replaceChildren(frame);
      frame.focus();
    });
    player.append(button);
    return player;
  }

  function twitchPlayer(recording) {
    const player = element('div', null, { class: 'kill-player twitch-player' });
    const button = element('button', null, {
      type: 'button', 'aria-label': 'Play ' + recording.title
    });
    const poster = element('img', null, {
      src: recording.thumbnail, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer'
    });
    poster.addEventListener('error', () => { poster.hidden = true; }, { once: true });
    button.append(poster, element('span', recording.difficulty + ' Kill · Twitch'));
    button.addEventListener('click', () => {
      const videoId = new URL(recording.url).pathname.split('/').pop();
      const src = new URL('https://player.twitch.tv/');
      src.searchParams.set('video', 'v' + videoId);
      src.searchParams.set('parent', window.location.hostname);
      src.searchParams.set('autoplay', 'true');
      const frame = element('iframe', null, {
        src: src.href, title: recording.title, allow: 'autoplay; fullscreen', allowfullscreen: ''
      });
      player.replaceChildren(frame);
      frame.focus();
    });
    player.append(button);
    return player;
  }

  function renderCards(rows) {
    const grid = element('div', null, { class: 'boss-grid' });
    const groups = new Map();
    for (const row of rows) {
      const key = JSON.stringify([row.boss, row.character]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    for (const kills of groups.values()) {
      const video = kills.find(kill => /^[a-zA-Z0-9_-]{11}$/.test(kill.youtube || ''));
      const wallpaper = raidWallpaper(kills[0]);
      const twitch = twitchRecording(kills[0].raid, kills[0].boss);
      const preferred = twitch.find(recording => recording.difficulty === kills[0].difficulty) || twitch[0];
      let twitchMedia;
      const card = element('article', null, { class: 'boss-card' });
      const body = element('div', null, { class: 'boss-body' });
      const heading = element('h3', kills[0].boss);
      body.append(heading);
      if (twitch.length) {
        const header = element('div', null, { class: 'boss-recording-header' });
        const links = element('div', null, { class: 'boss-recording-links' });
        for (const recording of twitch) {
          links.append(element('a', recording.difficulty + ' Twitch ↗', {
            href: recording.url, 'aria-label': recording.title + ' on Twitch'
          }));
        }
        header.append(heading, links);
        body.replaceChildren(header);
      }
      if (video) {
        card.append(recording(video, wallpaper));
        body.append(element('a', 'YouTube ↗', {
          class: 'watch-link', href: 'https://www.youtube.com/watch?v=' + video.youtube,
          'aria-label': 'Watch ' + video.boss + ' on YouTube'
        }));
      } else if (preferred) {
        twitchMedia = element('div', null, { class: 'twitch-media' });
        twitchMedia.append(twitchPlayer(preferred));
        card.append(twitchMedia);
      } else if (wallpaper) {
        card.append(element('img', null, {
          class: 'boss-wallpaper', src: '../assets/wow/wallpapers/' + wallpaper,
          width: '1280', height: '720', loading: 'lazy', decoding: 'async', alt: ''
        }));
      }
      for (const kill of kills) {
        const line = element('div', null, { class: 'kill-line' });
        const detail = element('div', null);
        detail.append(element('strong', kill.difficulty), element('span', kill.spec));
        const first = element('div', null);
        appendFirstKill(first, kill);
        const parse = element('div', null);
        appendBestParse(parse, kill);
        line.append(detail, first, parse);
        body.append(line);
      }
      if (twitchMedia && twitch.length > 1) {
        const label = element('label', 'Twitch Recording', { class: 'twitch-choice' });
        const picker = element('select', null);
        for (const recording of twitch) {
          picker.append(element('option', recording.difficulty, { value: recording.url }));
        }
        picker.value = preferred.url;
        picker.addEventListener('change', () => {
          const selected = twitch.find(recording => recording.url === picker.value);
          if (selected) twitchMedia.replaceChildren(twitchPlayer(selected));
        });
        label.append(picker);
        body.append(label);
      }
      card.append(body);
      grid.append(card);
    }
    return grid;
  }

  // Keep Heroic and Mythic separate. For earlier progression, show
  // Normal only when neither higher difficulty is available.
  function bestKills(entries) {
    const bosses = new Map();
    for (const entry of entries) {
      const key = JSON.stringify([entry.raid, entry.boss, entry.character]);
      if (!bosses.has(key)) bosses.set(key, new Map());
      const kills = bosses.get(key);
      const current = kills.get(entry.difficulty);
      if (!current) {
        kills.set(entry.difficulty, entry);
        continue;
      }
      const best = (entry.percentile ?? -1) > (current.percentile ?? -1) ? entry : current;
      const first = entry.firstKill && (!current.firstKill || entry.firstKill < current.firstKill)
        ? entry : current;
      kills.set(entry.difficulty, { ...best, firstKill: first.firstKill, firstLog: first.firstLog });
    }

    return [...bosses.values()].flatMap(kills => {
      const progression = [kills.get('Mythic'), kills.get('Heroic')].filter(Boolean);
      return progression.length ? progression : [kills.get('Normal')];
    });
  }

  function renderJournal(entries, status) {
    if (!entries.length) {
      status.textContent = 'No raid kills have been published yet.';
      return;
    }

    const filters = element('div', null, { class: 'raid-journal-filters' });
    const results = element('div', null, { class: 'raid-journal-results' });
    const controls = new Map();
    const layout = document.querySelector('#journal-layout');
    const cardButton = document.querySelector('#journal-view-cards');
    const tableButton = document.querySelector('#journal-view-table');
    let cards;

    for (const [field, title] of filterFields) {
      const values = [...new Set(entries.map((entry) => entry[field]).filter(Boolean))];
      if (field !== 'expansion' && field !== 'raid') values.sort((a, b) => a.localeCompare(b));
      if (!values.length || (field === 'character' && values.length < 2)) continue;

      const select = element('select', null, { id: `raid-journal-${field}` });
      select.append(element('option', 'All', { value: '' }));
      for (const value of values) select.append(element('option', value, { value }));
      const label = element('label', title);
      label.append(select);
      filters.append(label);
      controls.set(field, select);
      select.addEventListener('change', applyFilters);
    }
    journal.append(filters, results);
    cardButton.addEventListener('click', () => selectView('cards'));
    tableButton.addEventListener('click', () => selectView('table'));
    window.addEventListener('popstate', applyView);
    applyView();
    layout.hidden = false;

    function selectView(view) {
      if (cards === (view === 'cards')) return;

      const url = new URL(window.location.href);
      url.searchParams.set('view', view);
      window.history.pushState(null, '', url);
      applyView();
    }

    function applyView() {
      const showCards = new URL(window.location.href).searchParams.get('view') !== 'table';
      if (cards === showCards) return;

      cards = showCards;
      journal.classList.toggle('journal-cards', cards);
      cardButton.setAttribute('aria-pressed', String(cards));
      tableButton.setAttribute('aria-pressed', String(!cards));
      applyFilters();
    }

    function applyFilters() {
      const visible = bestKills(entries.filter((entry) => {
        for (const [field, select] of controls) {
          if (select.value && select.value !== entry[field]) return false;
        }
        return true;
      }));

      if (visible.length === 0) {
        status.textContent = 'No raid kills match these filters.';
        results.replaceChildren();
        return;
      }

      const kills = new Set(visible.map(({ raid, boss, difficulty }) => JSON.stringify([raid, boss, difficulty]))).size;
      const bosses = new Set(visible.map(({ raid, boss }) => JSON.stringify([raid, boss]))).size;
      status.textContent = `${bosses} ${bosses === 1 ? 'boss' : 'bosses'} · ${kills} boss ${kills === 1 ? 'kill' : 'kills'}`;
      const raids = new Map();
      for (const entry of visible) {
        if (!raids.has(entry.raid)) raids.set(entry.raid, []);
        raids.get(entry.raid).push(entry);
      }
      results.replaceChildren();
      for (const [name, rows] of raids) {
        const section = element('section', null, { class: 'journal-raid' });
        const heading = element('header', null, { class: 'raid-heading' });
        const { expansion } = rows[0];
        const artwork = raidArtwork(expansion, name);
        if (artwork.expansion) heading.append(logo(artwork.expansion, '', 'expansion-logo'));
        if (expansion) heading.append(element('p', expansion, { class: 'eyebrow' }));
        heading.append(element('h2', name));
        if (artwork.patch) heading.append(logo(artwork.patch.file, artwork.patch.name, 'patch-logo'));
        section.append(heading);
        if (twitchCollectionRaids.has(name)) {
          section.append(element('a', 'Boss Kills on Twitch ↗', { class: 'text-link', href: twitchBossKills }));
        }
        section.append(cards ? renderCards(rows) : renderTable(rows));
        results.append(section);
      }
    }
  }

  function validEntry(entry) {
    return entry && ['raid', 'boss', 'difficulty', 'character', 'spec'].every((field) =>
      typeof entry[field] === 'string' && entry[field].trim() !== '') &&
      entry.metric === 'DPS' && ['LFR', 'Normal', 'Heroic', 'Mythic'].includes(entry.difficulty);
  }

  async function loadJournal() {
    const status = element('p', 'Loading raid journal…', { class: 'raid-journal-status', role: 'status' });
    journal.replaceChildren(status);

    let data;
    try {
      const response = await fetch('../data/raid-journal.json');
      if (!response.ok) throw new Error(`Raid journal request failed (${response.status})`);
      data = await response.json();
      if (!Array.isArray(data?.entries) || !data.entries.every(validEntry)) {
        throw new Error('Invalid raid journal data');
      }
    } catch {
      status.textContent = 'The raid journal could not be loaded. Please try again later.';
      return;
    }

    renderJournal(orderRaidEntries(data.entries.filter(entry => entry.difficulty !== 'LFR')), status);
  }

  loadJournal();
})();
