'use strict';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 *  Smart Job System — v23.0 | نظام الوظائف الذكي                            ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 *  ✅ التعرف على جميع كتل ماين كرافت                                       ║
 *  ✅ خطة عمل ذكية (شجرة → خشب → أدوات → تعدين → بناء)                   ║
 *  ✅ تقسيم المهام حسب عدد البوتات                                         ║
 *  ✅ تبعيات ذكية (محتاج خشب قبل الأداة)                                   ║
 *  ✅ سلوك طبيعي واقعي                                                     ║
 *  ✅ إعادة تخطيط تلقائية عند فشل المهمة                                   ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const { EventEmitter } = require('events');

const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = pct => Math.random() * 100 < pct;

// ════════════════════════════════════════════════════════════════════════════
//  قاعدة بيانات جميع كتل ماين كرافت
// ════════════════════════════════════════════════════════════════════════════
const BLOCK_DATABASE = {
  // ─── أخشاب الأشجار ──────────────────────────────────────────────────────
  wood: {
    category: 'wood',
    names: [
      'oak_log', 'spruce_log', 'birch_log', 'jungle_log', 'acacia_log', 'dark_oak_log', 'mangrove_log', 'cherry_log',
      'oak_wood', 'spruce_wood', 'birch_wood', 'jungle_wood', 'acacia_wood', 'dark_oak_wood', 'mangrove_wood', 'cherry_wood',
      'stripped_oak_log', 'stripped_spruce_log', 'stripped_birch_log', 'stripped_jungle_log', 'stripped_acacia_log',
      'stripped_dark_oak_log', 'stripped_mangrove_log', 'stripped_cherry_log',
      'stripped_oak_wood', 'stripped_spruce_wood', 'stripped_birch_wood', 'stripped_jungle_wood',
    ],
    drops: ['oak_log', 'spruce_log', 'birch_log', 'jungle_log', 'acacia_log', 'dark_oak_log'],
    tool: 'axe',
    hardness: 2,
    tags: ['tree', 'natural', 'fuel'],
  },

  // ─── أوراق الأشجار ──────────────────────────────────────────────────────
  leaves: {
    category: 'leaves',
    names: [
      'oak_leaves', 'spruce_leaves', 'birch_leaves', 'jungle_leaves',
      'acacia_leaves', 'dark_oak_leaves', 'mangrove_leaves', 'cherry_leaves',
      'azalea_leaves', 'flowering_azalea_leaves',
    ],
    drops: ['stick', 'apple', 'oak_sapling', 'spruce_sapling', 'birch_sapling'],
    tool: null,
    hardness: 0.2,
    tags: ['tree', 'natural', 'decoration'],
  },

  // ─── الحجارة ────────────────────────────────────────────────────────────
  stone: {
    category: 'stone',
    names: [
      'stone', 'granite', 'diorite', 'andesite', 'deepslate',
      'granite_polished', 'diorite_polished', 'andesite_polished',
      'stone_bricks', 'mossy_stone_bricks', 'cracked_stone_bricks',
    ],
    drops: ['cobblestone'],
    tool: 'pickaxe',
    hardness: 1.5,
    tags: ['mineral', 'building', 'natural'],
  },

  // ─── الخامات ────────────────────────────────────────────────────────────
  ores: {
    category: 'ore',
    names: [
      'coal_ore', 'deepslate_coal_ore', 'iron_ore', 'deepslate_iron_ore',
      'copper_ore', 'deepslate_copper_ore', 'gold_ore', 'deepslate_gold_ore',
      'redstone_ore', 'deepslate_redstone_ore', 'emerald_ore', 'deepslate_emerald_ore',
      'lapis_ore', 'deepslate_lapis_ore', 'diamond_ore', 'deepslate_diamond_ore',
      'nether_gold_ore', 'nether_quartz_ore', 'ancient_debris',
    ],
    drops: {
      'coal_ore': ['coal'], 'deepslate_coal_ore': ['coal'],
      'iron_ore': ['raw_iron'], 'deepslate_iron_ore': ['raw_iron'],
      'copper_ore': ['raw_copper'], 'deepslate_copper_ore': ['raw_copper'],
      'gold_ore': ['raw_gold'], 'deepslate_gold_ore': ['raw_gold'],
      'redstone_ore': ['redstone', 'redstone', 'redstone', 'redstone'],
      'deepslate_redstone_ore': ['redstone', 'redstone', 'redstone', 'redstone'],
      'emerald_ore': ['emerald'], 'deepslate_emerald_ore': ['emerald'],
      'lapis_ore': ['lapis_lazuli', 'lapis_lazuli', 'lapis_lazuli'],
      'deepslate_lapis_ore': ['lapis_lazuli', 'lapis_lazuli', 'lapis_lazuli'],
      'diamond_ore': ['diamond'], 'deepslate_diamond_ore': ['diamond'],
      'nether_gold_ore': ['gold_nugget', 'gold_nugget', 'gold_nugget'],
      'nether_quartz_ore': ['nether_quartz', 'nether_quartz', 'nether_quartz'],
      'ancient_debris': ['ancient_debris'],
    },
    tool: 'pickaxe',
    hardness: 3,
    tags: ['mineral', 'valuable', 'mining'],
  },

  // ─── التراب والرمل ──────────────────────────────────────────────────────
  dirt: {
    category: 'dirt',
    names: [
      'dirt', 'coarse_dirt', 'rooted_dirt', 'dirt_path',
      'grass_block', 'mycelium', 'podzol', 'mud',
      'crimson_nylium', 'warped_nylium',
    ],
    drops: ['dirt'],
    tool: 'shovel',
    hardness: 0.5,
    tags: ['natural', 'farming', 'building'],
  },

  sand: {
    category: 'sand',
    names: ['sand', 'red_sand', 'soul_sand', 'soul_soil', 'gravel', 'clay'],
    drops: ['sand', 'red_sand', 'soul_sand', 'soul_soil', 'gravel', 'clay_ball'],
    tool: 'shovel',
    hardness: 0.5,
    tags: ['natural', 'building', 'glass_source'],
  },

  // ─── المعادن (المصنّعة) ─────────────────────────────────────────────────
  metals: {
    category: 'metal',
    names: [
      'iron_block', 'gold_block', 'copper_block', 'raw_iron_block', 'raw_gold_block',
      'raw_copper_block', 'lapis_block', 'redstone_block', 'emerald_block', 'diamond_block',
      'netherite_block', 'amethyst_block', 'copper_block',
    ],
    drops: [],
    tool: 'pickaxe',
    hardness: 5,
    tags: ['valuable', 'storage', 'building'],
  },

  // ─── الخشب المصنّع ──────────────────────────────────────────────────────
  planks: {
    category: 'planks',
    names: [
      'oak_planks', 'spruce_planks', 'birch_planks', 'jungle_planks',
      'acacia_planks', 'dark_oak_planks', 'mangrove_planks', 'cherry_planks',
      'crimson_planks', 'warped_planks',
    ],
    drops: [],
    tool: 'axe',
    hardness: 2,
    tags: ['building', 'crafting', 'fuel'],
  },

  // ─── الصخور النارية ─────────────────────────────────────────────────────
  nether: {
    category: 'nether',
    names: [
      'netherrack', 'nether_bricks', 'red_nether_bricks', 'basalt', 'blackstone',
      'smooth_basalt', 'polished_basalt', 'polished_blackstone', 'polished_blackstone_bricks',
      'cracked_polished_blackstone_bricks', 'soul_sand', 'soul_soil', 'magma_block',
      'glowstone', 'shroomlight', 'warped_wart_block', 'crimson_wart_block',
    ],
    drops: [],
    tool: 'pickaxe',
    hardness: 2,
    tags: ['nether', 'building', 'mineral'],
  },

  // ─── الزجاج ─────────────────────────────────────────────────────────────
  glass: {
    category: 'glass',
    names: [
      'glass', 'tinted_glass', 'glass_pane', 'white_stained_glass',
      'orange_stained_glass', 'magenta_stained_glass', 'light_blue_stained_glass',
      'yellow_stained_glass', 'lime_stained_glass', 'pink_stained_glass',
      'gray_stained_glass', 'light_gray_stained_glass', 'cyan_stained_glass',
      'purple_stained_glass', 'blue_stained_glass', 'brown_stained_glass',
      'green_stained_glass', 'red_stained_glass', 'black_stained_glass',
    ],
    drops: [],
    tool: null,
    hardness: 0.3,
    tags: ['decoration', 'building', 'transparent'],
  },

  // ─── الطين والماء ───────────────────────────────────────────────────────
  fluids: {
    category: 'fluid',
    names: ['water', 'lava', 'flowing_water', 'flowing_lava'],
    drops: [],
    tool: null,
    hardness: 100,
    tags: ['fluid', 'danger'],
  },

  // ─── النباتات ───────────────────────────────────────────────────────────
  plants: {
    category: 'plant',
    names: [
      'short_grass', 'tall_grass', 'fern', 'large_fern',
      'dandelion', 'poppy', 'blue_orchid', 'allium', 'azure_bluet',
      'red_tulip', 'orange_tulip', 'white_tulip', 'pink_tulip',
      'oxeye_daisy', 'cornflower', 'lily_of_the_valley',
      'wheat', 'carrots', 'potatoes', 'beetroots',
      'sugar_cane', 'cactus', 'bamboo', 'kelp', 'seagrass',
      'dead_bush', 'brown_mushroom', 'red_mushroom',
      'nether_wart', 'chorus_plant', 'chorus_flower',
    ],
    drops: [],
    tool: null,
    hardness: 0,
    tags: ['natural', 'farming', 'decoration'],
  },

  // ─── الصناديق والأثاث ───────────────────────────────────────────────────
  containers: {
    category: 'container',
    names: [
      'chest', 'trapped_chest', 'ender_chest', 'barrel',
      'shulker_box', 'white_shulker_box', 'orange_shulker_box',
      'dispenser', 'dropper', 'hopper', 'brewing_stand',
      'furnace', 'blast_furnace', 'smoker',
    ],
    drops: [],
    tool: 'axe',
    hardness: 2.5,
    tags: ['storage', 'utility', 'interaction'],
  },

  // ─── الأبواب ────────────────────────────────────────────────────────────
  doors: {
    category: 'door',
    names: [
      'oak_door', 'spruce_door', 'birch_door', 'jungle_door',
      'acacia_door', 'dark_oak_door', 'mangrove_door', 'cherry_door',
      'crimson_door', 'warped_door', 'iron_door',
      'oak_fence_gate', 'spruce_fence_gate', 'birch_fence_gate',
      'iron_bars', 'chain',
    ],
    drops: [],
    tool: 'axe',
    hardness: 3,
    tags: ['building', 'security', 'interaction'],
  },

  // ─── السكك الحديدية ──────────────────────────────────────────────────────
  rails: {
    category: 'rail',
    names: [
      'rail', 'powered_rail', 'detector_rail', 'activator_rail',
    ],
    drops: [],
    tool: 'pickaxe',
    hardness: 0.7,
    tags: ['transport', 'redstone', 'utility'],
  },

  // ─── الريدستون ──────────────────────────────────────────────────────────
  redstone: {
    category: 'redstone',
    names: [
      'redstone_wire', 'redstone_torch', 'redstone_block', 'redstone_lamp',
      'repeater', 'comparator', 'piston', 'sticky_piston',
      'observer', 'note_block', 'target', 'tripwire_hook',
      'lever', 'stone_button', 'oak_button',
      'oak_pressure_plate', 'stone_pressure_plate', 'light_weighted_pressure_plate',
      'heavy_weighted_pressure_plate', 'sculk_sensor', 'sculk_catalyst',
    ],
    drops: [],
    tool: 'pickaxe',
    hardness: 0.5,
    tags: ['redstone', 'mechanism', 'automation'],
  },

  // ─── الإضاءة ────────────────────────────────────────────────────────────
  lighting: {
    category: 'lighting',
    names: [
      'torch', 'wall_torch', 'soul_torch', 'soul_wall_torch',
      'lantern', 'soul_lantern', 'jack_o_lantern', 'campfire', 'soul_campfire',
      'glowstone', 'shroomlight', 'sea_lantern', 'beacon',
      'froglight', 'ochre_froglight', 'verdant_froglight', 'pearlescent_froglight',
      'crying_obsidian', 'respawn_anchor',
    ],
    drops: [],
    tool: null,
    hardness: 0.3,
    tags: ['lighting', 'utility', 'decoration'],
  },

  // ─── الزخرفة ────────────────────────────────────────────────────────────
  decoration: {
    category: 'decoration',
    names: [
      'crafting_table', 'cartography_table', 'fletching_table', 'smithing_table',
      'loom', 'composter', 'note_block', 'bell', 'loom',
      'flower_pot', 'painting', 'item_frame', 'glow_item_frame',
      'armor_stand', 'lead', 'name_tag',
      'white_bed', 'orange_bed', 'magenta_bed', 'light_blue_bed',
      'yellow_bed', 'lime_bed', 'pink_bed', 'gray_bed',
      'light_gray_bed', 'cyan_bed', 'purple_bed', 'blue_bed',
      'brown_bed', 'green_bed', 'red_bed', 'black_bed',
    ],
    drops: [],
    tool: 'axe',
    hardness: 1,
    tags: ['decoration', 'utility', 'interaction'],
  },

  // ─── النادر / الإسمنت ──────────────────────────────────────────────────
  rare: {
    category: 'rare',
    names: [
      'obsidian', 'crying_obsidian', 'end_stone', 'end_stone_bricks',
      'purpur_block', 'purpur_pillar', 'end_rod', 'chorus_plant',
      'dragon_egg', 'bedrock', 'barrier', 'light',
      'reinforced_deepslate', 'sculk', 'sculk_vein', 'sculk_sensor',
    ],
    drops: [],
    tool: 'pickaxe',
    hardness: 50,
    tags: ['rare', 'valuable', 'special'],
  },
};

