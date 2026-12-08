<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import { computed, ref } from 'vue'
import Icon from '../components/Icon.vue'
import { locale, localize, t } from '../i18n'
import { compact, entryNamed, GROUP_ICONS, groupOf, relative } from '../market'

/** One plugin's page: what it is, how to install it, its README summary, versions and details. */
const props = defineProps<{ name: string }>()

const entry = computed(() => entryNamed(props.name))
const group = computed(() => (entry.value ? groupOf(entry.value) : 'other'))
const title = computed(() => (entry.value ? localize(entry.value.displayName) || entry.value.name : props.name))

const md = new MarkdownIt({ html: false, linkify: true })
const defaultLink = md.renderer.rules.link_open ?? ((tokens, index, options, _env, self) => self.renderToken(tokens, index, options))
md.renderer.rules.link_open = (tokens, index, options, env, self) => {
  tokens[index]!.attrSet('target', '_blank')
  tokens[index]!.attrSet('rel', 'noopener noreferrer')
  return defaultLink(tokens, index, options, env, self)
}
const readme = computed(() => (entry.value?.readme ? md.render(entry.value.readme) : ''))

const npmUrl = computed(() => `https://www.npmjs.com/package/${props.name}`)
const command = computed(() => `npm install ${props.name}@${entry.value?.version}`)
const dashboardUrl = computed(() => `http://127.0.0.1:5160/plugins/market?open=${encodeURIComponent(props.name)}`)
const date = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(locale.value) : '')

const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(command.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {}
}

/** Releases, plus the current preview; older previews are left out. */
const versions = computed(() => (entry.value?.versions ?? []).filter((item) => !item.version.includes('-') || item.version === entry.value?.next))

const requires = computed(() => Object.entries(entry.value?.requires?.plugins ?? {}))
const optional = computed(() => Object.entries(entry.value?.optional?.plugins ?? {}))
const inMarket = (name: string) => !!entryNamed(name)
const depName = (name: string) => {
  const found = entryNamed(name)
  return found ? localize(found.displayName) || name : name
}
</script>

<template>
  <a href="#/" class="back"><Icon name="arrow-left" />{{ t('back') }}</a>

  <p v-if="!entry" class="missing">{{ t('notFound', { name }) }}</p>
  <div v-else class="layout">
    <article class="main">
      <header class="head">
        <span class="thumb"><Icon :name="GROUP_ICONS[group]" /></span>
        <div class="head-text">
          <h1>{{ title }}</h1>
          <span class="mono pkg">{{ entry.name }}</span>
          <div class="badges">
            <span class="badge">{{ t(`groups.${group}`) }}</span>
            <span v-if="entry.official" class="badge official"><Icon name="badge-check" />{{ t('official') }}</span>
            <span v-if="entry.curated" class="badge curated" :title="t('curatedHint')"><Icon name="star" />{{ t('curated') }}</span>
            <span v-if="entry.trusted" class="badge trusted" :title="t('trustedHint')"><Icon name="shield-check" />{{ t('trusted') }}</span>
          </div>
        </div>
      </header>
      <p class="desc">{{ localize(entry.description) }}</p>

      <section class="install">
        <h2>{{ t('install') }}</h2>
        <p>{{ entry.official ? t('installOfficial') : t('installDashboard', { name: entry.name }) }}</p>
        <a class="button primary" :href="dashboardUrl" target="_blank" rel="noopener" :title="t('openDashboardHint')"><Icon name="store" />{{ t('openDashboard') }}</a>
        <template v-if="!entry.official">
          <p class="sub">{{ t('installCli') }}</p>
          <div class="command">
            <code class="mono">{{ command }}</code>
            <button type="button" class="copy" :aria-label="t('copy')" @click="copy"><Icon :name="copied ? 'check' : 'copy'" />{{ copied ? t('copied') : t('copy') }}</button>
          </div>
          <p class="sub">{{ t('installCliAfter') }}</p>
        </template>
      </section>

      <section>
        <h2>{{ t('readme') }}</h2>
        <!-- eslint-disable-next-line vue/no-v-html -- markdown-it with html off: raw HTML in a README is escaped. -->
        <div v-if="readme" class="readme" v-html="readme" />
        <p v-else class="faint">{{ t('noReadme') }}</p>
        <a :href="npmUrl" target="_blank" rel="noopener">{{ t('readmeFull') }} <Icon name="external-link" /></a>
      </section>

      <section v-if="versions.length">
        <h2>{{ t('versions') }}</h2>
        <ul class="versions">
          <li v-for="version in versions" :key="version.version">
            <span class="mono">{{ version.version }}</span>
            <span class="faint">{{ date(version.time) }}</span>
            <span v-if="version.deprecated" class="badge curated">{{ t('deprecated') }}</span>
            <span v-else class="faint mono">{{ version.mushin ? t('versionNeeds', { range: version.mushin }) : t('anyVersion') }}</span>
          </li>
        </ul>
      </section>
    </article>

    <aside class="side">
      <h2>{{ t('details') }}</h2>
      <dl>
        <dt>{{ t('version') }}</dt>
        <dd class="mono">{{ entry.version }}<template v-if="entry.next"> · {{ t('next') }} {{ entry.next }}</template></dd>
        <dt>{{ t('mushin') }}</dt>
        <dd class="mono">{{ entry.requires?.mushin ?? t('anyVersion') }}</dd>
        <dt>{{ t('kind') }}</dt>
        <dd>{{ t(`kinds.${entry.kind}`) }}</dd>
        <template v-if="entry.platforms?.length">
          <dt>{{ t('platforms') }}</dt>
          <dd>{{ entry.platforms.join(', ') }}</dd>
        </template>
        <template v-if="entry.monthlyDownloads">
          <dt>{{ t('monthlyLabel') }}</dt>
          <dd :title="t('downloadsSource', { from: entry.monthlyDownloads.from, to: entry.monthlyDownloads.to })">{{ compact(entry.monthlyDownloads.count, locale) }} <span class="faint">npmmirror</span></dd>
        </template>
        <template v-if="entry.updatedAt">
          <dt>{{ t('published') }}</dt>
          <dd>{{ date(entry.updatedAt) }} · {{ relative(entry.updatedAt, locale) }}</dd>
        </template>
        <template v-if="entry.publisher">
          <dt>{{ t('publisher') }}</dt>
          <dd>{{ entry.publisher }}</dd>
        </template>
        <template v-if="entry.license">
          <dt>{{ t('license') }}</dt>
          <dd>{{ entry.license }}</dd>
        </template>
      </dl>

      <template v-if="requires.length">
        <h3>{{ t('requires') }}</h3>
        <ul class="deps">
          <li v-for="[dep, range] in requires" :key="dep">
            <a v-if="inMarket(dep)" :href="`#/plugin/${encodeURIComponent(dep)}`">{{ depName(dep) }}</a>
            <span v-else class="mono">{{ dep }}</span>
            <span class="faint mono">{{ range }}</span>
          </li>
        </ul>
      </template>
      <template v-if="optional.length">
        <h3>{{ t('optional') }}</h3>
        <ul class="deps">
          <li v-for="[dep, range] in optional" :key="dep">
            <a v-if="inMarket(dep)" :href="`#/plugin/${encodeURIComponent(dep)}`">{{ depName(dep) }}</a>
            <span v-else class="mono">{{ dep }}</span>
            <span class="faint mono">{{ range }}</span>
          </li>
        </ul>
      </template>

      <h3>{{ t('links') }}</h3>
      <ul class="links">
        <li><a :href="npmUrl" target="_blank" rel="noopener"><Icon name="package" />{{ t('npm') }}</a></li>
        <li v-if="entry.repository"><a :href="entry.repository" target="_blank" rel="noopener"><Icon name="github" />{{ t('repository') }}</a></li>
        <li v-if="entry.homepage"><a :href="entry.homepage" target="_blank" rel="noopener"><Icon name="external-link" />{{ t('homepage') }}</a></li>
      </ul>
    </aside>
  </div>
