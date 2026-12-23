const elements = {
  breadcrumb: document.querySelector('#breadcrumb'),
  content: document.querySelector('#content'),
  documentation: document.querySelector('#documentation'),
  error: document.querySelector('#error-state'),
  familyList: document.querySelector('#family-list'),
  footerVersion: document.querySelector('#footer-version'),
  loading: document.querySelector('#loading-state'),
  navPanel: document.querySelector('.nav-panel'),
  navToggle: document.querySelector('#nav-toggle'),
  navVersion: document.querySelector('#nav-version'),
  search: document.querySelector('#family-search'),
  serverFilter: document.querySelector('#server-filter')
};

const documentationBase = elements.documentation.getAttribute('data-documentation-base') || '';

// Reviewed stable keys keep presentation grouping independent of exported names.
const gameFeatureGroups = [
  { name: 'Kingshot', commands: ['kingshot'], keys: [
    'kingshot-quick-guides', 'kingshot-canonical-placements', 'kingshot-arena-reminders',
    'kingshot-gathering-reminders', 'kingshot-gift-codes', 'kingshot-limited-guides'
  ] },
  { name: 'World of Warcraft', commands: ['wow'], keys: ['wow-dungeon-signups'] }
];

const automatedFeatureBuckets = [
  { name: 'Community', categories: ['Community'] },
  { name: 'Events & Reminders', categories: ['Events'] },
  { name: 'Entertainment', categories: ['Entertainment', 'Games', 'Link Embeds'] }
];

function bucketName(feature) {
  return automatedFeatureBuckets.find((bucket) => bucket.categories.includes(feature.category))?.name || feature.category;
}

function bucketAutomatedFeatures(features) {
  const names = [...automatedFeatureBuckets.map((bucket) => bucket.name),
    ...features.map(bucketName)];
  return [...new Set(names)].map((name) => ({
    name, features: features.filter((feature) => bucketName(feature) === name)
  })).filter((bucket) => bucket.features.length);
}

function automatedFeatureSections(features) {
  return bucketAutomatedFeatures(features).map((bucket) => {
    const section = element('section', { className: 'game-feature-group' });
    section.append(element('h3', { className: 'game-feature-title' }, bucket.name),
      featureCards(bucket.features, 'h4', true));
    return section;
  });
}

// Keep the stable server key and support exports using the former alias.
function displayServerName(value) {
  return value === 'NoActualPlan#2496' ? 'NotActualHuman#2496' : value;
}

function featureTitle(feature) {
  return feature.name.replace(/\b[a-z]+/g, (word, index) => {
    if (index && ['and', 'of', 'the', 'to', 'for', 'on'].includes(word)) return word;
    return word[0].toUpperCase() + word.slice(1);
  });
}

function gameForCommand(command) {
  return gameFeatureGroups.find((game) => game.commands.includes(command.path));
}

function groupAutomaticFeatures(features) {
  const games = gameFeatureGroups.map((group) => ({
    name: group.name,
    features: group.keys.flatMap((key) => features.filter((feature) => feature.key === key))
  })).filter((group) => group.features.length);
  const gameKeys = new Set(gameFeatureGroups.flatMap((group) => group.keys));
  return { general: features.filter((feature) => !gameKeys.has(feature.key)), games };
}

let commands = [];
let automaticFeatures = [];
let documentationVersion = '';
let serverAliases = new Map();

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

function element(tagName, attributes = {}, text = null) {
  const node = document.createElement(tagName);
  Object.entries(attributes).forEach(([name, value]) => {
    if (name === 'className') node.className = value;
    else node.setAttribute(name, value);
  });
  if (text !== null) node.textContent = text;
  return node;
}

function familyUrl(path) {
  const url = new URL(window.location.href);
  const serverKey = elements.serverFilter.value;
  url.search = '';
  url.hash = '';
  url.searchParams.set('family', path);
  if (serverKey) url.searchParams.set('server', serverKey);
  return `${url.pathname}${url.search}`;
}

function featureUrl(key) {
  const url = new URL(window.location.href);
  const serverKey = elements.serverFilter.value;
  url.search = '';
  url.hash = '';
  url.searchParams.set('feature', key);
  if (serverKey) url.searchParams.set('server', serverKey);
  return `${url.pathname}${url.search}`;
}

function indexUrl() {
  const url = new URL(window.location.href);
  const serverKey = elements.serverFilter.value;
  url.search = '';
  url.hash = '';
  if (serverKey) url.searchParams.set('server', serverKey);
  return `${url.pathname}${url.search}`;
}

