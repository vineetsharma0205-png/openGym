// Plan B Hybrid data: Timeline milestones, daily checklist items, and 100% vegetarian
// (zero-egg) hostel mess presets ported from the standalone openNutrition app.
// Completely separate from openGym's workout/routine database schema.

export const PLAN_B_START = '2027-01-04'
export const PLAN_B_CUT_END = '2027-05-09'
export const PLAN_B_START_W = 103
export const PLAN_B_TARGET_W = 89

export const MEAL_SLOTS = ['breakfast', 'lunch', 'snacks', 'dinner']
export const MEAL_LABEL = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Snacks',
  dinner: 'Dinner',
}

export const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const DEFAULT_TARGETS = Object.freeze({
  kcal: 2200,
  protein: 175,
  carbs: 230,
  fat: 65,
  waterL: 3.5,
  stepsGoal: 9000,
  usePhaseTargets: true,
})

// Exact Plan B curve (Jan 4 -> May 9 cut + Week 8 Diet Break + 4-week Reverse Diet)
export const PLAN_B_CURVE = [
  { d: '2026-12-27', w: 103.0 },
  { d: '2027-01-04', w: 103.0 },
  { d: '2027-01-10', w: 101.5 },
  { d: '2027-01-31', w: 99.2 },
  { d: '2027-02-21', w: 96.9 },
  { d: '2027-02-28', w: 96.9 }, // Week 8 diet break (net fat flat)
  { d: '2027-03-07', w: 96.1 },
  { d: '2027-04-04', w: 93.0 },
  { d: '2027-04-25', w: 90.7 },
  { d: '2027-05-02', w: 89.9 },
  { d: '2027-05-09', w: 89.1 },
  { d: '2027-06-06', w: 89.5 },
]

