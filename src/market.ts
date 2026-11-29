import { computed, reactive } from 'vue'
import type { MarketEntry, MarketIndex } from '../indexer/format'
import type { IconName } from './icons'

/** The groups of the dashboard's Plugins page, in its order. */
export const GROUPS = ['bot', 'bundle', 'adapter', 'provider', 'ai', 'feature', 'core', 'example', 'other'] as const
export type GroupKey = typeof GROUPS[number]

export const GROUP_ICONS: Record<GroupKey, IconName> = {
  bot: 'bot-message-square',
  bundle: 'package',
  adapter: 'plug',
  provider: 'cpu',
  ai: 'sparkles',
  feature: 'blocks',
  core: 'server',
  example: 'flask-conical',
  other: 'puzzle',
}

const CATEGORIES = new Set<string>(['adapter', 'provider', 'ai', 'feature', 'core', 'example', 'bundle'])

/** Where the dashboard lists a plugin: bot plugins together, the rest by their category. */
export function groupOf(entry: Pick<MarketEntry, 'kind' | 'category'>): GroupKey {
  if (entry.kind === 'bot') return 'bot'
  return entry.category && CATEGORIES.has(entry.category) ? entry.category as GroupKey : 'other'
}

export const store = reactive({
  index: undefined as MarketIndex | undefined,
  loading: false,
  error: '',
})

/** Loads index.json from next to the page: the workflow publishes them together. */
export async function load() {
  store.loading = true
  store.error = ''
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}index.json`, { cache: 'no-cache' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const index = await response.json() as MarketIndex
    if (index?.format !== 1 || !Array.isArray(index.packages)) throw new Error('not a market index this page can read')
    store.index = index
  } catch (error) {
    store.error = (error as Error).message
  } finally {
    store.loading = false
  }
}

export const entries = computed(() => store.index?.packages ?? [])
export const entryNamed = (name: string) => entries.value.find((entry) => entry.name === name)

/** Relative time, such as "3 days ago", in the page's language. */
export function relative(iso: string | undefined, locale: string) {
  if (!iso) return ''
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 60) return rtf.format(-Math.max(1, minutes), 'minute')
  if (Math.abs(days) < 1) return rtf.format(-Math.round(minutes / 60), 'hour')
  if (Math.abs(days) < 30) return rtf.format(-days, 'day')
  if (Math.abs(days) < 365) return rtf.format(-Math.round(days / 30), 'month')
  return rtf.format(-Math.round(days / 365), 'year')
}

export const compact = (n: number | undefined, locale: string) => (n === undefined ? '' : new Intl.NumberFormat(locale, { notation: 'compact' }).format(n))
