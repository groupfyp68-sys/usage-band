import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Limit, Usage } from '../types'

// Shows the 5-hour and weekly plan limits beside the prompt box.
const usage = atom({ plugin: 'usage-band', key: 'usage' } as const, null)

const GREEN = '#22c55e'
const YELLOW = '#eab308'
const RED = '#ef4444'
const colourFor = (p: number) => (p < 50 ? GREEN : p <= 80 ? YELLOW : RED)

const LABELS: Record<string, string> = { five_hour: '5h', seven_day: 'Week' }
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const resetText = (iso: string | undefined, now: number) => {
  if (!iso) return ''
  const t = new Date(iso)
  if (Number.isNaN(t.getTime())) return ''
  if (t.getTime() - now < 24 * 3600 * 1000) {
    const hr = t.getHours()
    const mm = String(t.getMinutes()).padStart(2, '0')
    return `${hr % 12 || 12}:${mm} ${hr < 12 ? 'am' : 'pm'}`
  }
  return DAYS[t.getDay()] ?? ''
}

async function refresh($: EngineInterface) {
  const u = await $.session.usage()
  const limits: Limit[] = []
  for (const r of u.rateLimits) {
    const label = LABELS[r.kind]
    if (label) limits.push({ label, percent: r.percentUsed, resetsAt: r.resetsAt })
  }
  const next: Usage = { limits }
  await update($, usage, () => next)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const r = await next(e)
    await refresh($)
    return r
  })

  on('session.measure', async ($, e, next) => {
    const r = await next(e)
    await refresh($)
    return r
  })

  // Drawn in the gutter beside the message box (desktop Code tab, terminal
  // fullscreen): one line per limit, a fixed width so the cell stays steady.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const u = await read($, usage)
    if (u === null || u.limits.length === 0) return next(e)

    // Text widths: "Week 100%  1:00 pm" and "Week 100%". The framed panel adds
    // 4 cells (border + one-cell padding each side); where the gutter is too
    // narrow for that, the panel keeps its background and drops the frame.
    const FULL = 19
    const SHORT = 9
    const max = e.props.maxColumns
    const withReset = max >= FULL + 4
    const text = withReset ? FULL : SHORT
    if (max < text) return next(e)
    const framed = max >= text + 4

    const { Box, Text } = $.ui.resolve(e)
    const now = await $.clock.now()

    return (
      <Box
        flexDirection="column"
        width={framed ? text + 4 : text}
        backgroundColor="#14102a"
        {...(framed ? { borderStyle: 'round', borderColor: '#9b7bff80', paddingX: 1 } : {})}
      >
        {u.limits.map(l => (
          <Box key={l.label}>
            <Text>{l.label.padEnd(5)}</Text>
            <Text color={colourFor(l.percent)}>{`${Math.round(l.percent)}%`.padStart(4)}</Text>
            {withReset ? <Text dimColor>{'  ' + resetText(l.resetsAt, now)}</Text> : null}
          </Box>
        ))}
      </Box>
    )
  })
}