export const PLAN_B_PHASES = [
  {
    id: 'p0',
    title: 'Phase 0 · Prime Week',
    badge: 'Dec 26 – Jan 3',
    start: '2026-12-26',
    end: '2027-01-03',
    targetW: '~103.0 kg',
    kcalRange: '2,700–2,850',
    targets: { kcal: 2750, protein: 175, carbs: 320, fat: 75, waterL: 3.5, stepsGoal: 8000 },
    cardio: 'Optional easy walks',
    kind: 'normal',
    milestones: [
      { id: 'm-p0-bw', cat: 'Weight', text: 'Enter Jan 4 at ~103 kg (do not overeat New Year week)' },
      { id: 'm-p0-veg', cat: 'Nutrition', text: 'Practice vegetarian (zero-egg) mess portions & Soy Isolate' },
      { id: 'm-p0-brace', cat: 'Mobility', text: 'Test starting weights & learn open-hand elbow brace cue' },
    ],
  },
  {
    id: 'p1',
    title: 'Weeks 1–4 · Foundation & Momentum',
    badge: 'Jan 4 – Jan 31',
    start: '2027-01-04',
    end: '2027-01-31',
    targetW: '103 → ~99.2 kg',
    kcalRange: '2,200–2,250',
    targets: { kcal: 2225, protein: 175, carbs: 235, fat: 62, waterL: 3.5, stepsGoal: 9000 },
    cardio: '15–20 min L12–20 @ 4.5 km/h',
    kind: 'normal',
    milestones: [
      { id: 'm-p1-pull', cat: 'Strength', text: 'Pull-ups: 5 → 8–10 strict reps (EMOM 8×2 → 10×2)' },
      { id: 'm-p1-hang', cat: 'Mobility', text: 'Dead / Active / Depressed hangs approaching 30s each' },
      { id: 'm-p1-row', cat: 'Strength', text: 'Inverted Rows (neutral spine): Lv2–3 clean chest-to-bar' },
      { id: 'm-p1-lsit', cat: 'Skill', text: 'L-Sit: foot-assisted tuck + crisp support shrugs' },
      { id: 'm-p1-ext', cat: 'Mobility', text: 'Shoulder extension stick hold 30s (2–3×/wk)' },
      { id: 'm-p1-hip', cat: 'Mobility', text: 'Rack-assisted Cossack squats + gentle frog rocks + box Reverse Nordic' },
    ],
  },
  {
    id: 'p2',
    title: 'Weeks 5–7 · First Strength Surge',
    badge: 'Feb 1 – Feb 21',
    start: '2027-02-01',
    end: '2027-02-21',
    targetW: '~99.2 → ~96.9 kg',
    kcalRange: '2,200–2,250',
    targets: { kcal: 2200, protein: 178, carbs: 230, fat: 60, waterL: 3.5, stepsGoal: 9500 },
    cardio: '15–20 min L20 @ 4.5 km/h',
    kind: 'normal',
    milestones: [
      { id: 'm-p2-pull', cat: 'Strength', text: 'Pull-ups: 10–12 strict reps (EMOM moving to 8×3)' },
      { id: 'm-p2-lsit', cat: 'Skill', text: 'Clean bar tuck L-sit hold for 15 seconds' },
      { id: 'm-p2-elbow', cat: 'Skill', text: 'Steady frog/crow lean-ins + elbow brace overcoming isometrics' },
      { id: 'm-p2-sh', cat: 'Mobility', text: 'Shoulder extension stick pull hold 45–60s' },
      { id: 'm-p2-coss', cat: 'Mobility', text: 'Smoother low Cossack transitions + deeper frog pose range' },
    ],
  },
  {
    id: 'p3',
    title: 'Week 8 · Layne Norton Diet Break',
    badge: 'Feb 22 – Feb 28',
    start: '2027-02-22',
    end: '2027-02-28',
    targetW: '~97.5–98 kg* (water)',
    kcalRange: '2,700–2,800',
    targets: { kcal: 2750, protein: 175, carbs: 340, fat: 68, waterL: 3.5, stepsGoal: 9500 },
    cardio: 'Keep 15–20 min L20 @ 4.5 km/h',
    kind: 'break',
    milestones: [
      { id: 'm-p3-carb', cat: 'Nutrition', text: 'Eat +500 kcal mostly from carbs (chapathi, rice, fruit)' },
      { id: 'm-p3-rec', cat: 'Recovery', text: 'Normal +0.5–1 kg glycogen/water bounce; reset hunger & sleep' },
      { id: 'm-p3-pr', cat: 'Strength', text: 'Enjoy fueled PRs or take a light joint deload if beat up' },
    ],
  },
  {
    id: 'p4',
    title: 'Weeks 9–13 · Mid-Cut Drive',
    badge: 'Mar 1 – Apr 4',
    start: '2027-03-01',
    end: '2027-04-04',
    targetW: '~96.1 → ~93.0 kg',
    kcalRange: '2,100–2,200',
    targets: { kcal: 2150, protein: 180, carbs: 215, fat: 60, waterL: 4.0, stepsGoal: 9500 },
    cardio: '18–20 min L20 @ 4.5 km/h',
    kind: 'normal',
    milestones: [
      { id: 'm-p4-pull', cat: 'Strength', text: 'Pull-ups: 12–15 strict reps (EMOM 10×3) + Lv5–6 Inverted Rows' },
      { id: 'm-p4-lsit', cat: 'Skill', text: '1-leg / full bar L-sit progression' },
      { id: 'm-p4-el', cat: 'Skill', text: 'Bench elbow lever hold 5–10 seconds' },
      { id: 'm-p4-hip', cat: 'Mobility', text: 'Unassisted flat-heel Cossacks + comfortable low frog hold' },
      { id: 'm-p4-core', cat: 'Strength', text: 'Rock-steady one-arm plank 25–30s per side' },
      { id: 'm-p4-gm', cat: 'Mobility', text: 'Deep Good Morning Var. B hamstring stretch (vertical shins)' },
    ],
  },
  {
    id: 'p5',
    title: 'Weeks 14–18 · Final Push (<90 kg)',
    badge: 'Apr 5 – May 9',
    start: '2027-04-05',
    end: '2027-05-09',
    targetW: '~90.7 → ~89.1 kg',
    kcalRange: '2,000–2,100',
    targets: { kcal: 2050, protein: 182, carbs: 195, fat: 58, waterL: 4.0, stepsGoal: 10000 },
    cardio: '20 min L20 @ 4.5 km/h',
    kind: 'normal',
    milestones: [
      { id: 'm-p5-bw', cat: 'Weight', text: 'Cross <90 kg (Wk 17 ~May 2) & settle ~89 kg (May 9)' },
      { id: 'm-p5-pull', cat: 'Strength', text: '15–20 clean pull-ups + Lv5–7 Inverted Rows + weighted dips' },
      { id: 'm-p5-lsit', cat: 'Skill', text: 'Clean 10–20s L-sit hold' },
      { id: 'm-p5-el', cat: 'Skill', text: 'Floor elbow lever balance hold' },
      { id: 'm-p5-mob', cat: 'Mobility', text: 'Stronger ankle dorsiflexion (toes-elevated), pike, hips & shoulders' },
    ],
  },
  {
    id: 'p6',
    title: 'Post-Cut · Reverse Diet',
    badge: 'May 10 – Jun 6',
    start: '2027-05-10',
    end: '2027-06-06',
    targetW: '~89–90 kg (stabilize)',
    kcalRange: '2,250 → 2,650',
    targets: { kcal: 2450, protein: 175, carbs: 280, fat: 68, waterL: 3.5, stepsGoal: 9000 },
    cardio: 'Optional 10–15 min incline walk',
    kind: 'reverse',
    milestones: [
      { id: 'm-p6-w1', cat: 'Nutrition', text: 'May 10–23: step up to 2,250–2,350 kcal (+carbs, keep protein high)' },
      { id: 'm-p6-w2', cat: 'Nutrition', text: 'May 24–Jun 6: step up to 2,500–2,650 kcal until weight flattens' },
      { id: 'm-p6-skill', cat: 'Skill', text: 'Redirect surplus energy into weighted pulls & middle-split Stage 2–3' },
    ],
  },
]