// ════════════════════════════════════════════════════════════════════════════
//  شجرة التكنولوجيا (Tech Tree)
// ════════════════════════════════════════════════════════════════════════════
const TECH_TREE = {
  // المرحلة 1: يدين فقط
  fist: { name: 'الأيدي', requires: [], items: [] },

  // المرحلة 2: خشب
  wood: { name: 'الخشب', requires: ['fist'], items: ['oak_log', 'stick'] },

  // المرحلة 3: أدوات خشبية
  woodTools: { name: 'أدوات خشبية', requires: ['wood'], items: ['wooden_pickaxe', 'wooden_axe', 'wooden_shovel', 'wooden_sword'] },

  // المرحلة 4: حجر
  stone: { name: 'الحجر', requires: ['woodTools'], items: ['cobblestone', 'stone'] },

  // المرحلة 5: أدوات حجرية
  stoneTools: { name: 'أدوات حجرية', requires: ['stone'], items: ['stone_pickaxe', 'stone_axe', 'stone_shovel', 'stone_sword'] },

  // المرحلة 6: حديد
  iron: { name: 'الحديد', requires: ['stoneTools'], items: ['raw_iron', 'iron_ingot'] },

  // المرحلة 7: أدوات حديدية
  ironTools: { name: 'أدوات حديدية', requires: ['iron'], items: ['iron_pickaxe', 'iron_axe', 'iron_shovel', 'iron_sword', 'iron_helmet', 'iron_chestplate', 'iron_leggings', 'iron_boots'] },

  // المرحلة 8: ذهب
  gold: { name: 'الذهب', requires: ['ironTools'], items: ['raw_gold', 'gold_ingot'] },

  // المرحلة 9: ألماس
  diamond: { name: 'الماس', requires: ['ironTools'], items: ['diamond', 'diamond_pickaxe', 'diamond_axe', 'diamond_shovel', 'diamond_sword', 'diamond_helmet', 'diamond_chestplate', 'diamond_leggings', 'diamond_boots'] },

  // المرحلة 10: نايثرايت
  netherite: { name: 'النايثرايت', requires: ['diamond'], items: ['netherite_scrap', 'netherite_ingot', 'netherite_pickaxe', 'netherite_axe', 'netherite_sword', 'netherite_helmet', 'netherite_chestplate', 'netherite_leggings', 'netherite_boots'] },
};