function selectedFamilyPath() {
  return new URLSearchParams(window.location.search).get('family');
}

function selectedFeatureKey() {
  return new URLSearchParams(window.location.search).get('feature');
}

function selectedServerKey() {
  return new URLSearchParams(window.location.search).get('server');
}

function commandMatchesServer(command, serverKey = elements.serverFilter.value) {
  if (!serverKey) return true;
  return command.server_keys.includes(serverKey) || command.server_keys.includes('all-installed-servers');
}

function featureMatchesServer(feature, serverKey = elements.serverFilter.value) {
  if (!serverKey) return true;
  return feature.server_keys.includes(serverKey) || feature.server_keys.includes('all-installed-servers');
}

function commandAnchor(path) {
  return `method-${path.replaceAll('/', '-').replaceAll(' ', '-').toLowerCase()}`;
}

function serverPills(command) {
  const pills = element('div', { className: 'server-pills', 'aria-label': 'Available servers' });
  command.server_keys.forEach((key) => {
    const server = serverAliases.get(key);
    if (!server) return;

    const pill = element('span', { className: 'server-pill' });
    pill.append(
      element('img', { src: `${documentationBase}${server.icon}`, alt: '', width: '22', height: '22', loading: 'lazy', 'aria-hidden': 'true' }),
      element('span', {}, server.alias)
    );
    pills.append(pill);
  });
  return pills;
}

function signature(command) {
  const parameters = command.options.map((option) => {
    const marker = option.required ? option.name : `${option.name} = optional`;
    return marker;
  });
  return `${command.name}${parameters.length ? `(${parameters.join(', ')})` : ''}`;
}

function optionConstraint(option) {
  const details = [];
  if (option.choices?.length) details.push(`choices: ${option.choices.map((choice) => choice.name).join(', ')}`);
  if (option.min_value !== undefined) details.push(`minimum: ${option.min_value}`);
  if (option.max_value !== undefined) details.push(`maximum: ${option.max_value}`);
  if (option.min_length !== undefined) details.push(`minimum length: ${option.min_length}`);
  if (option.max_length !== undefined) details.push(`maximum length: ${option.max_length}`);
  return details.join('; ');
}

function tagList(command) {
  const tags = element('div', { className: 'tags' });
  tags.append(element('p', { className: 'tag-title' }, 'Permission:'));
  const permissionList = element('ul');
  const permission = element('li');
  permission.append(element('code', {}, command.permission), document.createTextNode(' — required local access level'));
  permissionList.append(permission);
  tags.append(permissionList);

  tags.append(element('p', { className: 'tag-title' }, 'Availability:'));
  const availabilityList = element('ul');
  availabilityList.append(element('li', {}, displayServerName(command.availability)));
  tags.append(availabilityList);
  return tags;
}

function parameterList(command) {
  if (!command.options.length) return null;

  const parameters = element('div', { className: 'tags' });
  parameters.append(element('p', { className: 'tag-title' }, 'Parameters:'));
  const list = element('ul', { className: 'parameter-list' });
  command.options.forEach((option) => {
    const item = element('li');
    const heading = element('div', { className: 'parameter-heading' });
    heading.append(element('span', { className: 'parameter-name' }, option.name));
    heading.append(element('span', { className: 'parameter-type' }, `(${option.type})`));
    if (!option.required) heading.append(element('em', {}, 'optional'));
    item.append(heading, element('p', {}, option.description));

    const constraint = optionConstraint(option);
    if (constraint) item.append(element('p', { className: 'constraint' }, constraint));
    list.append(item);
  });
  parameters.append(list);
  return parameters;
}

function methodDetail(command) {
  const section = element('section', { className: 'method-detail', id: commandAnchor(command.path) });
  const heading = element('h3', { className: 'signature' });
  heading.append(document.createTextNode('# '), element('strong', {}, signature(command)));
  section.append(heading);

  const discussion = element('div', { className: 'discussion' });
  discussion.append(element('p', {}, command.description));
  if (command.details) discussion.append(element('p', {}, command.details));
  section.append(discussion, tagList(command));

  const parameters = parameterList(command);
  if (parameters) section.append(parameters);
  section.append(...exampleSections('commands', command.path, 'h4'));
  return section;
}

