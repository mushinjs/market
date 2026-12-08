<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MarketEntry } from '../../indexer/format'
import Icon from '../components/Icon.vue'
import PluginCard from '../components/PluginCard.vue'
import { locale, localize, t } from '../i18n'
import { entries, GROUP_ICONS, type GroupKey, groupOf, GROUPS, relative, store } from '../market'

type Origin = 'all' | 'official' | 'community'
type Sort = 'downloads' | 'updated' | 'name'

// The filters live in the query of the hash (#/?q=…&group=…), so a filtered list can be shared and Back restores it.
const params = new URLSearchParams(location.hash.split('?')[1] ?? '')
const query = ref(params.get('q') ?? '')
const group = ref<GroupKey | 'all'>((GROUPS as readonly string[]).includes(params.get('group') ?? '') ? params.get('group') as GroupKey : 'all')
const origin = ref<Origin>((['official', 'community'] as const).find((value) => value === params.get('origin')) ?? 'all')
const sort = ref<Sort>((['updated', 'name'] as const).find((value) => value === params.get('sort')) ?? 'downloads')

watch([query, group, origin, sort], () => {
  const next = new URLSearchParams()
  if (query.value.trim()) next.set('q', query.value.trim())
  if (group.value !== 'all') next.set('group', group.value)
  if (origin.value !== 'all') next.set('origin', origin.value)
  if (sort.value !== 'downloads') next.set('sort', sort.value)
  const text = next.toString()
  history.replaceState(null, '', `#/${text ? `?${text}` : ''}`)
})

const nameOf = (entry: MarketEntry) => localize(entry.displayName) || entry.name

const matching = computed(() => {
  const text = query.value.trim().toLowerCase()
  return entries.value.filter((entry) => {
    if (origin.value === 'official' && !entry.official) return false
    if (origin.value === 'community' && entry.official) return false
    if (!text) return true
    return [entry.name, nameOf(entry), localize(entry.description), ...(entry.keywords ?? [])].some((value) => value.toLowerCase().includes(text))
  })
})

const counts = computed(() => {
  const map = new Map<GroupKey, number>()
  for (const entry of matching.value) map.set(groupOf(entry), (map.get(groupOf(entry)) ?? 0) + 1)
  return map
})
const groups = computed(() => GROUPS.filter((key) => counts.value.get(key)))

const shown = computed(() => {
  const list = matching.value.filter((entry) => group.value === 'all' || groupOf(entry) === group.value)
  const by: Record<Sort, (a: MarketEntry, b: MarketEntry) => number> = {
    downloads: (a, b) => (b.monthlyDownloads?.count ?? -1) - (a.monthlyDownloads?.count ?? -1),
    updated: (a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''),
    name: (a, b) => nameOf(a).localeCompare(nameOf(b), locale.value),
  }
  return [...list].sort((a, b) => by[sort.value](a, b) || a.name.localeCompare(b.name))
})
</script>

<template>
  <section class="hero">
    <h1>{{ t('title') }}</h1>
    <p>{{ t('tagline') }}</p>
    <label class="search">
      <Icon name="search" />
      <input v-model="query" type="search" :placeholder="t('search')" :aria-label="t('search')" autofocus>
    </label>
    <p v-if="store.index" class="meta">
      {{ t('count', { n: entries.length }) }} · {{ t('updatedAt', { time: relative(store.index.generatedAt, locale) }) }}
    </p>
  </section>

  <div class="bar">
    <div class="chips" role="radiogroup">
      <button type="button" class="chip" :class="{ on: group === 'all' }" role="radio" :aria-checked="group === 'all'" @click="group = 'all'">
        {{ t('groups.all') }}<span class="n">{{ matching.length }}</span>
      </button>
      <button v-for="key in groups" :key="key" type="button" class="chip" :class="{ on: group === key }" role="radio" :aria-checked="group === key" @click="group = key">
        <Icon :name="GROUP_ICONS[key]" />{{ t(`groups.${key}`) }}<span class="n">{{ counts.get(key) }}</span>
      </button>
    </div>
    <div class="right">
      <div class="segmented" role="radiogroup">
        <button v-for="key in (['all', 'official', 'community'] as const)" :key="key" type="button" :class="{ on: origin === key }" role="radio" :aria-checked="origin === key" @click="origin = key">
          {{ t(`origin.${key}`) }}
        </button>
      </div>
      <select v-model="sort" class="sort" :aria-label="t('sort.downloads')">
        <option v-for="key in (['downloads', 'updated', 'name'] as const)" :key="key" :value="key">{{ t(`sort.${key}`) }}</option>
      </select>
    </div>
  </div>

  <div v-if="shown.length" class="grid">
    <PluginCard v-for="entry in shown" :key="entry.name" :entry="entry" />
  </div>
  <p v-else class="empty">{{ t('empty') }}</p>
</template>

<style scoped>
.hero {
  padding: 24px 0 26px;
  text-align: center;
}

h1 {
  margin: 0 0 8px;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.hero > p {
  max-width: 620px;
  margin: 0 auto;
  color: var(--fg2);
  font-size: 15px;
}

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 560px;
  height: 46px;
  margin: 22px auto 10px;
  padding: 0 16px;
  border: 1px solid var(--line-strong);
  border-radius: 23px;
  background: var(--s1);
  color: var(--fg3);
  font-size: 17px;
  box-shadow: var(--shadow);
}

.search:focus-within {
  border-color: var(--primary);
}

.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: none;
  color: var(--fg);
  font: inherit;
  font-size: 15px;
}

.hero .meta {
  color: var(--fg3);
  font-size: 12.5px;
}

.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  margin-bottom: 16px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 15px;
  background: var(--s1);
  color: var(--fg2);
  font-size: 13px;
  cursor: pointer;
}

.chip:hover {
  color: var(--fg);
}

.chip.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary);
}

.n {
  color: var(--fg3);
  font-size: 11.5px;
}

.chip.on .n {
  color: inherit;
  opacity: 0.75;
}

.right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.segmented {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  background: var(--s2);
}

.segmented button {
  height: 26px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: none;
  color: var(--fg2);
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
}

.segmented button.on {
  background: var(--s1);
  color: var(--fg);
  box-shadow: var(--shadow);
}

.sort {
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--s1);
  color: var(--fg);
  font: inherit;
  font-size: 13px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 14px;
}

.empty {
  padding: 60px 0;
  color: var(--fg3);
  text-align: center;
}

@media (max-width: 640px) {
  .hero {
    padding: 8px 0 18px;
  }

  h1 {
    font-size: 24px;
  }

  .right {
    width: 100%;
    justify-content: space-between;
  }

  .chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin: 0 -16px;
    padding: 0 16px 4px;
    scrollbar-width: none;
  }

  .chip {
    flex: none;
  }
}
</style>