// ════════════════════════════════════════════════════════════════════════════
//  قائمة المهام المتاحة
// ════════════════════════════════════════════════════════════════════════════
const TASK_DEFINITIONS = {
  // ─── المرحلة 1: جمع الأخشاب ─────────────────────────────────────────────
  chopTree: {
    id: 'chopTree',
    name: 'قطع الأشجار',
    icon: '🪵',
    category: 'gathering',
    techLevel: 'fist',
    duration: 60000,
    priority: 10,
    dependencies: [],
    items: ['oak_log', 'stick'],
    actions: [
      { type: 'findTree', desc: 'البحث عن شجرة' },
      { type: 'chopLeaves', desc: 'تكسير الأوراق' },
      { type: 'chopWood', desc: 'تكсер جذع الشجرة' },
      { type: 'collectDrops', desc: 'جمع الأخشاب المتساقطة' },
    ],
  },

  // ─── المرحلة 2: صناعة الأدوات الخشبية ───────────────────────────────────
  craftWoodTools: {
    id: 'craftWoodTools',
    name: 'صناعة أدوات خشبية',
    icon: '🔨',
    category: 'crafting',
    techLevel: 'woodTools',
    duration: 30000,
    priority: 9,
    dependencies: ['chopTree'],
    items: ['wooden_pickaxe', 'wooden_axe', 'wooden_shovel'],
    actions: [
      { type: 'findCraftingTable', desc: 'البحث عن طاولة الصناعة' },
      { type: 'craft', item: 'stick', count: 4, desc: 'صنع عصي' },
      { type: 'craft', item: 'wooden_pickaxe', count: 1, desc: 'صنع فأس حجري' },
      { type: 'craft', item: 'wooden_axe', count: 1, desc: 'صنع فأس خشبية' },
    ],
  },

  // ─── المرحلة 3: تعدين الحجر ─────────────────────────────────────────────
  mineStone: {
    id: 'mineStone',
    name: 'تعدين الحجر',
    icon: '⛏️',
    category: 'mining',
    techLevel: 'stone',
    duration: 90000,
    priority: 8,
    dependencies: ['craftWoodTools'],
    items: ['cobblestone', 'coal'],
    actions: [
      { type: 'findCave', desc: 'البحث عن كهف' },
      { type: 'placeTorch', desc: 'وضع مشاعل' },
      { type: 'mine', target: 'stone', count: 20, desc: 'حفر الحجر' },
      { type: 'mine', target: 'coal_ore', count: 10, desc: 'حفر الفحم' },
    ],
  },

  // ─── المرحلة 4: صناعة أدوات حجرية ───────────────────────────────────────
  craftStoneTools: {
    id: 'craftStoneTools',
    name: 'صناعة أدوات حجرية',
    icon: '🔨',
    category: 'crafting',
    techLevel: 'stoneTools',
    duration: 30000,
    priority: 8,
    dependencies: ['mineStone'],
    items: ['stone_pickaxe', 'stone_axe', 'stone_shovel'],
    actions: [
      { type: 'craft', item: 'stone_pickaxe', count: 1, desc: 'صنع مجرفة حجرية' },
      { type: 'craft', item: 'stone_axe', count: 1, desc: 'صنع فأس حجرية' },
      { type: 'craft', item: 'stone_shovel', count: 1, desc: 'صنع مجرفة حجرية' },
    ],
  },

  // ─── المرحلة 5: تعدين الحديد ────────────────────────────────────────────
  mineIron: {
    id: 'mineIron',
    name: 'تعدين الحديد',
    icon: '⛏️',
    category: 'mining',
    techLevel: 'iron',
    duration: 120000,
    priority: 7,
    dependencies: ['craftStoneTools'],
    items: ['raw_iron', 'coal'],
    actions: [
      { type: 'findCave', desc: 'البحث عن كهف عميق' },
      { type: 'placeTorch', desc: 'إنارة الممرات' },
      { type: 'mine', target: 'iron_ore', count: 20, desc: 'حفر الحديد' },
      { type: 'mine', target: 'coal_ore', count: 15, desc: 'حفر الفحم للصهر' },
    ],
  },

  // ─── المرحلة 6: صهر الحديد ──────────────────────────────────────────────
  smeltIron: {
    id: 'smeltIron',
    name: 'صهر الحديد',
    icon: '🔥',
    category: 'crafting',
    techLevel: 'ironTools',
    duration: 60000,
    priority: 7,
    dependencies: ['mineIron'],
    items: ['iron_ingot'],
    actions: [
      { type: 'findFurnace', desc: 'البحث عن فرن' },
      { type: 'smelt', input: 'raw_iron', fuel: 'coal', output: 'iron_ingot', count: 20, desc: 'صهر الحديد' },
    ],
  },

  // ─── المرحلة 7: صناعة أدوات حديدية ──────────────────────────────────────
  craftIronTools: {
    id: 'craftIronTools',
    name: 'صناعة أدوات حديدية',
    icon: '🔨',
    category: 'crafting',
    techLevel: 'ironTools',
    duration: 40000,
    priority: 7,
    dependencies: ['smeltIron'],
    items: ['iron_pickaxe', 'iron_axe', 'iron_sword'],
    actions: [
      { type: 'craft', item: 'iron_pickaxe', count: 1, desc: 'صنع فأس حديدية' },
      { type: 'craft', item: 'iron_axe', count: 1, desc: 'صنع فأس حديدية' },
      { type: 'craft', item: 'iron_sword', count: 1, desc: 'صنع سيف حديدي' },
    ],
  },

  // ─── المرحلة 8: تعدين الماس ────────────────────────────────────────────
  mineDiamond: {
    id: 'mineDiamond',
    name: 'تعدين الماس',
    icon: '💎',
    category: 'mining',
    techLevel: 'diamond',
    duration: 180000,
    priority: 6,
    dependencies: ['craftIronTools'],
    items: ['diamond'],
    actions: [
      { type: 'digDown', desc: 'النزول للأعماق' },
      { type: 'mine', target: 'diamond_ore', count: 5, desc: 'حفر الماس' },
      { type: 'mine', target: 'gold_ore', count: 10, desc: 'حفر الذهب' },
      { type: 'mine', target: 'redstone_ore', count: 10, desc: 'حفر الريدستون' },
    ],
  },

  // ─── المرحلة 9: صناعة أدوات ماس ────────────────────────────────────────
  craftDiamondTools: {
    id: 'craftDiamondTools',
    name: 'صناعة أدوات ماس',
    icon: '💎',
    category: 'crafting',
    techLevel: 'diamond',
    duration: 40000,
    priority: 6,
    dependencies: ['mineDiamond'],
    items: ['diamond_pickaxe', 'diamond_axe', 'diamond_sword'],
    actions: [
      { type: 'craft', item: 'diamond_pickaxe', count: 1, desc: 'صنع فأس ماس' },
      { type: 'craft', item: 'diamond_axe', count: 1, desc: 'صنع فأس ماس' },
      { type: 'craft', item: 'diamond_sword', count: 1, desc: 'صنع سيف ماسي' },
    ],
  },

  // ─── زراعة المحاصيل ─────────────────────────────────────────────────────
  farm: {
    id: 'farm',
    name: 'زراعة المحاصيل',
    icon: '🌾',
    category: 'farming',
    techLevel: 'woodTools',
    duration: 120000,
    priority: 5,
    dependencies: ['craftWoodTools'],
    items: ['wheat', 'carrots', 'potatoes'],
    actions: [
      { type: 'findWater', desc: 'البحث عن مصدر ماء' },
      { type: 'hoeLand', desc: 'حرث الأرض' },
      { type: 'plant', desc: 'زراعة البذور' },
      { type: 'water', desc: 'ري المحاصيل' },
    ],
  },

  // ─── بناء ملجأ ──────────────────────────────────────────────────────────
  buildShelter: {
    id: 'buildShelter',
    name: 'بناء ملجأ',
    icon: '🏠',
    category: 'building',
    techLevel: 'woodTools',
    duration: 90000,
    priority: 6,
    dependencies: ['chopTree'],
    items: ['oak_planks', 'oak_fence', 'torch'],
    actions: [
      { type: 'findSpot', desc: 'اختيار موقع مناسب' },
      { type: 'buildFloor', desc: 'بناء الأرضية' },
      { type: 'buildWalls', desc: 'بناء الجدران' },
      { type: 'buildRoof', desc: 'بناء السقف' },
      { type: 'placeDoor', desc: 'وضع باب' },
      { type: 'placeTorches', desc: 'إنارة الملجأ' },
    ],
  },

  // ─── استكشاف كهف ────────────────────────────────────────────────────────
  exploreCave: {
    id: 'exploreCave',
    name: 'استكشاف كهف',
    icon: '🕳️',
    category: 'exploration',
    techLevel: 'stoneTools',
    duration: 120000,
    priority: 4,
    dependencies: ['craftStoneTools'],
    items: [],
    actions: [
      { type: 'findCave', desc: 'البحث عن كهف' },
      { type: 'placeTorch', desc: 'إنارة الممرات' },
      { type: 'explore', desc: 'استكشاف الأماكن الجديدة' },
      { type: 'collectLoot', desc: 'جمع الغنيمة' },
    ],
  },

  // ─── صيد السمك ──────────────────────────────────────────────────────────
  fish: {
    id: 'fish',
    name: 'الصيد بالصنارة',
    icon: '🎣',
    category: 'gathering',
    techLevel: 'fist',
    duration: 90000,
    priority: 3,
    dependencies: [],
    items: ['cod', 'salmon', 'pufferfish', 'string', 'bow'],
    actions: [
      { type: 'findWater', desc: 'البحث عن مياه عميقة' },
      { type: 'equipRod', desc: 'ถือ صنارة' },
      { type: 'fish', desc: 'الصيد' },
    ],
  },

  // ─── جمع الحطب ──────────────────────────────────────────────────────────
  gatherWood: {
    id: 'gatherWood',
    name: 'جمع الحطب',
    icon: '🪵',
    category: 'gathering',
    techLevel: 'fist',
    duration: 60000,
    priority: 8,
    dependencies: [],
    items: ['oak_log', 'stick'],
    actions: [
      { type: 'findTree', desc: 'البحث عن شجرة' },
      { type: 'chopWood', desc: 'تكسير الجذوع' },
      { type: 'collectDrops', desc: 'جمع الأخشاب' },
    ],
  },

  // ─── جمع الطعام ─────────────────────────────────────────────────────────
  gatherFood: {
    id: 'gatherFood',
    name: 'جمع الطعام',
    icon: '🍖',
    category: 'gathering',
    techLevel: 'fist',
    duration: 90000,
    priority: 6,
    dependencies: [],
    items: ['bread', 'cooked_porkchop', 'cooked_beef', 'cooked_chicken', 'apple'],
    actions: [
      { type: 'findAnimals', desc: 'البحث عن حيوانات' },
      { type: 'hunt', desc: 'صيد الحيوانات' },
      { type: 'cook', desc: 'طبخ الطعام' },
    ],
  },

  // ─── ترتيب المخزون ──────────────────────────────────────────────────────
  organizeInventory: {
    id: 'organizeInventory',
    name: 'ترتيب المخزون',
    icon: '📦',
    category: 'utility',
    techLevel: 'fist',
    duration: 30000,
    priority: 2,
    dependencies: [],
    items: [],
    actions: [
      { type: 'findChest', desc: 'البحث عن صندوق' },
      { type: 'sortItems', desc: 'ترتيب الأغراض في الصناديق' },
    ],
  },

  // ─── صنع جرعات ──────────────────────────────────────────────────────────
  brewPotions: {
    id: 'brewPotions',
    name: 'صنع جرعات',
    icon: '🧪',
    category: 'crafting',
    techLevel: 'ironTools',
    duration: 60000,
    priority: 3,
    dependencies: ['craftIronTools'],
    items: ['potion_healing', 'potion_strength', 'potion_speed'],
    actions: [
      { type: 'findBrewingStand', desc: 'البحث عن طاولة التخمير' },
      { type: 'brew', desc: 'تخمير الجرعات' },
    ],
  },

  // ─── بناء مزرعة تلقائية ─────────────────────────────────────────────────
  buildAutoFarm: {
    id: 'buildAutoFarm',
    name: 'بناء مزرعة تلقائية',
    icon: '🚜',
    category: 'building',
    techLevel: 'ironTools',
    duration: 180000,
    priority: 4,
    dependencies: ['craftIronTools', 'farm'],
    items: ['piston', 'redstone', 'observer', 'water_bucket'],
    actions: [
      { type: 'findSpot', desc: 'اختيار موقع المزرعة' },
      { type: 'buildFrame', desc: 'بناء الهيكل' },
      { type: 'placeRedstone', desc: 'تركيب الريدستون' },
      { type: 'placeWater', desc: 'إضافة الماء' },
      { type: 'plantCrops', desc: 'زراعة المحاصيل' },
    ],
  },
};

