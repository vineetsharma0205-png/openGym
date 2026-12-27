// @vitest-environment happy-dom
import { describe, expect, it, beforeEach } from 'vitest'
import {
  PLAN_B_PHASES,
  MESS_WEEK_PRESETS,
  STAPLE_FOODS,
  planBPhaseForDate,
  planBExpectedWeight,
  totalsOf,
  bestExerciseMetrics,
  evaluateChecklist,
} from './hybrid-data.js'
import { useHybridStore, HYBRID_STORAGE_KEY } from '../store/useHybridStore.js'

describe('Plan B Hybrid data & separate nutrition store', () => {
  beforeEach(() => {
    localStorage.clear()
    useHybridStore.getState().resetAll()
  })

  it('maps Plan B dates to the right phases and expected weight curve', () => {
    expect(planBPhaseForDate('2026-12-27').id).toBe('p0')
    expect(planBPhaseForDate('2027-01-04').id).toBe('p1')
    expect(planBPhaseForDate('2027-02-24').kind).toBe('break')
    expect(planBPhaseForDate('2027-05-09').id).toBe('p5')
    expect(planBPhaseForDate('2027-05-15').kind).toBe('reverse')
    expect(planBExpectedWeight('2027-01-04')).toBe(103)
    expect(planBExpectedWeight('2027-05-09')).toBe(89.1)
    expect(PLAN_B_PHASES.every(p => p.milestones.length > 0)).toBe(true)
  })

  it('keeps mess presets and staples 100% egg-free', () => {
    const all = [...STAPLE_FOODS, ...Object.values(MESS_WEEK_PRESETS).flat()]
    const eggItems = all.filter(x => /\begg\b/i.test(x.name) && !/never egg/i.test(x.name))
    expect(eggItems).toEqual([])
  })

  it('stores logged meals in its own dedicated localStorage key', () => {
    useHybridStore.getState().logPreset('2027-01-04', 'snacks', 'soy-1.5')
    const raw = JSON.parse(localStorage.getItem(HYBRID_STORAGE_KEY))
    expect(raw.days['2027-01-04'].items).toHaveLength(1)
    expect(totalsOf(raw.days['2027-01-04'].items).protein).toBe(39)
    expect(localStorage.getItem('gym_state')).toBeNull()
  })

  it('extracts live skill metrics and auto-checks daily habits', () => {
    const og = {
      bodyweight: [{ d: '2027-01-04', w: 103 }],
      workouts: [{
        d: '2027-01-04',
        entries: [
          { id: '0652', sets: [{ r: 9, done: true }] },
          { id: '3419', sets: [{ sec: 12, done: true }] },
          { id: '10665', sets: [{ sec: 6, done: true }] },
          { id: '5055', sets: [{ sec: 30, done: true }] },
        ],
      }],
    }
    expect(bestExerciseMetrics(og)).toEqual({ pullups: 9, lsitSec: 12, elbowLeverSec: 6, hangSec: 30 })

    useHybridStore.getState().adjustWater('2027-01-04', 4)
    useHybridStore.getState().setSteps('2027-01-04', 9500)
    useHybridStore.getState().toggleChecklist('2027-01-04', 'veg', true)
    const ev = evaluateChecklist(og, useHybridStore.getState(), '2027-01-04')
    expect(ev.rows.find(r => r.id === 'weigh').checked).toBe(true)
    expect(ev.rows.find(r => r.id === 'workout').checked).toBe(true)
    expect(ev.rows.find(r => r.id === 'water').checked).toBe(true)
    expect(ev.rows.find(r => r.id === 'steps').checked).toBe(true)
    expect(ev.rows.find(r => r.id === 'veg').checked).toBe(true)
  })
})
