<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from './components/Icon.vue'
import { locale, setLocale, t } from './i18n'
import { load, store } from './market'
import HomeView from './views/HomeView.vue'
import PluginView from './views/PluginView.vue'

// ---- routes: #/ and #/plugin/<package>, so links can be shared ----

const hash = ref(location.hash)
const onHash = () => {
  hash.value = location.hash
  window.scrollTo({ top: 0 })
}
onMounted(() => window.addEventListener('hashchange', onHash))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash))
const pluginName = computed(() => {
  const match = /^#\/plugin\/(.+)$/.exec(hash.value)
  return match ? decodeURIComponent(match[1]!) : undefined
})

// ---- theme: the system's, unless chosen here ----

const THEME_KEY = 'mushin-market.theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const chosen = ref<'light' | 'dark' | undefined>((() => {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : undefined
  } catch {
    return undefined
  }
})())
const systemDark = ref(media.matches)
media.addEventListener('change', (event) => (systemDark.value = event.matches))
const dark = computed(() => (chosen.value ? chosen.value === 'dark' : systemDark.value))
watch(dark, (value) => document.documentElement.setAttribute('data-theme', value ? 'dark' : 'light'), { immediate: true })
function toggleTheme() {
  chosen.value = dark.value ? 'light' : 'dark'
  try {
    localStorage.setItem(THEME_KEY, chosen.value)
  } catch {}
}

watch(locale, () => (document.title = t('title')), { immediate: true })
onMounted(() => {
  document.documentElement.lang = locale.value
  void load()
})
</script>

<template>
  <header class="top">
    <div class="top-inner">
      <a href="#/" class="brand">
        <span class="logo"><Icon name="store" /></span>
        <span>{{ t('title') }}</span>
      </a>
      <div class="tools">
        <button type="button" class="tool" :title="dark ? t('themeLight') : t('themeDark')" :aria-label="dark ? t('themeLight') : t('themeDark')" @click="toggleTheme">
          <Icon :name="dark ? 'sun' : 'moon'" />
        </button>
        <button type="button" class="tool" @click="setLocale(locale === 'en' ? 'zh-CN' : 'en')">
          <Icon name="languages" /><span class="tool-text">{{ t('language') }}</span>
        </button>
        <a class="tool" href="https://github.com/mushinjs/mushin" target="_blank" rel="noopener" aria-label="GitHub"><Icon name="github" /></a>
      </div>
    </div>
  </header>

  <main class="main">
    <div v-if="store.loading && !store.index" class="state">{{ t('loading') }}</div>
    <div v-else-if="store.error && !store.index" class="state error">
      <Icon name="triangle-alert" :size="28" />
      <p>{{ t('failed', { error: store.error }) }}</p>
      <button type="button" class="button" @click="load"><Icon name="refresh-cw" />{{ t('retry') }}</button>
    </div>
    <PluginView v-else-if="pluginName" :name="pluginName" />
    <HomeView v-else />
  </main>

  <footer class="foot">
    <div class="foot-inner">
      <p>{{ t('footerAbout') }} <a href="https://github.com/mushinjs/mushin" target="_blank" rel="noopener">mushinjs/mushin</a></p>
      <p>
        <span v-for="(part, index) in t('footerPublish', { keyword: '\u0000' }).split('\u0000')" :key="index">{{ part }}<code v-if="index === 0" class="mono">mushin-plugin</code></span>
        {{ t('footerLists') }}
        <a href="https://github.com/mushinjs/market/blob/main/indexer/README.md" target="_blank" rel="noopener">{{ t('footerHow') }}</a>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.top {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--s1) 88%, transparent);
  backdrop-filter: blur(8px);
}

.top-inner,
.main,
.foot-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.top-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--fg);
  font-size: 15px;
  font-weight: 650;
}

.brand:hover {
  text-decoration: none;
}

.logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--primary);
  color: var(--primary-fg);
  font-size: 17px;
}

.tools {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tool {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  min-width: 32px;
  justify-content: center;
  padding: 0 8px;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--fg2);
  font-size: 13px;
  cursor: pointer;
}

.tool:hover {
  background: var(--s2);
  color: var(--fg);
  text-decoration: none;
}

.tool .lucide {
  font-size: 17px;
}

.main {
  min-height: calc(100vh - 56px - 120px);
  padding-top: 28px;
  padding-bottom: 48px;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 0;
  color: var(--fg2);
  text-align: center;
}

.state.error {
  color: var(--bad);
}

.state p {
  margin: 0;
  max-width: 520px;
}

.foot {
  border-top: 1px solid var(--line);
  background: var(--s1);
}

.foot-inner {
  padding-top: 20px;
  padding-bottom: 28px;
  color: var(--fg3);
  font-size: 12.5px;
}

.foot-inner p {
  margin: 0 0 6px;
}

code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--s2);
  font-size: 12px;
}

@media (max-width: 640px) {
  .top-inner,
  .main,
  .foot-inner {
    padding: 0 16px;
  }

  .main {
    padding-top: 20px;
  }

  .foot-inner {
    padding-top: 16px;
  }

  .tool-text {
    display: none;
  }

  .brand span:last-child {
    font-size: 14px;
  }
}
</style>
