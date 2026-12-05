'use strict';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 *  Human Behavior Engine — v23.0 | 500 ميزة سلوك بشري متقدم               ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 *  ✅ حركات طبيعية: مشي، جري، قفز، تسلق، سباحة، زحف                   ║
 *  ✅ سلوك اجتماعي: شات عربي/إنجليزي، ردود، تفاعلات، مزاح              ║
 *  ✅ بناء ذكي: أشكال عشوائية، جدران، منازل، طرق                       ║
 *  ✅ مزارعة: زراعة، حصاد، ري، تخزين منظم                               ║
 *  ✅ تعدين: نمط بشري للحفر، تبديل أدوات، تجنب الفخاخ                  ║
 *  ✅ حماية كشف: تغيير أنماط الحركة، فترات راحة، إيماءات عشوائية       ║
 *  ✅ ذكاء اجتماعي: مساعدة لاعبين، مبادلة، متابعة، حماية               ║
 *  ✅ بقاء: أكل، شفاء، نوم، تجنب الخطر، إضاءة                          ║
 *  ✅ استكشاف: تجوّل، خريطة ذاكرة، نقاط مرجعية، ملاحة                  ║
 *  ✅ تعبيرات: رقص، إيماءات، مشاهد، تفاعل مع البيئة                   ║
 *  ✅ ذكاء بيئي: طقس، موطن، إضاءة، حيوانات                            ║
 *  ✅ تواصل متقدم: رسائل خاصة، تحذيرات، تنسيق، إعلانات                ║
 *  ✅ ذكاء اقتصادي: أسعار، مبادلة، موارد، استثمار                      ║
 *  ✅ ذكاء استراتيجي: تخطيط، أولويات، خطط طارئة                        ║
 *  ✅ سلوكيات مساعدة: علاج، غطاء، حمل أغراض، حراسة                    ║
 *  ✅ هيدروليكا: رستون، مكابس، دوائر، فخاخ، أنظمة أتمتة              ║
 *  ✅ سحر وجرعات: تعزيزات، جرعات، سحر، صناعة                         ║
 *  ✅ ترويض حيوانات: ذئاب، قطط، خيول، تكاثر، رعاية                   ║
 *  ✅ نقل ومواصلات: قوارب، خيول، سكك، طيران، بوابات                   ║
 *  ✅ باركور وتسلق: قفزات، تسلق، إمساك، حركات متقدمة                ║
 *  ✅ قتال متقدم: كومبو، تصويب، دفاع، تكتيكات، أسلحة                 ║
 *  ✅ استكشاف متقدم: معابد، حصون، زنزانات، خرائط، مواقع               ║
 *  ✅ تصنيع متقدم: أدوات، دروع، زخرفة، موارد نادرة                     ║
 *  ✅ أحداث سيرفر: مسابقات، تحديات، بناء جماعي، فعاليات               ║
 *  ✅ ذكاء موطن: تكيف مع بيئات مختلفة، موارد خاصة، تحديات            ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const { EventEmitter } = require('events');

const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = pct => Math.random() * 100 < pct;

const tsNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