function summaryTable(commandsToSummarize) {
  const table = element('table', { className: 'summary-table' });
  const body = element('tbody');
  commandsToSummarize.forEach((command) => {
    const row = element('tr');
    const signatureCell = element('td', { className: 'summary-signature' });
    signatureCell.append(
      element(
        'a',
        { href: `#${commandAnchor(command.path)}`, 'data-documentation-route': '' },
        signature(command)
      )
    );
    row.append(signatureCell, element('td', {}, command.description));
    body.append(row);
  });
  table.append(body);
  return table;
}

function sectionHeading(text) {
  return element('h2', { className: 'section-title' }, text);
}

function exampleSections(kind, key, headingTag = 'h2') {
  const examples = referenceExamples.filter((example) => example[kind].includes(key));
  if (!examples.length) return [];

  const section = element('section', { className: 'doc-section example-section' });
  section.append(element(headingTag, { className: 'section-title' }, examples.length === 1 ? 'Example' : 'Examples'));
  section.append(element('p', { className: 'example-context' },
    'Captured examples may show server-specific bot names and older message text. Open an image to view it at full size.'));
  examples.forEach((example) => {
    const figure = element('figure', { className: 'reference-example' });
    const src = `${documentationBase}${example.src}`;
    const link = element('a', { href: src, target: '_blank', rel: 'noopener noreferrer',
      'aria-label': `Open ${example.title} image at full size (new tab)` });
    link.append(element('img', { src, alt: example.alt, width: example.width, height: example.height,
      loading: 'lazy', decoding: 'async' }));
    const caption = element('figcaption');
    caption.append(element('strong', {}, example.title), element('p', {}, example.caption));
    figure.append(link, caption);
    section.append(figure);
  });
  return [section];
}

function renderFamily(command) {
  const objectKind = command.type === 'chat_input' ? 'Command Family' : 'App Interaction';
  document.title = `${command.name} · Ulfgar-Bot Reference`;
  elements.breadcrumb.replaceChildren(
    element('a', { href: indexUrl(), 'data-documentation-route': '' }, 'Index'),
    document.createTextNode(' » '),
    element('span', {}, `${objectKind}: ${command.name}`)
  );

  const header = element('header', { className: 'object-header' });
  header.append(element('p', { className: 'object-kind' }, objectKind));
  header.append(element('h1', {}, command.name));
  header.append(element('p', { className: 'defined-in' }, `${command.category} · ${displayServerName(command.availability)}`));
  header.append(serverPills(command));

  const overview = element('section', { className: 'doc-section' });
  overview.append(sectionHeading('Overview'), element('p', {}, command.description));
  if (command.details) overview.append(element('p', {}, command.details));
  overview.append(tagList(command));

  const documentedCommands = command.subcommands.length ? command.subcommands : [command];
  const label = command.subcommands.length ? 'Subcommand' : 'Command';
  const summary = element('section', { className: 'doc-section' });
  summary.append(sectionHeading(`${label} Summary`), summaryTable(documentedCommands));

  const details = element('section', { className: 'doc-section' });
  details.append(sectionHeading(`${label} Details`));
  documentedCommands.forEach((subcommand) => details.append(methodDetail(subcommand)));

  elements.documentation.replaceChildren(header, overview, ...exampleSections('commands', command.path), summary, details);
}

function renderFeature(feature) {
  document.title = `${featureTitle(feature)} · Ulfgar-Bot Reference`;
  elements.breadcrumb.replaceChildren(
    element('a', { href: indexUrl(), 'data-documentation-route': '' }, 'Index'),
    document.createTextNode(' » '),
    element('span', {}, `Automated Feature: ${featureTitle(feature)}`)
  );

  const header = element('header', { className: 'object-header' });
  header.append(element('p', { className: 'object-kind' }, 'Automated Feature'));
  header.append(element('h1', {}, featureTitle(feature)));
  header.append(element('p', { className: 'defined-in' }, gameFeatureGroups.some((game) => game.keys.includes(feature.key)) ? displayServerName(feature.availability) : `${feature.category} · ${displayServerName(feature.availability)}`));
  header.append(serverPills(feature));

  const overview = element('section', { className: 'doc-section' });
  overview.append(sectionHeading('Overview'), element('p', {}, feature.description));

  const behavior = element('section', { className: 'doc-section' });
  behavior.append(sectionHeading('What to Expect'), element('p', {}, feature.details));

  elements.documentation.replaceChildren(header, overview, behavior, ...exampleSections('features', feature.key));
}