</template>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 18px;
  color: var(--fg2);
  font-size: 13px;
}

.missing {
  padding: 60px 0;
  color: var(--fg2);
  text-align: center;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 24px;
  align-items: start;
}

.main,
.side {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--s1);
}

.head {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 28px;
}

.head-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}

.pkg {
  color: var(--fg3);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.desc {
  margin: 16px 0 0;
  font-size: 15px;
  line-height: 1.65;
}

section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

h2 {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 650;
}

h3 {
  margin: 18px 0 8px;
  color: var(--fg3);
  font-size: 12.5px;
  font-weight: 500;
}

.install p {
  margin: 0 0 12px;
  color: var(--fg2);
  line-height: 1.6;
}

.install .sub {
  margin: 14px 0 8px;
  font-size: 13px;
}

.command {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 8px 12px;
  border-radius: 8px;
  background: var(--s2);
}

.command code {
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  white-space: nowrap;
  font-size: 13px;
}

.copy {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: 6px;
  background: var(--s1);
  color: var(--fg2);
  font-size: 12px;
  cursor: pointer;
}

.readme {
  margin-bottom: 10px;
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.readme :deep(h1),
.readme :deep(h2),
.readme :deep(h3) {
  margin: 16px 0 8px;
  font-size: 16px;
}

.readme :deep(pre) {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--s2);
  overflow-x: auto;
  font-size: 12.5px;
}

.readme :deep(code) {
  font-family: var(--mono);
  font-size: 12.5px;
}

.readme :deep(img) {
  max-width: 100%;
}

.versions,
.deps,
.links {
  margin: 0;
  padding: 0;
  list-style: none;
}

.versions li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  min-height: 30px;
  font-size: 13px;
}

.faint {
  color: var(--fg3);
  font-size: 12.5px;
}

.side h2 {
  margin-bottom: 12px;
}

dl {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 8px 14px;
  margin: 0;
  font-size: 13px;
}

dt {
  color: var(--fg3);
}

dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.deps li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
}

.links li {
  padding: 4px 0;
  font-size: 13px;
}

.links a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

@media (max-width: 860px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .main,
  .side {
    padding: 18px 16px;
  }

  .thumb {
    width: 46px;
    height: 46px;
    font-size: 24px;
  }

  h1 {
    font-size: 20px;
  }
}
</style>