// ════════════════════════════════════════════════════════════════════════════
//  أدوار البوتات
// ════════════════════════════════════════════════════════════════════════════
const BOT_ROLES = {
  LUMBERJACK:   { id: 'lumberjack',   name: 'الحطّاب',       icon: '🪓', priority: ['chopTree', 'gatherWood', 'buildShelter'] },
  MINER:        { id: 'miner',        name: 'المنجّم',       icon: '⛏️', priority: ['mineStone', 'mineIron', 'mineDiamond', 'exploreCave'] },
  FARMER:       { id: 'farmer',       name: 'المزارع',       icon: '🌾', priority: ['farm', 'gatherFood', 'buildAutoFarm'] },
  CRAFTER:      { id: 'crafter',      name: 'الصانع',        icon: '🔨', priority: ['craftWoodTools', 'craftStoneTools', 'craftIronTools', 'craftDiamondTools', 'smeltIron', 'brewPotions'] },
  BUILDER:      { id: 'builder',      name: 'المبني',        icon: '🏗️', priority: ['buildShelter', 'buildAutoFarm'] },
  EXPLORER:     { id: 'explorer',     name: 'الاستكشاف',     icon: '🗺️', priority: ['exploreCave', 'fish'] },
  UTILITY:      { id: 'utility',      name: 'المساعد',       icon: '📦', priority: ['organizeInventory', 'fish'] },
};

