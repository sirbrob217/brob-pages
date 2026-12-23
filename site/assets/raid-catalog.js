// Use Warcraft Logs encounter names to match the raid journal entries.
// Raids are grouped by expansion and ordered by release, newest first.
// Use first availability: the Tidebound Grotto opened on World difficulty a week before the Abyss.
// Within each raid, bosses follow Adventure Journal order.
const raidCatalog = [
  // https://worldofwarcraft.blizzard.com/en-us/news/24295093
  {
    expansion: 'Midnight',
    raid: "The Unbinding of Kith'ix",
    bosses: ["Kith'ix"],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24294062
  // https://www.wowhead.com/dungeon-journal/the-venomous-abyss
  {
    expansion: 'Midnight',
    raid: 'The Venomous Abyss',
    bosses: [
      "Nek'zali the Soulcoiler",
      'Entombed Sentinels',
      'The Lost Explorers',
      'Vashnik the Malignant',
      'Sszorak',
      'The Twin Fangs',
      'The Coiled Altar',
      "Ula'tek",
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24294369/
  {
    expansion: 'Midnight',
    raid: 'The Tidebound Grotto',
    bosses: ['Nymrissa Wavecaller'],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24272110/
  {
    expansion: 'Midnight',
    raid: 'Sporefall',
    bosses: ['Rotmire'],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24264416/
  {
    expansion: 'Midnight',
    raid: "March on Quel'Danas",
    bosses: [
      "Belo'ren, Child of Al'ar",
      'Midnight Falls',
    ],
  },
  // The journal places The Voidspire before The Dreamrift for this shared launch.
  {
    expansion: 'Midnight',
    raid: 'The Voidspire',
    bosses: [
      'Imperator Averzian',
      'Vorasius',
      'Fallen-King Salhadaar',
      'Vaelgor & Ezzorak',
      'Lightblinded Vanguard',
      'Crown of the Cosmos',
    ],
  },
  {
    expansion: 'Midnight',
    raid: 'The Dreamrift',
    bosses: ['Chimaerus, the Undreamt God'],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24215996/
  {
    expansion: 'The War Within',
    raid: 'Manaforge Omega',
    bosses: [
      'Plexus Sentinel',
      "Loom'ithar",
      'Soulbinder Naazindhri',
      'Forgeweaver Araz',
      'The Soul Hunters',
      'Fractillus',
      'Nexus-King Salhadaar',
      'Dimensius, the All-Devouring',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24178099/
  {
    expansion: 'The War Within',
    raid: 'Liberation of Undermine',
    bosses: [
      'Vexie and the Geargrinders',
      'Cauldron of Carnage',
      'Rik Reverb',
      'Stix Bunkjunker',
      'Sprocketmonger Lockenstock',
      'One-Armed Bandit',
      "Mug'Zee, Heads of Security",
      'Chrome King Gallywix',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24147266/
  {
    expansion: 'The War Within',
    raid: 'Blackrock Depths',
    bosses: [
      'Lord Roccor',
      "Bael'Gar",
      'Lord Incendius',
      'Golem Lord Argelmach',
      'The Seven',
      'General Angerforge',
      'Ambassador Flamelash',
      'Emperor Dagran Thaurissan',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24135892/
  {
    expansion: 'The War Within',
    raid: 'Nerub-ar Palace',
    bosses: [
      'Ulgrax the Devourer',
      'The Bloodbound Horror',
      'Sikran, Captain of the Sureki',
      "Rasha'nan",
      "Broodtwister Ovi'nax",
      "Nexus-Princess Ky'veza",
      'The Silken Court',
      'Queen Ansurek',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24025831/
  {
    expansion: 'Dragonflight',
    raid: "Amirdrassil, the Dream's Hope",
    bosses: [
      'Gnarlroot',
      'Igira the Cruel',
      'Volcoross',
      'Council of Dreams',
      'Larodar, Keeper of the Flame',
      'Nymue, Weaver of the Cycle',
      'Smolderon',
      'Tindral Sageswift, Seer of the Flame',
      'Fyrakk the Blazing',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/23935246/
  {
    expansion: 'Dragonflight',
    raid: 'Aberrus, the Shadowed Crucible',
    bosses: [
      'Kazzara, the Hellforged',
      'The Amalgamation Chamber',
      'The Forgotten Experiments',
      'Assault of the Zaqali',
      'Rashok, the Elder',
      'The Vigilant Steward, Zskarn',
      'Magmorax',
      'Echo of Neltharion',
      'Scalecommander Sarkareth',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/23892221/
  {
    expansion: 'Dragonflight',
    raid: 'Vault of the Incarnates',
    bosses: [
      'Eranog',
      'Terros',
      'The Primal Council',
      'Sennarth, The Cold Breath',
      'Dathea, Ascended',
      'Kurog Grimtotem',
      'Broodkeeper Diurna',
      'Raszageth the Storm-Eater',
    ],
  },
  // https://www.wowhead.com/dungeon-journal/sepulcher-of-the-first-ones
  {
    expansion: 'Shadowlands',
    raid: 'Sepulcher of the First Ones',
    bosses: [
      'Vigilant Guardian',
      'Skolex, the Insatiable Ravener',
      "Artificer Xy'mox",
      'Dausegne, the Fallen Oracle',
      'Prototype Pantheon',
      'Lihuvim, Principal Architect',
      'Halondrus the Reclaimer',
      'Anduin Wrynn',
      'Lords of Dread',
      'Rygelon',
      'The Jailer',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/23833173/
  {
    expansion: 'Shadowlands',
    raid: 'Sanctum of Domination',
    bosses: [
      'The Tarragrue',
      'The Eye of the Jailer',
      'The Nine',
      "Remnant of Ner'zhul",
      'Soulrender Dormazain',
      'Painsmith Raznal',
      'Guardian of the First Ones',
      'Fatescribe Roh-Kalo',
      "Kel'Thuzad",
      'Sylvanas Windrunner',
    ],
  },
  // https://www.wowhead.com/dungeon-journal/castle-nathria
  {
    expansion: 'Shadowlands',
    raid: 'Castle Nathria',
    bosses: [
      'Shriekwing',
      'Huntsman Altimor',
      "Sun King's Salvation",
      "Artificer Xy'mox",
      'Hungering Destroyer',
      'Lady Inerva Darkvein',
      'The Council of Blood',
      'Sludgefist',
      'Stone Legion Generals',
      'Sire Denathrius',
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-gb/news/23237904/
  // https://www.wowhead.com/dungeon-journal/nyalotha-the-waking-city
  {
    expansion: 'Battle for Azeroth',
    raid: "Ny'alotha",
    bosses: [
      'Wrathion',
      'Maut',
      'Prophet Skitra',
      'Dark Inquisitor Xanesh',
      'The Hivemind',
      "Shad'har the Insatiable",
      "Drest'agath",
      "Il'gynoth, Corruption Reborn",
      'Vexiona',
      'Ra-den the Despoiled',
      "Carapace of N'Zoth",
      "N'Zoth the Corruptor",
    ],
  },
  // https://www.wowhead.com/dungeon-journal/the-eternal-palace
  {
    expansion: 'Battle for Azeroth',
    raid: 'The Eternal Palace',
    bosses: [
      'Abyssal Commander Sivara',
      'Blackwater Behemoth',
      'Radiance of Azshara',
      'Lady Ashvane',
      'Orgozoa',
      "The Queen's Court",
      "Za'qul",
      'Queen Azshara',
    ],
  },
  {
    expansion: 'Battle for Azeroth',
    raid: 'Crucible of Storms',
    bosses: [
      'The Restless Cabal',
      "Uu'nat, Harbinger of the Void",
    ],
  },
  // https://warcraft.wiki.gg/wiki/Template:Battle_of_Dazar%27alor_%28instance%29
  {
    expansion: 'Battle for Azeroth',
    raid: "Battle of Dazar'alor",
    bosses: [
      'Champion of the Light',
      'Jadefire Masters',
      'Grong',
      'Opulence',
      'Conclave of the Chosen',
      'King Rastakhan',
      'Mekkatorque',
      'Stormwall Blockade',
      'Lady Jaina Proudmoore',
    ],
  },
  {
    expansion: 'Battle for Azeroth',
    raid: 'Uldir',
    bosses: [
      'Taloc',
      'MOTHER',
      'Fetid Devourer',
      "Zek'voz",
      'Vectis',
      'Zul',
      'Mythrax',
      "G'huun",
    ],
  },
  // https://worldofwarcraft.blizzard.com/en-us/news/24242738/
  // https://www.wowhead.com/dungeon-journal/antorus-the-burning-throne/portal-keeper-hasabel
  {
    expansion: 'Legion',
    raid: 'Antorus, The Burning Throne',
    bosses: [
      'Garothi Worldbreaker',
      'Felhounds of Sargeras',
      'Antoran High Command',
      'Portal Keeper Hasabel',
      'The Defense of Eonar',
      'Imonar the Soulhunter',
      "Kin'garoth",
      'Varimathras',
      'The Coven of Shivarra',
      'Aggramar',
      'Argus the Unmaker',
    ],
  },
  // https://www.wowhead.com/dungeon-journal/tomb-of-sargeras
  {
    expansion: 'Legion',
    raid: 'Tomb of Sargeras',
    bosses: [
      'Goroth',
      'Demonic Inquisition',
      'Harjatan',
      'Sisters of the Moon',
      "Mistress Sassz'ine",
      'The Desolate Host',
      'Maiden of Vigilance',
      'Fallen Avatar',
      "Kil'jaeden",
    ],
  },
  // https://www.wowhead.com/dungeon-journal/the-nighthold
  {
    expansion: 'Legion',
    raid: 'The Nighthold',
    bosses: [
      'Skorpyron',
      'Chronomatic Anomaly',
      'Trilliax',
      'Spellblade Aluriel',
      'Tichondrius',
      'Krosus',
      "High Botanist Tel'arn",
      'Star Augur Etraeus',
      'Grand Magistrix Elisande',
      "Gul'dan",
    ],
  },
  {
    expansion: 'Legion',
    raid: 'Trial of Valor',
    bosses: [
      'Odyn',
      'Guarm',
      'Helya',
    ],
  },
  {
    expansion: 'Legion',
    raid: 'Emerald Nightmare',
    bosses: [
      'Nythendra',
      "Il'gynoth, The Heart of Corruption",
      'Elerethe Renferal',
      'Ursoc',
      'Dragons of Nightmare',
      'Cenarius',
      'Xavius',
    ],
  },
];

// Warcraft Logs places these two one-boss raids in the Venomous Abyss zone.
function displayRaid(entry) {
  if (entry.raid === 'The Venomous Abyss') {
    if (entry.boss === 'Nymrissa Wavecaller') return 'The Tidebound Grotto';
    if (entry.boss === "Kith'ix") return "The Unbinding of Kith'ix";
  }
  return entry.raid;
}

const twitchBossKills = 'https://www.twitch.tv/brob217/collection/GLzt-oL8thUxvQ?filter=all&sort=time';
// Public video metadata from the BRob217 Boss Kills collection.
const twitchRecordings = new Map([
  ["Ny'alotha", [
    ["Wrathion", "Mythic", "562582597", "Nightmare Incarnate | Mythic Wrathion Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/8d318c05cd4693a62d16_brob217_69987865791_7523140795/thumb/custom-bc16383c-1549-48df-89cb-78f76e64fe4a-640x360.jpeg"],
    ["Prophet Skitra", "Mythic", "562593662", "Nightmare Incarnate | Mythic Prophet Skitra Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/e9b1dfb895a141af15a7_brob217_48342509701_4156681073/thumb/custom-23abd08f-feea-4a2b-88cf-f607cadeda7d-640x360.jpeg"],
    ["Maut", "Mythic", "566291007", "Nightmare Incarnate | M Maut Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/919a207d82f9f8c9b3f4_brob217_57929298618_7087010073/thumb/custom-0981cf75-714e-42f6-b478-b8f0b9ee6a48-640x360.jpeg"],
    ["Shad'har the Insatiable", "Mythic", "576312080", "Nightmare Incarnate | M Shad'har Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/4da5469d0f1a0cb3e523_brob217_79598150410_5753959412/thumb/custom-5cdc4dda-376b-4c7a-8a6c-56e88d3d640f-640x360.jpeg"],
    ["The Hivemind", "Mythic", "586156003", "Nightmare Incarnate | M Hivemind Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/94beb995c6f6ca10057f_brob217_12730869157_5349966320/thumb/custom-fc524b7c-3c6d-4bcb-b404-21d027606dc7-640x360.jpeg"],
    ["Dark Inquisitor Xanesh", "Mythic", "600849717", "Nightmare Incarnate | Mythic Xanesh Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/9355ef1ed9b61a095bcb_brob217_47214367371_4189868995/thumb/custom-c7ea879d-3d18-468b-abc7-6cf9c8e2e877-640x360.jpeg"],
    ["Drest'agath", "Mythic", "634976210", "Nightmare Incarnate | Mythic Drest'agath Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/95b8c464f4caca900e8d_brob217_32303532016_9461525672/thumb/custom-05a32dbc-18a3-4e1d-b97e-ae0a558c7489-640x360.jpeg"],
    ["Vexiona", "Mythic", "648312900", "Nightmare Incarnate | Mythic Vexiona Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/fb1cd2abf834aca63d4f_brob217_59606521946_7360293178/thumb/custom-551aed1e-49f7-4bfb-919e-e4a7ada7268e-640x360.jpeg"],
    ["Ra-den the Despoiled", "Mythic", "666472564", "Nightmare Incarnate | Mythic Raden Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/32c1f1a454e758ba8a73_brob217_78147719292_2091801907/thumb/custom-edd49162-b80b-4b7f-8203-59e741ede5be-640x360.jpeg"],
    ["Il'gynoth, Corruption Reborn", "Mythic", "675149362", "Nightmare Incarnate | Mythic Il'gynoth Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/a55ba53566944d2e7a38_brob217_58011610083_9590458522/thumb/custom-0e8b28e6-e1ae-4185-bc87-83a9df11e3be-640x360.jpeg"],
    ["Carapace of N'Zoth", "Mythic", "707699722", "Nightmare Incarnate | Mythic Carapace Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/c7996bcdd034ec372c9f_brob217_99009794119_9664147657/thumb/custom-0711605e-493b-4c23-9ec6-8ce2aa37051c-640x360.jpeg"],
    ["N'Zoth the Corruptor", "Mythic", "755185891", "Nightmare Incarnate | Mythic N'zoth (Cutting Edge)", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/b93d24321bc324c75300_brob217_72958210546_5834086807/thumb/custom-b8662668-19dd-4387-890c-0b6eb60b8b83-640x360.jpeg"],
  ]],
  ["Castle Nathria", [
    ["Shriekwing", "Heroic", "837858400", "Nightmare Incarnate | Heroic Shriekwing Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/a6a4637f4ac229f3d02c_brob217_89946817541_6663104903/thumb/custom-7a484299-1540-4c39-a3a2-f7c4c78bf928-640x360.jpeg"],
    ["Huntsman Altimor", "Heroic", "838884551", "Nightmare Incarnate | Heroic Huntsman Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/49a4ad0da77d0ee3d7d6_brob217_16868996730_2185714171/thumb/custom-32c24211-514e-4955-b405-c7df2b3617b9-640x360.jpeg"],
    ["Hungering Destroyer", "Heroic", "838974765", "Nightmare Incarnate | Heroic Destroyer Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/136889f52d60af46808f_brob217_52846122533_2846139408/thumb/custom-34d6b488-ef10-4afc-90e3-43900a5ca246-640x360.jpeg"],
    ["Lady Inerva Darkvein", "Heroic", "839011860", "Nightmare Incarnate | Heroic Darkvein Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/549b1fafb3e2418486da_brob217_53780344377_3479383168/thumb/custom-6ecb2a05-0af4-4e36-b4c9-30dd9bfed80a-640x360.jpeg"],
    ["Artificer Xy'mox", "Heroic", "841185755", "Nightmare Incarnate | H Artificer Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/fc83c9c1200ae3560432_brob217_41403227274_3481114163/thumb/custom-80fdad35-7827-4988-89be-3500e4337afb-640x360.jpeg"],
    ["Sun King's Salvation", "Heroic", "841241894", "Nightmare Incarnate | H Sun King Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/53ff4e9cbf732542ace0_brob217_60937757980_9878142167/thumb/custom-a7939595-b70c-4307-82fb-575f608ee39d-640x360.jpeg"],
    ["The Council of Blood", "Heroic", "854798511", "Nightmare Incarnate | H Council Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/2191cd4dc7c408362bec_brob217_99019605447_9508892714/thumb/custom-68411a34-e518-4d5b-81d8-720b035ce1a9-640x360.jpeg"],
    ["Sludgefist", "Heroic", "863014164", "Nightmare Incarnate | H Sludgefist Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/b02f3206acb7072ddee5_brob217_88219949719_1858574300/thumb/custom-4fac7b1d-8d3b-49c1-a747-76287687c33d-640x360.jpeg"],
    ["Stone Legion Generals", "Heroic", "865289064", "Nightmare Incarnate | H Generals Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/52bf64e93c4292f6ace0_brob217_84901402032_3915454631/thumb/custom-094acc8a-949d-4728-afd3-857a94e4df44-640x360.jpeg"],
    ["Sire Denathrius", "Heroic", "880605526", "Nightmare Incarnate | H Denathrius Kill | AOTC", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/094d2d4099339ee2f36b_brob217_26211035139_3120626703/thumb/custom-4f6aacb8-8ed4-4c82-a6e0-ea5749c5c309-640x360.jpeg"],
    ["Shriekwing", "Mythic", "898822013", "Nightmare Incarnate | Mythic Shriekwing Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/29fc50211ef9fe4fe8ab_brob217_53038199759_7145254498/thumb/custom-e8f7b105-04ea-4d1f-a05b-dce8d2f735f4-640x360.jpeg"],
    ["Huntsman Altimor", "Mythic", "901485548", "Nightmare Incarnate | Mythic Huntsman Kill (not break time)", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/348e1cb1de41117ec250_brob217_13149457378_6216640349/thumb/custom-8591f7cc-1372-4a0e-8c92-c4710380c810-640x360.jpeg"],
    ["Hungering Destroyer", "Mythic", "919802407", "Nightmare Incarnate | Mythic Destroyer Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/8a2e729455f1cb60307b_brob217_34370173017_3066971897/thumb/custom-f5193726-65c1-40f6-b5ab-f4c6ed3c50f2-640x360.jpeg"],
    ["Sun King's Salvation", "Mythic", "928700419", "Nightmare Incarnate | Mythic Sun King Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/a0592831db1ab2f1dee6_brob217_26811453436_5439059804/thumb/custom-0c252a1f-e24b-4d10-9c64-4d0d5d9d39cb-640x360.jpeg"],
    ["Lady Inerva Darkvein", "Mythic", "946070771", "Nightmare Incarnate | Mythic Darkvein Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/96fd7e54eb4e2d6d0480_brob217_47397853875_1196522711/thumb/custom-ca1c8942-192f-416a-bfa8-f1b9d65c5678-640x360.jpeg"],
    ["Artificer Xy'mox", "Mythic", "969557842", "Nightmare Incarnate | Mythic Xy'mox Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/83dc8b56cfdd1430f409_brob217_39139117808_9058527803/thumb/custom-dd5101c4-326d-42f2-8f82-27f16adb156a-640x360.jpeg"],
    ["The Council of Blood", "Mythic", "997533101", "Nightmare Incarnate | Mythic Council Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/e0a08190b5d16f1ec89e_brob217_37128323904_4699522841/thumb/custom-34bf3e21-b4f6-4234-a00c-f0aee5dffc40-640x360.jpeg"],
    ["Sludgefist", "Mythic", "1013889444", "Nightmare Incarnate | M Sludgefist Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/23d3dfbc8d7398b6b90e_brob217_62117045055_8968685442/thumb/custom-a00244a0-676a-4aae-9af1-25376fbc7fc1-640x360.jpeg"],
  ]],
  ["Sanctum of Domination", [
    ["The Tarragrue", "Heroic", "1079000880", "Nightmare Incarnate | Heroic Terragrue Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/eca4c5c5782f67ea72d9_brob217_31647023633_5665195383/thumb/custom-bdb3df9f-84ae-416c-a9e8-7c9f1fc01261-640x360.png"],
    ["The Eye of the Jailer", "Heroic", "1079005258", "Nightmare Incarnate | Heroic Eye of the Jailer Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/8615e29ff437f96a5ba4_brob217_49978290194_9261085683/thumb/custom-1d704683-490b-4995-9e08-a424660154ae-640x360.png"],
    ["The Nine", "Heroic", "1079010804", "Nightmare Incarnate | Heroic The Nine Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/3bbfb68ad490d398e83b_brob217_26969920522_3865373448/thumb/custom-516d0857-170d-4fef-b9a3-7346176b6960-640x360.png"],
    ["Remnant of Ner'zhul", "Heroic", "1080936449", "Nightmare Incarnate | Heroic Remnant Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/b58f9a096ff6f8076cdb_brob217_73643105435_4519838251/thumb/custom-0ea84a3d-6847-441c-b26c-ca905755567b-640x360.png"],
    ["Soulrender Dormazain", "Heroic", "1080977590", "Nightmare Incarnate | Heroic Soulrender Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/2935b38cf82ba17a9318_brob217_68457354601_9452120274/thumb/custom-c373521a-bf9b-4ba1-a230-72d883939d00-640x360.png"],
    ["Painsmith Raznal", "Heroic", "1086116663", "Nightmare Incarnate | Heroic Painsmith Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/37518d21159976cadb88_brob217_70773192983_7816010667/thumb/custom-520279cd-786f-4e3a-b942-11045992ba96-640x360.png"],
    ["The Tarragrue", "Mythic", "1088043067", "Nightmare Incarnate | Mythic Terragrue Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/a3b95424932758207f25_brob217_37753953994_5635685948/thumb/custom-23b33300-a5ae-4077-ab49-4bd595858e79-640x360.png"],
    ["Guardian of the First Ones", "Heroic", "1088147041", "Nightmare Incarnate | Heroic Guardian Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/ff7308bdefa33f544bb2_brob217_46529336877_2071824573/thumb/custom-b2856bfe-c872-4b0d-ad62-aef303296937-640x360.png"],
    ["Fatescribe Roh-Kalo", "Heroic", "1100344557", "Nightmare Incarnate | Heroic Fatescribe Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/a64565ba540498c09cc9_brob217_63320032562_7451475265/thumb/custom-a6af682f-144b-4b53-8e51-dc61e8f6e142-640x360.png"],
    ["Kel'Thuzad", "Heroic", "1100371005", "Nightmare Incarnate | Heroic Kel'Thuzad Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/4c9feca3445e589831bb_brob217_34093639805_4837938419/thumb/custom-05ae30f8-57b5-49c9-8c1f-ff76a97227cd-640x360.png"],
    ["The Eye of the Jailer", "Mythic", "1102391018", "Nightmare Incarnate | Mythic Eye of the Jailer Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/f9579f2b93fc3fe9c088_brob217_78767150291_4222891213/thumb/custom-6a1ea4cf-8179-42ef-8d3e-6ea094423402-640x360.png"],
    ["The Nine", "Mythic", "1109500763", "Nightmare Incarnate | Mythic The Nine Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/2133e1898badc9ca2062_brob217_55525929568_3098373784/thumb/custom-1ac234cd-0f62-45c8-ba42-70491ca6ae49-640x360.png"],
    ["Remnant of Ner'zhul", "Mythic", "1121703893", "Nightmare Incarnate | Mythic Remnant Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/c40966547b17078d1f81_brob217_58607601787_6692166153/thumb/custom-75e01ad3-58f1-42c3-8844-be6e07873ebc-640x360.png"],
    ["Sylvanas Windrunner", "Heroic", "1141314610", "Nightmare Incarnate | Heroic Sylvanas Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/491ba506908e8e3645c0_brob217_84261822884_7873969372/thumb/custom-7c312790-9be2-4a43-9ee8-e4d9de9c9d07-640x360.png"],
    ["Soulrender Dormazain", "Mythic", "1142310680", "Nightmare Incarnate | Mythic Soulrender Kill", "https://static-cdn.jtvnw.net/cf_vods/d2nvs31859zcd8/11cdbe31ae7286692627_brob217_48269627678_6461820745/thumb/custom-69c5a567-8ec1-4e3c-9a1a-6aa0a35bfa24-640x360.png"],
  ]],
]);

function twitchRecording(raid, boss) {
  return (twitchRecordings.get(raid) || [])
    .filter(([name]) => name === boss)
    .map(([, difficulty, id, title, thumbnail]) => ({
      difficulty, title, thumbnail, url: `https://www.twitch.tv/videos/${id}`
    }))
    .sort((left, right) => right.difficulty.localeCompare(left.difficulty));
}

const twitchCollectionRaids = new Set(['Sanctum of Domination', 'Castle Nathria', "Ny'alotha"]);

function orderRaidEntries(entries) {
  const order = new Map(raidCatalog.map(({ raid, bosses }, index) => [
    raid, { index, encounters: new Map(bosses.map((name, position) => [name, position])) }
  ]));
  // Keep new, uncatalogued content visible after the known raids or bosses.
  return entries.filter(entry => entry.raid !== "Amirdrassil, the Dream's Hope")
    .map(entry => ({ ...entry, raid: displayRaid(entry) })).sort((a, b) => {
    const left = order.get(a.raid);
    const right = order.get(b.raid);
    return (left?.index ?? order.size) - (right?.index ?? order.size) ||
      (left?.encounters.get(a.boss) ?? Number.MAX_SAFE_INTEGER) - (right?.encounters.get(b.boss) ?? Number.MAX_SAFE_INTEGER);
  });
}

// Keep owner-supplied artwork independent of the Warcraft Logs import.
const bossWallpapers = new Map([
  ['The Venomous Abyss', new Map([
    ['Sszorak', 'sszorak.png'],
    ['The Coiled Altar', 'the-coiled-altar.png']
  ])],
  ["The Voidspire", new Map([
    ["Imperator Averzian", "imperator-averzian.png"],
    ["Vorasius", "vorasius.png"],
    ["Fallen-King Salhadaar", "fallen-king-salhadaar.png"],
    ["Vaelgor & Ezzorak", "vaelgor-ezzorak.png"],
    ["Lightblinded Vanguard", "lightblinded-vanguard.png"],
    ["Crown of the Cosmos", "crown-of-the-cosmos.png"],
  ])],
  ["March on Quel'Danas", new Map([
    ["Belo'ren, Child of Al'ar", "belo-ren-child-of-al-ar.png"],
    ["Midnight Falls", "midnight-falls.png"],
  ])],
  ["The Dreamrift", new Map([
    ["Chimaerus, the Undreamt God", "chimaerus-the-undreamt-god.png"],
  ])],
  ["The Eternal Palace", new Map([
    ["Abyssal Commander Sivara", "abyssal-commander-sivara.png"],
    ["Blackwater Behemoth", "blackwater-behemoth.png"],
    ["Radiance of Azshara", "radiance-of-azshara.png"],
    ["Lady Ashvane", "lady-ashvane.png"],
    ["Orgozoa", "orgozoa.png"],
    ["The Queen's Court", "the-queen-s-court.png"],
    ["Za'qul", "za-qul.png"],
    ["Queen Azshara", "queen-azshara.png"],
  ])],
  ["Crucible of Storms", new Map([
    ["The Restless Cabal", "the-restless-cabal.png"],
    ["Uu'nat, Harbinger of the Void", "uu-nat-harbinger-of-the-void.png"],
  ])],
  ["Battle of Dazar'alor", new Map([
    ["Champion of the Light", "champion-of-the-light.png"],
    ["Jadefire Masters", "jadefire-masters.png"],
    ["Grong", "grong.png"],
    ["Opulence", "opulence.png"],
    ["Conclave of the Chosen", "conclave-of-the-chosen.png"],
    ["King Rastakhan", "king-rastakhan.png"],
    ["Mekkatorque", "mekkatorque.png"],
    ["Stormwall Blockade", "stormwall-blockade.png"],
    ["Lady Jaina Proudmoore", "lady-jaina-proudmoore.png"],
  ])],
  ["Uldir", new Map([
    ["Taloc", "taloc.png"],
    ["MOTHER", "mother.png"],
    ["Fetid Devourer", "fetid-devourer.png"],
    ["Zek'voz", "zek-voz.png"],
    ["Vectis", "vectis.png"],
    ["Zul", "zul.png"],
    ["Mythrax", "mythrax.png"],
    ["G'huun", "g-huun.png"],
  ])],
  ["Antorus, The Burning Throne", new Map([
    ["Garothi Worldbreaker", "garothi-worldbreaker.png"],
    ["Felhounds of Sargeras", "felhounds-of-sargeras.png"],
    ["Antoran High Command", "antoran-high-command.png"],
    ["Portal Keeper Hasabel", "portal-keeper-hasabel.png"],
    ["The Defense of Eonar", "the-defense-of-eonar.png"],
    ["Imonar the Soulhunter", "imonar-the-soulhunter.png"],
    ["Kin'garoth", "kin-garoth.png"],
    ["Varimathras", "varimathras.png"],
    ["The Coven of Shivarra", "the-coven-of-shivarra.png"],
    ["Aggramar", "aggramar.png"],
    ["Argus the Unmaker", "argus-the-unmaker.png"],
  ])],
  ["Tomb of Sargeras", new Map([
    ["Goroth", "goroth.png"],
    ["Demonic Inquisition", "demonic-inquisition.png"],
    ["Harjatan", "harjatan.png"],
    ["Sisters of the Moon", "sisters-of-the-moon.png"],
    ["Mistress Sassz'ine", "mistress-sassz-ine.png"],
    ["The Desolate Host", "the-desolate-host.png"],
    ["Maiden of Vigilance", "maiden-of-vigilance.png"],
    ["Fallen Avatar", "fallen-avatar.png"],
    ["Kil'jaeden", "kil-jaeden.png"],
  ])],
  ["The Nighthold", new Map([
    ["Skorpyron", "skorpyron.png"],
    ["Chronomatic Anomaly", "chronomatic-anomaly.png"],
    ["Trilliax", "trilliax.png"],
    ["Spellblade Aluriel", "spellblade-aluriel.png"],
    ["Tichondrius", "tichondrius.png"],
    ["Krosus", "krosus.png"],
    ["High Botanist Tel'arn", "high-botanist-tel-arn.png"],
    ["Star Augur Etraeus", "star-augur-etraeus.png"],
    ["Grand Magistrix Elisande", "grand-magistrix-elisande.png"],
    ["Gul'dan", "gul-dan.png"],
  ])],
  ["Trial of Valor", new Map([
    ["Odyn", "odyn.png"],
    ["Guarm", "guarm.png"],
    ["Helya", "helya.png"],
  ])],
  ["Emerald Nightmare", new Map([
    ["Nythendra", "nythendra.png"],
    ["Il'gynoth, The Heart of Corruption", "il-gynoth-the-heart-of-corruption.png"],
    ["Elerethe Renferal", "elerethe-renferal.png"],
    ["Ursoc", "ursoc.png"],
    ["Dragons of Nightmare", "dragons-of-nightmare.png"],
    ["Cenarius", "cenarius.png"],
    ["Xavius", "xavius.png"],
  ])],
]);

function raidWallpaper({ raid, boss }) {
  return bossWallpapers.get(raid)?.get(boss);
}

const expansionLogos = new Map([
  ['Midnight', 'midnight'],
  ['Shadowlands', 'shadowlands'],
  ['Battle for Azeroth', 'battle-for-azeroth'],
  ['Legion', 'legion']
]);

const patchLogos = [
  { file: 'curse-of-ulatek', name: "Curse of Ula’tek", raids: ['The Tidebound Grotto', 'The Venomous Abyss', "The Unbinding of Kith'ix"] },
  { file: 'revelations', name: 'Revelations', raids: ['Sporefall'] },
  { file: 'chains-of-domination', name: 'Chains of Domination', raids: ['Sanctum of Domination'] },
  { file: 'visions-of-nzoth', name: 'Visions of N’Zoth', raids: ["Ny'alotha"] },
  { file: 'rise-of-azshara', name: 'Rise of Azshara', raids: ['The Eternal Palace'] },
  { file: 'tides-of-vengeance', name: 'Tides of Vengeance', raids: ["Battle of Dazar'alor", 'Crucible of Storms'] },
  { file: 'shadows-of-argus', name: 'Shadows of Argus', raids: ['Antorus, The Burning Throne'] },
  { file: 'tomb-of-sargeras', name: 'The Tomb of Sargeras', raids: ['Tomb of Sargeras'] },
  { file: 'return-to-karazhan', name: 'Return to Karazhan', raids: ['The Nighthold', 'Trial of Valor'] }
];

function raidArtwork(expansion, raid) {
  return {
    expansion: expansionLogos.get(expansion),
    patch: patchLogos.find(logo => logo.raids.includes(raid))
  };
}

if (typeof module !== 'undefined') module.exports = { raidCatalog, orderRaidEntries, raidArtwork, raidWallpaper, twitchRecording };