// ════════════════════════════════════════════════════════════════════════════
//  500 ميزة سلوك بشري — مقسمة في 25 فئة
// ════════════════════════════════════════════════════════════════════════════
const HUMAN_FEATURES = {

  // ─── فئة 1: الحركات الطبيعية (20 ميزة) ────────────────────────────────
  movement: {
    name: 'الحركات الطبيعية',
    icon: '🏃',
    features: {
      'mv_randomWalk':        { name: 'مشي عشوائي',            desc: 'مشي في اتجاهات عشوائية بشكل طبيعي', enabled: true },
      'mv_sprintBurst':       { name: 'جري مفاجئ',             desc: 'جري لفترات قصيرة ثم إبطاء', enabled: true },
      'mv_jumpRandom':        { name: 'قفز عشوائي',            desc: 'قفز أثناء المشي كل بضع ثوانٍ', enabled: true },
      'mv_crouchWalk':        { name: 'زحف طبيعي',             desc: 'المشي بوضع الانحناء لفترات', enabled: true },
      'mv_strafe':            { name: 'حركة جانبية',           desc: 'المشي جانباً مثل اللاعبين الحقيقيين', enabled: true },
      'mv_swimRandom':        { name: 'سباحة عشوائية',         desc: 'السباحة في الماء بأنماط طبيعية', enabled: true },
      'mv_climbLadder':       { name: 'تسلق السلالم',          desc: 'التسلق والنزول بسرعات متنوعة', enabled: true },
      'mv_parkourJumps':      { name: 'باركور',               desc: 'قفز بين الكتل بدقة بشرية', enabled: true },
      'mv_stopAndLook':       { name: 'توقف ونظر',            desc: 'تتوقف أحياناً وتنظر حولك', enabled: true },
      'mv_circleWalk':        { name: 'مشي دائري',             desc: 'المشي في دوائر حول نقطة', enabled: true },
      'mv_reverseDirection':  { name: 'تغيير اتجاه مفاجئ',    desc: 'تغيير الاتجاه بشكل غير متوقع', enabled: true },
      'mv_slowStroll':        { name: 'مشي بطيء',              desc: 'المشي ببطء شديد في بعض الأحيان', enabled: true },
      'mv_pathFollow':        { name: 'اتباع مسارات',          desc: 'المشي على الحجارة والطرق', enabled: true },
      'mv_cornerCut':         { name: 'اختصار الزوايا',        desc: 'قطع الزوايا أثناء المشي', enabled: true },
      'mv_pauseAtBlocks':     { name: 'توقف عند كتل',         desc: 'توقف أمام الكتل المثيرة للاهتمام', enabled: true },
      'mv_bhop':              { name: 'قفز متكرر',             desc: 'قفز متواصل أثناء الجري', enabled: true },
      'mv_headBobWalk':       { name: 'تميل الرأس عند المشي',  desc: 'تميل الرأس خفيف أثناء المشي', enabled: true },
      'mv_randomSneak':       { name: 'انحناء عشوائي',         desc: 'الانحناء لفترات قصيرة بشكل عشوائي', enabled: true },
      'mv_adaptiveSpeed':     { name: 'سرعة تكيّفية',          desc: 'تغيير السرعة حسب نوع الكتلة', enabled: true },
      'mv_backpedal':         { name: 'المشي للخلف',            desc: 'المشي للخلف لفترات قصيرة', enabled: true },
    }
  },

  // ─── فئة 2: السلوك الاجتماعي (20 ميزة) ────────────────────────────────
  social: {
    name: 'السلوكيات الاجتماعية',
    icon: '💬',
    features: {
      'sc_greetings':        { name: 'تحيات عشوائية',          desc: 'إرسال تحيات عند الدخول', enabled: true },
      'sc_responses':        { name: 'ردود على الشات',         desc: 'الرد على رسائل اللاعبين', enabled: true },
      'sc_farewells':        { name: 'وداع عند الخروج',        desc: 'إرسال وداع عند مغادرة السيرفر', enabled: true },
      'sc_questions':        { name: 'أسئلة عشوائية',          desc: 'طرح أسئلة في الشات', enabled: true },
      'sc_reactions':        { name: 'ردود فعل',               desc: 'ردود فعل على الأحداث', enabled: true },
      'sc_jokes':            { name: 'نكات ومرح',              desc: 'إرسال نكات ومزاح', enabled: true },
      'sc_helpOffer':        { name: 'عرض المساعدة',           desc: 'عرض المساعدة على اللاعبين', enabled: true },
      'sc_thanks':           { name: 'شكر وتقدير',             desc: 'شكر اللاعبين عند المساعدة', enabled: true },
      'sc_mentions':         { name: 'ذكر أسماء',              desc: 'ذكر أسماء لاعبين عشوائي', enabled: true },
      'sc_emojis':           { name: 'إيموجي طبيعي',           desc: 'إرسال إيموجي في الشات', enabled: true },
      'sc_typingDelay':      { name: 'تأخير الكتابة',          desc: 'محاكاة وقت الكتابة', enabled: true },
      'sc_partialTypos':     { name: 'أخطاء إملائية',          desc: 'أخطاء إملائية بشرية خفيفة', enabled: false },
      'sc_reactToDeath':     { name: 'رد على الموت',           desc: 'ردود فعل عند الموت', enabled: true },
      'sc_reactToKill':      { name: 'رد على القتل',           desc: 'ردود فعل عند قتل مخلوق', enabled: true },
      'sc_shareLocation':    { name: 'مشاركة الموقع',          desc: 'مشاركة الإحداثيات أحياناً', enabled: true },
      'sc_roleplay':         { name: 'لعب أدوار',              desc: 'التصرف حسب الدور المعين', enabled: true },
      'sc_gossip':           { name: 'ثرثرة',                  desc: 'مشاركة معلومات مع اللاعبين', enabled: true },
      'sc_compliment':       { name: 'مدح وثناء',              desc: 'مدح بناء أو أدوات الآخرين', enabled: true },
      'sc_pollQuestion':     { name: 'استفتاء عشوائي',         desc: 'طرح استفتاء بسيط في الشات', enabled: true },
      'sc_languageMix':      { name: 'خلط لغات',               desc: 'استخدام كلمات من لغات مختلفة', enabled: true },
    }
  },

  // ─── فئة 3: البناء والإبداع (15 ميزة) ──────────────────────────────────
  building: {
    name: 'البناء والإبداع',
    icon: '🏗️',
    features: {
      'bl_randomWall':       { name: 'بناء جدار عشوائي',       desc: 'بناء جدران بأشكال عشوائية', enabled: true },
      'bl_smallHouse':       { name: 'بناء كوخ صغير',          desc: 'بناء بنية بسيطة بكتل متاحة', enabled: true },
      'bl_bridge':           { name: 'بناء جسر',               desc: 'بناء جسور فوق الفراغات', enabled: true },
      'bl_path':             { name: 'بناء طريق',              desc: 'بناء طرق من الحجارة', enabled: true },
      'bl_tower':            { name: 'بناء برج صغير',          desc: 'بناء أبراج بسيطة', enabled: false },
      'bl_decorate':         { name: 'تزيين المباني',          desc: 'إضافة تفاصيل زخرفية', enabled: true },
      'bl_fence':            { name: 'بناء سياج',              desc: 'بناء سياجات حول المناطق', enabled: true },
      'bl_landscape':        { name: 'تنسيق المناظر',          desc: 'زراعة أشجار وزهور', enabled: true },
      'bl_repair':           { name: 'إصلاح التالف',           desc: 'إصلاح الكتل المكسورة', enabled: true },
      'bl_creativePlace':    { name: 'وضع إبداعي',             desc: 'وضع كتل في مواقع غير تقليدية', enabled: false },
      'bl_windowAdd':        { name: 'إضافة نوافذ',            desc: 'إضافة نوافذ زجاجية للمباني', enabled: true },
      'bl_stairBuild':       { name: 'بناء درج',               desc: 'بناء درج من الكتل', enabled: true },
      'bl_roofBuild':        { name: 'بناء سقف',               desc: 'إضافة سقف للمباني', enabled: true },
      'bl_secretRoom':       { name: 'غرفة سرية',              desc: 'بناء غرفة مخفية', enabled: false },
      'bl_patternFloor':     { name: 'أرضية أنماط',            desc: 'بناء أنماط على الأرضية', enabled: true },
    }
  },

  // ─── فئة 4: الزراعة والموارد (15 ميزة) ───────────────────────────────
  farming: {
    name: 'الزراعة والموارد',
    icon: '🌾',
    features: {
      'fm_plantWheat':       { name: 'زراعة قمح',              desc: 'زراعة قمح في مزارع عشوائية', enabled: true },
      'fm_harvest':          { name: 'حصاد المحاصيل',          desc: 'حصاد المحاصيل الناضجة', enabled: true },
      'fm_water':            { name: 'ري المزروعات',           desc: 'ري المزروعات بالماء', enabled: true },
      'fm_sortInventory':    { name: 'ترتيب المخزون',          desc: 'ترتيب الأدوات والأغراض', enabled: true },
      'fm_craftBasic':       { name: 'تصنيع أدوات بسيطة',     desc: 'تصنيع أدوات من المواد الخام', enabled: true },
      'fm_oreHunting':       { name: 'صيد الخامات',            desc: 'البحث عن الخامات النادرة', enabled: true },
      'fm_woodChop':         { name: 'قطع الأشجار',            desc: 'قطع الأشجار للحصول على الخشب', enabled: true },
      'fm_fish':             { name: 'الصيد بالصنارة',         desc: 'الصيد في المسطحات المائية', enabled: true },
      'fm_animalFarm':       { name: 'تربي حيوانات',          desc: 'تربية خنازير وغنم ودجاج', enabled: true },
      'fm_enchant':          { name: 'السحر والتعزيز',         desc: 'سحر الأدوات عند التوفر', enabled: false },
      'fm_brewing':          { name: 'صنع جرعات',              desc: 'صنع جرعات من المكونات', enabled: false },
      'fm_smeltOres':        { name: 'صهر الخامات',            desc: 'صهر الخامات في الفرن', enabled: true },
      'fm_storeItems':       { name: 'تخزين منظم',             desc: 'تخزين الأغراض في صناديق', enabled: true },
      'fm_autoCraft':        { name: 'تصنيع تلقائي',           desc: 'تصنيع أدوات عند نفادها', enabled: true },
      'fm_compost':          { name: 'تفكيك عضوي',            desc: 'تحويل النباتات لسماد', enabled: true },
    }
  },

  // ─── فئة 5: التعدين والاستكشاف (15 ميزة) ─────────────────────────────
  mining: {
    name: 'التعدين والاستكشاف',
    icon: '⛏️',
    features: {
      'mn_surfaceMine':      { name: 'تعدين سطحي',             desc: 'حفر الكتل على السطح', enabled: true },
      'mn_caveExplore':      { name: 'استكشاف الكهوف',         desc: 'دخول واستكشاف الكهوف', enabled: true },
      'mn_stairMine':        { name: 'حفر درج',                desc: 'حفر منحدرات إلى الأسفل', enabled: true },
      'mn_torchPlace':       { name: 'وضع مشاعل',              desc: 'وضع مشاعل لإنارة الطرق', enabled: true },
      'mn_blockCollect':     { name: 'جمع كتل',                desc: 'جمع أنواع مختلفة من الكتل', enabled: true },
      'mn_orePriority':      { name: 'أولوية الخامات',         desc: 'التركيز على الخامات النادرة', enabled: true },
      'mn_avoidLava':        { name: 'تجنب الحمم',             desc: 'تجنب مناطق الحمم', enabled: true },
      'mn_soundReact':       { name: 'رد على الأصوات',         desc: 'الاستجابة لأصوات المخلوقات', enabled: true },
      'mn_markCaves':        { name: 'تعليم الكهوف',          desc: 'وضع علامات على مداخل الكهوف', enabled: true },
      'mn_resourceMap':      { name: 'خريطة الموارد',          desc: 'memorize مواقع الموارد', enabled: false },
      'mn_silkTouch':        { name: 'المسة حريرية',           desc: 'استخدام أداة المسة الحريرية', enabled: false },
      'mn_deepMine':         { name: 'التعدين العميق',         desc: 'حفر عميق للخامات النادرة', enabled: true },
      'mn_lavaAvoidPath':    { name: 'مسار تجنب الحمم',       desc: 'تجنب الحمم أثناء الحفر', enabled: true },
      'mn_oreDistribution':  { name: 'توزيع الخامات',         desc: 'حفر في مناطق مختلفة', enabled: true },
      'mn_caveLighting':     { name: 'إنارة الكهوف',           desc: 'إنارة الكهوف بالمشاعل', enabled: true },
    }
  },

  // ─── فئة 6: البقاء والحرب (20 ميزة) ─────────────────────────────────
  survival: {
    name: 'البقاء والحرب',
    icon: '⚔️',
    features: {
      'sv_eatRandom':        { name: 'أكل عشوائي',             desc: 'أكل عند انخفض الصحة', enabled: true },
      'sv_armorCheck':       { name: 'فحص الدروع',             desc: 'ارتداء أفضل دروع متاحة', enabled: true },
      'sv_shieldBlock':      { name: 'حربة الدرع',             desc: 'استخدام الدرع عند الهجوم', enabled: true },
      'sv_weaponSwitch':     { name: 'تبديل الأسلحة',          desc: 'تبديل بين الأسلحة', enabled: true },
      'sv_retreatLowHP':     { name: 'تراجع عند الصحة المنخفضة', desc: 'الهروب عند انخفاض الصحة', enabled: true },
      'sv_dodgeProjectiles': { name: 'تجنب المقذوفات',         desc: 'تجنب سهام وأنواع المقذوفات', enabled: true },
      'sv_sleepAtNight':     { name: 'النوم في الليل',         desc: 'النوم على السرير عند الليل', enabled: true },
      'sv_placeTorch':       { name: 'وضع مشاعل للحماية',     desc: 'وضع مشاعل لمنع spawn الأعداء', enabled: true },
      'sv_fleeHostile':      { name: 'الهروب من الأعداء',      desc: 'الهروب من المخلوقات المعادية', enabled: true },
      'sv_healWithPotion':   { name: 'علاج بالجرعات',          desc: 'استخدام جرعات العلاج', enabled: false },
      'sv_waterBucket':      { name: 'دلو الماء للنجاة',       desc: 'استخدام دلو الماء عند السقوط', enabled: true },
      'sv_foodStockpile':    { name: 'تخزين الطعام',           desc: 'جمع وتخزين الطعام', enabled: true },
      'sv_nightShelter':     { name: 'ملجأ الليل',             desc: 'بناء ملجأ سريع عند الليل', enabled: true },
      'sv_fireEscape':       { name: 'الهروب من النار',        desc: 'الخروج من مناطق النار', enabled: true },
      'sv_safetyCheck':      { name: 'فحص المنطقة',            desc: 'فحص المنطقة قبل الدخول', enabled: true },
      'sv_criticalHeal':     { name: 'علاج حرج',               desc: 'استخدام علاج فوري عند الخطر', enabled: true },
      'sv_shieldTimed':      { name: 'درع موقت',               desc: 'رفع الدرع لمدة ثم خفضه', enabled: true },
      'sv_circlingEnemy':    { name: 'الدوران حول العدو',      desc: 'الدوران حول العدو في القتال', enabled: true },
      'sv_knockbackAvoid':   { name: 'تجنب الـ Knockback',    desc: 'موازنة الخلف عند الضرب', enabled: true },
      'sv_toolDurability':   { name: 'عمر الأداة',             desc: 'تبديل أداة قبل تلفها', enabled: true },
    }
  },

  // ─── فئة 7: حماية كشف البوت (20 ميزة) ───────────────────────────────
  antiDetection: {
    name: 'حماية كشف البوت',
    icon: '🛡️',
    features: {
      'ad_nameRotation':     { name: 'تغيير الأسماء',          desc: 'تغيير الاسم في كل جلسة', enabled: true },
      'ad_mouseJitter':      { name: 'اهتزاز الماوس',         desc: 'اهتزاز خفيف لحركة الماوس', enabled: true },
      'ad_timingJitter':     { name: 'تبديل التوقيت',          desc: 'فترة عشوائية بين الأفعال', enabled: true },
      'ad_mistakeRate':      { name: 'نسبة الأخطاء',           desc: 'أخطاء بشرية خفيفة محسوبة', enabled: true },
      'ad_lookAround':       { name: 'النظر حولك',             desc: 'النظر حولك أحياناً', enabled: true },
      'ad_idleAnimation':    { name: 'حركات السكون',           desc: 'حركات حتى عند السكون', enabled: true },
      'ad_randomPause':      { name: 'توقفات عشوائية',         desc: 'تتوقف أحياناً بدون سبب', enabled: true },
      'ad_headBob':          { name: 'تميل الرأس',             desc: 'تميل الرأس أثناء المشي', enabled: true },
      'ad_crouchSpam':       { name: 'الانحناء المتكرر',       desc: 'الانحناء بشكل متكرر', enabled: true },
      'ad_blockPlaceDelay':  { name: 'تأخير وضع الكتل',       desc: 'تأخير بشري عند وضع الكتل', enabled: true },
      'ad_inventoryBrowse':  { name: 'تصفح المخزون',           desc: 'فتح المخزون للنظر أحياناً', enabled: true },
      'ad_cameraShake':      { name: 'اهتزاز الكاميرا',       desc: 'اهتزاز خفيف للكاميرا', enabled: false },
      'ad_realisticMining':  { name: 'حفر واقعي',              desc: 'حفر بنمط بشري (ليس روبوت)', enabled: true },
      'ad_flickerSneak':     { name: 'تمويه الانحناء',         desc: 'انحناء متقطع بشكل طبيعي', enabled: true },
      'ad_breakPattern':     { name: 'نمط كسر الكتل',         desc: 'كسر الكتل بنمط بشري', enabled: true },
      'ad_sessionVariety':   { name: 'تنويع الجلسات',         desc: 'تغير سلوك الجلسة كل مرة', enabled: true },
      'ad_contextualPause':  { name: 'توقف سياقي',             desc: 'تتوقف عند أحداث معينة', enabled: true },
      'ad_mouseSmooth':      { name: 'حركة ماوس ناعمة',       desc: 'حركة ماوس سلسة غير حادة', enabled: true },
      'ad_viewportShift':    { name: 'تحريك مجال الرؤية',     desc: 'تحريك الكاميرا ببطء', enabled: true },
      'ad_actionRandomize':  { name: 'عشوائية الأفعال',        desc: 'تبديل ترتيب الأفعال', enabled: true },
    }
  },

  // ─── فئة 8: الذكاء الاجتماعي (15 ميزة) ───────────────────────────────
  socialAI: {
    name: 'الذكاء الاجتماعي',
    icon: '🧠',
    features: {
      'si_followPlayer':     { name: 'متابعة لاعب',            desc: 'متابعة لاعب عشوائي', enabled: true },
      'si_groupBehavior':    { name: 'سلوك جماعي',             desc: 'التجمع مع لاعبين آخرين', enabled: true },
      'si_tradeOffer':       { name: 'عرض المبادلة',           desc: 'عرض المبادلة مع اللاعبين', enabled: true },
      'si_protectNewbie':    { name: 'حماية المبتدئين',        desc: 'حماية اللاعبين الجدد', enabled: true },
      'si_shareResources':   { name: 'مشاركة الموارد',         desc: 'مشاركة الموارد مع اللاعبين', enabled: true },
      'si_leaderFollow':     { name: 'متابعة القائد',          desc: 'متابعة لاعب OP', enabled: true },
      'si_antiGrief':        { name: 'مكافحة التخريب',         desc: 'منع التخريب في المنطقة', enabled: false },
      'si_buildTogether':    { name: 'بناء مشترك',             desc: 'المساعدة في البناء', enabled: true },
      'si_emoteResponse':    { name: 'رد بالإيماءات',          desc: 'الرد بالأيماءات على الإيماءات', enabled: true },
      'si_teamDefense':      { name: 'دفاع الفريق',            desc: 'المساعدة في الدفاع عن الفريق', enabled: true },
      'si_cpr':              { name: 'إسعاف الفريق',           desc: 'إعادة حياة الفريق بعد الموت', enabled: true },
      'si_patrol':           { name: 'دورية أمنية',             desc: 'جولة أمنية حول المنطقة', enabled: true },
      'si_infoShare':        { name: 'مشاركة معلومات',         desc: 'مشاركة معلومات عن الأعداء', enabled: true },
      'si_groupMining':      { name: 'تعدين جماعي',            desc: 'العمل مع فريق التعدين', enabled: true },
      'si_moraleBoost':      { name: 'رفع معنويات الفريق',     desc: 'رسائل تشجيع للفريق', enabled: true },
    }
  },

  // ─── فئة 9: التعبيرات والإيماءات (15 ميزة) ───────────────────────────
  expressions: {
    name: 'التعبيرات والإيماءات',
    icon: '🎭',
    features: {
      'ex_dance':            { name: 'رقص',                    desc: 'تنفيذ حركات رقص', enabled: true },
      'ex_sneakPeek':        { name: 'اختلاس النظر',           desc: 'الانحناء والنظر', enabled: true },
      'ex_waveHand':         { name: 'ال لوحة اليد',           desc: 'الإيحاء باليد', enabled: true },
      'ex_crouchGreeting':   { name: 'تحية بالانحناء',         desc: 'الانحناء كتحية', enabled: true },
      'ex_jumpJoy':          { name: 'قفزة فرح',               desc: 'القفز من الفرح', enabled: true },
      'ex_sitRest':          { name: 'الجلوس للاسترخاء',       desc: 'الجلوس على الكتل', enabled: true },
      'ex_circlePlayer':     { name: 'الدوران حول لاعب',       desc: 'الدوران حول لاعب آخر', enabled: true },
      'ex_pointAt':          { name: 'الإشارة',                desc: 'الإشارة إلى شيء', enabled: true },
      'ex_nodYes':           { name: 'الموافقة بالرأس',        desc: 'الموافقة بالرأس', enabled: true },
      'ex_shakeNo':          { name: 'الرفض بالرأس',           desc: 'الرفض بالرأس', enabled: true },
      'ex_excitedJump':      { name: 'قفز حماس',               desc: 'قفز متكرر من الحماس', enabled: true },
      'ex_sadCrouch':        { name: 'جلوس حزن',               desc: 'الجلوس عند الحزن', enabled: true },
      'ex_lookingAround':    { name: 'البحث بنظرة',             desc: 'النظر حولك باهتمام', enabled: true },
      'ex_stretch':          { name: 'تمدد',                   desc: 'تمدد افتراضي بالنظر للأعلى', enabled: true },
      'ex_handshake':        { name: 'مصافحة',                 desc: 'اقتراب من لاعب والاقتراب', enabled: true },
    }
  },

  // ─── فئة 10: الملاحة والاستكشاف (15 ميزة) ────────────────────────────
  navigation: {
    name: 'الملاحة والاستكشاف',
    icon: '🗺️',
    features: {
      'nv_wanderExplore':    { name: 'تجوّل استكشافي',         desc: 'تجوّل لاستكشاف المنطقة', enabled: true },
      'nv_markPoints':       { name: 'تحديد نقاط مرجعية',     desc: 'تحديد أماكن مهمة', enabled: true },
      'nv_memoryMap':        { name: 'خريطة ذاكرة',            desc: 'memorize خريطة المنطقة', enabled: false },
      'nv_pathfindArea':     { name: 'الوصول لمنطقة',          desc: 'الوصول لمنطقة محددة', enabled: true },
      'nv_avoidDanger':      { name: 'تجنب مناطق الخطر',      desc: 'تجنب مناطق الحمم والصخور', enabled: true },
      'nv_nightRoam':        { name: 'تجوّل ليلي',             desc: 'تجوّل آمن في الليل', enabled: true },
      'nv_highGround':       { name: 'الصعود للأعلى',          desc: 'الصعود للأماكن العالية', enabled: true },
      'nv_waterExplore':     { name: 'استكشاف الماء',          desc: 'الغوص واستكشاف البحيرات', enabled: true },
      'nv_villageFind':      { name: 'البحث عن قرى',           desc: 'البحث عن قرى', enabled: true },
      'nv_baseReturn':       { name: 'العودة للقاعدة',         desc: 'العودة لنقطة البداية', enabled: true },
      'nv_biomeExplore':     { name: 'استكشاف الموائل',        desc: 'استكشاف موائل مختلفة', enabled: true },
      'nv_cliffView':        { name: 'منظر المنحدرات',         desc: 'الوقوف على المنحدرات للنظر', enabled: true },
      'nv_riverFollow':      { name: 'اتباع الأنهار',         desc: 'المشي بمحاذاة الأنهار', enabled: true },
      'nv_forestPenetrate':  { name: 'اختراق الغابات',        desc: 'المشي عبر الغابات الكثيفة', enabled: true },
      'nv_ruinFind':         { name: 'البحث عن أطلال',         desc: 'استكشاف الأطلال القديمة', enabled: true },
    }
  },

  // ─── فئة 11: الذكاء البيئي (15 ميزة) — جديد ─────────────────────────
  environment: {
    name: 'الذكاء البيئي',
    icon: '🌍',
    features: {
      'en_weatherReact':     { name: 'رد على الطقس',           desc: 'التفاعل مع المطر والرعد', enabled: true },
      'en_dayNightCycle':    { name: 'دورة نهار/ليل',          desc: 'تغيير السلوك حسب الوقت', enabled: true },
      'en_biomeAdapt':       { name: 'تكيف الموطن',            desc: 'تغيير السلوك حسب الموطن', enabled: true },
      'en_lightReact':       { name: 'رد على الإضاءة',         desc: 'التفاعل مع مستوى الإضاءة', enabled: true },
      'en_waterAvoid':       { name: 'تجنب الماء العميق',     desc: 'تجنب الغوص العميق بدون تجهيز', enabled: true },
      'en_lavaRespect':      { name: 'احترام الحمم',           desc: 'تجنب الحمم تماماً', enabled: true },
      'en_treeRespect':      { name: 'احترام الأشجار',         desc: 'عدم قطع كل الأشجار', enabled: true },
      'en_animalReact':      { name: 'رد على الحيوانات',      desc: 'التفاعل مع الحيوانات المحايدة', enabled: true },
      'en_mobsAvoid':        { name: 'تجنب الأعداء',           desc: 'تجنب مسافة أمنة من الأعداء', enabled: true },
      'en_caveSense':        { name: 'حاسة الكهوف',            desc: 'الاستجابة لعمق الكهوف', enabled: true },
      'en_windSimulate':     { name: 'محاكاة الريح',           desc: 'حركة عشوائية مستحثة بالريح', enabled: false },
      'en_seasonal':         { name: 'سلوكيات موسمية',         desc: 'تغيير السلوك حسب الموسم', enabled: false },
      'en_altitudeReact':    { name: 'رد على الارتفاع',        desc: 'تغيير السلوك حسب الارتفاع', enabled: true },
      'en_fluidAwareness':   { name: 'وعي بالسوائل',           desc: 'تجنب السوائل أثناء المشي', enabled: true },
      'en_pathPreference':   { name: 'تفضيل المسارات',         desc: 'المشي على المسارات المسطحة', enabled: true },
    }
  },

  // ─── فئة 12: التواصل المتقدم (15 ميزة) — جديد ────────────────────────
  communication: {
    name: 'التواصل المتقدم',
    icon: '📢',
    features: {
      'cm_privateMsg':       { name: 'رسائل خاصة',             desc: 'إرسال رسائل خاصة للاعبين', enabled: true },
      'cm_partyChat':        { name: 'شات الفريق',             desc: 'التواصل مع أعضاء الفريق', enabled: true },
      'cm_warningMsg':       { name: 'رسائل تحذير',            desc: 'تحذير اللاعبين من الخطر', enabled: true },
      'cm_coordinate':       { name: 'تنسيق حركات',            desc: 'تنسيق الحركات مع الفريق', enabled: true },
      'cm_statusReport':     { name: 'تقرير حالة',             desc: 'الإبلاغ عن حالة اللاعب', enabled: true },
      'cm_requestHelp':      { name: 'طلب مساعدة',             desc: 'طلب المساعدة من اللاعبين', enabled: true },
      'cm_tradeChat':        { name: 'شات المبادلة',           desc: 'عرض الأغراض للتبادل', enabled: true },
      'cm_directions':       { name: 'إعطاء اتجاهات',          desc: 'إعطاء اتجاهات للاعبين', enabled: true },
      'cm_storyTelling':     { name: 'سرد قصص',                desc: 'سرد قصص قصيرة في الشات', enabled: false },
      'cm_emojiCombo':       { name: 'تركيب إيموجي',           desc: 'إرسال إيموجي متعددة', enabled: true },
      'cm_whisper':          { name: 'همس',                    desc: 'إرسال همس للاعب قريب', enabled: true },
      'cm_channelSwitch':    { name: 'تبديل القنوات',          desc: 'التبديل بين قنوات الشات', enabled: false },
      'cm_announcement':     { name: 'إعلانات',                desc: 'إرسال إعلانات للاعبين', enabled: true },
      'cm_voteStart':        { name: 'بدء تصويت',             desc: 'بدء تصويت بسيط في الشات', enabled: false },
      'cm_memeShare':        { name: 'مشاركة ميمز',            desc: 'مشاركة ميمز في الشات', enabled: true },
    }
  },

  // ─── فئة 13: الذكاء الاقتصادي (15 ميزة) — جديد ──────────────────────
  economy: {
    name: 'الذكاء الاقتصادي',
    icon: '💰',
    features: {
      'ec_priceCheck':       { name: 'فحص الأسعار',            desc: 'متابعة أسعار الأسواق', enabled: true },
      'ec_tradeOptimize':    { name: 'تحسين المبادلة',         desc: 'اختيار أفضل صفقات المبادلة', enabled: true },
      'ec_resourceSave':     { name: 'توفير الموارد',          desc: 'استخدام الموارد بذكاء', enabled: true },
      'ec_sellExcess':       { name: 'بيع الفائض',             desc: 'بيع الأغراض الزائدة', enabled: true },
      'ec_buyNeeded':        { name: 'شراء المطلوب',            desc: 'شراء الأغراض الناقصة', enabled: true },
      'ec_investTools':      { name: 'استثمار الأدوات',         desc: 'شراء أدوات محسّنة', enabled: true },
      'ec_lumberJack':       { name: 'قطع خشب للبيع',          desc: 'جمع خشب لبيعه', enabled: true },
      'ec_farmerSell':       { name: 'بيع المحاصيل',           desc: 'بيع المحاصيل الزائدة', enabled: true },
      'ec_minerOres':        { name: 'تعدين للبيع',            desc: 'جمع خامات لبيعها', enabled: true },
      'ec_autoSell':         { name: 'بيع تلقائي',             desc: 'بيع الأغراض تلقائياً', enabled: false },
      'ec_marketScan':       { name: 'مسح السوق',              desc: 'مسح أسعار السوق', enabled: false },
      'ec_flipItems':        { name: 'تدوير الأغراض',          desc: 'شراء وبيع للربح', enabled: false },
      'ec_bulkOrder':        { name: 'طلبات جماعية',           desc: 'جمع طلبات كمية', enabled: true },
      'ec_materialHoard':    { name: 'جمع مواد',               desc: 'جمع مواد لل未来', enabled: true },
      'ec_priceAlert':       { name: 'تنبيه الأسعار',          desc: 'تنبيه عند تغير الأسعار', enabled: false },
    }
  },

  // ─── فئة 14: الذكاء الاستراتيجي (15 ميزة) — جديد ────────────────────
  strategy: {
    name: 'الذكاء الاستراتيجي',
    icon: '♟️',
    features: {
      'st_riskAssess':       { name: 'تقييم المخاطر',          desc: 'تقييم المخاطر قبل الأفعال', enabled: true },
      'st_planAhead':        { name: 'التخطيط المسبق',         desc: 'التخطيط لخطوات متعددة', enabled: true },
      'st_prioritySet':      { name: 'تحديد الأولويات',        desc: 'تحديد أولويات المهام', enabled: true },
      'st_timeManage':       { name: 'إدارة الوقت',            desc: 'توزيع الوقت على المهام', enabled: true },
      'st_contingency':      { name: 'خطط طارئة',              desc: 'الاحتفاظ بخطط بديلة', enabled: true },
      'st_goalSet':          { name: 'تحديد أهداف',            desc: 'تحديد أهداف قصيرة المدى', enabled: true },
      'st_progressTrack':    { name: 'متابعة التقدم',          desc: 'متابعة تقدم المهام', enabled: true },
      'st_resourceAlloc':    { name: 'توزيع الموارد',          desc: 'توزيع الموارد بذكاء', enabled: true },
      'st_forceGather':      { name: 'جمع القوة',               desc: 'التجمع مع الفريق قبل الهجوم', enabled: true },
      'st_retreatPlan':      { name: 'خطة انسحاب',             desc: 'التخطيط للانسحاب عند الحاجة', enabled: true },
      'st_flankManeuver':    { name: 'مناورة التفاف',          desc: 'الالتفاف حول العدو', enabled: true },
      'st_baitTactic':       { name: 'تكتيك الاستدراج',        desc: 'استدراج العدو لمكان محدد', enabled: false },
      'st_scoutAhead':       { name: 'استطلاع للأمام',          desc: 'إرسال استطلاع للأمام', enabled: true },
      'st_supplyChain':      { name: 'سلسلة إمداد',            desc: 'الحفاظ على إمدادات مستمرة', enabled: true },
      'st_fortifyPosition':  { name: 'تحصين الموقع',           desc: 'تحصين الموقع قبل الهجوم', enabled: true },
    }
  },

  // ─── فئة 15: سلوكيات مساعدة (15 ميزة) — جديد ────────────────────────
  assistance: {
    name: 'السلوكيات المساعدة',
    icon: '🤝',
    features: {
      'as_healAlly':         { name: 'علاج حليف',              desc: 'إعطاء طعام أو جرعة لحليف', enabled: true },
      'as_coverFire':        { name: 'غطاء ناري',              desc: 'إطلاق سهام كغطاء', enabled: false },
      'as_carryItems':       { name: 'حمل أغراض',              desc: 'حمل أغراض إضافية للفريق', enabled: true },
      'as_buildShelter':     { name: 'بناء ملجأ',               desc: 'بناء ملجأ للفريق', enabled: true },
      'as_lightArea':        { name: 'إنارة المنطقة',          desc: 'إنارة المنطقة بالمشاعل', enabled: true },
      'as_gatherFood':       { name: 'جمع طعام',               desc: 'جمع طعام للفريق', enabled: true },
      'as_craftForTeam':     { name: 'تصنيع للفريق',           desc: 'تصنيع أدوات للفريق', enabled: true },
      'as_mineForTeam':      { name: 'تعدين للفريق',           desc: 'جمع خامات للفريق', enabled: true },
      'as_guardPost':        { name: 'حراسة',                  desc: 'الوقوف في نقطة حراسة', enabled: true },
      'as_patrolBase':       { name: 'دورية القاعدة',          desc: 'جولة أمنية حول القاعدة', enabled: true },
      'as_distraction':      { name: 'إلهاء العدو',            desc: 'إلهاء العدو عن الفريق', enabled: false },
      'as_supplyRun':        { name: 'جلب إمدادات',            desc: 'الذهاب لجلب إمدادات', enabled: true },
      'as_mapArea':          { name: 'رسم خريطة',              desc: 'تحديد مناطق على الخريطة', enabled: true },
      'as_signalFlare':      { name: 'إشارة نارية',            desc: 'إرسال إشارة نارية عند الخطر', enabled: true },
      'as_cpr_downed':       { name: 'إسعاف اللاعب المصاب',    desc: 'إعادة حياة للاعب المصاب', enabled: true },
    }
  },

  // ─── فئة 16: الهيدروليكا (25 ميزة) — جديد ──────────────────────────
  redstone: {
    name: 'الهيدروليكا والرستون',
    icon: '⚡',
    features: {
      'rs_doorMechanism':    { name: 'آليات الأبواب',          desc: 'تشغيل أبواب رستونية', enabled: true },
      'rs_pistonExtend':     { name: 'تمديد المكابس',          desc: 'استخدام المكابس للحركة', enabled: true },
      'rs_redstoneWire':     { name: 'أسلاك رستون',            desc: 'تمديد أسلاك رستون', enabled: true },
      'rs_repeaterDelay':    { name: 'تأخير المكرر',           desc: 'ضبط تأخير المكرر', enabled: true },
      'rs_comparatorLogic':  { name: 'منطق المقارن',           desc: 'استخدام المقارن للمنطق', enabled: false },
      'rs_torchInvert':      { name: 'عكس الشعلة',             desc: 'عكس إشارة بالشعلة', enabled: true },
      'rs_clockCircuit':     { name: 'دائرة الساعة',           desc: 'إنشاء دائرة ساعة رستون', enabled: false },
      'rs_trapTrigger':      { name: 'زناد الفخ',              desc: 'تشغيل فخ بالزناد', enabled: true },
      'rs_hiddenDoor':       { name: 'باب خفي',                desc: 'بناء باب مخفي بالرستون', enabled: false },
      'rs_autoFarm':         { name: 'مزارع تلقائية',          desc: 'بناء مزرعة رستونية', enabled: true },
      'rs_sortItems':        { name: 'فرز الأغراض',            desc: 'فرز تلقائي للأغراض', enabled: false },
      'rs_itemTransport':    { name: 'نقل الأغراض',            desc: 'نقل أغراض بالأنابيب', enabled: true },
      'rs_lightSwitch':      { name: 'مفتاح إضاءة',            desc: 'تشغيل إضاءة بالرستون', enabled: true },
      'rs_alarmSystem':      { name: 'نظام إنذار',              desc: 'نظام إنذار أمني', enabled: false },
      'rs_movingFloor':      { name: 'أرضية متحركة',           desc: 'أرضية تتحرك بالمكابس', enabled: false },
      'rs_drawbridge':       { name: 'جسر قابل للطي',          desc: 'جسر ينطفئ ويشتعل', enabled: false },
      'rs_secretStaircase':  { name: 'درج سري',                desc: 'درج يظهر بالرستون', enabled: false },
      'rs_autoSmelter':      { name: 'صهر تلقائي',             desc: 'نظام صهر رستوني', enabled: true },
      'rs_xpFarm':           { name: 'مزرعة خبرة',             desc: 'نظام جمع الخبرة', enabled: false },
      'rs_netherPortal':     { name: 'بوابة النذر',            desc: 'تفعيل بوابة نذر تلقائي', enabled: true },
      'rs_obsidianMaker':    { name: 'صانع أوبسيديان',         desc: 'إنتاج أوبسيديان تلقائي', enabled: false },
      'rs TNTCannon':        { name: 'مدفع TNT',               desc: 'بناء مدفع TNT', enabled: false },
      'rs_enderPearl':       { name: 'نقل بلور النهاية',       desc: 'نظام نقل باللؤلؤ', enabled: false },
      'rs_dispenserReload':  { name: 'إعادة تعبئة الموزع',     desc: 'إعادة تعبئة تلقائية', enabled: true },
      'rs_pressurePlate':    { name: 'لوح الضغط',              desc: 'استخدام لوح الضغط للفخ', enabled: true },
    }
  },

  // ─── فئة 17: السحر والجرعات (25 ميزة) — جديد ──────────────────────
  enchanting: {
    name: 'السحر والجرعات',
    icon: '✨',
    features: {
      'en_enchantSword':     { name: 'سحر السيف',              desc: 'سحر السيف بأفضل تعزيز', enabled: true },
      'en_enchantPickaxe':   { name: 'سحر المعول',             desc: 'سحر المعول بأفضل تعزيز', enabled: true },
      'en_enchantArmor':     { name: 'سحر الدروع',             desc: 'سحر الدروع بأفضل تعزيز', enabled: true },
      'en_enchantBow':       { name: 'سحر القوس',              desc: 'سحر القوس بأفضل تعزيز', enabled: true },
      'en_enchantTool':      { name: 'سحر الأدوات',            desc: 'سحر جميع الأدوات', enabled: true },
      'en_brewHeal':         { name: 'صنع جرعة علاج',          desc: 'صنع جرعة علاج', enabled: true },
      'en_brewStrength':     { name: 'صنع جرعة قوة',           desc: 'صنع جرعة قوة', enabled: true },
      'en_brewSpeed':        { name: 'صنع جرعة سرعة',          desc: 'صنع جرعة سرعة', enabled: true },
      'en_brewFireResist':   { name: 'صنع جرعة مقاومة النار',  desc: 'صنع جرعة مقاومة النار', enabled: true },
      'en_brewInvisibility': { name: 'صنع جرعة عدم ظهور',     desc: 'صنع جرعة عدم ظهور', enabled: false },
      'en_brewRegen':        { name: 'صنع جرعة تجديد',         desc: 'صنع جرعة تجديد', enabled: true },
      'en_brewNightVision':  { name: 'صنع جرعة رؤية ليلية',    desc: 'صنع جرعة رؤية ليلية', enabled: true },
      'en_brewWaterBreath':  { name: 'صنع جرعة تنفس مائي',    desc: 'صنع جرعة تنفس مائي', enabled: true },
      'en_brewSlowFall':     { name: 'صنع جرعة إبطاء السقوط',  desc: 'صنع جرعة إبطاء السقوط', enabled: true },
      'en_brewLeaping':      { name: 'صنع جرعة القفز',         desc: 'صنع جرعة القفز العالي', enabled: true },
      'en_brewPoison':       { name: 'صنع جرعة سامّة',         desc: 'صنع جرعة سامّة', enabled: false },
      'en_brewHarm':         { name: 'صنع جرعة ضرر',           desc: 'صنع جرعة ضرر', enabled: false },
      'en_brewLuck':         { name: 'صنع جرعة حظ',            desc: 'صنع جرعة حظ', enabled: false },
      'en_brewTurtleMaster': { name: 'صنع جرعة سلحفاة',       desc: 'صنع جرعة سلحفاة', enabled: false },
      'en_brewDragonBreath': { name: 'صنع تنفس التنين',        desc: 'جمع تنفس التنين', enabled: false },
      'en_splashPotion':     { name: 'جرعة متفجرة',            desc: 'صنع جرعات متفجرة', enabled: true },
      'en_lingeringPotion':  { name: 'جرعة متبقية',            desc: 'صنع جرعات متبقية', enabled: false },
      'en_bottleXP':         { name: 'تعبئة زجاجات الخبرة',    desc: 'جمع الخبرة في زجاجات', enabled: true },
      'en_anvilCombine':     { name: 'دمج بالسندان',           desc: 'دمج تعزيزات بالسندان', enabled: true },
      'en_grindstone':       { name: '拆除 بالحجر',             desc: 'إزالة تعزيزات بالحجر', enabled: true },
    }
  },

  // ─── فئة 18: ترويض الحيوانات (25 ميزة) — جديد ────────────────────
  pets: {
    name: 'ترويض ورعاية الحيوانات',
    icon: '🐾',
    features: {
      'pt_tameWolf':         { name: 'ترويض ذئب',              desc: 'ترويض ذئب بالعظام', enabled: true },
      'pt_tameCat':          { name: 'ترويض قطة',              desc: 'ترويض قطة بالسمك', enabled: true },
      'pt_tameParrot':       { name: 'ترويض ببغاء',            desc: 'ترويض ببغاء بالحبوب', enabled: true },
      'pt_tameHorse':        { name: 'ترويض حصان',             desc: 'ترويض حصان بالجزر', enabled: true },
      'pt_tameRabbit':       { name: 'ترويض أرنب',             desc: 'ترويض أرنب بالجزر', enabled: true },
      'pt_tameFox':          { name: 'ترويض ثعلب',             desc: 'ترويض ثعلب بالتوت', enabled: true },
      'pt_tameOcelot':       { name: 'ترويض أوسلوت',          desc: 'ترويض أوسلوت بالسمك', enabled: false },
      'pt_tameAxolotl':      { name: 'ترويض أكсолوتل',         desc: 'التقاط أكсолوتل', enabled: true },
      'pt_tameBee':          { name: 'ترويض نحل',              desc: 'جذب نحل بالزهور', enabled: true },
      'pt_tameIronGolem':    { name: ' Iron Golem care',        desc: 'رعاية Iron Golem', enabled: false },
      'pt_feedPets':         { name: 'إطعام الحيوانات',        desc: 'إطعام الحيوانات المروضة', enabled: true },
      'pt_healPets':         { name: 'علاج الحيوانات',         desc: 'علاج الحيوانات المريضة', enabled: true },
      'pt_sitPet':           { name: 'جلوس الحيوان',           desc: 'تعليم الحيوان الجلوس', enabled: true },
      'pt_followPet':        { name: 'متابعة الحيوان',         desc: 'جعل الحيوان يتبعك', enabled: true },
      'pt_petArmor':         { name: 'دروع الحيوانات',         desc: 'ارتداء دروع للكلاب', enabled: true },
      'pt_petCollar':        { name: ' colour collars',        desc: 'تغيير لون طوق الحيوان', enabled: true },
      'pt_horseSaddle':      { name: 'ركوب الحصان',            desc: 'وضع سرج على الحصان', enabled: true },
      'pt_horseArmor':       { name: 'دروع الحصان',            desc: 'ارتداء دروع للحصان', enabled: true },
      'pt_breedAnimals':     { name: 'تكاثر الحيوانات',        desc: 'تكاثر الحيوانات', enabled: true },
      'pt_animalPen':        { name: 'حظيرة حيوانات',          desc: 'بناء حظيرة للحيوانات', enabled: true },
      'pt_sheepShear':       { name: 'حلق الأغنام',            desc: 'حلق صوف الأغنام', enabled: true },
      'pt_cowMilk':          { name: 'حلب الأبقار',            desc: 'حلب الأبقار للحليب', enabled: true },
      'pt_chickenEgg':       { name: 'جمع البيض',              desc: 'جمع بيض الدجاج', enabled: true },
      'pt_fishFeed':         { name: 'إطعام الأسماك',          desc: 'إطعام الأسماك في الأكواريوم', enabled: true },
      'pt_petNames':         { name: 'تسمية الحيوانات',        desc: 'تسمية الحيوانات بالأسماء', enabled: true },
    }
  },

  // ─── فئة 19: النقل والمواصلات (25 ميزة) — جديد ────────────────────
  transport: {
    name: 'النقل والمواصلات',
    icon: '🚂',
    features: {
      'tr_boatRide':         { name: 'ركوب القارب',            desc: 'ركوب القارب عبر الماء', enabled: true },
      'tr_horseRide':        { name: 'ركوب الحصان',            desc: 'ركوب الحصان للتنقل', enabled: true },
      'tr_minecartRide':     { name: 'ركوب عربة المنجم',       desc: 'ركوب عربة المنجم', enabled: true },
      'tr_elytraFly':        { name: 'طيران بالإيليتر',        desc: 'الطيران بالإيليتر', enabled: false },
      'tr_boatBridge':       { name: 'جسر قوارب',              desc: 'بناء جسر بالقوارب', enabled: true },
      'tr_horsePath':        { name: 'مسار حصان',              desc: 'بناء مسار لل horses', enabled: true },
      'tr_railBuild':        { name: 'بناء سكة حديد',          desc: 'بناء خط سكة حديد', enabled: true },
      'tr_pigRide':          { name: 'ركوب خنزير',             desc: 'ركوب خنزير بالجزر', enabled: true },
      'tr_striderRide':      { name: 'ركوب Strider',           desc: 'ركوب Strider في النذر', enabled: false },
      'tr_fastTravel':       { name: 'سفر سريع',               desc: 'نظام سفر سريع بالخرائط', enabled: true },
      'tr_portalNether':     { name: 'بوابة النذر',             desc: 'استخدام بوابة النذر', enabled: true },
      'tr_enderChest':       { name: 'صندوق النهاية',          desc: 'استخدام صندوق النهاية', enabled: true },
      'tr_shulkerBox':       { name: 'صندوق Shulker',          desc: 'استخدام صناديق Shulker', enabled: true },
      'tr_waterElevator':    { name: 'مصعد مائي',              desc: 'بناء مصعد بالماء', enabled: true },
      'tr_bubbleColumn':     { name: 'عمود فقاعات',            desc: 'استخدام أعمدة الفقاعات', enabled: true },
      'tr_iceBoat':          { name: 'قوارب الجليد',           desc: 'ركوب قوارب على الجليد', enabled: false },
      'tr_honeyBlock':       { name: 'كتل العسل',              desc: 'استخدام كتل العسل للقفز', enabled: true },
      'tr_scaffoldClimb':    { name: 'تسلق السقالات',          desc: 'تسلق السقالات', enabled: true },
      'tr_waterClutch':      { name: 'إمساك بالماء',           desc: 'إنقاذ السقوط بالماء', enabled: true },
      'tr_snowBoat':         { name: 'قوارب الثلج',            desc: 'ركوب قوارب على الثلج', enabled: false },
      'tr_windCharge':       { name: 'شحن الريح',              desc: 'استخدام شحنات الريح', enabled: false },
      'tr_pearlTransport':   { name: 'نقل باللؤلؤ',            desc: 'التنقل بلؤلؤ النهاية', enabled: true },
      'tr_enderDragon':      { name: 'ركوب التنين',            desc: 'ركوب تنين النهاية', enabled: false },
      'tr_phantomRide':      { name: 'ركوب Phantom',           desc: 'محاكاة ركوب Phantom', enabled: false },
      'tr_allayDeliver':     { name: 'توصيل Allay',            desc: 'استخدام Allay للتوصيل', enabled: false },
    }
  },

  // ─── فئة 20: الباركور والتسلق (25 ميزة) — جديد ────────────────────
  parkour: {
    name: 'الباركور والتسلق',
    icon: '🧗',
    features: {
      'pk_blockJump':        { name: 'قفز الكتل',              desc: 'القفز بين الكتل بدقة', enabled: true },
      'pk_fenceJump':        { name: 'قفز السياجات',           desc: 'قفز فوق السياجات', enabled: true },
      'pk_wallClimb':        { name: 'تسلق الجدران',           desc: 'تسلق الجدران بالتسلسل', enabled: true },
      'pk_ladderClimb':      { name: 'تسلق السلالم',           desc: 'تسلق السلالم بسرعة', enabled: true },
      'pk_waterJump':        { name: 'قفز الماء',              desc: 'القفز عبر الماء', enabled: true },
      'pk_pillarJump':       { name: 'قفز الأعمدة',            desc: 'القفز بين الأعمدة', enabled: true },
      'pk_edgeWalk':         { name: 'المشي على الحواف',       desc: 'المشي على حواف الكتل', enabled: true },
      'pk_stairSprint':      { name: 'جري الدرج',              desc: 'الجري على الدرج بسرعة', enabled: true },
      'pk_trapdoorClimb':    { name: 'تسلق الأبواب',           desc: 'تسلق الأبواب المطوية', enabled: true },
      'pk_vineClimb':        { name: 'تسلق الكرمة',            desc: 'تسلق نباتات الكرمة', enabled: true },
      'pk_scaffoldingClimb': { name: 'تسلق السقالات',          desc: 'تسلق السقالات بسرعة', enabled: true },
      'pk_roofRun':          { name: 'جري على الأسطح',         desc: 'جري على أسطح المباني', enabled: true },
      'pk_gapJump':          { name: 'قفز الفجوات',            desc: 'القفز فوق الفجوات', enabled: true },
      'pk_headHitter':       { name: 'ارتطام الرأس',          desc: 'استخدام ارتطام الرأس للقفز', enabled: false },
      'pk_neoJump':          { name: 'قفز نيو',                desc: 'قفز نيو المتقدم', enabled: false },
      'pk_bridgeRun':        { name: 'جري على الجسور',         desc: 'الجري على الجسور الضيقة', enabled: true },
      'pk_waterLadder':      { name: 'سلالم مائية',            desc: 'تسلق السلم المائي', enabled: true },
      'pk_blockClutch':      { name: 'إمساك الكتل',            desc: 'إمساك كتلة للنجاة', enabled: true },
      'pk_ladderClutch':     { name: 'إمساك السلم',            desc: 'إمساك سلم للنجاة', enabled: true },
      'pk_iceParkour':       { name: 'باركور الجليد',          desc: 'القفز على الجليد', enabled: true },
      'pk_soulSandJump':     { name: 'قفز رمال الروح',         desc: 'القفز على رمال الروح', enabled: true },
      'pk_honeyJump':        { name: 'قفز العسل',              desc: 'قفز على كتل العسل', enabled: true },
      'pk_powderSnowJump':   { name: 'قفز الثلج المسحوق',      desc: 'القفز على الثلج المسحوق', enabled: true },
      'pk_dripstoneJump':    { name: 'قفز Dripstone',          desc: 'القفز على Dripstone', enabled: true },
      'pk_mossJump':         { name: 'قفز الطحالب',            desc: 'القفز على الطحالب', enabled: true },
    }
  },

  // ─── فئة 21: القتال المتقدم (25 ميزة) — جديد ──────────────────────
  combat: {
    name: 'القتال المتقدم',
    icon: '⚔️',
    features: {
      'cb_swordCombo':       { name: 'كومبو السيف',            desc: 'ضربات متتالية بالسيف', enabled: true },
      'cb_criticalHit':      { name: 'ضربة حاسمة',             desc: 'القفز قبل الضربة للحصول على حاسمة', enabled: true },
      'cb_shieldTimed':      { name: 'استخدام الدرع بتوقيت',   desc: 'رفع الدرع عند الهجوم', enabled: true },
      'cb_sweepAttack':      { name: 'ضربة مسحية',             desc: 'ضربة مسحية بعدد من الأعداء', enabled: true },
      'cb_bowAim':           { name: 'تصويب القوس',            desc: 'تصويب القوس بدقة', enabled: true },
      'cb_crossbowFire':     { name: 'إطلاق النشاب',           desc: 'إطلاق النشاب بسرعة', enabled: true },
      'cb_axeBreak':         { name: 'تكسير الدروع',           desc: 'استخدام الفأس لتلف الدروع', enabled: true },
      'cb_tridentThrow':     { name: 'رمي الرمح',              desc: 'رمي رمح الصيد', enabled: false },
      'cb_maceSmash':        { name: 'ضربة الماس',             desc: 'ضربة هابطة بالماس', enabled: false },
      'cb_retreatTactic':    { name: 'تكتيك التراجع',          desc: 'التراجع عند انخفاض الصحة', enabled: true },
      'cb_flankingMove':     { name: 'مناورة التفاف',          desc: 'الالتفاف حول العدو', enabled: true },
      'cb_hitAndRun':        { name: 'اضرب واهرب',             desc: 'الضرب والهروب بسرعة', enabled: true },
      'cb_surroundAttack':   { name: 'هجوم محاط',              desc: 'محاصرة العدو من كل الجهات', enabled: false },
      'cb_knockback':        { name: 'دفع العدو',              desc: 'استخدام Knockback', enabled: true },
      'cb_fishingRod':       { name: 'صنارة الصيد',            desc: 'استخدام الصنارة في القتال', enabled: false },
      'cb_splashPotion':     { name: 'جرعة متفجرة معادية',    desc: 'رمي جرعة ضرر على العدو', enabled: false },
      'cb_endCrystal':       { name: 'بلور النهاية',           desc: 'استخدام بلور النهاية كسلاح', enabled: false },
      'cb_tntTrap':          { name: 'فخ TNT',                 desc: 'إعداد فخ TNT', enabled: false },
      'cb_webTrap':          { name: 'فخ الشباك',              desc: 'وضع شباك لإبطاء العدو', enabled: true },
      'cb_lavaBucket':       { name: 'دلو الحمم',              desc: 'رمي دلو حمم على العدو', enabled: false },
      'cb_waterBucket':      { name: 'دلو الماء',              desc: 'استخدام دلو الماء للدفاع', enabled: true },
      'cb_goldenApple':      { name: 'تفاح ذهبي',              desc: 'أكل تفاح ذهي عند الخطر', enabled: true },
      'cb_totemPop':         { name: 'حيوية التوتم',           desc: 'استخدام توتم عند الخطر', enabled: true },
      'cb_pearlEscape':      { name: 'هروب باللؤلؤ',           desc: 'هروب بلؤلؤ النهاية', enabled: true },
      'cb_chorusFruit':      { name: 'فاكهةكورس',              desc: 'استخدام فاكهة كورس للهروب', enabled: false },
    }
  },

  // ─── فئة 22: الاستكشاف المتقدم (25 ميزة) — جديد ────────────────────
  exploration: {
    name: 'الاستكشاف المتقدم',
    icon: '🔭',
    features: {
      'ex_strongholdFind':   { name: 'البحث عن الحصن',         desc: 'البحث عن الحصن القوي', enabled: true },
      'ex_netherFortress':   { name: 'حصن النذر',              desc: 'استكشاف حصن النذر', enabled: true },
      'ex_endCity':          { name: 'مدينة النهاية',          desc: 'استكشاف مدينة النهاية', enabled: true },
      'ex_mineshaft':        { name: 'منجم مهجور',             desc: 'استكشاف منجم مهجور', enabled: true },
      'ex_oceanMonument':    { name: 'نصب محيطي',              desc: 'استكشاف نصب محيطي', enabled: false },
      'ex_woodlandMansion':  { name: 'قصر الغابة',             desc: 'استكشاف قصر الغابة', enabled: false },
      'ex_pillagerOutpost':  { name: 'مخيم الناهبين',          desc: 'استكشاف مخيم الناهبين', enabled: true },
      'ex_villageRaid':      { name: 'هجوم القرية',            desc: 'الدفاع عن القرية', enabled: true },
      'ex_ancientCity':      { name: 'المدينة القديمة',        desc: 'استكشاف المدينة القديمة', enabled: false },
      'ex_trialChamber':     { name: 'غرفة التجربة',           desc: 'استكشاف غرفة التجربة', enabled: false },
      'ex_ruinPortal':       { name: 'بوابة مدمرة',            desc: 'استكشاف بوابة مدمرة', enabled: true },
      'ex_desertTemple':     { name: 'معبد الصحراء',           desc: 'استكشاف معبد الصحراء', enabled: true },
      'ex_jungleTemple':     { name: 'معبد الغابة',            desc: 'استكشاف معبد الغابة', enabled: true },
      'ex_igloo':            { name: 'الكوخ الجليدي',          desc: 'استكشاف كوخ جليدي', enabled: true },
      'ex_shipwreck':        { name: 'حطام سفينة',             desc: 'استكشاف حطام سفينة', enabled: true },
      'ex_buriedTreasure':   { name: 'كنز مدفون',              desc: 'البحث عن كنز مدفون', enabled: true },
      'ex_dungeon':          { name: 'زنزانة',                 desc: 'استكشاف زنزانة', enabled: true },
      'ex_obsidianFarm':     { name: 'مزرعة أوبسيديان',        desc: 'جمع أوبسيديان', enabled: true },
      'ex_endPortal':        { name: 'بوابة النهاية',          desc: 'تفعيل بوابة النهاية', enabled: true },
      'ex_netherPortal':     { name: 'بوابة النذر',            desc: 'بناء بوابة نذر', enabled: true },
      'ex_bedrockBreaking':  { name: 'تكسير البادロック',       desc: 'طرق لتكسير البادロック', enabled: false },
      'ex_chunkLoading':     { name: 'تحميل Chunk',            desc: 'إدارة تحميل Chunk', enabled: true },
      'ex_areaMapping':      { name: 'رسم خريطة المنطقة',      desc: 'رسم خريطة للمنطقة', enabled: true },
      'ex_coordTracking':    { name: 'تتبع الإحداثيات',        desc: 'تتبع إحداثيات المواقع', enabled: true },
      'ex_biomeCatalog':     { name: 'فهرسة الموائل',          desc: 'فهرسة الموائل المكتشفة', enabled: true },
    }
  },

  // ─── فئة 23: التصنيع المتقدم (25 ميزة) — جديد ──────────────────────
  crafting: {
    name: 'التصنيع المتقدم',
    icon: '🔨',
    features: {
      'cr_craftDiamond':     { name: 'تصنيع أدوات ألماس',      desc: 'تصنيع أدوات من الألماس', enabled: true },
      'cr_craftNetherite':   { name: 'تصنيع أدوات نذر',         desc: 'تصنيع أدوات من النذر', enabled: false },
      'cr_craftAnvil':       { name: 'تصنيع سندان',             desc: 'تصنيع سندان من الحديد', enabled: true },
      'cr_craftBrewStand':   { name: 'تصنيع موقد جرعات',       desc: 'تصنيع موقد جرعات', enabled: true },
      'cr_craftEnchantTable':{ name: 'تصنيع طاولة سحر',        desc: 'تصنيع طاولة سحر', enabled: true },
      'cr_craftEnderChest':  { name: 'تصنيع صندوق النهاية',    desc: 'تصنيع صندوق النهاية', enabled: true },
      'cr_craftBeacon':      { name: 'تصنيع منارة',             desc: 'تصنيع منارة', enabled: false },
      'cr_craftShulker':     { name: 'تصنيع صندوق Shulker',    desc: 'تصنيع صندوق Shulker', enabled: false },
      'cr_craftElytra':      { name: 'الحصول على الإيليتر',    desc: 'الحصول على الإيليتر', enabled: false },
      'cr_craftConduit':     { name: 'تصنيع Conduit',           desc: 'تصنيع Conduit', enabled: false },
      'cr_craftSpyglass':    { name: 'تصنيع مقراب',             desc: 'تصنيع مقراب', enabled: true },
      'cr_craftBundle':      { name: 'تصنيع حقيبة',             desc: 'تصنيع حقيبة', enabled: true },
      'cr_craftShield':      { name: 'تصنيع درع',               desc: 'تصنيع درع', enabled: true },
      'cr_craftCrossbow':    { name: 'تصنيع نشاب',             desc: 'تصنيع نشاب', enabled: true },
      'cr_craftTrident':     { name: 'الحصول على رمح',         desc: 'الحصول على رمح الصيد', enabled: false },
      'cr_craftMace':        { name: 'تصنيع ماس',               desc: 'تصنيع ماس', enabled: false },
      'cr_craftBrush':       { name: 'تصنيع فرشاة',             desc: 'تصنيع فرشاة', enabled: true },
      'cr_craftCherryItems': { name: 'أغراض الكرز',            desc: 'تصنيع أغراض الكرز', enabled: true },
      'cr_craftArmorTrim':   { name: 'زخرفة الدروع',           desc: 'زخرفة الدروع', enabled: false },
      'cr_craftDecorated':   { name: 'تصنيع مزخرف',            desc: 'تصنيع كتل مزخرفة', enabled: true },
      'cr_craftCandle':      { name: 'تصنيع شموع',             desc: 'تصنيع شموع', enabled: true },
      'cr_craftSculk':       { name: 'أغراض Sculk',            desc: 'استخدام أغراض Sculk', enabled: false },
      'cr_craftPottery':     { name: 'فخار',                   desc: 'تصنيع قطع فخار', enabled: true },
      'cr_craftBanner':      { name: 'تصنيع رايات',             desc: 'تصنيع رايات مزخرفة', enabled: true },
      'cr_craftMap':         { name: 'تصنيع خرائط',             desc: 'تصنيع خرائط', enabled: true },
    }
  },

  // ─── فئة 24: أحداث السيرفر (25 ميزة) — جديد ────────────────────────
  events: {
    name: 'أحداث السيرفر',
    icon: '🎉',
    features: {
      'ev_buildContest':     { name: 'مسابقة بناء',            desc: 'المشاركة في مسابقة بناء', enabled: true },
      'ev_pvpTournament':    { name: 'بطولة PvP',              desc: 'المشاركة في بطولة PvP', enabled: false },
      'ev_treasureHunt':     { name: 'البحث عن الكنز',         desc: 'المشاركة في البحث عن الكنز', enabled: true },
      'ev_hideAndSeek':      { name: 'اختباء وإيجاد',          desc: 'المشاركة في لعب الاختباء', enabled: true },
      'ev_raceEvent':        { name: 'حدث السباق',             desc: 'المشاركة في سباق', enabled: true },
      'ev_fishingContest':   { name: 'مسابقة صيد',             desc: 'مسابقة صيد', enabled: true },
      'ev_farmHarvest':      { name: 'حصاد المزرعة',            desc: 'حدث حصاد جماعي', enabled: true },
      'ev_miningExpedition': { name: 'حملة تعدين',             desc: 'حملة تعدين جماعية', enabled: true },
      'ev_bossRaid':         { name: 'هجوم Boss',              desc: 'هجوم على Boss', enabled: false },
      'ev_chestHunt':        { name: 'البحث عن الصناديق',      desc: 'البحث عن صناديق مخفية', enabled: true },
      'ev_netherExpedition': { name: 'رحلة النذر',             desc: 'رحلة جماعية للنذر', enabled: true },
      'ev_endExpedition':    { name: 'رحلة النهاية',           desc: 'رحلة جماعية للنهاية', enabled: false },
      'ev_buildMarathon':    { name: 'ماراثون البناء',          desc: 'بناء مستمر لمدة', enabled: true },
      'ev_skillChallenge':   { name: 'تحدي المهارات',          desc: 'تحدي مهارات مختلفة', enabled: true },
      'ev_teamBattle':       { name: 'معركة فرق',              desc: 'معركة بين فرق', enabled: false },
      'ev_decorateBase':     { name: 'تزيين القاعدة',          desc: 'حدث تزيين القاعدة', enabled: true },
      'ev_storyNight':       { name: 'ليلة القصص',             desc: 'سرد قصص في الشات', enabled: true },
      'ev_danceParty':       { name: 'حفلة رقص',               desc: 'حفلة رقص جماعية', enabled: true },
      'ev_photoSession':     { name: 'جلسة تصوير',             desc: 'جلسة تصوير للمنطقة', enabled: true },
      'ev_marketDay':        { name: 'يوم السوق',              desc: 'حدث سوق للمبادلة', enabled: true },
      'ev_petShow':          { name: 'معرض الحيوانات',         desc: 'عرض الحيوانات المروضة', enabled: true },
      'ev_chestSorting':     { name: 'فرز الصناديق',           desc: 'حدث فرز جماعي', enabled: true },
      'ev_exploreNewArea':   { name: 'استكشاف منطقة جديدة',    desc: 'استكشاف منطقة جديدة', enabled: true },
      'ev_createShop':       { name: 'إنشاء متجر',             desc: 'إنشاء متجر بسيط', enabled: true },
      'ev_communityBuild':   { name: 'بناء مجتمعي',            desc: 'بناء مشروع مجتمعي', enabled: true },
    }
  },

  // ─── فئة 25: ذكاء الموطن (25 ميزة) — جديد ────────────────────────
  biome: {
    name: 'ذكاء الموطن',
    icon: '🏝️',
    features: {
      'bi_forestGather':     { name: 'جمع في الغابة',          desc: 'جمع موارد في الغابة', enabled: true },
      'bi_desertMine':       { name: 'تعدين في الصحراء',       desc: 'تعدين في الصحراء', enabled: true },
      'bi_oceanSwim':        { name: 'سباحة محيطية',           desc: 'السباحة في المحيط', enabled: true },
      'bi_snowSurvive':      { name: 'بقاء في الثلج',          desc: 'البقاء في منطقة ثلجية', enabled: true },
      'bi_jungleExplore':    { name: 'استكشاف الغابة الاستوائية', desc: 'استكشاف غابة استوائية', enabled: true },
      'bi_swampAdapt':       { name: 'تكيف المستنقعات',        desc: 'التكيف مع المستنقعات', enabled: true },
      'bi_mesaMine':         { name: 'تعدين في الميسا',         desc: 'تعدين في منطقة الميسا', enabled: true },
      'bi_mushroomGather':   { name: 'جمع في Mushroom',         desc: 'جمع موارد في جزيرة fungi', enabled: true },
      'bi_riverFish':        { name: 'صيد الأنهار',             desc: 'صيد في الأنهار', enabled: true },
      'bi_beachShell':       { name: 'جمع الأصداف',             desc: 'جمع الأصداف على الشاطئ', enabled: true },
      'bi_mountainClimb':    { name: 'تسلق الجبال',            desc: 'تسلق الجبال العالية', enabled: true },
      'bi_cavesDeep':        { name: 'استكشاف كهوف عميقة',     desc: 'استكشاف كهوف عميقة', enabled: true },
      'bi_cherryBloom':      { name: ' أزهار الكرز',            desc: 'الاستمتاع بأزهار الكرز', enabled: true },
      'bi_mangroveAdapt':    { name: 'تكيف المنغروف',          desc: 'التكيف مع مناطق المنغروف', enabled: true },
      'bi_dripstoneCave':    { name: 'كهوف Dripstone',         desc: 'استكشاف كهوف Dripstone', enabled: true },
      'bi_lushCave':         { name: 'كهوف Lush',              desc: 'استكشاف كهوف Lush', enabled: true },
      'bi_deepDarkExplore':  { name: 'استكشاف العمق المظلم',    desc: 'استكشاف منطقة العمق المظلم', enabled: false },
      'bi_groveSnow':        { name: 'غابة ثلجية',             desc: 'استكشاف غابة ثلجية', enabled: true },
      'bi_meadowFlowers':    { name: 'مراعي الزهور',           desc: 'جمع زهور في المراعي', enabled: true },
      'bi_stonyPeaks':       { name: 'قمم حجرية',              desc: 'تسلق قمم حجرية', enabled: true },
      'bi_jaggedPeaks':      { name: 'قمم مسننة',              desc: 'تسلق قمم مسننة', enabled: true },
      'bi_frozenRiver':      { name: 'نهر متجمد',              desc: 'عبور نهر متجمد', enabled: true },
      'bi_lukewarmOcean':    { name: 'محيط دافئ',              desc: 'السباحة في محيط دافئ', enabled: true },
      'bi_soulSandValley':   { name: 'وادي رمال الروح',        desc: 'استكشاف وادي رمال الروح', enabled: true },
      'bi_crimsonForest':    { name: 'غابة حمراء',             desc: 'استكشاف غابة حمراء في النذر', enabled: true },
    }
  },
};