export const DAILY_CHECKLIST_ITEMS = [
  { id: 'weigh', label: 'Morning weigh-in', sub: 'Fasted after washroom (auto-checks if logged in openGym)', auto: 'weigh' },
  { id: 'protein', label: 'Protein target hit', sub: 'Auto-checks at ≥95% of daily target in Nutrition', auto: 'protein' },
  { id: 'kcal', label: 'Inside calorie window', sub: 'Auto-checks when logged between 60%–105% of target', auto: 'kcal' },
  { id: 'water', label: 'Water goal hit', sub: 'Auto-checks when logged water ≥ target (3.5–4 L)', auto: 'water' },
  { id: 'workout', label: 'Workout logged', sub: 'Auto-checks when a session is logged in openGym today', auto: 'workout' },
  { id: 'veg', label: '100% veg, zero eggs', sub: 'Skipped egg, vada, samosa, poori, Maggi & sweets', auto: null },
  { id: 'steps', label: 'Daily step floor hit', sub: '8,500–10,000+ steps (Layne Norton NEAT shield)', auto: 'steps' },
  { id: 'walk', label: '15–20 min incline walk', sub: 'Level 20 @ 4.5 km/h hands-free', auto: null },
  { id: 'mobility', label: '@cali.hoss mobility done', sub: 'Hangs, elbow brace, shoulder ext, Cossack/frog/ankle', auto: null },
]

export const STAPLE_FOODS = [
  { id: 'soy-1', name: 'Soy Protein Isolate (1 scoop, 30g)', meal: 'snacks', kcal: 115, protein: 26, carbs: 1, fat: 0.5 },
  { id: 'soy-1.5', name: 'Soy Protein Isolate (1.5 scoops)', meal: 'snacks', kcal: 173, protein: 39, carbs: 1.5, fat: 0.8 },
  { id: 'soya-chunks', name: 'Boiled Soya Chunks (50g dry, room/mess)', meal: 'dinner', kcal: 172, protein: 26, carbs: 16, fat: 0.3 },
  { id: 'paneer-100', name: 'Low-Fat / Regular Paneer (100g)', meal: 'lunch', kcal: 265, protein: 18, carbs: 3, fat: 20 },
  { id: 'sprouts', name: 'Sprouts (1.5 cups)', meal: 'breakfast', kcal: 140, protein: 11, carbs: 22, fat: 1 },
  { id: 'besan-chilla', name: 'Besan Chilla (2 pcs, light oil)', meal: 'breakfast', kcal: 240, protein: 12, carbs: 32, fat: 6.5 },
  { id: 'chapathi-2', name: 'Chapathi (2 pcs)', meal: 'lunch', kcal: 200, protein: 6, carbs: 36, fat: 4 },
  { id: 'rice-half', name: 'White Rice (1/2 cup cooked)', meal: 'lunch', kcal: 110, protein: 2, carbs: 24, fat: 0.5 },
  { id: 'sambar', name: 'Sambar / Dal (1 bowl)', meal: 'lunch', kcal: 120, protein: 6, carbs: 18, fat: 2.5 },
  { id: 'curd', name: 'Curd / Dahi (1 cup, 150g)', meal: 'lunch', kcal: 95, protein: 5, carbs: 7, fat: 5 },
  { id: 'curd-250', name: 'Curd / Dahi (250g bowl)', meal: 'dinner', kcal: 155, protein: 8.5, carbs: 11, fat: 8 },
  { id: 'buttermilk', name: 'Buttermilk / Majjiga (1 glass)', meal: 'dinner', kcal: 55, protein: 3, carbs: 6, fat: 2 },
  { id: 'salad', name: 'Veg Salad (1 bowl)', meal: 'lunch', kcal: 35, protein: 1.5, carbs: 7, fat: 0 },
  { id: 'banana', name: 'Banana (1 medium, never egg)', meal: 'breakfast', kcal: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: 'milk-200', name: 'Toned Milk (200 ml)', meal: 'breakfast', kcal: 120, protein: 6.5, carbs: 10, fat: 6 },
  { id: 'chana-30', name: 'Roasted Chana (30g)', meal: 'snacks', kcal: 110, protein: 7, carbs: 17, fat: 2 },
]

