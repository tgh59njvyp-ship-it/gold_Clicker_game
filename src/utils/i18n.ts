export type Language = 'ja' | 'en';

export interface TranslationDictionary {
  // Navigation
  tabCore: string;
  tabUpgrades: string;
  tabSkills: string;
  tabAscension: string;
  tabBadges: string;

  // Upgrades
  categoryAll: string;
  categoryTapPower: string;
  categoryGenerators: string;
  buyBtn: string;
  eachLabel: string;
  totalLabel: string;
  levelLabel: string;

  // Skills
  skillsTitle: string;
  skillsSubtitle: string;
  unlockCost: string;
  durationLabel: string;
  cooldownLabel: string;
  unlockBtn: string;
  activateBtn: string;
  activeBtn: string;

  // Ascension
  ascensionTitle: string;
  ascensionSubtitle: string;
  essenceHeld: string;
  essencePending: string;
  supernovaBtn: string;
  minEnergyRequired: string;
  confirmSupernovaTitle: string;
  confirmSupernovaDesc: string;
  confirmSupernovaBtn: string;
  cancelBtn: string;
  perksTitle: string;
  costEssence: string;
  maxLevel: string;

  // Achievements / Badges
  totalTaps: string;
  maxCombo: string;
  anomalies: string;
  timePlayed: string;
  milestoneTitle: string;
  claimed: string;
  claim: string;

  // Header & Overlay
  tapInstruction: string;
  anomalyTitle: string;
  catchAnomaly: string;