// ════════════════════════════════════════════════════════════════════════════
//  قواعد الرسائل الاجتماعية
// ════════════════════════════════════════════════════════════════════════════
const CHAT_MESSAGES = {
  greetings: [
    'السلام عليكم', 'اهلا', 'مرحبا', 'هاي', 'الو', 'صباح الخير',
    'مساء الخير', 'هاي يا جماعة', 'ايش الاخبار', 'شخباركم',
    'hello', 'hi', 'hey', 'yo', 'sup', 'good morning', 'whats up',
    'اهاااي', 'نMonitor', 'السلام عليكم يا جماعة', 'اهلا والله',
  ],
  responses: [
    'تمام', 'اوكي', 'اها', 'تم', 'ايه تمام', 'ماشي', 'ان شاء الله',
    'ok', 'sure', 'yeah', 'yep', 'alright', 'sounds good', 'nice',
    'حلو', 'ممتاز', 'حلو كذا', 'تمام كذا', 'ماشي يا صاحبي',
  ],
  questions: [
    'وين رايح؟', 'ايش تسوي؟', 'في احد هنا؟', 'كيف السيرفر اليوم؟',
    'مين mới vào؟', 'ايش نسوي الحين؟', 'في قرية قريبة؟',
    'where are you going?', 'what are you doing?', 'anyone here?',
    'how is the server?', 'any villages nearby?', 'what should we do?',
  ],
  jokes: [
    'ههههه', 'لا تعليق', 'xD', 'هذا مجنون', 'احلى شي',
    'lol', 'haha', 'funny', 'nice one', 'xD XD',
    'شكلك مللت', 'يا سلام عليك', 'والله حلوة هذي',
  ],
  farewells: [
    'باي', 'الله يحفظكم', 'مع السلامة', 'يلا باي', 'استودعكم الله',
    'bye', 'see ya', 'gtg', 'cya', 'later', 'peace out',
    'باي يا جماعة', 'الله معكم', 'يلا انا رايح',
  ],
  reactions: {
    death: ['لاااا', 'يا ساتر', 'ميت!!', 'rest in peace', 'اوف', ' RIP', 'والله ظلم'],
    kill: ['هههه', ' GG', 'nice', 'تمام', 'برافو', 'حلو', 'احلى قتل'],
    damage: ['اوف', 'الحوسة', '小心', 'اااخ', 'oy', 'ouch', 'اوف يا قلبي'],
    joined: ['اهلا والله', 'مرحبا', 'ello', 'welcome', 'هلا والله', 'ااهلن'],
    left: ['باي باي', 'على وين؟', 'where did he go?', 'طلع', 'راح'],
  },
  emotes: ['/sneak', '/jump', '/dance', '/wave', '/point', '/sit'],
};