export const MESS_WEEK_PRESETS = {
  0: [
    { id: 'sun-dosa', name: 'Masala Dosa (1, light potato)', meal: 'breakfast', kcal: 310, protein: 6, carbs: 46, fat: 11 },
    { id: 'sun-chutney', name: 'Groundnut Chutney (1 tbsp)', meal: 'breakfast', kcal: 70, protein: 2.5, carbs: 3, fat: 5 },
    { id: 'sun-pappu', name: 'Gongura Pappu (1 bowl)', meal: 'lunch', kcal: 145, protein: 7.5, carbs: 20, fat: 3.5 },
    { id: 'sun-curry', name: 'Mess Curry (drained oil, 1 bowl)', meal: 'lunch', kcal: 165, protein: 6, carbs: 18, fat: 7 },
    { id: 'sun-poriyal', name: 'Potato Poriyal (1/2 cup)', meal: 'lunch', kcal: 115, protein: 2, carbs: 18, fat: 4 },
    { id: 'sun-biryani', name: 'Veg Paneer Biryani (1.5 cups + Raita)', meal: 'dinner', kcal: 480, protein: 18, carbs: 60, fat: 18 },
  ],
  1: [
    { id: 'mon-idli', name: 'Idli (3 pcs)', meal: 'breakfast', kcal: 210, protein: 6, carbs: 42, fat: 1.5 },
    { id: 'mon-palak', name: 'Palak Curry (1 bowl)', meal: 'lunch', kcal: 140, protein: 5, carbs: 12, fat: 7.5 },
    { id: 'mon-bhindi', name: 'Bhindi + Peanut Fry (small)', meal: 'lunch', kcal: 135, protein: 4, carbs: 11, fat: 8 },
    { id: 'mon-dosa', name: 'Plain Dosa (2 pcs)', meal: 'dinner', kcal: 270, protein: 6, carbs: 46, fat: 6.5 },
    { id: 'mon-tomrice', name: 'Tomato Rice (1/2 cup)', meal: 'dinner', kcal: 145, protein: 3, carbs: 26, fat: 3.5 },
    { id: 'mon-fruits', name: 'Seasonal Fruits (1 cup)', meal: 'dinner', kcal: 85, protein: 1, carbs: 21, fat: 0.3 },
  ],
  2: [
    { id: 'tue-uthapam', name: 'Onion Uthapam (1.5 pcs)', meal: 'breakfast', kcal: 265, protein: 7, carbs: 45, fat: 6 },
    { id: 'tue-makhani', name: 'Dal Makhani (drained oil, 1 bowl)', meal: 'lunch', kcal: 190, protein: 9, carbs: 22, fat: 7 },
    { id: 'tue-gobi', name: 'Gobi Mutter (1 bowl)', meal: 'lunch', kcal: 130, protein: 5, carbs: 14, fat: 5.5 },
    { id: 'tue-sundal', name: 'Boiled Sundal (1.5 cups)', meal: 'snacks', kcal: 240, protein: 13, carbs: 38, fat: 3.5 },
    { id: 'tue-soya', name: 'Double Soya Curry (1.5–2 bowls)', meal: 'dinner', kcal: 230, protein: 28, carbs: 14, fat: 6 },
    { id: 'tue-jeera', name: 'Jeera Fried Rice (1/2 cup)', meal: 'dinner', kcal: 150, protein: 3, carbs: 25, fat: 4 },
  ],
  3: [
    { id: 'wed-pesarattu', name: 'Pesarattu (2 pcs)', meal: 'breakfast', kcal: 260, protein: 12, carbs: 38, fat: 6 },
    { id: 'wed-tomdal', name: 'Tomato Dal (1 bowl)', meal: 'lunch', kcal: 150, protein: 8, carbs: 22, fat: 3.5 },
    { id: 'wed-poriyal', name: 'Mixed Veg Poriyal (1 cup)', meal: 'lunch', kcal: 110, protein: 3, carbs: 14, fat: 4.5 },
    { id: 'wed-paneer', name: 'Mutter Paneer (80g paneer)', meal: 'dinner', kcal: 290, protein: 16, carbs: 14, fat: 18 },
    { id: 'wed-pulao', name: 'Veg Pulao (1/2 cup)', meal: 'dinner', kcal: 155, protein: 3.5, carbs: 26, fat: 4 },
  ],
  4: [
    { id: 'thu-pongal', name: 'Pongal (1/2 small cup)', meal: 'breakfast', kcal: 185, protein: 4.5, carbs: 26, fat: 6.5 },
    { id: 'thu-fruits', name: 'Mixed Fruits (1 cup)', meal: 'breakfast', kcal: 85, protein: 1, carbs: 21, fat: 0.3 },
    { id: 'thu-chana', name: 'Double Chana Masala (1.5 bowls)', meal: 'lunch', kcal: 270, protein: 14, carbs: 38, fat: 7 },
    { id: 'thu-bitter', name: 'Bitter Gourd Fry (small)', meal: 'lunch', kcal: 95, protein: 2, carbs: 9, fat: 5.5 },
    { id: 'thu-peanuts', name: 'Boiled Groundnuts (35g)', meal: 'snacks', kcal: 125, protein: 5.5, carbs: 6, fat: 9.5 },
    { id: 'thu-lemon', name: 'Lemon Rice (1/2 cup)', meal: 'dinner', kcal: 160, protein: 3, carbs: 26, fat: 4.5 },
  ],
  5: [
    { id: 'fri-kurma', name: 'Aloo Kurma (2 tbsp, no poori)', meal: 'breakfast', kcal: 95, protein: 2, carbs: 12, fat: 4 },
    { id: 'fri-paneer', name: 'Paneer Fry (80g paneer)', meal: 'lunch', kcal: 270, protein: 15, carbs: 6, fat: 20 },
    { id: 'fri-beet', name: 'Beetroot Poriyal (1 cup)', meal: 'lunch', kcal: 95, protein: 2.5, carbs: 14, fat: 3.5 },
    { id: 'fri-idli', name: 'Idli (3 pcs)', meal: 'dinner', kcal: 210, protein: 6, carbs: 42, fat: 1.5 },
    { id: 'fri-pfrice', name: 'Paneer Fried Rice (1/2 cup + paneer)', meal: 'dinner', kcal: 245, protein: 10, carbs: 28, fat: 9.5 },
    { id: 'fri-fruits', name: 'Seasonal Fruits (1 cup)', meal: 'dinner', kcal: 85, protein: 1, carbs: 21, fat: 0.3 },
  ],
  6: [
    { id: 'sat-paratha', name: 'Aloo Paratha (1 pc)', meal: 'breakfast', kcal: 260, protein: 6, carbs: 38, fat: 9.5 },
    { id: 'sat-brinjal', name: 'Brinjal Masala (drained oil)', meal: 'lunch', kcal: 150, protein: 3, carbs: 15, fat: 8.5 },
    { id: 'sat-poriyal', name: 'Veg Poriyal (1 cup)', meal: 'lunch', kcal: 105, protein: 3, carbs: 14, fat: 4 },
    { id: 'sat-rasam', name: 'Rasam (1 bowl)', meal: 'dinner', kcal: 45, protein: 1.5, carbs: 8, fat: 1 },
  ],
}