function commandGroups() {
  const alphabetically = (left, right) => left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });
  return {
    appInteractions: commands
      .filter((command) => command.type !== 'chat_input' && commandMatchesServer(command))
      .sort(alphabetically),
    commandFamilies: commands
      .filter((command) => command.type === 'chat_input' && !gameForCommand(command) && commandMatchesServer(command))
  };
}

function familyCards(group, headingTag = 'h3') {
  const index = element('div', { className: 'family-index' });
  group.forEach((command) => {
    const card = element('article', { className: 'family-index-item' });
    const heading = element(headingTag);
    const commandCount = command.subcommands.length || 1;
    heading.append(element('a', { href: familyUrl(command.path), 'data-documentation-route': '' }, command.name));
    card.append(heading, element('p', {}, command.description));
    card.append(serverPills(command));
    card.append(element('small', {}, `${commandCount} documented command${commandCount === 1 ? '' : 's'}`));
    index.append(card);
  });
  return index;
}

function renderIndex() {
  document.title = 'Ulfgar-Bot Reference';
  elements.breadcrumb.replaceChildren(element('span', {}, 'Reference Index'));

  const header = element('header', { className: 'object-header' });
  header.append(element('p', { className: 'object-kind' }, 'Reference Index'));
  header.append(element('h1', {}, 'Ulfgar-Bot Reference'));
  const selectedServer = serverAliases.get(elements.serverFilter.value);
  const indexContext = selectedServer ? `${documentationVersion} · Available on ${selectedServer.alias}` : documentationVersion;
  header.append(element('p', { className: 'defined-in' }, indexContext));

  const { appInteractions, commandFamilies } = commandGroups();
  const interactionSection = element('section', { className: 'doc-section prose' });
  interactionSection.append(
    sectionHeading('App Interactions'),
    element('p', {}, 'Actions available from Discord’s Apps context menu. Future message and user interactions will appear here automatically.'),
    familyCards(appInteractions)
  );

  const commandSection = element('section', { className: 'doc-section prose' });
  commandSection.append(
    sectionHeading('General Commands'),
    element('p', {}, 'Each family groups related slash commands. Choose a family to see its subcommands, permissions, options, choices, and limits.'),
    familyCards(commandFamilies)
  );

  const matchingFeatures = automaticFeatures.filter((feature) => featureMatchesServer(feature));
  const featureSection = element('section', { className: 'doc-section prose' });
  featureSection.append(
    sectionHeading('Automated Features'),
    element('p', {}, 'These features respond to messages, publish scheduled posts, or maintain community information without requiring a slash command.'),
    ...automatedFeatureSections(groupAutomaticFeatures(matchingFeatures).general)
  );
  elements.documentation.replaceChildren(header, interactionSection, commandSection, featureSection,
    ...automaticFeatureSections(matchingFeatures));
}

function automaticFeatureSections(features) {
  const games = gameFeatureGroups.map((game) => ({
    ...game,
    features: game.keys.flatMap((key) => features.filter((feature) => feature.key === key)),
    families: commands.filter((command) => game.commands.includes(command.path) && commandMatchesServer(command))
  })).filter((game) => game.features.length || game.families.length);
  if (!games.length) return [];
  const section = element('section', { className: 'doc-section prose' });
  section.append(sectionHeading('Gaming Automation'));
  games.forEach((game) => {
    const group = element('section', { className: 'game-feature-group' });
    group.append(element('h3', { className: 'game-badge' }, game.name));
    if (game.families.length) group.append(familyCards(game.families, 'h4'));
    if (game.features.length) group.append(featureCards(game.features, 'h4', true));
    section.append(group);
  });
  return [section];
}

function featureCards(features, headingTag = 'h3', gaming = false) {
  const index = element('div', { className: 'family-index' });
  features.forEach((feature) => {
    const card = element('article', { className: 'family-index-item' });
    const heading = element(headingTag);
    heading.append(element('a', { href: featureUrl(feature.key), 'data-documentation-route': '' }, featureTitle(feature)));
    card.append(heading, element('p', {}, feature.description));
    card.append(serverPills(feature));
    if (!gaming) card.append(element('small', {}, feature.category));
    index.append(card);
  });
  return index;
}

// In-memory only: preserve user choices through route/filter rerenders.
const navigationExpansion = new Map();