// ════════════════════════════════════════════════════════════════════════════
//  Human Behavior Engine
// ════════════════════════════════════════════════════════════════════════════
class HumanBehavior extends EventEmitter {
  constructor(bot, config = {}) {
    super();
    this.bot = bot;
    this.config = {
      behaviorIntensity: config.behaviorIntensity || 'normal',
      chatEnabled: config.chatEnabled !== false,
      movementEnabled: config.movementEnabled !== false,
      socialEnabled: config.socialEnabled !== false,
      antiDetectionEnabled: config.antiDetectionEnabled !== false,
      ...config
    };

    this.features = {};
    this._initFeatures();
    this._timers = [];
    this._active = false;
    this._personality = this._generatePersonality();
    this._lastAction = null;
    this._actionHistory = [];
    this._state = {
      walking: false, sprinting: false, crouching: false,
      swimming: false, mining: false, building: false,
      chatting: false, eating: false, resting: false,
    };

    this._log('ENGINE', `تم إنشاء Human Behavior (${this.config.behaviorIntensity})`);
  }

  _log(tag, msg) {
    const ts = tsNow();
    console.log(`[${ts}] [HUMAN] ${tag}  ${msg}`);
  }

  // ─── تهيئة الميزات ─────────────────────────────────────────────────────
  _initFeatures() {
    for (const [catId, cat] of Object.entries(HUMAN_FEATURES)) {
      for (const [featId, feat] of Object.entries(cat.features)) {
        this.features[featId] = { ...feat, category: catId, enabled: feat.enabled };
      }
    }
    this._log('✅', `تم تحميل ${Object.keys(this.features).length} ميزة سلوك بشري`);
  }