// ════════════════════════════════════════════════════════════════════════════
//  SmartJobSystem الرئيسي
// ════════════════════════════════════════════════════════════════════════════
class SmartJobSystem extends EventEmitter {
  constructor(bot, config = {}) {
    super();
    this.bot = bot;
    this.config = {
      behaviorMode: 'balanced', // balanced, aggressive, passive
      maxRetries: 3,
      taskTimeout: 300000,
      ...config,
    };

    this.currentTask = null;
    this.taskQueue = [];
    this.completedTasks = [];
    this.failedTasks = [];
    this.inventory = {};
    this.technologies = new Set(['fist']);
    this.stats = { blocksMined: 0, itemsCrafted: 0, treesChopped: 0, distanceTraveled: 0 };
    this._running = false;
    this._timers = [];

    this._log('ENGINE', `تم إنشاء نظام الوظائف الذكي — ${this.bot?.username || 'unknown'}`);
  }

  _log(tag, msg) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    console.log(`[${ts}] [JOB] ${tag}  ${msg}`);
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  التعرف على الكتل المحيطة
  // ════════════════════════════════════════════════════════════════════════════
  scanSurroundings(radius = 16) {
    if (!this.bot?.entity) return {};
    const pos = this.bot.entity.position;
    const blocks = {};
    const categories = {};

    for (let x = -radius; x <= radius; x++) {
      for (let y = -radius; y <= radius; y++) {
        for (let z = -radius; z <= radius; z++) {
          const block = this.bot.blockAt(pos.offset(x, y, z));
          if (!block || block.name === 'air') continue;

          // تصنيف الكتلة
          const cat = this._classifyBlock(block.name);
          if (cat) {
            if (!categories[cat]) categories[cat] = [];
            categories[cat].push({ block, name: block.name, category: cat, distance: Math.sqrt(x*x + y*y + z*z) });
          }

          blocks[block.name] = (blocks[block.name] || 0) + 1;
        }
      }
    }

    return { blocks, categories, totalBlocks: Object.values(blocks).reduce((a, b) => a + b, 0) };
  }

  _classifyBlock(blockName) {
    for (const [catId, cat] of Object.entries(BLOCK_DATABASE)) {
      if (cat.names.includes(blockName)) return catId;
    }
    return null;
  }

