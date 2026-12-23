// Keep links sent by existing bot messages and bookmarks working at the old root.
const legacyUrl = new URL(window.location.href);
if (['family', 'feature', 'server'].some((key) => legacyUrl.searchParams.has(key)) ||
    legacyUrl.hash.startsWith('#method-')) {
  const referenceUrl = new URL('ulfgar-bot/', legacyUrl);
  referenceUrl.search = legacyUrl.search;
  referenceUrl.hash = legacyUrl.hash;
  window.location.replace(referenceUrl.href);
}
