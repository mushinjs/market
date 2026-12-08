<script setup lang="ts">
import { computed } from 'vue'
import type { MarketEntry } from '../../indexer/format'
import { locale, localize, t } from '../i18n'
import { compact, GROUP_ICONS, groupOf, relative } from '../market'
import Icon from './Icon.vue'

/** One plugin in the grid, as the dashboard's market draws it. The whole card links to its page. */
const props = defineProps<{ entry: MarketEntry }>()
const group = computed(() => groupOf(props.entry))
const name = computed(() => localize(props.entry.displayName) || props.entry.name)
</script>

<template>
  <a class="card" :href="`#/plugin/${encodeURIComponent(entry.name)}`">
    <div class="top">
      <span class="thumb"><Icon :name="GROUP_ICONS[group]" /></span>
      <div class="title">
        <strong>{{ name }}</strong>
        <span class="mono pkg">{{ entry.name }}</span>
      </div>
    </div>
    <p class="desc">{{ localize(entry.description) }}</p>
    <div class="badges">
      <span class="badge">{{ t(`groups.${group}`) }}</span>
      <span v-if="entry.official" class="badge official"><Icon name="badge-check" />{{ t('official') }}</span>
      <span v-if="entry.curated" class="badge curated" :title="t('curatedHint')"><Icon name="star" />{{ t('curated') }}</span>
      <span v-if="entry.trusted && !entry.official" class="badge trusted" :title="t('trustedHint')"><Icon name="shield-check" />{{ t('trusted') }}</span>
    </div>
    <!-- Room for the counts of a content pack (flows, tests, pages), which come later. -->
    <div class="foot">
      <span v-if="entry.monthlyDownloads" class="stat" :title="t('downloadsSource', { from: entry.monthlyDownloads.from, to: entry.monthlyDownloads.to })"><Icon name="download" />{{ compact(entry.monthlyDownloads.count, locale) }}</span>
      <span v-if="entry.updatedAt" class="stat"><Icon name="clock" />{{ relative(entry.updatedAt, locale) }}</span>
      <span class="spacer" />
      <span class="stat mono version" :title="entry.requires?.mushin ? t('needs', { range: entry.requires.mushin }) : undefined">v{{ entry.version }}</span>
    </div>
  </a>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 184px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--s1);
  color: var(--fg);
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.card:hover,
.card:focus-visible {
  border-color: var(--primary);
  box-shadow: var(--shadow-pop);
  text-decoration: none;
  transform: translateY(-1px);
}

.top {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--s2);
  color: var(--fg2);
  font-size: 20px;
}

.card:hover .thumb {
  background: var(--primary-soft);
  color: var(--primary);
}

.title {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.title strong {
  font-size: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pkg {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: var(--fg3);
}

.desc {
  flex: 1;
  margin: 0;
  color: var(--fg2);
  font-size: 13px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.foot {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--fg3);
  font-size: 12px;
}

.stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.stat.mono {
  font-size: 11.5px;
}

.version {
  max-width: 40%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.spacer {
  flex: 1;
}
</style>