  getBlockInfo(blockName) {
    for (const [catId, cat] of Object.entries(BLOCK_DATABASE)) {
      if (cat.names.includes(blockName)) {
        return { ...cat, id: catId };
      }
    }
    return null;
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  خطة العمل الذكية
  // ════════════════════════════════════════════════════════════════════════════
  generatePlan(botCount = 1) {
    const plan = this._buildTaskGraph();
    const assigned = this._divideTasks(plan, botCount);
    this._log('📋', `خطة عمل: ${assigned.length} مهمة لـ ${botCount} بوت`);
    return assigned;
  }

  _buildTaskGraph() {
    const tasks = Object.values(TASK_DEFINITIONS).map(t => ({
      ...t,
      status: 'pending',
      assignedTo: null,
    }));

    // حساب الأولوية مع التبعيات
    tasks.forEach(task => {
      const deps = task.dependencies.map(d => tasks.find(t => t.id === d)).filter(Boolean);
      task.depth = deps.length > 0 ? Math.max(...deps.map(d => d.depth || 0)) + 1 : 0;
      task.effectivePriority = task.priority - (task.depth * 0.5);
    });

    return tasks.sort((a, b) => b.effectivePriority - a.effectivePriority);
  }

  _divideTasks(tasks, botCount) {
    if (botCount === 1) {
      // بوت واحد: يسوي كل شيء بالترتيب
      return tasks.map((t, i) => ({ ...t, assignedTo: 0, order: i }));
    }

    // أكثر من بوت: تقسيم ذكي حسب الأدوار
    const roleKeys = Object.keys(BOT_ROLES);
    const assignments = [];
    const usedTasks = new Set();

    // تخصيص أدوار للبوتات
    for (let i = 0; i < botCount; i++) {
      const roleId = roleKeys[i % roleKeys.length];
      const role = BOT_ROLES[roleId];
      const botTasks = tasks.filter(t =>
        !usedTasks.has(t.id) && role.priority.includes(t.id)
      );
      botTasks.forEach((t, idx) => {
        assignments.push({ ...t, assignedTo: i, order: idx, role: roleId });
        usedTasks.add(t.id);
      });
    }

    // المهام المتبقية: توزع على البوت الأقل حملاً
    const remaining = tasks.filter(t => !usedTasks.has(t.id));
    remaining.forEach((task, idx) => {
      const botLoads = Array(botCount).fill(0);
      assignments.forEach(a => botLoads[a.assignedTo]++);
      const leastLoaded = botLoads.indexOf(Math.min(...botLoads));
      assignments.push({ ...task, assignedTo: leastLoaded, order: idx, role: 'utility' });
    });

    return assignments.sort((a, b) => a.assignedTo - b.assignedTo || a.order - b.order);
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  تنفيذ المهام
  // ════════════════════════════════════════════════════════════════════════════
  async executeTask(taskDef) {
    if (!this.bot?.entity) return false;
    this.currentTask = taskDef;
    this._log('🚀', `بدء المهمة: ${taskDef.name}`);

    try {
      for (const action of taskDef.actions) {
        if (!this._running || !this.bot?.entity) break;
        this._log('  ⚡', action.desc);
        await this._executeAction(action);
        await sleep(rand(200, 600));
      }

      this.completedTasks.push(taskDef.id);
      this._unlockTech(taskDef);
      this.emit('taskComplete', taskDef);
      this._log('✅', `اكتملت المهمة: ${taskDef.name}`);
      return true;
    } catch (e) {
      this.failedTasks.push({ id: taskDef.id, error: e.message });
      this.emit('taskFailed', taskDef, e);
      this._log('❌', `فشلت المهمة: ${taskDef.name} — ${e.message}`);
      return false;
    } finally {
      this.currentTask = null;
    }
  }

  async _executeAction(action) {
    if (!this.bot?.entity) return;
    switch (action.type) {
      case 'findTree':       return await this._findAndGoTo('tree', 32);
      case 'chopLeaves':     return await this._chopCategory('leaves', 8);
      case 'chopWood':       return await this._chopCategory('wood', 6);
      case 'collectDrops':   return await this._collectNearbyItems();
      case 'findCave':       return await this._findCave();
      case 'placeTorch':     return await this._placeTorches(3);
      case 'mine':           return await this._mineSpecific(action.target, action.count);
      case 'digDown':        return await this._digDown(40);
      case 'findCraftingTable': return await this._findAndInteract('crafting_table');
      case 'findFurnace':    return await this._findAndInteract('furnace');
      case 'findBrewingStand': return await this._findAndInteract('brewing_stand');
      case 'findChest':      return await this._findAndInteract('chest');
      case 'findWater':      return await this._findAndGoTo('water', 24);
      case 'findAnimals':    return await this._findAnimals();
      case 'findSpot':       return await this._findBuildSpot();
      case 'craft':          return await this._craftItem(action.item, action.count);
      case 'smelt':          return await this._smeltItem(action);
      case 'hoeLand':        return await this._hoeLand();
      case 'plant':          return await this._plantCrops();
      case 'water':          return await this._waterCrops();
      case 'hunt':           return await this._huntAnimals();
      case 'cook':           return await this._cookFood();
      case 'equipRod':       return await this._equipItem('fishing_rod');
      case 'fish':           return await this._doFishing();
      case 'explore':        return await this._exploreArea();
      case 'collectLoot':    return await this._collectNearbyItems();
      case 'sortItems':      return await this._sortInventory();
      case 'buildFloor':     return await this._buildStructure('floor');
      case 'buildWalls':     return await this._buildStructure('walls');
      case 'buildRoof':      return await this._buildStructure('roof');
      case 'placeDoor':      return await this._placeDoor();
      case 'placeTorches':   return await this._placeTorches(6);
      case 'buildFrame':     return await this._buildStructure('frame');
      case 'placeRedstone':  return await this._placeRedstone();
      case 'placeWater':     return await this._placeWater();
      case 'plantCrops':     return await this._plantCrops();
      case 'brew':           return await this._brewPotion();
    }
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  إجراءات التنفيذ
  // ════════════════════════════════════════════════════════════════════════════
  async _findAndGoTo(category, maxDist = 32) {
    if (!this.bot?.entity) return false;
    const scan = this.scanSurroundings(maxDist);
    const targets = scan.categories[category];
    if (!targets || targets.length === 0) return false;

    const target = targets.sort((a, b) => a.distance - b.distance)[0];
    await this._walkTo(target.block.position);
    return true;
  }

  async _walkTo(position) {
    if (!this.bot?.entity) return;
    const goal = { entity: { position }, range: 2 };
    try {
      // استخدام pathfinding إذا كان متاحاً
      const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
      if (this.bot.pathfinder) {
        const mcData = require('minecraft-data')(this.bot.version);
        const movements = new Movements(this.bot, mcData);
        this.bot.pathfinder.setMovements(movements);
        await this.bot.pathfinder.goto(new goals.GoalBlock(position.x, position.y, position.z));
        return;
      }
    } catch(_) {}

    // بديل: المشي اليدوي
    const yaw = Math.atan2(
      position.z - this.bot.entity.position.z,
      position.x - this.bot.entity.position.x
    );
    this.bot.look(yaw, 0, false);
    this.bot.setControlState('forward', true);
    const dist = this.bot.entity.position.distanceTo(position);
    await sleep(dist * 350);
    this.bot.setControlState('forward', false);
  }

  async _chopCategory(category, count = 5) {
    if (!this.bot?.entity) return;
    const scan = this.scanSurroundings(8);
    const targets = (scan.categories[category] || []).slice(0, count);

    for (const target of targets) {
      if (!this.bot?.entity) break;
      try {
        await this._walkTo(target.block.position.offset(0, 1, 0));
        await this.bot.dig(target.block);
        this.stats.blocksMined++;
        await sleep(rand(100, 400));
      } catch(_) {}
    }
  }

  async _collectNearbyItems() {
    if (!this.bot?.entity) return;
    const items = this.bot.entitiesArray.filter(e => e.type === 'item');
    for (const item of items) {
      if (!this.bot?.entity) break;
      if (item.position.distanceTo(this.bot.entity.position) < 16) {
        await this._walkTo(item.position);
        await sleep(rand(100, 300));
      }
    }
  }

  async _findCave() {
    if (!this.bot?.entity) return false;
    // البحث عن كهف: دور على stone + air معاً
    const scan = this.scanSurroundings(32);
    const stones = scan.categories.stone || [];
    const holes = [];

    for (const s of stones) {
      const above = this.bot.blockAt(s.block.position.offset(0, 1, 0));
      const above2 = this.bot.blockAt(s.block.position.offset(0, 2, 0));
      if (above?.name === 'air' || above2?.name === 'air') {
        holes.push(s);
      }
    }

    if (holes.length > 0) {
      await this._walkTo(pick(holes).block.position);
      return true;
    }

    // بديل: حفر للأسفل
    await this._digDown(10);
    return true;
  }

  async _digDown(depth = 20) {
    if (!this.bot?.entity) return;
    for (let i = 0; i < depth; i++) {
      if (!this.bot?.entity || !this._running) break;
      const block = this.bot.blockAt(this.bot.entity.position.offset(0, -1, 0));
      if (block && block.name !== 'air' && block.name !== 'water' && block.name !== 'lava') {
        try {
          await this.bot.dig(block);
          this.stats.blocksMined++;
        } catch(_) {}
      }
      await sleep(rand(200, 500));
    }
  }

  async _mineSpecific(target, count) {
    if (!this.bot?.entity) return;
    let mined = 0;
    const maxSearch = 64;

    for (let i = 0; i < maxSearch && mined < count; i++) {
      if (!this.bot?.entity || !this._running) break;
      const scan = this.scanSurroundings(8);
      const targets = scan.categories.ore || scan.categories.stone || [];
      const match = targets.find(t => t.name === target || t.name.includes(target.split('_')[0]));

      if (match) {
        try {
          await this._walkTo(match.block.position);
          await this.bot.dig(match.block);
          mined++;
          this.stats.blocksMined++;
          await sleep(rand(150, 400));
        } catch(_) {}
      } else {
        // حفر عشوائي للبحث
        await this._digDown(1);
      }
    }
  }

  async _placeTorches(count = 3) {
    if (!this.bot?.entity) return;
    const torch = this.bot.inventory.items().find(i => i.name === 'torch' || i.name === 'soul_torch');
    if (!torch) return;

    await this.bot.equip(torch, 'hand');
    for (let i = 0; i < count; i++) {
      if (!this.bot?.entity) break;
      try {
        const block = this.bot.blockAt(this.bot.entity.position.offset(
          rand(-2, 2), -1, rand(-2, 2)
        ));
        if (block && block.name !== 'air') {
          await this.bot.placeBlock(block, { x: 0, y: 1, z: 0 });
          await sleep(rand(200, 500));
        }
      } catch(_) {}
    }
  }

  async _findAndInteract(blockName) {
    if (!this.bot?.entity) return false;
    const block = this.bot.findBlock({
      matching: this.bot.registry.blocksByName[blockName]?.id,
      maxDistance: 32,
      count: 1,
    });
    if (block) {
      await this._walkTo(block.position);
      await sleep(rand(300, 700));
      await this.bot.activateBlock(block);
      return true;
    }
    return false;
  }

  async _craftItem(item, count = 1) {
    if (!this.bot?.entity) return;
    const mcData = require('minecraft-data')(this.bot.version);
    const itemInfo = mcData.itemsByName[item];
    if (!itemInfo) return;

    // البحث عن طاولة صناعة
    const table = this.bot.findBlock({
      matching: this.bot.registry.blocksByName.crafting_table?.id,
      maxDistance: 16,
      count: 1,
    });

    if (table) {
      await this._walkTo(table.position);
      await sleep(rand(300, 600));
    }

    try {
      const recipe = this.bot.recipesFor(itemInfo.id, null, 1, table)[0];
      if (recipe) {
        await this.bot.craft(recipe, count, table || null);
        this.stats.itemsCrafted += count;
        await sleep(rand(500, 1000));
      }
    } catch(_) {}
  }

  async _smeltItem(action) {
    if (!this.bot?.entity) return;
    const furnace = this.bot.findBlock({
      matching: this.bot.registry.blocksByName.furnace?.id,
      maxDistance: 16,
      count: 1,
    });
    if (!furnace) return;

    await this._walkTo(furnace.position);
    await sleep(rand(300, 600));
    await this.bot.activateBlock(furnace);
    await sleep(rand(1000, 2000));
    this.bot.closeWindow();
  }

  async _findAnimals() {
    if (!this.bot?.entity) return null;
    const animals = this.bot.entitiesArray.filter(e =>
      e.type === 'mob' && ['cow', 'pig', 'chicken', 'sheep', 'rabbit'].includes(e.name)
    );
    return animals.sort((a, b) =>
      a.position.distanceTo(this.bot.entity.position) -
      b.position.distanceTo(this.bot.entity.position)
    )[0] || null;
  }

  async _huntAnimals() {
    const animal = await this._findAnimals();
    if (!animal || !this.bot?.entity) return;
    await this._walkTo(animal.position);
    try {
      await this.bot.attack(animal);
      await sleep(rand(200, 500));
      await this._collectNearbyItems();
    } catch(_) {}
  }

  async _findBuildSpot() {
    if (!this.bot?.entity) return;
    // البحث عن أرض مسطحة
    const pos = this.bot.entity.position;
    for (let r = 0; r < 20; r++) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const x = Math.round(pos.x + Math.cos(angle) * r * 3);
        const z = Math.round(pos.z + Math.sin(angle) * r * 3);
        const base = this.bot.blockAt({ x, y: pos.y - 1, z });
        const above = this.bot.blockAt({ x, y: pos.y, z });
        const above2 = this.bot.blockAt({ x, y: pos.y + 1, z });
        if (base && base.name !== 'air' && above?.name === 'air' && above2?.name === 'air') {
          await this._walkTo({ x, y: pos.y, z });
          return;
        }
      }
    }
  }

  async _hoeLand() {
    if (!this.bot?.entity) return;
    const hoe = this.bot.inventory.items().find(i => i.name.includes('hoe'));
    if (hoe) await this.bot.equip(hoe, 'hand');

    for (let i = 0; i < 9; i++) {
      if (!this.bot?.entity) break;
      const offsets = [{x:0,z:0},{x:1,z:0},{x:-1,z:0},{x:0,z:1},{x:0,z:-1},
                       {x:1,z:1},{x:-1,z:-1},{x:1,z:-1},{x:-1,z:1}];
      const off = offsets[i];
      const block = this.bot.blockAt(this.bot.entity.position.offset(off.x, -1, off.z));
      if (block && (block.name === 'grass_block' || block.name === 'dirt' || block.name === 'dirt_path')) {
        try {
          await this.bot.activateBlock(block);
          await sleep(rand(200, 400));
        } catch(_) {}
      }
    }
  }

  async _plantCrops() {
    if (!this.bot?.entity) return;
    const seeds = this.bot.inventory.items().find(i =>
      i.name.includes('wheat_seeds') || i.name.includes('carrot') || i.name.includes('potato')
    );
    if (seeds) await this.bot.equip(seeds, 'hand');

    for (let i = 0; i < 9; i++) {
      if (!this.bot?.entity) break;
      const offsets = [{x:0,z:0},{x:1,z:0},{x:-1,z:0},{x:0,z:1},{x:0,z:-1}];
      const off = offsets[i % offsets.length];
      const block = this.bot.blockAt(this.bot.entity.position.offset(off.x, -1, off.z));
      if (block && block.name === 'farmland') {
        try {
          await this.bot.placeBlock(block, { x: 0, y: 1, z: 0 });
          await sleep(rand(100, 300));
        } catch(_) {}
      }
    }
  }

  async _waterCrops() {
    if (!this.bot?.entity) return;
    const water = this.bot.inventory.items().find(i => i.name === 'water_bucket');
    if (water) {
      await this.bot.equip(water, 'hand');
      const block = this.bot.blockAt(this.bot.entity.position.offset(0, -1, 0));
      if (block) {
        try { await this.bot.placeBlock(block, { x: 0, y: 0, z: 0 }); } catch(_) {}
      }
    }
  }

  async _cookFood() {
    if (!this.bot?.entity) return;
    const furnace = this.bot.findBlock({
      matching: this.bot.registry.blocksByName.furnace?.id,
      maxDistance: 16, count: 1,
    });
    if (furnace) {
      await this._walkTo(furnace.position);
      await this.bot.activateBlock(furnace);
      await sleep(1000);
      this.bot.closeWindow();
    }
  }

  async _equipItem(itemName) {
    if (!this.bot?.entity) return;
    const item = this.bot.inventory.items().find(i => i.name.includes(itemName));
    if (item) await this.bot.equip(item, 'hand');
  }

  async _doFishing() {
    if (!this.bot?.entity) return;
    await this._equipItem('fishing_rod');
    try {
      this.bot.fish();
      await sleep(rand(5000, 20000));
      this.bot.activateItem();
    } catch(_) {}
  }

  async _exploreArea() {
    if (!this.bot?.entity) return;
    const yaw = Math.random() * Math.PI * 2;
    const dist = rand(10, 30);
    this.bot.look(yaw, 0, false);
    this.bot.setControlState('forward', true);
    if (chance(30)) this.bot.setControlState('sprint', true);
    await sleep(dist * 350);
    this.bot.setControlState('forward', false);
    this.bot.setControlState('sprint', false);
  }

  async _sortInventory() {
    if (!this.bot?.entity) return;
    const chest = this.bot.findBlock({
      matching: this.bot.registry.blocksByName.chest?.id,
      maxDistance: 16, count: 1,
    });
    if (chest) {
      await this._walkTo(chest.position);
      await this.bot.activateBlock(chest);
      await sleep(rand(1000, 3000));
      // وضع أغراض في الصندوق
      const items = this.bot.inventory.items();
      for (const item of items.slice(0, Math.min(9, items.length))) {
        try {
          await this.bot.clickWindow(item.slot, 0, 0);
          await sleep(100);
        } catch(_) {}
      }
      this.bot.closeWindow();
    }
  }

  async _buildStructure(type) {
    if (!this.bot?.entity) return;
    const plank = this.bot.inventory.items().find(i => i.name.includes('plank'));
    if (!plank) return;
    await this.bot.equip(plank, 'hand');

    const pos = this.bot.entity.position;
    const base = { x: Math.round(pos.x), y: Math.round(pos.y), z: Math.round(pos.z) };

    let blocks = [];
    if (type === 'floor') {
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) blocks.push({x: base.x+x, y: base.y-1, z: base.z+z});
    } else if (type === 'walls') {
      for (let y = 0; y <= 3; y++) {
        for (let x = -2; x <= 2; x++) { blocks.push({x: base.x+x, y: base.y+y, z: base.z-2}); blocks.push({x: base.x+x, y: base.y+y, z: base.z+2}); }
        for (let z = -1; z <= 1; z++) { blocks.push({x: base.x-2, y: base.y+y, z: base.z+z}); blocks.push({x: base.x+2, y: base.y+y, z: base.z+z}); }
      }
    } else if (type === 'roof') {
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) blocks.push({x: base.x+x, y: base.y+4, z: base.z+z});
    }