export function totalsOf(items) {
  let kcal = 0, protein = 0, carbs = 0, fat = 0
  const byMeal = { breakfast: 0, lunch: 0, snacks: 0, dinner: 0 }
  for (const it of items || []) {
    const q = Number(it?.qty) > 0 ? Number(it.qty) : 1
    const p = (Number(it?.protein) || 0) * q
    kcal += (Number(it?.kcal) || 0) * q
    protein += p
    carbs += (Number(it?.carbs) || 0) * q
    fat += (Number(it?.fat) || 0) * q
    const slot = byMeal[it?.meal] != null ? it.meal : 'snacks'
    byMeal[slot] += p
  }
  return {
    kcal: Math.round(kcal),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    proteinMeals: Math.min(12, Object.values(byMeal).filter(v => v >= 25).length),
  }
}

export function weekdayOfISO(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''))
  if (!m) return new Date().getDay()
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getDay()
}

export function shiftISO(iso, deltaDays) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''))
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date()
  d.setDate(d.getDate() + deltaDays)
  const y = d.getFullYear()
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const dy = String(d.getDate()).padStart(2, '0')
  return `${y}-${mo}-${dy}`
}

export function planBPhaseForDate(iso) {
  if (!iso) return PLAN_B_PHASES[0]
  if (iso < PLAN_B_PHASES[0].start) return PLAN_B_PHASES[0]
  for (const p of PLAN_B_PHASES) {
    if (iso >= p.start && iso <= p.end) return p
  }
  return PLAN_B_PHASES[PLAN_B_PHASES.length - 1]
}

