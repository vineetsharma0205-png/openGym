import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useHybridStore } from '../store/useHybridStore.js'
import { lastBW } from '../lib/history.ts'
import { todayISO, fmtNum } from '../lib/format.ts'
import { planBPhaseForDate, evaluateChecklist } from '../lib/hybrid-data.js'
import CardHead from './CardHead.jsx'
import Icon from './Icon.jsx'

export default function HybridCard() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const H = useHybridStore()
  const today = todayISO()
  const phase = planBPhaseForDate(today)
  const bw = lastBW(S)
  const ev = evaluateChecklist(S, H, today)

  const kcalPct = ev.targets.kcal > 0 ? Math.min(100, Math.round((ev.totals.kcal / ev.targets.kcal) * 100)) : 0
  const proPct = ev.targets.protein > 0 ? Math.min(100, Math.round((ev.totals.protein / ev.targets.protein) * 100)) : 0
  const checkPct = ev.total > 0 ? Math.round((ev.doneCount / ev.total) * 100) : 0

  const tiles = [
    {
      key: 'timeline',
      label: 'Timeline',
      icon: 'flag',
      tint: 'var(--acc)',
      val: bw ? `${fmtNum(bw.w)} ${S.unit}` : '103 → 89',
      sub: phase.badge,
      pct: bw ? Math.max(0, Math.min(100, Math.round(((103 - bw.w) / (103 - 89)) * 100))) : 0,
    },
    {
      key: 'nutrition',
      label: 'Nutrition',
      icon: 'apple',
      tint: 'var(--green)',
      val: `${ev.totals.kcal} kcal`,
      sub: `${ev.totals.protein}/${ev.targets.protein}g P`,
      pct: kcalPct,
      altPct: proPct,
    },
    {
      key: 'checklist',
      label: 'Checklist',
      icon: 'checkCircle',
      tint: 'var(--teal)',
      val: `${ev.doneCount} / ${ev.total}`,
      sub: ev.doneCount === ev.total ? 'All done' : 'Daily habits',
      pct: checkPct,
    },
  ]

  return (
    <div className="card">
      <CardHead
        icon="target"
        tint="var(--acc)"
        eyebrow="Plan B · Separate Nutrition DB"
        title="Hybrid Hub"
        sub={phase.title}
        action={
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => nav('/hybrid/timeline')}
            style={{ color: 'var(--acc-ink)' }}
          >
            Open
          </button>
        }
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, marginTop: 10 }}>
        {tiles.map(item => (
          <button
            key={item.key}
            type="button"
            onClick={() => nav(`/hybrid/${item.key}`)}
            style={{
              textAlign: 'left',
              background: 'var(--surface-2)',
              border: '0',
              borderRadius: 'var(--r)',
              padding: '10px 9px',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              cursor: 'pointer',
              minWidth: 0,
            }}
          >
            <div className="row" style={{ gap: 5, fontSize: 'var(--fs-caption)', color: 'var(--label-2)' }}>
              <Icon name={item.icon} style={{ color: item.tint, fontSize: 13 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
            </div>
            <div style={{ fontSize: 'var(--fs-subhead)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.val}
            </div>
            <div style={{ fontSize: 'var(--fs-caption2)', color: 'var(--label-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.sub}
            </div>
            <span className="pbar" style={{ height: 4, marginTop: 2 }}>
              <i style={{ width: `${item.pct}%`, background: item.tint }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