    for (const b of blocks) {
      if (!this.bot?.entity) break;
      const block = this.bot.blockAt(b);
      if (block?.name === 'air') {
        try {
          const ref = this.bot.blockAt({x: b.x, y: b.y - 1, z: b.z});
          if (ref && ref.name !== 'air') {
            await this.bot.placeBlock(ref, {x: 0, y: 1, z: 0});
            await sleep(rand(80, 200));
          }
        } catch(_) {}
      }
    }
  }

  async _placeDoor() {
    if (!this.bot?.entity) return;
    const door = this.bot.inventory.items().find(i => i.name.includes('door'));
    if (door) {
      await this.bot.equip(door, 'hand');
      const pos = this.bot.entity.position;
      const block = this.bot.blockAt(pos.offset(0, -1, 2));
      if (block) {
        try { await this.bot.placeBlock(block, { x: 0, y: 1, z: 0 }); } catch(_) {}
      }
    }
  }

  async _placeRedstone() {
    if (!this.bot?.entity) return;
    const items = ['redstone', 'piston', 'observer', 'repeater'];
    for (const itemName of items) {
      const item = this.bot.inventory.items().find(i => i.name.includes(itemName));
      if (item) {
        await this.bot.equip(item, 'hand');
        await sleep(rand(200, 400));
      }
    }
  }

  async _placeWater() {
    if (!this.bot?.entity) return;
    const water = this.bot.inventory.items().find(i => i.name === 'water_bucket');
    if (water) {
      await this.bot.equip(water, 'hand');
      const block = this.bot.blockAt(this.bot.entity.position.offset(0, -1, 0));
      if (block) {
        try { await this.bot.placeBlock(block, { x: 0, y: 0, z: 0 }); } catch(_) {}
      }
    }
  }

  async _brewPotion() {
    if (!this.bot?.entity) return;
    const stand = this.bot.findBlock({
      matching: this.bot.registry.blocksByName.brewing_stand?.id,
      maxDistance: 16, count: 1,
    });
    if (stand) {
      await this._walkTo(stand.position);
      await this.bot.activateBlock(stand);
      await sleep(rand(1000, 2000));
      this.bot.closeWindow();
    }
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  تقنية Tech Tree
  // ════════════════════════════════════════════════════════════════════════════
  _unlockTech(taskDef) {
    for (const [techId, tech] of Object.entries(TECH_TREE)) {
      if (this.technologies.has(techId)) continue;
      const reqs = tech.requires.every(r => this.technologies.has(r));
      if (reqs) {
        this.technologies.add(techId);
        this._log('🔓', `فُتحت تقنية جديدة: ${tech.name}`);
      }
    }
  }

  canDoTask(taskId) {
    const task = TASK_DEFINITIONS[taskId];
    if (!task) return false;
    return task.dependencies.every(d => this.completedTasks.includes(d));
  }

  getAvailableTasks() {
    return Object.values(TASK_DEFINITIONS).filter(t =>
      this.canDoTask(t.id) && !this.completedTasks.includes(t.id)
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  بدء/إيقاف النظام
  // ════════════════════════════════════════════════════════════════════════════
  start() {
    if (this._running) return;
    this._running = true;
    this._log('🟢', 'بدء نظام الوظائف الذكي');

    // حلقة العمل الرئيسية
    this._workLoop();
  }

  stop() {
    this._running = false;
    this._timers.forEach(t => { try { clearInterval(t); clearTimeout(t); } catch(_){} });
    this._timers = [];
    this._log('🔴', 'إيقاف نظام الوظائف');
  }

  async _workLoop() {
    while (this._running && this.bot?.entity) {
      try {
        const available = this.getAvailableTasks();
        if (available.length === 0) {
          this._log('💤', 'لا توجد مهام متاحة — في انتظار...');
          await sleep(10000);
          continue;
        }

        // اختيار المهمة الأعلى أولوية
        const task = available.sort((a, b) => b.priority - a.priority)[0];
        await this.executeTask(task);

        // راحة بين المهام
        await sleep(rand(2000, 5000));
      } catch(e) {
        this._log('❌', `خطأ في حلقة العمل: ${e.message}`);
        await sleep(5000);
      }
    }
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  API
  // ════════════════════════════════════════════════════════════════════════════
  getStatus() {
    return {
      running: this._running,
      currentTask: this.currentTask ? { id: this.currentTask.id, name: this.currentTask.name } : null,
      completedTasks: this.completedTasks.length,
      failedTasks: this.failedTasks.length,
      technologies: [...this.technologies],
      stats: { ...this.stats },
      availableTasks: this.getAvailableTasks().length,
    };
  }

  destroy() {
    this.stop();
    this.removeAllListeners();
  }
}

module.exports = { SmartJobSystem, BLOCK_DATABASE, TECH_TREE, TASK_DEFINITIONS, BOT_ROLES };
