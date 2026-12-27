import { useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { useHybridStore } from '../store/useHybridStore.js'
import { lastBW } from '../lib/history.ts'
import { todayISO, fmtNum, fmtDate } from '../lib/format.ts'
import { weightRate, rateStatus } from '../lib/bodyweight.js'
import {
  PLAN_B_CURVE,
  PLAN_B_PHASES,
  PLAN_B_START_W,
  PLAN_B_TARGET_W,
  MEAL_SLOTS,
  MEAL_LABEL,
  DAYS_LONG,
  STAPLE_FOODS,
  MESS_WEEK_PRESETS,
  totalsOf,
  weekdayOfISO,
  shiftISO,
  planBPhaseForDate,
  planBExpectedWeight,
  activeTargetsFor,
  bestExerciseMetrics,
  evaluateChecklist,
} from '../lib/hybrid-data.js'
import planBBackup from '../lib/plan-b-backup.json'
import Icon from '../components/Icon.jsx'
import CardHead from '../components/CardHead.jsx'
import LineChart from '../components/LineChart.jsx'
import { Button, Segmented, Check, Switch, NumberField } from '../components/ui.jsx'

const VALID_TABS = new Set(['timeline', 'nutrition', 'checklist'])

const toMs = iso => new Date(iso + 'T12:00:00').getTime()

function downloadFile(name, text) {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Hybrid() {
  const { tab: rawTab } = useParams()
  const nav = useNavigate()
  const tab = VALID_TABS.has(rawTab) ? rawTab : 'timeline'
  const today = todayISO()
  const [date, setDate] = useState(today)

  const subtitle =
    tab === 'timeline'
      ? 'Plan B · Jan 4 → May 9 (103 → 89 kg)'
      : tab === 'nutrition'
        ? `Separate Nutrition DB · ${DAYS_LONG[weekdayOfISO(date)]}`
        : `Daily habits & Layne Norton checks · ${date === today ? 'Today' : fmtDate(date, true)}`

  return (
    <div className="view">
      <div className="hdr">
        <div style={{ minWidth: 0 }}>
          <h1>Plan B Hybrid</h1>
          <div className="sub">{subtitle}</div>
        </div>
        <button type="button" className="iconbtn" onClick={() => nav('/home')} aria-label="Back to Home">
          <Icon name="xmark" />
        </button>
      </div>

      <Segmented
        className="seg-range"
        value={tab}
        onChange={v => nav(`/hybrid/${v}`, { replace: true })}
        options={[
          { value: 'timeline', label: 'Timeline', icon: 'flag' },
          { value: 'nutrition', label: 'Nutrition', icon: 'apple' },
          { value: 'checklist', label: 'Checklist', icon: 'checkCircle' },
        ]}
      />

      {tab === 'timeline' && <TimelineTab today={today} />}
      {tab === 'nutrition' && <NutritionTab date={date} setDate={setDate} today={today} />}
      {tab === 'checklist' && <ChecklistTab date={date} setDate={setDate} today={today} />}
    </div>
  )
}

/* =============================== TIMELINE =============================== */

function TimelineTab({ today }) {
  const S = useStore(s => s.S)
  const importBackup = useStore(s => s.importBackup)
  const toast = useUI(s => s.toast)
  const milestoneDone = useHybridStore(s => s.milestoneDone)
  const toggleMilestone = useHybridStore(s => s.toggleMilestone)

  const bw = lastBW(S)
  const phase = planBPhaseForDate(today)
  const expectedW = planBExpectedWeight(today)
  const best = useMemo(() => bestExerciseMetrics(S), [S.workouts])
  const rate = useMemo(() => weightRate(S.bodyweight), [S.bodyweight])
  const verdict = rateStatus(rate, S.rateGoal)

  const targetSeries = useMemo(() => {
    const planPts = PLAN_B_CURVE.map(p => ({ t: toMs(p.d), y: p.w, d: p.d }))
    const actualPts = (S.bodyweight || [])
      .filter(b => b?.d && Number(b.w) > 0)
      .sort((a, b) => a.d.localeCompare(b.d))
      .map(b => ({ t: toMs(b.d), y: Number(b.w), d: b.d }))
    const out = [{ points: planPts, color: 'var(--label-3)', label: 'Plan B Target' }]
    if (actualPts.length) out.push({ points: actualPts, color: 'var(--acc)', label: 'Actual BW' })
    return out
  }, [S.bodyweight])

  const anchorPoints = useMemo(() => {
    const byDate = new Map()
    for (const p of PLAN_B_CURVE) byDate.set(p.d, { t: toMs(p.d), y: p.w, d: p.d, note: `Target ${p.w} kg` })
    for (const b of S.bodyweight || []) {
      if (b?.d && Number(b.w) > 0) byDate.set(b.d, { t: toMs(b.d), y: Number(b.w), d: b.d, note: `Actual ${b.w} kg` })
    }
    return [...byDate.values()].sort((a, b) => a.t - b.t)
  }, [S.bodyweight])

  const hasPlanB = (S.routines || []).some(r => r.id === 'r-push-a')

  const loadPlanB = () => {
    try {
      importBackup(planBBackup)
      toast('Plan B 6-day routines + @cali.hoss drills loaded')
    } catch (e) {
      toast(e?.message || 'Could not load Plan B profile')
    }
  }

  const bars = [
    {
      label: 'Bodyweight cut',
      cur: bw ? `${fmtNum(bw.w)} kg` : '103 kg',
      goal: `${PLAN_B_TARGET_W} kg`,
      pct: bw ? Math.max(0, Math.min(100, Math.round(((PLAN_B_START_W - bw.w) / (PLAN_B_START_W - PLAN_B_TARGET_W)) * 100))) : 0,
      tint: 'var(--acc)',
    },
    { label: 'Strict Pull-Ups', cur: `${best.pullups} reps`, goal: '15–20', pct: Math.min(100, Math.round((best.pullups / 18) * 100)), tint: 'var(--green)' },
    { label: 'L-Sit hold', cur: `${best.lsitSec}s`, goal: '15–20s', pct: Math.min(100, Math.round((best.lsitSec / 15) * 100)), tint: 'var(--teal)' },
    { label: 'Elbow Lever hold', cur: `${best.elbowLeverSec}s`, goal: '10s', pct: Math.min(100, Math.round((best.elbowLeverSec / 10) * 100)), tint: 'var(--blue)' },
    { label: 'Hang Trifecta', cur: `${best.hangSec}s`, goal: '30s', pct: Math.min(100, Math.round((best.hangSec / 30) * 100)), tint: 'var(--orange)' },
  ]

  const allMilestones = PLAN_B_PHASES.flatMap(p => p.milestones)
  const doneMilestones = allMilestones.filter(m => milestoneDone[m.id]).length

  return (
    <>
      <div className="card">
        <CardHead
          icon="scale"
          tint="var(--acc)"
          eyebrow={`Active: ${phase.badge}`}
          title={bw ? `${fmtNum(bw.w)} kg` : `${PLAN_B_START_W} kg baseline`}
          sub={`Expected by date: ~${fmtNum(expectedW)} kg · Goal: ${PLAN_B_TARGET_W} kg`}
          action={<span className="tag acc">{phase.kcalRange} kcal</span>}
        />
        <div className="chart" style={{ marginTop: 8 }}>
          <LineChart
            points={anchorPoints}
            series={targetSeries}
            h={150}
            unit="kg"
            goal={PLAN_B_TARGET_W}
            ariaLabel="Plan B target curve vs actual bodyweight"
          />
        </div>
        <div className="row between small muted" style={{ marginTop: 6, flexWrap: 'wrap', gap: 6 }}>
          <span>
            {rate.enough
              ? `21-day trend: ${fmtNum(rate.perWeek)} kg/wk (${verdict === 'in' ? 'on track' : verdict === 'fast' ? 'faster than corridor' : 'slower than corridor'})`
              : `Log ${Math.max(1, 6 - (rate.n || 0))} more weigh-in(s) for 21-day trend`}
          </span>
          <span>Milestones: {doneMilestones}/{allMilestones.length}</span>
        </div>
      </div>

      {!hasPlanB && (
        <div className="card">
          <CardHead
            icon="clipboard"
            tint="var(--green)"
            title="Load Plan B 6-Day Routines"
            sub="Imports Push/Pull/Legs A+B, @cali.hoss drills, editable weights & 89 kg target into openGym."
          />
          <div style={{ marginTop: 10 }}>
            <Button variant="primary" icon="download" onClick={loadPlanB}>Load Plan B Profile</Button>
          </div>
        </div>
      )}

      <div className="card">
        <CardHead
          icon="trophy"
          tint="var(--teal)"
          eyebrow="Auto-read from openGym logs"
          title="Strength & Skill Progress"
          sub="Tracks your best logged reps & hold seconds toward May 9."
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
          {bars.map(b => (
            <div key={b.label}>
              <div className="pbar-t small">
                <span>{b.label}</span>
                <span className="pbar-n">{b.cur} / {b.goal}</span>
              </div>
              <span className="pbar"><i style={{ width: `${b.pct}%`, background: b.tint }} /></span>
            </div>
          ))}
        </div>
      </div>

      {PLAN_B_PHASES.map(p => {
        const isCurrent = p.id === phase.id
        const pDone = p.milestones.filter(m => milestoneDone[m.id]).length
        const accent = p.kind === 'break' ? 'var(--yellow)' : p.kind === 'reverse' ? 'var(--blue)' : 'var(--acc)'
        return (
          <div key={p.id} className="card" style={isCurrent ? { boxShadow: `inset 0 0 0 1px ${accent}` } : undefined}>
            <CardHead
              icon={p.kind === 'break' ? 'battery' : p.kind === 'reverse' ? 'undo' : 'flag'}
              tint={accent}
              eyebrow={`${p.badge} · ${p.kcalRange} kcal · ${p.targetW}`}
              title={p.title}
              sub={`${p.cardio} · ${pDone}/${p.milestones.length} done`}
              action={isCurrent ? <span className="tag acc">Now</span> : null}
            />
            <div style={{ marginTop: 6 }}>
              {p.milestones.map(m => {
                const checked = !!milestoneDone[m.id]
                return (
                  <div key={m.id} className="lrow" style={{ paddingInline: 0 }}>
                    <Check checked={checked} onChange={() => toggleMilestone(m.id)} label={m.text} />
                    <div className="lrow-m" style={{ marginInlineStart: 10 }}>
                      <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)', textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.65 : 1 }}>
                        {m.text}
                      </div>
                      <div className="lrow-s">{m.cat}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}

/* =============================== NUTRITION =============================== */

function NutritionTab({ date, setDate, today }) {
  const H = useHybridStore()
  const toast = useUI(s => s.toast)
  const fileRef = useRef(null)

  const hour = new Date().getHours()
  const [meal, setMeal] = useState(hour < 11 ? 'breakfast' : hour < 15 ? 'lunch' : hour < 19 ? 'snacks' : 'dinner')
  const [showAll, setShowAll] = useState(false)
  const [showCustom, setShowCustom] = useState(false)
  const [showTargets, setShowTargets] = useState(false)
  const [customDraft, setCustomDraft] = useState({ name: '', kcal: 150, protein: 10, carbs: 15, fat: 5, savePreset: true })

  const wd = weekdayOfISO(date)
  const wdName = DAYS_LONG[wd]
  const day = H.days?.[date] || { items: [], waterL: 0, steps: 0, checklist: {} }
  const items = Array.isArray(day.items) ? day.items : []
  const totals = totalsOf(items)
  const tgt = activeTargetsFor(H, date)

  const kcalPct = tgt.kcal > 0 ? Math.min(100, Math.round((totals.kcal / tgt.kcal) * 100)) : 0
  const proPct = tgt.protein > 0 ? Math.min(100, Math.round((totals.protein / tgt.protein) * 100)) : 0
  const kcalLeft = tgt.kcal - totals.kcal
  const proLeft = Math.round((tgt.protein - totals.protein) * 10) / 10

  const messAll = MESS_WEEK_PRESETS[wd] || []
  const messShown = showAll ? messAll : messAll.filter(x => x.meal === meal)
  const staplesShown = showAll
    ? STAPLE_FOODS
    : STAPLE_FOODS.filter(x => x.meal === meal || x.id.startsWith('soy') || x.id === 'curd' || x.id === 'chapathi-2' || x.id === 'rice-half')

  const fastingElapsed = H.fasting?.startedAt ? Math.max(0, Math.floor((Date.now() - H.fasting.startedAt) / 60000)) : 0

  const handleExport = () => {
    downloadFile(`hybrid-nutrition-backup-${today}.json`, H.exportJSON())
    toast('Nutrition backup exported')
  }

  const handleImport = async e => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      H.importJSON(await f.text())
      toast('Nutrition backup restored')
    } catch (err) {
      toast(err?.message || 'Invalid backup file')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <>
      <div className="row between" style={{ marginBottom: 10 }}>
        <button type="button" className="iconbtn" onClick={() => setDate(shiftISO(date, -1))} aria-label="Previous day">
          <Icon name="chevronLeft" />
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 600 }}>{wdName}</div>
          <div className="small muted">{date === today ? 'Today' : fmtDate(date, true)}</div>
        </div>
        <button type="button" className="iconbtn" disabled={date >= today} onClick={() => setDate(shiftISO(date, 1))} aria-label="Next day">
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card">
        <CardHead
          icon="flame"
          tint="var(--green)"
          eyebrow={`${tgt.phaseTitle} · 100% Veg (No Eggs)`}
          title={`${totals.kcal} / ${tgt.kcal} kcal`}
          sub={kcalLeft >= 0 ? `${kcalLeft} kcal remaining` : `${Math.abs(kcalLeft)} kcal over target`}
          action={<Button size="sm" onClick={() => setShowTargets(v => !v)}>{showTargets ? 'Close' : 'Targets'}</Button>}
        />
        <span className="pbar" style={{ marginTop: 8 }}>
          <i style={{ width: `${kcalPct}%`, background: kcalLeft < 0 ? 'var(--orange)' : 'var(--acc)' }} />
        </span>

        <div style={{ marginTop: 12 }}>
          <div className="pbar-t small">
            <strong>Protein: {totals.protein} / {tgt.protein} g</strong>
            <span>{proLeft > 0 ? `${proLeft} g left` : 'Target hit'}</span>
          </div>
          <span className="pbar"><i style={{ width: `${proPct}%`, background: 'var(--green)' }} /></span>
        </div>

        <div className="row between small muted" style={{ marginTop: 10, flexWrap: 'wrap', gap: 6 }}>
          <span>Carbs: {totals.carbs} / {tgt.carbs} g</span>
          <span>Fat: {totals.fat} / {tgt.fat} g</span>
          <span>25g+ P meals: {totals.proteinMeals}</span>
        </div>

        <div className="row between" style={{ marginTop: 12, paddingTop: 10, borderTop: 'var(--hair) solid var(--sep)' }}>
          <div className="small"><strong>Water:</strong> {day.waterL || 0} / {tgt.waterL} L</div>
          <div className="row" style={{ gap: 6 }}>
            <Button size="sm" onClick={() => H.adjustWater(date, -0.5)}>−0.5L</Button>
            <Button size="sm" onClick={() => H.adjustWater(date, 0.5)}>+0.5L</Button>
          </div>
        </div>

        <div className="row between" style={{ marginTop: 10 }}>
          <span className="small muted">
            {H.fasting?.startedAt ? `Fasting: ${Math.floor(fastingElapsed / 60)}h ${fastingElapsed % 60}m / 16h` : '16:8 Fasting timer'}
          </span>
          {H.fasting?.startedAt
            ? <Button size="sm" onClick={() => H.endFast()}>End fast</Button>
            : <Button size="sm" onClick={() => H.startFast()}>Start fast</Button>}
        </div>

        {showTargets && (
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: 'var(--hair) solid var(--sep)' }}>
            <div className="row between" style={{ marginBottom: 10 }}>
              <div>
                <div className="small" style={{ fontWeight: 600 }}>Auto-follow Plan B phase targets</div>
                <div className="small muted">2,225 → W8 Break 2,750 → 2,150 → 2,050 kcal</div>
              </div>
              <Switch
                checked={H.targets.usePhaseTargets !== false}
                onChange={v => H.setTargets({ usePhaseTargets: v })}
                aria-label="Auto-follow Plan B phase targets"
              />
            </div>
            {H.targets.usePhaseTargets === false && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <label className="small muted">Calories<NumberField className="field" value={H.targets.kcal} onChange={v => H.setTargets({ kcal: v })} /></label>
                <label className="small muted">Protein (g)<NumberField className="field" value={H.targets.protein} onChange={v => H.setTargets({ protein: v })} /></label>
                <label className="small muted">Carbs (g)<NumberField className="field" value={H.targets.carbs} onChange={v => H.setTargets({ carbs: v })} /></label>
                <label className="small muted">Fat (g)<NumberField className="field" value={H.targets.fat} onChange={v => H.setTargets({ fat: v })} /></label>
                <label className="small muted">Water (L)<NumberField className="field" value={H.targets.waterL} onChange={v => H.setTargets({ waterL: v })} /></label>
                <label className="small muted">Steps goal<NumberField className="field" value={H.targets.stepsGoal} decimal={false} onChange={v => H.setTargets({ stepsGoal: v })} /></label>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <CardHead
          icon="apple"
          tint="var(--acc)"
          title={`Quick Log · ${wdName} Mess`}
          sub={`Tap any item to add to ${MEAL_LABEL[meal]}`}
          action={<Button size="sm" onClick={() => setShowAll(v => !v)}>{showAll ? 'Filter meal' : 'Show all'}</Button>}
        />
        <Segmented
          className="seg-range"
          value={meal}
          onChange={setMeal}
          options={MEAL_SLOTS.map(m => ({ value: m, label: MEAL_LABEL[m] }))}
        />

        <div className="small muted" style={{ fontWeight: 600, marginBottom: 4 }}>{wdName} Mess Menu</div>
        {messShown.length ? messShown.map(x => (
          <button key={x.id} type="button" className="lrow tap" style={{ paddingInline: 0 }} onClick={() => { H.logPreset(date, meal, x.id); toast(`Added ${x.name}`) }}>
            <div className="lrow-m">
              <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)' }}>{x.name}</div>
              <div className="lrow-s">{x.kcal} kcal · {x.protein}g P · {x.carbs}g C · {x.fat}g F</div>
            </div>
            <span className="tag acc">+ Add</span>
          </button>
        )) : <div className="small muted" style={{ padding: '6px 0' }}>No weekday-only item in this meal — use Daily Staples below.</div>}

        <div className="small muted" style={{ fontWeight: 600, margin: '14px 0 4px' }}>Soy Isolate &amp; Daily Staples</div>
        {staplesShown.map(x => (
          <button key={x.id} type="button" className="lrow tap" style={{ paddingInline: 0 }} onClick={() => { H.logPreset(date, meal, x.id); toast(`Added ${x.name}`) }}>
            <div className="lrow-m">
              <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)' }}>{x.name}</div>
              <div className="lrow-s">{x.kcal} kcal · {x.protein}g P · {x.carbs}g C · {x.fat}g F</div>
            </div>
            <span className="tag">+ Add</span>
          </button>
        ))}

        {H.customFoods.length > 0 && (
          <>
            <div className="small muted" style={{ fontWeight: 600, margin: '14px 0 4px' }}>Saved Custom Foods</div>
            {H.customFoods.map(x => (
              <div key={x.id} className="lrow" style={{ paddingInline: 0 }}>
                <button type="button" className="lrow-m" style={{ textAlign: 'left', background: 'none', border: 0, color: 'inherit', padding: 0, cursor: 'pointer' }} onClick={() => { H.logPreset(date, meal, x.id); toast(`Added ${x.name}`) }}>
                  <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)' }}>{x.name}</div>
                  <div className="lrow-s">{x.kcal} kcal · {x.protein}g P · {x.carbs}g C · {x.fat}g F</div>
                </button>
                <button type="button" className="iconbtn" aria-label={`Delete ${x.name}`} onClick={() => H.deleteCustomFood(x.id)}>
                  <Icon name="trash" />
                </button>
              </div>
            ))}
          </>
        )}

        <div style={{ marginTop: 12 }}>
          <Button icon={showCustom ? 'xmark' : 'plus'} onClick={() => setShowCustom(v => !v)}>
            {showCustom ? 'Close custom food' : 'Add custom food'}
          </Button>
        </div>

        {showCustom && (
          <form
            style={{ marginTop: 12, paddingTop: 12, borderTop: 'var(--hair) solid var(--sep)' }}
            onSubmit={e => {
              e.preventDefault()
              if (!customDraft.name.trim()) return
              H.addCustomFood(date, meal, customDraft, customDraft.savePreset)
              toast(`Logged ${customDraft.name.trim()}`)
              setCustomDraft({ name: '', kcal: 150, protein: 10, carbs: 15, fat: 5, savePreset: true })
              setShowCustom(false)
            }}
          >
            <label className="small muted" style={{ display: 'block', marginBottom: 8 }}>
              Food name
              <input className="field" value={customDraft.name} onChange={e => setCustomDraft(d => ({ ...d, name: e.target.value }))} placeholder="e.g. Paneer Bhurji 100g" required />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              <label className="small muted">kcal<NumberField className="field" value={customDraft.kcal} onChange={v => setCustomDraft(d => ({ ...d, kcal: v }))} /></label>
              <label className="small muted">Protein (g)<NumberField className="field" value={customDraft.protein} onChange={v => setCustomDraft(d => ({ ...d, protein: v }))} /></label>
              <label className="small muted">Carbs (g)<NumberField className="field" value={customDraft.carbs} onChange={v => setCustomDraft(d => ({ ...d, carbs: v }))} /></label>
              <label className="small muted">Fat (g)<NumberField className="field" value={customDraft.fat} onChange={v => setCustomDraft(d => ({ ...d, fat: v }))} /></label>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <Check checked={customDraft.savePreset} onChange={v => setCustomDraft(d => ({ ...d, savePreset: v }))} label="Save as reusable preset" />
              <span className="small">Save as reusable preset</span>
            </div>
            <div style={{ marginTop: 10 }}>
              <Button variant="primary" type="submit">Log to {MEAL_LABEL[meal]}</Button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <CardHead
          icon="list"
          tint="var(--teal)"
          title={`Logged (${items.length})`}
          sub="Stored separately from openGym workout history."
        />
        {items.length ? items.map(it => (
          <div key={it.id} className="lrow" style={{ paddingInline: 0 }}>
            <div className="lrow-m">
              <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)' }}>{it.name}</div>
              <div className="lrow-s">{MEAL_LABEL[it.meal] || 'Snacks'} · {it.kcal} kcal · {it.protein}g P · {it.carbs}g C · {it.fat}g F</div>
            </div>
            <button type="button" className="iconbtn" aria-label={`Remove ${it.name}`} onClick={() => H.removeItem(date, it.id)}>
              <Icon name="trash" />
            </button>
          </div>
        )) : <div className="small muted" style={{ marginTop: 6 }}>Nothing logged yet for this day.</div>}
      </div>

      <div className="card">
        <CardHead
          icon="shield"
          tint="var(--blue)"
          title="Separate Nutrition Backup"
          sub="Stored in its own local database key (opengym_hybrid_nutrition_v1)."
        />
        <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Button size="sm" icon="download" onClick={handleExport}>Export JSON</Button>
          <Button size="sm" icon="arrowUp" onClick={() => fileRef.current?.click()}>Import JSON</Button>
          <input ref={fileRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImport} />
        </div>
      </div>
    </>
  )
}

/* =============================== CHECKLIST =============================== */

function ChecklistTab({ date, setDate, today }) {
  const S = useStore(s => s.S)
  const H = useHybridStore()
  const ev = evaluateChecklist(S, H, date)
  const pct = ev.total > 0 ? Math.round((ev.doneCount / ev.total) * 100) : 0
  const rate = useMemo(() => weightRate(S.bodyweight), [S.bodyweight])
  const verdict = rateStatus(rate, S.rateGoal)

  const historyDays = useMemo(() => {
    const out = []
    for (let i = 13; i >= 0; i--) {
      const iso = shiftISO(today, -i)
      const res = evaluateChecklist(S, H, iso)
      out.push({ iso, done: res.doneCount, total: res.total })
    }
    return out
  }, [S, H, today])

  return (
    <>
      <div className="row between" style={{ marginBottom: 10 }}>
        <button type="button" className="iconbtn" onClick={() => setDate(shiftISO(date, -1))} aria-label="Previous day">
          <Icon name="chevronLeft" />
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 600 }}>{date === today ? 'Today' : fmtDate(date, true)}</div>
          <div className="small muted">{ev.doneCount} / {ev.total} habits completed ({pct}%)</div>
        </div>
        <button type="button" className="iconbtn" disabled={date >= today} onClick={() => setDate(shiftISO(date, 1))} aria-label="Next day">
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card">
        <CardHead
          icon="checkCircle"
          tint="var(--teal)"
          title="Daily Non-Negotiables"
          sub="Weight, workout, calories, protein & water auto-check from your logs."
        />
        <span className="pbar" style={{ marginTop: 8, marginBottom: 8 }}>
          <i style={{ width: `${pct}%`, background: pct === 100 ? 'var(--green)' : 'var(--acc)' }} />
        </span>

        {ev.rows.map(r => (
          <div key={r.id} className="lrow" style={{ paddingInline: 0 }}>
            <Check
              checked={r.checked}
              onChange={next => H.toggleChecklist(date, r.id, next)}
              label={r.label}
            />
            <div className="lrow-m" style={{ marginInlineStart: 10 }}>
              <div className="lrow-t" style={{ fontSize: 'var(--fs-subhead)', textDecoration: r.checked ? 'line-through' : 'none', opacity: r.checked ? 0.65 : 1 }}>
                {r.label}
              </div>
              <div className="lrow-s">{r.sub}</div>
            </div>
            {r.auto && <span className={`tag${r.autoDone ? ' acc' : ''}`}>{r.autoDone ? 'Auto' : 'Live'}</span>}
          </div>
        ))}
      </div>

      <div className="card">
        <CardHead
          icon="figureRun"
          tint="var(--orange)"
          title={`Steps: ${(ev.day.steps || 0).toLocaleString()} / ${ev.targets.stepsGoal.toLocaleString()}`}
          sub="Layne Norton NEAT shield — keeps daily burn from silently dropping."
        />
        <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Button size="sm" onClick={() => H.adjustSteps(date, -1000)}>−1,000</Button>
          <Button size="sm" onClick={() => H.adjustSteps(date, 1000)}>+1,000</Button>
          <Button size="sm" onClick={() => H.adjustSteps(date, 2500)}>+2,500</Button>
          <Button size="sm" onClick={() => H.setSteps(date, ev.targets.stepsGoal)}>Hit goal</Button>
        </div>
      </div>

      <div className="card">
        <CardHead
          icon="calendar"
          tint="var(--acc)"
          title="14-Day Consistency"
          sub="Tap any day to view or update its checklist."
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginTop: 10 }}>
          {historyDays.map(d => {
            const full = d.done === d.total
            const partial = d.done > 0 && !full
            const active = d.iso === date
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setDate(d.iso)}
                style={{
                  border: active ? '1.5px solid var(--acc)' : '0',
                  borderRadius: 'var(--r-sm)',
                  padding: '6px 2px',
                  background: full ? 'var(--acc-soft)' : partial ? 'var(--surface-2)' : 'var(--surface-2)',
                  color: full ? 'var(--acc-ink)' : 'inherit',
                  fontSize: 'var(--fs-caption2)',
                  fontVariantNumeric: 'tabular-nums',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <div>{d.iso.slice(8)}</div>
                <div style={{ fontWeight: 600 }}>{d.done}/{d.total}</div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card">
        <CardHead
          icon="target"
          tint="var(--blue)"
          title="Layne Norton 2-Week Rule"
          sub={
            rate.enough
              ? `Current 21-day trend: ${fmtNum(rate.perWeek)} kg/wk (${verdict === 'in' ? 'Stay steady!' : verdict === 'slow' ? 'Check steps, then trim ~100–150 kcal' : 'Losing fast — add +100–150 kcal if energy drops'})`
              : 'Keep logging morning weigh-ins for 2+ weeks before adjusting calories.'
          }
        />
        <div className="small muted" style={{ marginTop: 6 }}>
          <div>• <strong>−0.65 to −0.90 kg/wk:</strong> Change nothing.</div>
          <div>• <strong>&lt;0.65 kg/wk (2 wks):</strong> Verify steps first, then cut ½ cup rice or 1 chapathi (~100–150 kcal).</div>
          <div>• <strong>&gt;0.95 kg/wk (tired/weak):</strong> Add 1 banana or ½ cup rice pre-workout.</div>
        </div>
      </div>
    </>
  )
}