  // ─── توليد شخصية فريدة لكل بوت ─────────────────────────────────────────
  _generatePersonality() {
    const traits = ['extrovert', 'introvert', 'builder', 'explorer', 'farmer', 'fighter', 'social', 'quiet'];
    const chatFreq = pick(['high', 'medium', 'low']);
    const moveStyle = pick(['fast', 'slow', 'mixed']);
    const buildSkill = pick(['novice', 'average', 'skilled']);
    return {
      trait: pick(traits),
      chatFrequency: chatFreq,
      moveStyle: moveStyle,
      buildSkill: buildSkill,
      patience: rand(30, 90),
      curiosity: rand(20, 80),
      friendliness: rand(40, 100),
      bravery: rand(30, 90),
      energy: rand(50, 100),
    };
  }

  // ─── التحكم في تفعيل الميزات ──────────────────────────────────────────
  toggleFeature(featureId, enabled) {
    if (!this.features[featureId]) return false;
    this.features[featureId].enabled = enabled;
    this.emit('featureToggled', featureId, enabled);
    return true;
  }

  setIntensity(level) {
    this.config.behaviorIntensity = level;
    this._log('🔄', `تغيير الكثافة: ${level}`);
    this.emit('intensityChanged', level);
  }

  getActiveFeatures() {
    return Object.entries(this.features)
      .filter(([, f]) => f.enabled)
      .map(([id, f]) => ({ id, ...f }));
  }