function navigationDisclosure(key, className, selected, query) {
  const disclosure = element('details', { className, 'data-navigation-group': key });
  if (query || selected || navigationExpansion.get(key)) disclosure.setAttribute('open', '');
  disclosure.addEventListener('toggle', () => {
    if (!query && disclosure.isConnected) navigationExpansion.set(key, disclosure.open);
  });
  return disclosure;
}

function commandSearchText(command) {
  return [command.name, command.description, ...(command.options || []).flatMap((option) => [option.name, option.description])]
    .join(' ').toLowerCase();
}

function commandMatchesQuery(command, query) {
  const game = gameForCommand(command);
  return !query || [commandSearchText(command), command.category, game?.name, game ? 'Gaming Automation' : '',
    ...command.subcommands.map(commandSearchText)].join(' ').toLowerCase().includes(query);
}

function appendNavigationGroup(title, group, normalizedQuery, selected, target = elements.familyList) {
  const matchingCommands = group.filter((command) => commandMatchesQuery(command, normalizedQuery));
  if (!matchingCommands.length) return;

  if (title) target.append(element('li', { className: 'nav-group-title' }, title));
  matchingCommands.forEach((command) => {
    const item = element('li');
    const link = element('a', { href: familyUrl(command.path), 'data-documentation-route': '' });
    if (command.path === selected) link.setAttribute('aria-current', 'page');
    link.append(element('span', { className: 'family-name' }, command.name));
    if (!gameForCommand(command)) link.append(element('small', {}, command.category));
    let container = item;
    if (command.subcommands.length) {
      container = navigationDisclosure(`family:${command.path}`, 'command-disclosure', command.path === selected, normalizedQuery);
      const summary = element('summary', { className: 'navigation-disclosure' });
      summary.append(element('span', { className: 'family-name' }, command.name));
      if (!gameForCommand(command)) summary.append(element('small', {}, command.category));
      if (command.path === selected) summary.setAttribute('aria-current', 'page');
      container.append(summary);
      item.append(container);
    }
    if (command.subcommands.length) {
      link.replaceChildren(document.createTextNode('Overview'));
      link.className = 'family-overview-link';
    }
    container.append(link);

    if (command.subcommands.length) {
      const children = element('ul', { className: 'subcommand-list' });
      const matchingChildren = command.subcommands.filter((child) => !normalizedQuery ||
        commandSearchText(command).includes(normalizedQuery) || commandSearchText(child).includes(normalizedQuery));
      (matchingChildren.length ? matchingChildren : command.subcommands).forEach((subcommand) => {
        const child = element('li', normalizedQuery && commandSearchText(subcommand).includes(normalizedQuery)
          ? { className: 'search-match' } : {});
        child.append(
          element(
            'a',
            { href: `${familyUrl(command.path)}#${commandAnchor(subcommand.path)}`, 'data-documentation-route': '' },
            subcommand.name
          )
        );
        children.append(child);
      });
      container.append(children);
    }
    target.append(item);
  });
}

function featureNavigationItems(features, selected, gaming = false) {
  return features.map((feature) => {
    const item = element('li');
    const link = element('a', { href: featureUrl(feature.key), 'data-documentation-route': '' });
    if (feature.key === selected) link.setAttribute('aria-current', 'page');
    link.append(element('span', { className: 'family-name' }, featureTitle(feature)));
    if (!gaming) link.append(element('small', {}, feature.category));
    item.append(link);
    return item;
  });
}