  // Modals & Misc
  themeModalTitle: string;
  statsModalTitle: string;
  lifetimeEnergy: string;
  celestialEssence: string;
  supernovaResets: string;
  archiveMgmt: string;
  exportCode: string;
  copied: string;
  importBtn: string;
  purgeData: string;
  welcomeBack: string;
  offlineDesc: string;
  collectEarnings: string;
  close: string;
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  ja: {
    tabCore: 'コア',
    tabUpgrades: '強化',
    tabSkills: 'スキル',
    tabAscension: '転生',
    tabBadges: '実績',

    categoryAll: 'すべて',
    categoryTapPower: 'タップ力',
    categoryGenerators: '自動発電機',
    buyBtn: '購入',
    eachLabel: '単体',
    totalLabel: '合計',
    levelLabel: 'Lv.',

    skillsTitle: 'クォンタムスキル',
    skillsSubtitle: '強力な宇宙のアビリティを発動して爆発的なエネルギーを獲得します。',
    unlockCost: '解放コスト',
    durationLabel: '効果時間',
    cooldownLabel: 'クールダウン',
    unlockBtn: 'スキル解放',
    activateBtn: '発動',
    activeBtn: '発動中',

    ascensionTitle: 'スーパーノヴァ転生',
    ascensionSubtitle: '全エネルギーと強化をリセットし、永久ステータス倍率を与える「Celestial Essence」を獲得します。',
    essenceHeld: '所持エッセンス',
    essencePending: '獲得予定',
    supernovaBtn: 'スーパーノヴァ発動',
    minEnergyRequired: '転生には100,000エネルギー以上が必要です',
    confirmSupernovaTitle: '転生を実行しますか？',
    confirmSupernovaDesc: '現在のエネルギーと通常の強化がリセットされますが、Celestial Essenceを獲得して永久に強化されます。',
    confirmSupernovaBtn: '転生を実行',
    cancelBtn: 'キャンセル',
    perksTitle: '転生パーク',
    costEssence: 'コスト: ',
    maxLevel: 'MAX LV',

    totalTaps: '総タップ数',
    maxCombo: '最大コンボ',
    anomalies: 'アノマリー捕獲',
    timePlayed: 'プレイ時間',
    milestoneTitle: '実績マイルストーン',
    claimed: '受取済',
    claim: '受取',

    tapInstruction: 'コアをタップしてエネルギーを抽出',
    anomalyTitle: '黄金の宇宙アノマリー発見！',
    catchAnomaly: 'タップして吸収！',

    themeModalTitle: '宇宙パレット設定',
    statsModalTitle: 'テレメトリー＆アーカイブ',
    lifetimeEnergy: '累計エネルギー',
    celestialEssence: '所持エッセンス',
    supernovaResets: '転生回数',
    archiveMgmt: 'セーブデータ管理',
    exportCode: 'コード出力',
    copied: 'コピー完了！',
    importBtn: '読込',
    purgeData: 'データ初期化',
    welcomeBack: 'お帰りなさい！',
    offlineDesc: '離れていた間に自動発電機がエネルギーを生成しました：',
    collectEarnings: 'エネルギーを受け取る',
    close: '閉じる',
  },
  en: {
    tabCore: 'Core',
    tabUpgrades: 'Upgrades',
    tabSkills: 'Skills',
    tabAscension: 'Ascension',
    tabBadges: 'Badges',

    categoryAll: 'All',
    categoryTapPower: 'Tap Power',
    categoryGenerators: 'Generators',
    buyBtn: 'Buy',
    eachLabel: 'each',
    totalLabel: 'Total',
    levelLabel: 'Lv.',

    skillsTitle: 'Quantum Core Skills',
    skillsSubtitle: 'Trigger cosmic abilities for massive yield spikes.',
    unlockCost: 'Unlock Cost',
    durationLabel: 'Duration',
    cooldownLabel: 'Cooldown',
    unlockBtn: 'Unlock Skill',
    activateBtn: 'Activate',
    activeBtn: 'Active',

    ascensionTitle: 'Supernova Ascension',
    ascensionSubtitle: 'Collapse your core energy grid to earn Celestial Essence for permanent multipliers.',
    essenceHeld: 'Essence Held',
    essencePending: 'Pending Gain',
    supernovaBtn: 'Trigger Supernova',
    minEnergyRequired: 'Requires 100,000 Total Energy to Ascend',
    confirmSupernovaTitle: 'Trigger Supernova Ascension?',
    confirmSupernovaDesc: 'All current Energy and standard Upgrades will reset, but you will gain Celestial Essence for permanent boosts.',
    confirmSupernovaBtn: 'Initiate Supernova',
    cancelBtn: 'Cancel',
    perksTitle: 'Ascension Perks',
    costEssence: 'Cost: ',
    maxLevel: 'MAX LV',

    totalTaps: 'Total Taps',
    maxCombo: 'Max Combo',
    anomalies: 'Anomalies',
    timePlayed: 'Play Time',
    milestoneTitle: 'Milestone Badges',
    claimed: 'Claimed',
    claim: 'Claim',

    tapInstruction: 'TAP THE CORE TO EXTRACT ENERGY',
    anomalyTitle: 'GOLDEN CELESTIAL ANOMALY DETECTED!',
    catchAnomaly: 'TAP TO HARVEST!',

    themeModalTitle: 'Cosmic Palette',
    statsModalTitle: 'Telemetry & Archive',
    lifetimeEnergy: 'Lifetime Energy',
    celestialEssence: 'Celestial Essence',
    supernovaResets: 'Supernova Resets',
    archiveMgmt: 'Archive Management',
    exportCode: 'Export Code',
    copied: 'Copied!',
    importBtn: 'Import',
    purgeData: 'Purge Save Data',
    welcomeBack: 'Welcome Back!',
    offlineDesc: 'While away, your core generators yielded:',
    collectEarnings: 'Collect Earnings',
    close: 'Close',
  },
};

export interface ItemTranslation {
  name: string;
  description: string;
}