export function planBExpectedWeight(iso) {
  if (iso <= PLAN_B_CURVE[0].d) return PLAN_B_CURVE[0].w
  const last = PLAN_B_CURVE[PLAN_B_CURVE.length - 1]
  if (iso >= last.d) return last.w
  const t = new Date(iso + 'T12:00:00').getTime()
  for (let i = 0; i < PLAN_B_CURVE.length - 1; i++) {
    const a = PLAN_B_CURVE[i], b = PLAN_B_CURVE[i + 1]
    const ta = new Date(a.d + 'T12:00:00').getTime()
    const tb = new Date(b.d + 'T12:00:00').getTime()
    if (t >= ta && t <= tb) {
      const f = tb === ta ? 0 : (t - ta) / (tb - ta)
      return Math.round((a.w + (b.w - a.w) * f) * 10) / 10
    }
  }
  return last.w
}

export function activeTargetsFor(hybridState, iso) {
  const custom = hybridState?.targets || DEFAULT_TARGETS
  if (custom.usePhaseTargets !== false) {
    const phase = planBPhaseForDate(iso)
    return { ...phase.targets, usePhaseTargets: true, phaseTitle: phase.title }
  }
  return { ...DEFAULT_TARGETS, ...custom, usePhaseTargets: false, phaseTitle: 'Custom targets' }
}

export function bestExerciseMetrics(openGymState) {
  const out = { pullups: 0, lsitSec: 0, elbowLeverSec: 0, hangSec: 0 }
  for (const w of openGymState?.workouts || []) {
    for (const e of w?.entries || []) {
      const id = String(e?.id || '')
      for (const s of e?.sets || []) {
        if (!s || s.done === false) continue
        if (id === '0652' && Number(s.r) > out.pullups) out.pullups = Number(s.r)
        if (id === '3419' && Number(s.sec) > out.lsitSec) out.lsitSec = Number(s.sec)
        if (id === '10665' && Number(s.sec) > out.elbowLeverSec) out.elbowLeverSec = Number(s.sec)
        if (id === '5055' && Number(s.sec) > out.hangSec) out.hangSec = Number(s.sec)
      }
    }
  }
  return out
}

export function evaluateChecklist(openGymState, hybridState, iso) {
  const day = hybridState?.days?.[iso] || { items: [], waterL: 0, steps: 0, checklist: {} }
  const totals = totalsOf(day.items)
  const tgt = activeTargetsFor(hybridState, iso)
  const hasWeigh = (openGymState?.bodyweight || []).some(b => b?.d === iso)
  const hasWorkout = (openGymState?.workouts || []).some(w => w?.d === iso)
  const manual = day.checklist || {}
  const rows = DAILY_CHECKLIST_ITEMS.map(item => {
    let autoDone = false
    if (item.auto === 'weigh') autoDone = hasWeigh
    else if (item.auto === 'workout') autoDone = hasWorkout
    else if (item.auto === 'protein') autoDone = totals.protein >= tgt.protein * 0.95
    else if (item.auto === 'kcal') autoDone = totals.kcal >= tgt.kcal * 0.6 && totals.kcal <= tgt.kcal * 1.05
    else if (item.auto === 'water') autoDone = (Number(day.waterL) || 0) >= tgt.waterL
    else if (item.auto === 'steps') autoDone = (Number(day.steps) || 0) >= tgt.stepsGoal
    const checked = item.auto ? (manual[item.id] != null ? !!manual[item.id] : autoDone) : !!manual[item.id]
    return { ...item, checked, autoDone }
  })
  const doneCount = rows.filter(r => r.checked).length
  return { rows, doneCount, total: rows.length, totals, targets: tgt, day }
}