function appendFeatureNavigation(normalizedQuery, selected) {
  const matchingFeatures = automaticFeatures.filter((feature) => {
    const gameName = gameFeatureGroups.find((group) => group.keys.includes(feature.key))?.name || '';
    const aliases = gameName ? `Gaming Automation ${gameName === 'World of Warcraft' ? 'WoW' : ''}` : '';
    const searchable = [feature.name, feature.category, feature.description, feature.details, gameName, aliases, bucketName(feature)]
      .join(' ').toLowerCase();
    return featureMatchesServer(feature) && (!normalizedQuery || searchable.includes(normalizedQuery));
  });

  const { general, games } = groupAutomaticFeatures(matchingFeatures);
  if (general.length) {
    elements.familyList.append(element('li', { className: 'nav-group-title' }, 'Automated Features'));
    bucketAutomatedFeatures(general).forEach((bucket) => {
      const item = element('li');
      const disclosure = navigationDisclosure(`bucket:${bucket.name}`, 'automated-feature-disclosure',
        bucket.features.some((feature) => feature.key === selected), normalizedQuery);
      disclosure.append(element('summary', { className: 'navigation-disclosure' }, bucket.name));
      const children = element('ul', { className: 'game-feature-list' });
      children.append(...featureNavigationItems(bucket.features, selected, true));
      disclosure.append(children);
      item.append(disclosure);
      elements.familyList.append(item);
    });
  }
  gameFeatureGroups.forEach((game) => {
    if (!games.some((entry) => entry.name === game.name)) games.push({ name: game.name, features: [] });
  });
  const visibleGames = games.map((game) => ({ ...game, families: commands.filter((command) =>
    gameForCommand(command)?.name === game.name && commandMatchesServer(command) &&
    commandMatchesQuery(command, normalizedQuery))
  })).filter((game) => game.features.length || game.families.length);
  if (visibleGames.length) {
    elements.familyList.append(element('li', { className: 'nav-group-title' }, 'Gaming Automation'));
    const gameItem = element('li', { className: 'nav-game-automation' });
    const gameList = element('ul', { className: 'game-feature-list' });
    visibleGames.forEach((game) => {
      const item = element('li');
      const disclosure = navigationDisclosure(`game:${game.name}`, 'game-disclosure',
        game.features.some((feature) => feature.key === selected) ||
        game.families.some((command) => command.path === selectedFamilyPath()), normalizedQuery);
      disclosure.append(element('summary', { className: 'navigation-disclosure' }, game.name));
      const features = element('ul', { className: 'game-feature-list' });
      appendNavigationGroup('', game.families, normalizedQuery, selectedFamilyPath(), features);
      features.append(...featureNavigationItems(game.features, selected, true));
      disclosure.append(features);
      item.append(disclosure);
      gameList.append(item);
    });
    gameItem.append(gameList);
    elements.familyList.append(gameItem);
  }
}

function populateServerFilter() {
  const selected = selectedServerKey();
  [...serverAliases.values()]
    .filter((server) => server.key !== 'all-installed-servers')
    .sort((left, right) => left.alias.localeCompare(right.alias, undefined, { sensitivity: 'base' }))
    .forEach((server) => {
      const option = element('option', { value: server.key }, server.alias);
      elements.serverFilter.append(option);
    });
  if (serverAliases.has(selected) && selected !== 'all-installed-servers') elements.serverFilter.value = selected;
}

function renderNavigation(query = '') {
  const selectedFamily = selectedFamilyPath();
  const selectedFeature = selectedFeatureKey();
  const normalizedQuery = query.trim().toLowerCase();
  elements.familyList.replaceChildren();
  const { appInteractions, commandFamilies } = commandGroups();
  appendNavigationGroup('App Interactions', appInteractions, normalizedQuery, selectedFamily);
  appendNavigationGroup('General Commands', commandFamilies, normalizedQuery, selectedFamily);
  appendFeatureNavigation(normalizedQuery, selectedFeature);
}

function renderNavigationAtCurrentScroll(query = elements.search.value) {
  const scrollTop = elements.navPanel.scrollTop;
  renderNavigation(query);
  elements.navPanel.scrollTop = scrollTop;
}

function renderCurrentRoute() {
  const server = selectedServerKey();
  elements.serverFilter.value = serverAliases.has(server) && server !== 'all-installed-servers' ? server : '';
  const selected = selectedFamilyPath();
  const command = commands.find((candidate) => candidate.path === selected);
  if (selected && !command && selected !== 'bear_trap') throw new Error(`unknown command family: ${selected}`);

  const selectedFeature = selectedFeatureKey();
  const feature = automaticFeatures.find((candidate) => candidate.key === selectedFeature);
  if (selectedFeature && !feature) throw new Error(`unknown automatic feature: ${selectedFeature}`);
  if (command && feature) throw new Error('select either a command family or an automatic feature');

  if (command && commandMatchesServer(command)) renderFamily(command);
  else if (feature && featureMatchesServer(feature)) renderFeature(feature);
  else {
    if (selected || feature) {
      const url = new URL(window.location.href);
      url.searchParams.delete('family');
      url.searchParams.delete('feature');
      url.hash = '';
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);
    }
    renderIndex();
  }
}

function scrollToRouteTarget(scrollTop = 0) {
  const anchor = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
  if (anchor) anchor.scrollIntoView();
  else window.scrollTo({ top: scrollTop, left: 0, behavior: 'auto' });
}

