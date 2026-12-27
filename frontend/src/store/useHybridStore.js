// Dedicated separate store & localStorage DB for openNutrition + Plan B Timeline + Checklist.
// Never writes into openGym's workout/routine state (keeps both databases strictly separate).
import { create } from 'zustand'
import { DEFAULT_TARGETS, MESS_WEEK_PRESETS, STAPLE_FOODS } from '../lib/hybrid-data.js'

export const HYBRID_STORAGE_KEY = 'opengym_hybrid_nutrition_v1'

const EMPTY_STATE = {
  version: 1,
  targets: { ...DEFAULT_TARGETS },
  days: {},
  customFoods: [],
  milestoneDone: {},
  fasting: { enabled: false, startedAt: null },
}

function loadState() {
  try {
    const raw = localStorage.getItem(HYBRID_STORAGE_KEY)
    if (!raw) return structuredClone(EMPTY_STATE)
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return structuredClone(EMPTY_STATE)
    return {
      version: 1,
      targets: { ...DEFAULT_TARGETS, ...(parsed.targets || {}) },
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      milestoneDone: parsed.milestoneDone && typeof parsed.milestoneDone === 'object' ? parsed.milestoneDone : {},
      fasting: parsed.fasting && typeof parsed.fasting === 'object' ? parsed.fasting : { enabled: false, startedAt: null },
    }
  } catch {
    return structuredClone(EMPTY_STATE)
  }
}

function persist(next) {
  try { localStorage.setItem(HYBRID_STORAGE_KEY, JSON.stringify(next)) } catch { /* quota/private mode */ }
  return next
}

const uid = pfx => `${pfx}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const dayOf = (days, iso) => {
  const cur = days[iso]
  return {
    items: Array.isArray(cur?.items) ? cur.items : [],
    waterL: Number(cur?.waterL) || 0,
    steps: Number(cur?.steps) || 0,
    checklist: cur?.checklist && typeof cur.checklist === 'object' ? cur.checklist : {},
  }
}

export const useHybridStore = create((set, get) => ({
  ...loadState(),

  logPreset(iso, meal, presetId) {
    const all = [
      ...STAPLE_FOODS,
      ...Object.values(MESS_WEEK_PRESETS).flat(),
      ...get().customFoods,
    ]
    const f = all.find(x => x.id === presetId)
    if (!f) return
    set(s => {
      const d = dayOf(s.days, iso)
      const entry = {
        id: uid('it'),
        name: f.name,
        meal: meal || f.meal || 'snacks',
        kcal: Number(f.kcal) || 0,
        protein: Number(f.protein) || 0,
        carbs: Number(f.carbs) || 0,
        fat: Number(f.fat) || 0,
        qty: 1,
      }
      return persist({ ...s, days: { ...s.days, [iso]: { ...d, items: [...d.items, entry] } } })
    })
  },

  addCustomFood(iso, meal, food, savePreset = true) {
    const clean = {
      id: uid('cf'),
      name: String(food.name || '').trim().slice(0, 120),
      meal: meal || 'snacks',
      kcal: Math.max(0, Number(food.kcal) || 0),
      protein: Math.max(0, Number(food.protein) || 0),
      carbs: Math.max(0, Number(food.carbs) || 0),
      fat: Math.max(0, Number(food.fat) || 0),
      qty: 1,
    }
    if (!clean.name) return
    set(s => {
      const d = dayOf(s.days, iso)
      const nextCustom = savePreset ? [...s.customFoods, { ...clean, id: uid('pre') }] : s.customFoods
      return persist({
        ...s,
        customFoods: nextCustom,
        days: { ...s.days, [iso]: { ...d, items: [...d.items, clean] } },
      })
    })
  },

  deleteCustomFood(id) {
    set(s => persist({ ...s, customFoods: s.customFoods.filter(x => x.id !== id) }))
  },

  removeItem(iso, entryId) {
    set(s => {
      const d = dayOf(s.days, iso)
      return persist({ ...s, days: { ...s.days, [iso]: { ...d, items: d.items.filter(x => x.id !== entryId) } } })
    })
  },

  adjustWater(iso, deltaL) {
    set(s => {
      const d = dayOf(s.days, iso)
      const waterL = Math.max(0, Math.round((d.waterL + deltaL) * 2) / 2)
      return persist({ ...s, days: { ...s.days, [iso]: { ...d, waterL } } })
    })
  },

  adjustSteps(iso, delta) {
    set(s => {
      const d = dayOf(s.days, iso)
      const steps = Math.max(0, Math.min(50000, d.steps + delta))
      return persist({ ...s, days: { ...s.days, [iso]: { ...d, steps } } })
    })
  },

  setSteps(iso, value) {
    set(s => {
      const d = dayOf(s.days, iso)
      const steps = Math.max(0, Math.min(50000, Math.round(Number(value) || 0)))
      return persist({ ...s, days: { ...s.days, [iso]: { ...d, steps } } })
    })
  },

  toggleChecklist(iso, itemId, nextVal) {
    set(s => {
      const d = dayOf(s.days, iso)
      return persist({
        ...s,
        days: { ...s.days, [iso]: { ...d, checklist: { ...d.checklist, [itemId]: !!nextVal } } },
      })
    })
  },

  toggleMilestone(id) {
    set(s => {
      const cur = !!s.milestoneDone[id]
      return persist({ ...s, milestoneDone: { ...s.milestoneDone, [id]: !cur } })
    })
  },

  setTargets(nextTargets) {
    set(s => persist({ ...s, targets: { ...s.targets, ...nextTargets } }))
  },

  startFast() {
    set(s => persist({ ...s, fasting: { enabled: true, startedAt: Date.now() } }))
  },

  endFast() {
    set(s => persist({ ...s, fasting: { enabled: false, startedAt: null } }))
  },

  exportJSON() {
    const s = get()
    return JSON.stringify({
      hybrid_nutrition: 1,
      exported: new Date().toISOString(),
      targets: s.targets,
      days: s.days,
      customFoods: s.customFoods,
      milestoneDone: s.milestoneDone,
      fasting: s.fasting,
    }, null, 2)
  },

  importJSON(raw) {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsed || typeof parsed !== 'object' || !parsed.days) throw new Error('Not a valid Hybrid Nutrition backup file.')
    set(() => persist({
      version: 1,
      targets: { ...DEFAULT_TARGETS, ...(parsed.targets || {}) },
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      milestoneDone: parsed.milestoneDone && typeof parsed.milestoneDone === 'object' ? parsed.milestoneDone : {},
      fasting: parsed.fasting && typeof parsed.fasting === 'object' ? parsed.fasting : { enabled: false, startedAt: null },
    }))
  },

  resetAll() {
    set(() => persist(structuredClone(EMPTY_STATE)))
  },
}))
