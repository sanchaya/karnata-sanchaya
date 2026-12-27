// Camera changes must come from a deliberate focus, scope switch or comparison
// request, never from the new array of visible records produced each year.
export function timelineCameraAction(previous, next, preserveInitial = false) {
  if (!previous && preserveInitial) return null
  const scopeChanged = !previous || previous.scope !== next.scope || previous.reset !== next.reset
  const focusChanged = !previous || previous.focusKey !== next.focusKey
  if (next.focusKey && (scopeChanged || focusChanged)) return 'focus'
  if (!next.focusKey && next.comparing && (scopeChanged || !previous?.comparing)) return 'compare'
  if (scopeChanged && !next.focusKey && !next.comparing) return 'scope'
  if (previous?.focusKey && !next.focusKey) return 'stop'
  return null
}

// A pointer drag can emit dozens of changes per second. Keep the ruler local
// and update expensive atlas layers at a bounded rate; always commit the end.
export function createTimelineScrubber(commit, delay = 80, timers = globalThis) {
  let timer = null, pending = null
  const flush = () => {
    if (timer !== null) timers.clearTimeout(timer)
    timer = null
    const value = pending
    pending = null
    if (value !== null) commit(value)
  }
  return {
    push(value) {
      pending = value
      if (timer === null) timer = timers.setTimeout(flush, delay)
    },
    flush(value) {
      if (value !== undefined) pending = value
      flush()
    },
    cancel() {
      if (timer !== null) timers.clearTimeout(timer)
      timer = null
      pending = null
    },
  }
}

export function stepTimelineYear(year, delta, min, max) {
  const next = year + delta
  return Math.max(min, Math.min(max, next === 0 ? Math.sign(delta) : next))
}

export function timelineOwnsKey(event) {
  return event.defaultPrevented || !!event.target?.closest?.(
    'input, select, textarea, [contenteditable="true"], [role="slider"], .event-rail'
  )
}