function routeState(documentScrollTop = window.scrollY) {
  return {
    documentScrollTop,
    navigationScrollTop: elements.navPanel.scrollTop
  };
}

function navigateWithinDocumentation(target) {
  window.history.replaceState(routeState(), '', window.location.href);
  const nextState = routeState(0);
  window.history.pushState(nextState, '', target);
  renderCurrentRoute();
  renderNavigationAtCurrentScroll();
  elements.navPanel.scrollTop = nextState.navigationScrollTop;
  elements.content.focus({ preventScroll: true });
  scrollToRouteTarget();
  closeNavigation();
}

function closeNavigation() {
  elements.navPanel.classList.remove('nav-panel--open');
  elements.navToggle.setAttribute('aria-expanded', 'false');
}

async function loadDocumentation() {
  try {
    const [commandResponse, featureResponse] = await Promise.all([
      fetch(`${documentationBase}data/commands.json`),
      fetch(`${documentationBase}data/features.json`)
    ]);
    if (!commandResponse.ok) throw new Error(`command data returned ${commandResponse.status}`);
    if (!featureResponse.ok) throw new Error(`automatic-feature data returned ${featureResponse.status}`);
    const [data, featureData] = await Promise.all([commandResponse.json(), featureResponse.json()]);
    if (data.schema_version !== 1 || !Array.isArray(data.commands) || !Array.isArray(data.server_aliases)) {
      throw new Error('unsupported command data');
    }
    if (featureData.schema_version !== 1 || !Array.isArray(featureData.features)) {
      throw new Error('unsupported automatic-feature data');
    }
    if (featureData.generated_from !== data.generated_from) throw new Error('documentation versions do not match');

    commands = data.commands;
    automaticFeatures = featureData.features;
    serverAliases = new Map(data.server_aliases.map((server) => [server.key, { ...server, alias: displayServerName(server.alias) }]));
    populateServerFilter();
    documentationVersion = data.generated_from;
    elements.navVersion.textContent = documentationVersion;
    elements.footerVersion.textContent = `Ulfgar-Bot documentation · ${documentationVersion}`;
    renderNavigation();

    renderCurrentRoute();
    window.history.replaceState(routeState(), '', window.location.href);

    elements.loading.hidden = true;
    elements.documentation.hidden = false;
    requestAnimationFrame(() => scrollToRouteTarget(window.history.state?.documentScrollTop || 0));
  } catch (error) {
    console.error(error);
    elements.loading.hidden = true;
    elements.error.hidden = false;
  } finally {
    elements.familyList.setAttribute('aria-busy', 'false');
  }
}

elements.search.addEventListener('input', (event) => renderNavigationAtCurrentScroll(event.target.value));
elements.serverFilter.addEventListener('change', () => {
  const url = new URL(window.location.href);
  if (elements.serverFilter.value) url.searchParams.set('server', elements.serverFilter.value);
  else url.searchParams.delete('server');

  navigateWithinDocumentation(`${url.pathname}${url.search}${url.hash}`);
});
elements.navToggle.addEventListener('click', () => {
  const open = elements.navPanel.classList.toggle('nav-panel--open');
  elements.navToggle.setAttribute('aria-expanded', open.toString());
  if (open) elements.search.focus();
});

function dismissNavigation() {
  closeNavigation();
  elements.navToggle.focus();
}

document.querySelector('#nav-close').addEventListener('click', dismissNavigation);
function closeOutsideNavigation(event) {
  if (elements.navToggle.getAttribute('aria-expanded') === 'true' &&
      !elements.navPanel.contains(event.target) && !elements.navToggle.contains(event.target)) {
    closeNavigation();
  }
}

document.addEventListener('focusin', closeOutsideNavigation);
document.addEventListener('click', closeOutsideNavigation);
window.matchMedia?.('(max-width: 50rem)').addEventListener('change', closeNavigation);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && elements.navToggle.getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    dismissNavigation();
  }
});
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[data-documentation-route]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const target = new URL(link.href);
  if (target.origin !== window.location.origin || target.pathname !== window.location.pathname) return;

  event.preventDefault();
  navigateWithinDocumentation(target);
});
window.addEventListener('popstate', (event) => {
  renderCurrentRoute();
  renderNavigationAtCurrentScroll();
  elements.navPanel.scrollTop = event.state?.navigationScrollTop || 0;
  scrollToRouteTarget(event.state?.documentScrollTop || 0);
  closeNavigation();
});
loadDocumentation();
