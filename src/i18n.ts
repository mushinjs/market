import { ref } from 'vue'

export type Locale = 'en' | 'zh-CN'

const messages = {
  en: {
    title: 'Mushin.js plugin market',
    tagline: 'Platform adapters, model providers, AI and features for your Mushin.js bots. Install them from the dashboard in one click.',
    search: 'Search plugins',
    groups: {
      all: 'All', bot: 'Bot plugins', bundle: 'Integration packs', adapter: 'Platform adapters', provider: 'Model providers',
      ai: 'AI and agents', feature: 'Features', core: 'Foundation', example: 'Examples', other: 'Other',
    },
    origin: { all: 'Official and community', official: 'Official', community: 'Community' },
    sort: { downloads: 'Most downloaded', updated: 'Recently updated', name: 'Name' },
    count: '{n} plugins',
    updatedAt: 'Index updated {time}',
    official: 'Official',
    trusted: 'Trusted publishing',
    trustedHint: 'Published by a CI workflow with npm Trusted Publishing: built from its public repository.',
    curated: 'Picked',
    curatedHint: 'Checked by the market maintainers.',
    monthly: '{n} in 30 days',
    monthlyLabel: 'Downloads (30 days)',
    downloadsSource: 'Downloads in the last 30 days, from npmmirror ({from} to {to})',
    needs: 'Mushin.js {range}',
    anyVersion: 'Any Mushin.js',
    empty: 'No plugins match.',
    loading: 'Loading the market…',
    failed: 'The market could not be loaded: {error}',
    retry: 'Try again',
    back: 'All plugins',
    notFound: 'There is no plugin named {name} in the market.',
    install: 'Install',
    installDashboard: 'In the Mushin.js dashboard, open Plugins → Market, search for {name} and press Install. It picks the newest version that runs on your Mushin.js and brings the plugins it needs.',
    installOfficial: 'Official plugins come with Mushin.js: turn it on in the dashboard, under Plugins. One that is not there yet can be installed from Plugins → Market.',
    openDashboard: 'Open in my dashboard',
    openDashboardHint: 'Opens this plugin in a dashboard at the default address, http://127.0.0.1:5160.',
    installCli: 'Or from a terminal, in your app folder:',
    installCliAfter: 'Then press Rescan installed plugins on the Plugins page and turn it on. With pnpm, use pnpm add.',
    copy: 'Copy',
    copied: 'Copied',
    readme: 'README',
    readmeFull: 'Full README on npm',
    noReadme: 'This package has no README.',
    versions: 'Versions',
    versionNeeds: 'needs {range}',
    deprecated: 'deprecated',
    details: 'Details',
    version: 'Latest version',
    next: 'Preview',
    kind: 'Kind',
    kinds: { app: 'App plugin', bot: 'Bot plugin' },
    category: 'Group',
    platforms: 'Platforms',
    license: 'License',
    publisher: 'Publisher',
    published: 'Published',
    requires: 'Needs plugins',
    optional: 'Works better with',
    mushin: 'Mushin.js',
    links: 'Links',
    npm: 'npm',
    repository: 'Repository',
    homepage: 'Home page',
    footerAbout: 'Mushin.js is a chatbot framework where every feature is a plugin.',
    footerPublish: 'Publish your plugin to npm with the {keyword} keyword and a mushin field in its package.json; it shows up here within half an hour.',
    footerLists: 'Picked and blocked plugins are changed by pull request to mushinjs/market.',
    footerHow: 'How the market works',
    language: '中文',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
  'zh-CN': {
    title: 'Mushin.js 插件市场',
    tagline: '平台适配器、模型供应商、AI 和各种功能，给你的 Mushin.js 机器人用。在控制台里一键安装。',
    search: '搜索插件',
    groups: {
      all: '全部', bot: '机器人插件', bundle: '整合包', adapter: '平台适配器', provider: '模型供应商',
      ai: 'AI 与智能体', feature: '功能', core: '基础', example: '示例', other: '其他',
    },
    origin: { all: '官方和社区', official: '官方', community: '社区' },
    sort: { downloads: '下载最多', updated: '最近更新', name: '名称' },
    count: '{n} 个插件',
    updatedAt: '索引更新于 {time}',
    official: '官方',
    trusted: '可信发布',
    trustedHint: '由 CI 工作流通过 npm 可信发布（Trusted Publishing）发布：是从它公开的仓库构建的。',
    curated: '精选',
    curatedHint: '经过市场维护者检查。',
    monthly: '近 30 天 {n} 次',
    monthlyLabel: '近 30 天下载',
    downloadsSource: '近 30 天的下载量，来自 npmmirror（{from} 至 {to}）',
    needs: 'Mushin.js {range}',
    anyVersion: '任意 Mushin.js 版本',
    empty: '没有符合条件的插件',
    loading: '正在加载插件市场…',
    failed: '插件市场加载失败：{error}',
    retry: '重试',
    back: '全部插件',
    notFound: '市场里没有叫 {name} 的插件。',
    install: '安装',
    installDashboard: '在 Mushin.js 控制台里打开「插件 → 市场」，搜索 {name}，点「安装」。控制台会选能在你的 Mushin.js 版本上运行的最新版，并一起装上它需要的插件。',
    installOfficial: '官方插件随 Mushin.js 一起安装：在控制台的「插件」页里启用就行。还没有的，可以在「插件 → 市场」里安装。',
    openDashboard: '在我的控制台中打开',
    openDashboardHint: '在默认地址 http://127.0.0.1:5160 的控制台里打开这个插件。',
    installCli: '也可以在应用目录的命令行里运行：',
    installCliAfter: '然后在插件页点「重新扫描插件」并启用它。用 pnpm 的应用请用 pnpm add。',
    copy: '复制',
    copied: '已复制',
    readme: '说明',
    readmeFull: '在 npm 上看完整说明',
    noReadme: '这个包没有 README。',
    versions: '版本',
    versionNeeds: '需要 {range}',
    deprecated: '已弃用',
    details: '详情',
    version: '最新版本',
    next: '预览版',
    kind: '类型',
    kinds: { app: '应用插件', bot: '机器人插件' },
    category: '分组',
    platforms: '平台',
    license: '许可证',
    publisher: '发布者',
    published: '发布时间',
    requires: '需要的插件',
    optional: '可增强',
    mushin: 'Mushin.js',
    links: '链接',
    npm: 'npm',
    repository: '代码仓库',
    homepage: '主页',
    footerAbout: 'Mushin.js 是一个机器人框架，每个功能都是插件。',
    footerPublish: '把插件发布到 npm，带上 {keyword} 关键词，并在 package.json 里写好 mushin 字段，半小时内就会出现在这里。',
    footerLists: '精选和屏蔽名单通过向 mushinjs/market 提 PR 修改。',
    footerHow: '市场是怎么运作的',
    language: 'English',
    themeLight: '浅色',
    themeDark: '深色',
  },
} as const

const KEY = 'mushin-market.locale'

function initial(): Locale {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'zh-CN') return saved
  } catch {}
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en'
}

export const locale = ref<Locale>(initial())

export function setLocale(next: Locale) {
  locale.value = next
  document.documentElement.lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {}
}

/** A message by dotted key, with `{name}` filled in. */
export function t(key: string, params: Record<string, string | number> = {}): string {
  const value = key.split('.').reduce<any>((node, part) => node?.[part], messages[locale.value])
  if (typeof value !== 'string') return key
  return value.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`))
}

/** Text in several languages, in this one, else English, else any. */
export function localize(text: string | Record<string, string> | undefined) {
  if (!text) return ''
  if (typeof text === 'string') return text
  return text[locale.value] ?? text[locale.value.split('-')[0]!] ?? text.en ?? Object.values(text)[0] ?? ''
}