export const ITEM_TRANSLATIONS: Record<Language, Record<string, ItemTranslation>> = {
  ja: {
    click_impulse: {
      name: 'キネティック・インパルス',
      description: 'タップごとの獲得エネルギーを +1 増幅します。',
    },
    click_resonance: {
      name: '共振周波数コンデンサ',
      description: 'タップ時の衝撃出力を +5 増加させます。',
    },
    click_overcharge: {
      name: 'フラックス・オーバーチャージ',
      description: 'コアへの高電圧パルスでタップ効率を +25 増幅します。',
    },
    click_quantum_touch: {
      name: 'クォンタム・タッチ',
      description: '量子干渉を起こしタップ出力を +150 大幅強化します。',
    },
    click_singularity_tap: {
      name: 'シンギュラリティ・タップ',
      description: '重力波をタップに集中させ +1,200 エネルギーを凝縮生成。',
    },
    click_dark_matter_strike: {
      name: 'ダークマター・ストライク',
      description: '暗黒物質の超高密度粒子をタップに融合（+10,000 エネルギー）。',
    },
    click_subspace_impact: {
      name: 'サブスペース・インパクト',
      description: '亜空間ポケットを引き裂き衝撃波を爆発生成（+85,000 エネルギー）。',
    },
    click_hyperdrive_punch: {
      name: 'ハイパードライブ・パンチ',
      description: '光速領域まで加速したタップ衝撃を与える（+750,000 エネルギー）。',
    },
    click_astral_hammer: {
      name: 'アストラル・ハンマー',
      description: '天体の波動エネルギーをコアへ直接打ち込む（+650万 エネルギー）。',
    },
    click_temporal_fist: {
      name: 'テンポラル・フィスト',
      description: '時間軸のエネルギーを指先に凝縮（+5,500万 エネルギー）。',
    },
    click_void_shatter: {
      name: 'ヴォイド・シャッター',
      description: '時空の虚無を破砕して強大な力を解放（+4.8億 エネルギー）。',
    },
    click_big_bang_tap: {
      name: 'ビッグバン・タップ',
      description: 'マイクロ・ビッグバンを再現した超絶タップ（+40億 エネルギー）。',
    },
    click_multiverse_strike: {
      name: 'マルチバース・ストライク',
      description: '並行世界の運動エネルギーを収束発動（+350億 エネルギー）。',
    },
    click_omnipotence_finger: {
      name: '全知全能の指',
      description: '神のごとき絶対的パワーでコアに触れる（+3,000億 エネルギー）。',
    },
    click_infinity_point: {
      name: 'インフィニティ・ポイント',
      description: 'タップエネルギーの限界数学点に到達（+2.5兆 エネルギー）。',
    },
    gen_pulse_beacon: {
      name: 'パルスビーコン',
      description: '自動で周期的な波動エネルギーを毎秒放射します。',
    },
    gen_flux_collector: {
      name: 'フラックス・コレクター',
      description: '周囲の宇宙塵から連続して自動エネルギーを回収。',
    },
    gen_resonance_drone: {
      name: '共鳴ドローン',
      description: 'コア周辺を周回し常時エネルギーを自動生成する無人機。',
    },
    gen_quantum_harvester: {
      name: 'クォンタム・ハーベスター',
      description: '量子ゆらぎから直接膨大なエネルギーを連続抽出。',
    },
    gen_dyson_array: {
      name: 'ダイソン・スウォーム・リング',
      description: 'コア大気熱を直接吸い上げて高出力自動発電。',
    },
    gen_singularity_engine: {
      name: 'シンギュラリティ・エンジン',
      description: '人工マイクロブラックホールを生成し天文的パワーを発電。',
    },
    gen_cosmos_matrix: {
      name: 'コスモス・マトリックス',
      description: '多次元領域から無限の宇宙エネルギーを自動合成。',
    },
    gen_dark_energy_pump: {
      name: '暗黒エネルギーポンプ',
      description: '宇宙の真空領域から未知のダークエネルギーを汲み上げる。',
    },
    gen_stellar_forge: {
      name: 'ステラ・フォージ（恒星炉）',
      description: '人工の超小型恒星を点火し、核融合パワーを自動回収。',
    },
    gen_warp_gate_array: {
      name: 'ワープゲート・アレイ',
      description: '遥か彼方のクエーサーからワームホール経由で直接送電。',
    },
    gen_galactic_harvester: {
      name: '銀河ハーベスター',
      description: '銀河系の一画を覆い包み、星々全体のパワーを吸収。',
    },
    gen_dimension_collider: {
      name: '次元融合リアクター',
      description: '並行世界同士を衝突させて根源的エネルギーを爆発生成。',
    },
    gen_time_dilator: {
      name: '時間増幅クロノメーター',
      description: '局所的な時間の流れを1000倍に加速し放置効率を飛躍増幅。',
    },
    gen_supercluster_siphon: {
      name: '超銀河団サイフォン',
      description: '宇宙の大規模構造フィラメントから重力パワーを大出力吸引。',
    },
    gen_multiverse_core: {
      name: '多次元クォンタムコア',
      description: '全タイムラインのエネルギー流を一本のコアに束ねて発電。',
    },
    gen_cosmic_string_resonator: {
      name: '宇宙弦レゾネーター',
      description: '時空の基礎をなす「宇宙弦」を共振させて無限出力を叩き出す。',
    },
    gen_reality_transcendence: {
      name: '現実超越ジェネレーター',
      description: '物理法則を超越させ、精神と思考をそのままエネルギーに変換。',
    },
    gen_omega_creator: {
      name: 'オメガ・クリエイター',
      description: '無から有を生み出し続ける、宇宙究極の無限生成エンジン。',
    },

    skill_overdrive: {
      name: 'オーバードライブ',
      description: '10秒間、タップエネルギーを5倍にブーストしコアを暴走させます。',
    },
    skill_timewarp: {
      name: 'クロノス・ワープ',
      description: '瞬時に30秒分に相当する自動生成エネルギーを獲得します。',
    },
    skill_novaburst: {
      name: 'ノヴァ・フレンジー',
      description: 'コンボを即座にMAXにし、15秒間自動生成速度を2倍にします。',
    },
    skill_quantum_surge: {
      name: 'クォンタム・カタリスト',
      description: '12秒間、全タップが確定クリティカル（ダメージ3倍）になります。',
    },

    perk_core_ignition: {
      name: '原初のコア創生',
      description: 'ランクごとにすべての基礎エネルギー産出量が +25% 増加。',
    },
    perk_star_knowledge: {
      name: '星の理（マスター）',
      description: 'ランクごとにすべての自動エネルギー生成量が +50% 増加。',
    },
    perk_kinetic_efficiency: {
      name: 'キネティック共鳴',
      description: 'ランクごとにタップパワーが +40% 増加。',
    },
    perk_essence_affinity: {
      name: '星屑の導き',
      description: 'ランクごとにスーパーノヴァ転生時に得られる星屑のエッセンスが +20% 増加。',
    },
    perk_crit_affinity: {
      name: 'クリティカル・オーバーチャージ',
      description: 'ランクごとにクリティカル率 +5%、クリティカル倍率 +50%。',
    },
    perk_heat_retention: {
      name: '熱量保持シールド',
      description: 'コンボ減衰速度を 20% 軽減し、コンボ最大倍率の上限を拡張。',
    },
    perk_quantum_leap: {
      name: 'クロノ・アクセラレーション',
      description: 'ランクごとにすべてのスキルのクールダウン時間を 10% 短縮。',
    },
    perk_anomaly_magnet: {
      name: 'アノマリー・ビーコン',
      description: '黄金のアノマリー出現率が50%アップ＆報酬が2倍。',
    },
    perk_overlord_singularity: {
      name: 'コズミック・オーバーロード',
      description: 'ランクごとにタップ・自動生成を含む全てのエネルギー産出量が2倍に倍増。',
    },

    ach_first_tap: {
      name: 'ファースト・タッチ',
      description: 'コアを 1 回タップする。',
    },
    ach_clicks_100: {
      name: 'リズム・エンジン',
      description: 'コアを 100 回タップする。',
    },
    ach_clicks_1000: {
      name: 'タップ・マエストロ',
      description: 'コアを 1,000 回タップする。',
    },
    ach_energy_1k: {
      name: 'エネルギーの火花',
      description: '累計 1,000 エネルギーを獲得する。',
    },
    ach_energy_1m: {
      name: '宇宙のエネルギー庫',
      description: '累計 1,000,000 エネルギーを獲得する。',
    },
    ach_combo_20: {
      name: 'オーバートップ・ヒート',
      description: 'コンボ 20 倍を達成する。',
    },
    ach_ascension_1: {
      name: 'スーパーノヴァの転生',
      description: '初めてスーパーノヴァ転生を実行する。',
    },
  },
  en: {
    click_impulse: {
      name: 'Kinetic Impulse',
      description: 'Increases Energy per tap by +1.',
    },
    click_resonance: {
      name: 'Resonant Frequency',
      description: 'Amplifies tap impact by +5 Energy.',
    },
    click_overcharge: {
      name: 'Flux Overcharge',
      description: 'Enhances tap energy output by +25 Energy.',
    },
    click_quantum_touch: {
      name: 'Quantum Touch',
      description: 'Massively boosts tap yield by +150 Energy.',
    },
    click_singularity_tap: {
      name: 'Singularity Tap',
      description: 'Concentrates gravimetric force into taps (+1,200 Energy).',
    },
    click_dark_matter_strike: {
      name: 'Dark Matter Strike',
      description: 'Infuses taps with dense dark matter particles (+10,000 Energy).',
    },
    click_subspace_impact: {
      name: 'Subspace Impact',
      description: 'Rips open subspace pockets on each tap (+85,000 Energy).',
    },
    click_hyperdrive_punch: {
      name: 'Hyperdrive Punch',
      description: 'Accelerates tap impact to light speed (+750,000 Energy).',
    },
    click_astral_hammer: {
      name: 'Astral Hammer',
      description: 'Smashes celestial waves directly into the core (+6.5M Energy).',
    },
    click_temporal_fist: {
      name: 'Temporal Fist',
      description: 'Condenses timeline energy into every single touch (+55M Energy).',
    },
    click_void_shatter: {
      name: 'Void Shatter',
      description: 'Shatters space-time void to release tremendous force (+480M Energy).',
    },
    click_big_bang_tap: {
      name: 'Big Bang Tap',
      description: 'Simulates micro Big Bang explosions upon tap (+4B Energy).',
    },
    click_multiverse_strike: {
      name: 'Multiverse Strike',
      description: 'Summons kinetic force from parallel realities (+35B Energy).',
    },
    click_omnipotence_finger: {
      name: 'Omnipotence Touch',
      description: 'Touches the core with God-like cosmic absolute power (+300B Energy).',
    },
    click_infinity_point: {
      name: 'Infinity Point',
      description: 'Reaches the ultimate mathematical limit of tap energy (+2.5T Energy).',
    },
    gen_pulse_beacon: {
      name: 'Pulse Beacon',
      description: 'Emits gentle automated energy waves continuously.',
    },
    gen_flux_collector: {
      name: 'Flux Collector',
      description: 'Gathers ambient stardust energy continuously.',
    },
    gen_resonance_drone: {
      name: 'Resonance Drone',
      description: 'Autonomous drones orbiting the core.',
    },
    gen_quantum_harvester: {
      name: 'Quantum Harvester',
      description: 'Extracts energy directly from quantum fluctuations.',
    },
    gen_dyson_array: {
      name: 'Dyson Swarm Ring',
      description: 'Siphons raw heat energy from the core atmosphere.',
    },
    gen_singularity_engine: {
      name: 'Singularity Engine',
      description: 'Creates mini black holes to generate astronomical power.',
    },
    gen_cosmos_matrix: {
      name: 'Cosmos Matrix',
      description: 'Synthesizes cosmic energy across dimensions.',
    },
    gen_dark_energy_pump: {
      name: 'Dark Energy Pump',
      description: 'Pumps dark energy directly out of the cosmic vacuum.',
    },
    gen_stellar_forge: {
      name: 'Stellar Forge',
      description: 'Ignites artificial miniature stars to harvest nuclear fusion.',
    },
    gen_warp_gate_array: {
      name: 'Warp Gate Array',
      description: 'Transports energy from distant quasars through wormholes.',
    },
    gen_galactic_harvester: {
      name: 'Galactic Harvester',
      description: 'Encloses entire galactic arms to harvest star clusters.',
    },
    gen_dimension_collider: {
      name: 'Dimension Fusion Collider',
      description: 'Collides parallel universes to extract primal origin power.',
    },
    gen_time_dilator: {
      name: 'Chrono Dilator',
      description: 'Accelerates localized time by 1,000x to multiply passive yield.',
    },
    gen_supercluster_siphon: {
      name: 'Supercluster Siphon',
      description: 'Absorbs gravitational energy from massive cosmic filaments.',
    },
    gen_multiverse_core: {
      name: 'Multiverse Quantum Core',
      description: 'Powers the core using energy currents from all existing timelines.',
    },
    gen_cosmic_string_resonator: {
      name: 'Cosmic String Resonator',
      description: 'Vibrates fundamental spacetime strings for near-infinite output.',
    },
    gen_reality_transcendence: {
      name: 'Reality Transcendence Matrix',
      description: 'Transcends physical laws to convert pure thoughts into energy.',
    },
    gen_omega_creator: {
      name: 'Omega Eternal Creator',
      description: 'The ultimate cosmic engine generating endless infinite creation.',
    },

    skill_overdrive: {
      name: 'Overdrive Surge',
      description: 'Multiplies all Tap Energy by 5x and triggers wild core visuals for 10s.',
    },
    skill_timewarp: {
      name: 'Chronos Warp',
      description: 'Instantly grants 30 seconds worth of total Passive Energy production.',
    },
    skill_novaburst: {
      name: 'Nova Frenzy',
      description: 'Fills Combo Heat meter to MAX instantly and doubles Passive production for 15s.',
    },
    skill_quantum_surge: {
      name: 'Quantum Catalyst',
      description: 'Guarantees Critical Hits on every tap with 3x Critical Damage for 12s.',
    },

    perk_core_ignition: {
      name: 'Core Genesis',
      description: 'Increases all base energy output by +25% per rank.',
    },
    perk_star_knowledge: {
      name: 'Celestial Mastery',
      description: 'Increases all Passive Energy generation by +50% per rank.',
    },
    perk_kinetic_efficiency: {
      name: 'Kinetic Resonance',
      description: 'Increases Tap Power by +40% per rank.',
    },
    perk_essence_affinity: {
      name: 'Starlight Essence',
      description: 'Increases Stardust Essence gained on Supernova Ascension by +20% per rank.',
    },
    perk_crit_affinity: {
      name: 'Critical Overcharge',
      description: 'Increases Critical Hit chance by +5% and Crit Multiplier by +50% per rank.',
    },
    perk_heat_retention: {
      name: 'Thermal Retention',
      description: 'Reduces Combo decay speed by 20% and increases max Combo Multiplier limit.',
    },
    perk_quantum_leap: {
      name: 'Chrono Acceleration',
      description: 'Reduces all Skill cooldowns by 10% per rank.',
    },
    perk_anomaly_magnet: {
      name: 'Cosmic Anomaly Beacon',
      description: 'Spawns Golden Anomaly events 50% more frequently with double rewards.',
    },
    perk_overlord_singularity: {
      name: 'Cosmic Overlord',
      description: 'Multiplies ALL Energy output (Tap & Passive) by 2x per rank.',
    },

    ach_first_tap: {
      name: 'Kinetic Awakening',
      description: 'Tap the Core 1 time.',
    },
    ach_clicks_100: {
      name: 'Rhythm Engine',
      description: 'Tap the Core 100 times.',
    },
    ach_clicks_1000: {
      name: 'Tap Maestro',
      description: 'Tap the Core 1,000 times.',
    },
    ach_energy_1k: {
      name: 'Energy Spark',
      description: 'Earn a total of 1,000 Energy.',
    },
    ach_energy_1m: {
      name: 'Celestial Reservoir',
      description: 'Earn a total of 1,000,000 Energy.',
    },
    ach_combo_20: {
      name: 'Thermal Overflow',
      description: 'Reach a 20x Combo Streak.',
    },
    ach_ascension_1: {
      name: 'Supernova Rebirth',
      description: 'Perform your first Ascension Supernova.',
    },
  },
};

export function getItemText(id: string, lang: Language, fallbackName: string, fallbackDesc: string): ItemTranslation {
  const dict = ITEM_TRANSLATIONS[lang];
  if (dict && dict[id]) {
    return dict[id];
  }
  return { name: fallbackName, description: fallbackDesc };
}