  getStats() {
    const all = Object.values(this.features);
    const enabled = all.filter(f => f.enabled).length;
    return {
      total: all.length, enabled, disabled: all.length - enabled,
      personality: this._personality,
      active: this._active,
      state: { ...this._state },
    };
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  بدء السلوك البشري
  // ════════════════════════════════════════════════════════════════════════════
  start() {
    if (this._active) return;
    this._active = true;
    this._log('🟢', `بدء السلوك البشري — شخصية: ${this._personality.trait}`);

    this._startAntiAFKHeartbeat();
    this._startMovementLoops();
    this._startSocialLoops();
    this._startSurvivalLoops();
    this._startAntiDetectionLoops();
    this._startExplorationLoops();
    this._startExpressionLoops();
    this._startActivityLoops();
  }

  stop() {
    this._active = false;
    if (this._afkTimer) { clearTimeout(this._afkTimer); this._afkTimer = null; }
    this._timers.forEach(t => { try { if (t.clearInterval) t.clearInterval(); else clearInterval(t); clearTimeout(t); } catch(_){} });
    this._timers = [];
    this._log('🔴', 'إيقاف السلوك البشري');
  }

  _addTimer(fn, interval) {
    const t = setInterval(() => {
      if (!this._active || !this.bot?.entity) return;
      try { fn(); } catch(_) {}
    }, interval);
    this._timers.push(t);
    return t;
  }

  _addTimeout(fn, delay) {
    const t = setTimeout(() => {
      if (!this._active || !this.bot?.entity) return;
      try { fn(); } catch(_) {}
    }, delay);
    this._timers.push(t);
    return t;
  }

  _humanDelay(minMs = 200, maxMs = 800) {
    return sleep(rand(minMs, maxMs));
  }

  _shouldAct(featureId) {
    if (!this._active || !this.bot?.entity) return false;
    const f = this.features[featureId];
    if (!f || !f.enabled) return false;
    const intensity = { low: 0.3, normal: 0.6, high: 0.9, maximum: 1.0 }[this.config.behaviorIntensity] || 0.6;
    return chance(f.category === 'antiDetection' ? 90 : 60 * intensity);
  }

  _recordAction(action) {
    this._lastAction = action;
    this._actionHistory.push({ action, time: Date.now() });
    if (this._actionHistory.length > 50) this._actionHistory.shift();
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 0: نبض Anti-AFK المضمون — يتحرك كل 15-22 ثانية دائماً
  // ════════════════════════════════════════════════════════════════════════════
  _startAntiAFKHeartbeat() {
    // النبض الأساسي: حركة مؤكدة كل 8-14 ثانية (أسرع لمنع AFK kick)
    const heartbeat = () => {
      if (!this._active || !this.bot?.entity) return;
      const actions = [
        () => this._afkWalk(),
        () => this._afkTurn(),
        () => this._afkJump(),
        () => this._afkCrouch(),
        () => this._afkSneakWalk(),
        () => this._afkLookRandom(),
        () => this._afkPlaceAndBreak(),
        () => this._afkSwapHands(),
      ];
      const action = pick(actions);
      action().catch && action().catch(_ => {});
      // جدولة الحركة التالية بتوقيت عشوائي أسرع
      const nextDelay = rand(5000, 10000);
      this._afkTimer = setTimeout(heartbeat, nextDelay);
    };
    this._afkTimer = setTimeout(heartbeat, rand(2000, 4000));
    this._timers.push({ clearInterval: () => clearTimeout(this._afkTimer) });

    // حركة إضافية سريعة كل 3-6 ثواني (摇头 + نظرة)
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(80)) {
        this.bot.look(
          this.bot.entity.yaw + (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 0.6,
          false
        );
      }
    }, rand(3000, 6000));

    // محاولة فتح/إغلاق المخزون كل 15-30 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(30)) {
        this.bot.clickWindow && this.bot.clickWindow(0, 0, 0).catch(_ => {});
        this._addTimeout(() => {
          this.bot.closeWindow && this.bot.closeWindow().catch(_ => {});
        }, rand(500, 1500));
      }
    }, rand(15000, 30000));

    // حركة إضافية: ضرب/وضع كتلة كل 10-20 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(40)) {
        this._afkPlaceAndBreak().catch && this._afkPlaceAndBreak().catch(_ => {});
      }
    }, rand(10000, 20000));
  }

  // ─── حركات Anti-AFK الأساسية ────────────────────────────────────────────
  async _afkWalk() {
    try {
      if (!this.bot?.entity) return;
      const yaw = Math.random() * Math.PI * 2;
      const duration = rand(600, 2000);
      this.bot.look(yaw, 0, false);
      await sleep(rand(50, 150));
      this.bot.setControlState('forward', true);
      if (chance(25)) this.bot.setControlState('sprint', true);
      await sleep(duration);
      this.bot.setControlState('forward', false);
      this.bot.setControlState('sprint', false);
      this._recordAction('afkWalk');
    } catch(_) {}
  }

  async _afkTurn() {
    try {
      if (!this.bot?.entity) return;
      const turns = rand(2, 5);
      for (let i = 0; i < turns; i++) {
        this.bot.look(
          this.bot.entity.yaw + (Math.random() - 0.5) * 2.0,
          (Math.random() - 0.5) * 0.8,
          false
        );
        await sleep(rand(100, 400));
      }
      this._recordAction('afkTurn');
    } catch(_) {}
  }

  async _afkJump() {
    try {
      if (!this.bot?.entity) return;
      const jumps = rand(1, 3);
      for (let i = 0; i < jumps; i++) {
        this.bot.setControlState('jump', true);
        await sleep(200);
        this.bot.setControlState('jump', false);
        await sleep(rand(300, 700));
      }
      this._recordAction('afkJump');
    } catch(_) {}
  }

  async _afkCrouch() {
    try {
      if (!this.bot?.entity) return;
      const crouches = rand(2, 5);
      for (let i = 0; i < crouches; i++) {
        this.bot.setControlState('sneak', true);
        await sleep(rand(200, 500));
        this.bot.setControlState('sneak', false);
        await sleep(rand(150, 400));
      }
      this._recordAction('afkCrouch');
    } catch(_) {}
  }

  async _afkSneakWalk() {
    try {
      if (!this.bot?.entity) return;
      const yaw = Math.random() * Math.PI * 2;
      this.bot.look(yaw, 0, false);
      this.bot.setControlState('sneak', true);
      this.bot.setControlState('forward', true);
      await sleep(rand(500, 1500));
      this.bot.setControlState('forward', false);
      this.bot.setControlState('sneak', false);
      this._recordAction('afkSneakWalk');
    } catch(_) {}
  }

  async _afkLookRandom() {
    try {
      if (!this.bot?.entity) return;
      const yaw = Math.random() * Math.PI * 2;
      const pitch = (Math.random() - 0.5) * 1.2;
      this.bot.look(yaw, pitch, false);
      await sleep(rand(200, 600));
      // نظرة ثانية في اتجاه مختلف
      const yaw2 = yaw + (Math.random() - 0.5) * 1.5;
      this.bot.look(yaw2, (Math.random() - 0.5) * 0.5, false);
      this._recordAction('afkLookRandom');
    } catch(_) {}
  }

  async _afkPlaceAndBreak() {
    try {
      if (!this.bot?.entity) return;
      // حط كتلة تحت رجله لو فاضي
      const blockBelow = this.bot.blockAt(this.bot.entity.position.offset(0, -1, 0));
      if (blockBelow && blockBelow.name === 'air') {
        const item = this.bot.inventory.items().find(i =>
          i.name.includes('cobblestone') || i.name.includes('dirt') || i.name.includes('stone')
        );
        if (item) {
          await this.bot.equip(item, 'hand');
          await this.bot.placeBlock(blockBelow, { x: 0, y: 1, z: 0 });
          await sleep(rand(300, 800));
          // اكسرها بعدين
          const placed = this.bot.blockAt(this.bot.entity.position.offset(0, -1, 0));
          if (placed && placed.name !== 'air') {
            await this.bot.dig(placed);
          }
          this._recordAction('afkPlaceAndBreak');
        }
      }
    } catch(_) {}
  }

  async _afkSwapHands() {
    try {
      if (!this.bot?.entity) return;
      // تبديل بين اليد الرئيسية والفرعية
      this.bot.setControlState('swapHands', true);
      await sleep(100);
      this.bot.setControlState('swapHands', false);
      this._recordAction('afkSwapHands');
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 0.5: أنشطة يومية إضافية (حفر + بناء + صيد + تفاعل)
  // ════════════════════════════════════════════════════════════════════════════
  _startActivityLoops() {
    // حفر عشوائي كل 30-60 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(30)) this._doRandomDig();
    }, rand(30000, 60000));

    // بناء عشوائي كل 45-90 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(20)) this._doRandomBuild();
    }, rand(45000, 90000));

    // صيد بالصنارة كل 60-120 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(15)) this._doRandomFish();
    }, rand(60000, 120000));

    // تبديل أدوات عشوائي كل 20-40 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(35)) this._swapRandomTool();
    }, rand(20000, 40000));

    // حركة جري سريعة كل 25-50 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(40)) this._doSprintBurst();
    }, rand(25000, 50000));

    // المشي دائري كل 20-40 ثانية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(25)) this._doCircleWalk();
    }, rand(20000, 40000));
  }

  async _doRandomDig() {
    try {
      if (!this.bot?.entity) return;
      const dir = pick([{x:1,z:0},{x:-1,z:0},{x:0,z:1},{x:0,z:-1},{x:1,z:1},{x:-1,z:-1}]);
      const block = this.bot.blockAt(this.bot.entity.position.offset(dir.x, 0, dir.z));
      if (block && block.name !== 'air' && block.name !== 'water' && block.name !== 'lava') {
        await this.bot.dig(block);
        this._recordAction('randomDig');
      }
    } catch(_) {}
  }

  async _doRandomBuild() {
    try {
      if (!this.bot?.entity) return;
      const item = this.bot.inventory.items().find(i =>
        i.name.includes('cobblestone') || i.name.includes('dirt') ||
        i.name.includes('oak_plank') || i.name.includes('stone')
      );
      if (!item) return;
      const offsets = [
        {x:1,y:0,z:0},{x:-1,y:0,z:0},{x:0,y:0,z:1},{x:0,y:0,z:-1},
        {x:1,y:1,z:0},{x:-1,y:1,z:0},{x:0,y:1,z:1},{x:0,y:1,z:-1},
      ];
      const offset = pick(offsets);
      const block = this.bot.blockAt(this.bot.entity.position.offset(offset.x, offset.y, offset.z));
      if (block && block.name === 'air') {
        await this.bot.equip(item, 'hand');
        const refBlock = this.bot.blockAt(this.bot.entity.position.offset(offset.x, offset.y - 1, offset.z));
        if (refBlock && refBlock.name !== 'air') {
          await this.bot.placeBlock(refBlock, { x: 0, y: 1, z: 0 });
          this._recordAction('randomBuild');
        }
      }
    } catch(_) {}
  }

  async _doRandomFish() {
    try {
      if (!this.bot?.entity) return;
      const rod = this.bot.inventory.items().find(i => i.name.includes('fishing_rod'));
      if (!rod) return;
      // دور لمكان فيه ماء
      const waterBlock = this.bot.findBlock({
        matching: this.bot.registry.blocksByName.water?.id,
        maxDistance: 8,
        count: 1
      });
      if (!waterBlock) return;
      await this.bot.equip(rod, 'hand');
      await this.bot.lookAt(waterBlock.position);
      await sleep(rand(200, 500));
      this.bot.activateItem();
      await sleep(rand(5000, 15000));
      this.bot.deactivateItem();
      this._recordAction('randomFish');
    } catch(_) {}
  }

  async _swapRandomTool() {
    try {
      if (!this.bot?.entity) return;
      const tools = this.bot.inventory.items().filter(i =>
        i.name.includes('pickaxe') || i.name.includes('axe') ||
        i.name.includes('shovel') || i.name.includes('sword') ||
        i.name.includes('hoe')
      );
      if (tools.length < 2) return;
      const tool = pick(tools);
      await this.bot.equip(tool, 'hand');
      this._recordAction('swapTool:' + tool.name);
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 1: الحركات الطبيعية
  // ════════════════════════════════════════════════════════════════════════════
  _startMovementLoops() {
    if (!this.config.movementEnabled) return;

    // المشي العشوائي — أسرع من قبل
    this._addTimer(() => {
      if (!this._shouldAct('mv_randomWalk') || this._state.mining || this._state.building) return;
      this._doRandomWalk();
    }, rand(4000, 10000));

    // الجري المفاجئ
    this._addTimer(() => {
      if (!this._shouldAct('mv_sprintBurst') || this._state.mining) return;
      this._doSprintBurst();
    }, rand(8000, 25000));

    // القفز العشوائي — أكتر تكرار
    this._addTimer(() => {
      if (!this._shouldAct('mv_jumpRandom')) return;
      if (this.bot.entity.onGround && chance(50)) {
        this.bot.setControlState('jump', true);
        this._addTimeout(() => this.bot.setControlState('jump', false), 300);
      }
    }, rand(2000, 5000));

    // الزحف
    this._addTimer(() => {
      if (!this._shouldAct('mv_crouchWalk')) return;
      if (chance(20)) {
        this._state.crouching = true;
        this.bot.setControlState('sneak', true);
        this._addTimeout(() => {
          this.bot.setControlState('sneak', false);
          this._state.crouching = false;
        }, rand(2000, 5000));
      }
    }, rand(4000, 10000));

    // التوقف والنظر — أسرع
    this._addTimer(() => {
      if (!this._shouldAct('mv_stopAndLook')) return;
      if (chance(25)) {
        this._stopMovement();
        this._addTimeout(() => {
          if (!this.bot?.entity) return;
          this.bot.look(
            (Math.random() - 0.5) * Math.PI * 2,
            (Math.random() - 0.5) * 0.5,
            false
          );
        }, 500);
        this._addTimeout(() => this._resumeMovement(), rand(1000, 2500));
      }
    }, rand(6000, 15000));

    // المشي الدائري
    this._addTimer(() => {
      if (!this._shouldAct('mv_circleWalk')) return;
      this._doCircleWalk();
    }, rand(12000, 30000));

    // حركة جانبية
    this._addTimer(() => {
      if (!this._shouldAct('mv_strafe')) return;
      this._doStrafe();
    }, rand(8000, 18000));

    // المشي للخلف
    this._addTimer(() => {
      if (!this._shouldAct('mv_backpedal')) return;
      this._doBackpedal();
    }, rand(10000, 25000));
  }

  async _doRandomWalk() {
    try {
      if (!this.bot?.entity) return;
      const yaw = Math.random() * Math.PI * 2;
      const distance = rand(3, 12);
      this.bot.look(yaw, 0, false);
      await sleep(rand(100, 300));
      this.bot.setControlState('forward', true);
      if (this._personality.moveStyle === 'fast') {
        this.bot.setControlState('sprint', true);
      }
      await sleep(distance * 300);
      this.bot.setControlState('forward', false);
      this.bot.setControlState('sprint', false);
      this._recordAction('randomWalk');
    } catch(_) {}
  }

  async _doSprintBurst() {
    try {
      if (!this.bot?.entity || !this.bot.entity.onGround) return;
      const yaw = Math.random() * Math.PI * 2;
      this.bot.look(yaw, 0, false);
      this.bot.setControlState('forward', true);
      this.bot.setControlState('sprint', true);
      await sleep(rand(1000, 3000));
      this.bot.setControlState('forward', false);
      this.bot.setControlState('sprint', false);
      this._recordAction('sprintBurst');
    } catch(_) {}
  }

  async _doCircleWalk() {
    try {
      if (!this.bot?.entity) return;
      const radius = rand(3, 8);
      const steps = rand(8, 16);
      const startAngle = Math.random() * Math.PI * 2;
      const center = this.bot.entity.position.clone();
      this.bot.setControlState('forward', true);
      for (let i = 0; i < steps; i++) {
        const angle = startAngle + (i / steps) * Math.PI * 2;
        const targetX = center.x + Math.cos(angle) * radius;
        const targetZ = center.z + Math.sin(angle) * radius;
        const target = this.bot.entity.position.offset(targetX - center.x, 0, targetZ - center.z);
        const yaw = Math.atan2(targetZ - center.z, targetX - center.x);
        this.bot.look(yaw, 0, false);
        await sleep(rand(200, 500));
      }
      this.bot.setControlState('forward', false);
      this._recordAction('circleWalk');
    } catch(_) {}
  }

  _stopMovement() {
    this.bot.setControlState('forward', false);
    this.bot.setControlState('back', false);
    this.bot.setControlState('left', false);
    this.bot.setControlState('right', false);
    this.bot.setControlState('sprint', false);
    this.bot.setControlState('sneak', false);
  }

  _resumeMovement() {
    if (this._active && this.bot?.entity) {
      this._doRandomWalk().catch(_ => {});
    }
  }

  async _doStrafe() {
    try {
      if (!this.bot?.entity) return;
      const yaw = this.bot.entity.yaw;
      const dir = chance(50) ? 1 : -1;
      this.bot.look(yaw + (dir * Math.PI / 2), 0, false);
      this.bot.setControlState('forward', true);
      await sleep(rand(500, 1500));
      this.bot.setControlState('forward', false);
      this._recordAction('strafe');
    } catch(_) {}
  }

  async _doBackpedal() {
    try {
      if (!this.bot?.entity) return;
      this.bot.look(this.bot.entity.yaw + Math.PI, 0, false);
      this.bot.setControlState('forward', true);
      await sleep(rand(400, 1200));
      this.bot.setControlState('forward', false);
      this._recordAction('backpedal');
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 2: السلوك الاجتماعي
  // ════════════════════════════════════════════════════════════════════════════
  _startSocialLoops() {
    if (!this.config.socialEnabled || !this.config.chatEnabled) return;

    // تحيات عشوائية — أكثر تكراراً
    this._addTimer(() => {
      if (!this._shouldAct('sc_greetings')) return;
      this._sendChat(pick(CHAT_MESSAGES.greetings));
    }, rand(20000, 60000));

    // ردود على الشات
    this.bot.on('chat', (username, message) => {
      if (username === this.bot.username) return;
      if (this.features['sc_responses']?.enabled && chance(this._personality.friendliness / 3)) {
        this._handleChatResponse(username, message);
      }
    });

    // ردود على الأحداث
    this.bot.on('death', () => {
      if (this.features['sc_reactToDeath']?.enabled) {
        this._sendChat(pick(CHAT_MESSAGES.reactions.death));
      }
    });

    // أسئلة عشوائية — أكثر تكراراً
    this._addTimer(() => {
      if (!this._shouldAct('sc_questions')) return;
      this._sendChat(pick(CHAT_MESSAGES.questions));
    }, rand(30000, 90000));

    // مزاح
    this._addTimer(() => {
      if (!this._shouldAct('sc_jokes')) return;
      this._sendChat(pick(CHAT_MESSAGES.jokes));
    }, rand(25000, 70000));

    // إيماءات
    this._addTimer(() => {
      if (!this._shouldAct('sc_emojis')) return;
      const emojis = ['😄', '😂', '👋', '👍', '⭐', '🔥', '💎', '🎯', '🎮', '✨', '🌟', '💪', '😎', '🤔', '😊'];
      this._sendChat(pick(emojis));
    }, rand(15000, 40000));

    // رسائل عشوائية إضافية
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(20)) {
        const msgs = ['ااا', 'hm', 'mm', '...', 'hmm', 'lets go', 'yoo', 'nice', 'lol', 'bruh', 'oh'];
        this._sendChat(pick(msgs));
      }
    }, rand(25000, 55000));
  }

  async _handleChatResponse(username, message) {
    await this._humanDelay(800, 3000);
    const msg = message.toLowerCase();
    let response;
    if (msg.includes('هلا') || msg.includes('hi') || msg.includes('hello')) {
      response = pick(CHAT_MESSAGES.greetings);
    } else if (msg.includes('وين') || msg.includes('where')) {
      const pos = this.bot.entity?.position;
      if (pos) {
        response = `I'm at ${Math.round(pos.x)}, ${Math.round(pos.y)}, ${Math.round(pos.z)}`;
      } else {
        response = pick(CHAT_MESSAGES.responses);
      }
    } else if (msg.includes('?')) {
      response = pick(CHAT_MESSAGES.responses);
    } else {
      if (chance(60)) {
        response = pick(CHAT_MESSAGES.responses);
      }
    }
    if (response) {
      this._sendChat(response);
    }
  }

  _sendChat(message) {
    if (!this.bot?.chat) return;
    try {
      this._state.chatting = true;
      this.bot.chat(message);
      this._recordAction('chat:' + message.slice(0, 20));
      this._addTimeout(() => { this._state.chatting = false; }, 2000);
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 5: التعدين والاستكشاف
  // ════════════════════════════════════════════════════════════════════════════
  _startExplorationLoops() {
    // تجوّل استكشافي
    this._addTimer(() => {
      if (!this._shouldAct('nv_wanderExplore') || this._state.mining) return;
      this._doExplore();
    }, rand(20000, 60000));

    // فحص المنطقة
    this._addTimer(() => {
      if (!this._shouldAct('sv_safetyCheck')) return;
      this._lookAround();
    }, rand(8000, 15000));

    // وضع مشاعل
    this._addTimer(() => {
      if (!this._shouldAct('sv_placeTorch')) return;
      this._placeTorchIfDark();
    }, rand(15000, 30000));
  }

  async _doExplore() {
    try {
      if (!this.bot?.entity) return;
      this._recordAction('explore');
      const yaw = Math.random() * Math.PI * 2;
      const distance = rand(5, 20);
      this.bot.look(yaw, 0, false);
      await this._humanDelay(200, 500);
      this.bot.setControlState('forward', true);
      if (chance(30)) this.bot.setControlState('sprint', true);
      await sleep(distance * 400);
      this.bot.setControlState('forward', false);
      this.bot.setControlState('sprint', false);
    } catch(_) {}
  }

  _lookAround() {
    if (!this.bot?.entity) return;
    const yaw = Math.random() * Math.PI * 2;
    const pitch = (Math.random() - 0.5) * 0.8;
    this.bot.look(yaw, pitch, false);
    this._recordAction('lookAround');
  }

  async _placeTorchIfDark() {
    try {
      if (!this.bot?.entity) return;
      const torch = this.bot.inventory.items().find(i => i.name.includes('torch'));
      if (!torch) return;
      const block = this.bot.blockAt(this.bot.entity.position);
      if (block && block.light < 8) {
        await this.bot.equip(torch, 'hand');
        await this.bot.placeBlock(block, { x: 0, y: 1, z: 0 });
        this._recordAction('placeTorch');
      }
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 6: البقاء والحرب
  // ════════════════════════════════════════════════════════════════════════════
  _startSurvivalLoops() {
    // أكل عشوائي
    this._addTimer(() => {
      if (!this._shouldAct('sv_eatRandom')) return;
      this._eatIfHungry();
    }, rand(20000, 45000));

    // فحص الدروع
    this._addTimer(() => {
      if (!this._shouldAct('sv_armorCheck')) return;
      this._equipBestArmor();
    }, rand(30000, 60000));

    // النوم في الليل
    this._addTimer(() => {
      if (!this._shouldAct('sv_sleepAtNight')) return;
      this._trySleep();
    }, rand(10000, 20000));

    // فرار عند الصحة المنخفضة
    this.bot.on('health', () => {
      if (!this._shouldAct('sv_retreatLowHP')) return;
      if (this.bot.health < 10) {
        this._fleeFromDanger();
      }
    });
  }

  async _eatIfHungry() {
    try {
      if (!this.bot?.entity || this.bot.health > 18) return;
      const food = this.bot.inventory.items().find(i =>
        i.name.includes('bread') || i.name.includes('apple') ||
        i.name.includes('cooked') || i.name.includes('steak') ||
        i.name.includes('pork') || i.name.includes('chicken')
      );
      if (food) {
        await this.bot.equip(food, 'hand');
        await this.bot.consume();
        this._recordAction('eat');
      }
    } catch(_) {}
  }

  async _equipBestArmor() {
    try {
      if (!this.bot?.entity) return;
      const armorSlots = ['head', 'torso', 'legs', 'feet'];
      for (const slot of armorSlots) {
        const bestArmor = this.bot.inventory.items()
          .filter(i => i.name.includes(slot === 'head' ? 'helmet' :
            slot === 'torso' ? 'chestplate' :
            slot === 'legs' ? 'leggings' : 'boots'))
          .sort((a, b) => {
            const tier = { leather: 1, chainmail: 2, iron: 3, diamond: 4, netherite: 5, gold: 1 };
            return (tier[b.name.split('_')[0]] || 0) - (tier[a.name.split('_')[0]] || 0);
          })[0];
        if (bestArmor) {
          await this.bot.equip(bestArmor, slot);
        }
      }
      this._recordAction('equipArmor');
    } catch(_) {}
  }

  async _trySleep() {
    try {
      if (!this.bot?.entity) return;
      if (this.bot.time?.isDay) return;
      const bed = this.bot.findBlock({
        matching: this.bot.registry.blocksByName.bed?.id ||
          this.bot.registry.blocksByName.white_bed?.id,
        maxDistance: 32
      });
      if (bed) {
        await this.bot.sleep(bed);
        this._recordAction('sleep');
      }
    } catch(_) {}
  }

  _fleeFromDanger() {
    if (!this.bot?.entity) return;
    const nearestMob = this.bot.nearestEntity(e =>
      e.type === 'hostile' && e.position.distanceTo(this.bot.entity.position) < 16
    );
    if (nearestMob) {
      const away = this.bot.entity.position.minus(nearestMob.position);
      const yaw = Math.atan2(away.z, away.x);
      this.bot.look(yaw, 0, false);
      this.bot.setControlState('forward', true);
      this.bot.setControlState('sprint', true);
      this._addTimeout(() => {
        this.bot.setControlState('forward', false);
        this.bot.setControlState('sprint', false);
      }, rand(3000, 6000));
      this._recordAction('flee');
    }
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 7: حماية كشف البوت
  // ════════════════════════════════════════════════════════════════════════════
  _startAntiDetectionLoops() {
    // تبديل التوقيت — أسرع
    this._addTimer(() => {
      if (!this._shouldAct('ad_timingJitter')) return;
      this._doTimingJitter();
    }, rand(3000, 10000));

    // توقفات عشوائية — نادرة (لتجنب AFK)
    this._addTimer(() => {
      if (!this._shouldAct('ad_randomPause')) return;
      if (chance(5)) {
        this._stopMovement();
        this._addTimeout(() => this._resumeMovement(), rand(1000, 3000));
      }
    }, rand(15000, 30000));

    // فتح المخزون للنظر
    this._addTimer(() => {
      if (!this._shouldAct('ad_inventoryBrowse')) return;
      if (chance(8)) {
        this.bot.clickWindow(0, 0, 0).catch(_ => {});
        this._addTimeout(() => {
          this.bot.closeWindow().catch(_ => {});
        }, rand(1000, 3000));
      }
    }, rand(20000, 45000));

    // تأثير الانحناء المتكرر
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(15)) {
        this.bot.setControlState('sneak', true);
        this._addTimeout(() => this.bot.setControlState('sneak', false), 150);
      }
    }, rand(3000, 8000));
  }

  _doTimingJitter() {
    const jitter = rand(-500, 500);
    const currentInterval = rand(100, 300);
    this._recordAction('timingJitter');
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 9: التعبيرات والإيماءات
  // ════════════════════════════════════════════════════════════════════════════
  _startExpressionLoops() {
    // رقص — أكثر تكراراً
    this._addTimer(() => {
      if (!this._shouldAct('ex_dance')) return;
      this._doDance();
    }, rand(15000, 35000));

    // قفزة فرح
    this._addTimer(() => {
      if (!this._shouldAct('ex_jumpJoy')) return;
      if (chance(20)) {
        this.bot.setControlState('jump', true);
        this._addTimeout(() => this.bot.setControlState('jump', false), 300);
        this._addTimeout(() => {
          if (this.bot.entity?.onGround) {
            this.bot.setControlState('jump', true);
            this._addTimeout(() => this.bot.setControlState('jump', false), 300);
          }
        }, 500);
      }
    }, rand(10000, 25000));

    // الدوران حول لاعب
    this.bot.on('playerJoined', (player) => {
      if (!this._shouldAct('ex_circlePlayer')) return;
      if (player.username !== this.bot.username && chance(this._personality.friendliness / 4)) {
        this._circlePlayer(player);
      }
    });

    // نظرة عشوائية سريعة
    this._addTimer(() => {
      if (!this._active || !this.bot?.entity) return;
      if (chance(30)) {
        const yaw = Math.random() * Math.PI * 2;
        const pitch = (Math.random() - 0.5) * 0.8;
        this.bot.look(yaw, pitch, false);
      }
    }, rand(3000, 8000));
  }

  async _doDance() {
    try {
      if (!this.bot?.entity) return;
      this._recordAction('dance');
      const dances = 5;
      for (let i = 0; i < dances; i++) {
        this.bot.setControlState('jump', true);
        await sleep(200);
        this.bot.setControlState('jump', false);
        await sleep(200);
        this.bot.look(Math.random() * Math.PI * 2, 0, false);
        await sleep(rand(200, 400));
      }
    } catch(_) {}
  }

  async _circlePlayer(player) {
    try {
      if (!player.entity || !this.bot?.entity) return;
      this._recordAction('circlePlayer');
      const center = player.entity.position;
      const radius = 3;
      const steps = 12;
      this.bot.setControlState('forward', true);
      for (let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const targetX = center.x + Math.cos(angle) * radius;
        const targetZ = center.z + Math.sin(angle) * radius;
        const yaw = Math.atan2(targetZ - this.bot.entity.position.z, targetX - this.bot.entity.position.x);
        this.bot.look(yaw, 0, false);
        await sleep(rand(200, 400));
      }
      this.bot.setControlState('forward', false);
    } catch(_) {}
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  فئة 10: الملاحة
  // ════════════════════════════════════════════════════════════════════════════

  // ════════════════════════════════════════════════════════════════════════════
  //  API للحصول على الحالة
  // ════════════════════════════════════════════════════════════════════════════
  getStatus() {
    return {
      active: this._active,
      personality: this._personality,
      state: { ...this._state },
      lastAction: this._lastAction,
      activeFeatures: this.getActiveFeatures().length,
      totalFeatures: Object.keys(this.features).length,
      config: {
        intensity: this.config.behaviorIntensity,
        chat: this.config.chatEnabled,
        movement: this.config.movementEnabled,
        social: this.config.socialEnabled,
        antiDetection: this.config.antiDetectionEnabled,
      }
    };
  }

  destroy() {
    this._active = false;
    if (this._afkTimer) { clearTimeout(this._afkTimer); this._afkTimer = null; }
    this._timers.forEach(t => { try { if (t.clearInterval) t.clearInterval(); else clearInterval(t); clearTimeout(t); } catch(_){} });
    this._timers = [];
    this.removeAllListeners();
  }
}

module.exports = { HumanBehavior, HUMAN_FEATURES, CHAT_MESSAGES };
