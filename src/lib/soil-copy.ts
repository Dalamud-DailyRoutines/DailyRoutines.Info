export interface SoilFeatureItem {
  title: string;
  desc: string;
  icon: 'ci' | 'shield' | 'windows' | 'server' | 'unlock' | 'sparkles';
}

export interface SoilRepoItem {
  name: string;
  role: string;
  url: string;
}

export const SOIL_COPY = {
  title: 'XIVLauncherCN (Soil)',
  subtitle: '面向 Windows x64 的高性能、功能完备且开源《最终幻想14》国服社区启动器。',
  freeLine: '完全开源免费 · 无任何付费功能 · 谨防倒卖受骗',
  envTags: ['Windows 10 2004+ / 11 x64', '.NET 10', 'WPF', 'GPL-3.0'],
  hero: {
    downloadLabel: '下载最新版',
    downloadSubFallback: '通过本站边缘节点加速下载',
    releasesFallbackLabel: 'GitHub Releases',
    sourceLabel: 'GitHub 源码',
    changelogSummary: '更新说明',
    changelogLoading: '正在加载…',
    changelogEmpty: '暂无更新说明，可前往 GitHub Releases 查看。',
    downloadToast: '已开始下载 XIVLauncherCN (Soil) 最新安装包'
  },
  screenshotAlt: 'XIVLauncherCN (Soil) 启动器界面',
  featuresHeading: '分支特性',
  features: [
    {
      title: '自动构建发布',
      desc: 'GitHub Actions 自动构建并发布，产物与校验完全公开。',
      icon: 'ci'
    },
    {
      title: '账号级设备隔离',
      desc: '支持按账号独立配置设备信息，零数据上报逻辑。',
      icon: 'shield'
    },
    {
      title: '桌面端精简架构',
      desc: '精简跨平台冗余代码，启动与响应更轻量。',
      icon: 'windows'
    },
    {
      title: '资源完全自治',
      desc: '资源组织清晰可见，无需第三方私人云服务器托管。',
      icon: 'server'
    },
    {
      title: '无版本与插件封禁',
      desc: '移除启动版本强校验与插件黑名单限制。',
      icon: 'unlock'
    },
    {
      title: '深度界面与逻辑重构',
      desc: '持续优化 UI 排版、交互逻辑与日常启动体验。',
      icon: 'sparkles'
    }
  ] as readonly SoilFeatureItem[],
  requirements: {
    heading: '环境与注意事项',
    systemTitle: '运行环境',
    systemBody:
      '仅支持 Windows 10 (2004+) / Windows 11 x64，不支持 Linux、macOS 与 Steam；依赖缺失请安装官方 .NET 10 Desktop Runtime (x64)。',
    syncTitle: '避免云同步占用',
    syncBody:
      '切勿将安装目录与 %APPDATA%\\XIVLauncherCN 纳入 OneDrive、群晖 Drive 等云盘同步范围，否则自动更新与数据库读写期间极易报错。'
  },
  ecosystem: {
    heading: '自维护开源生态',
    repos: [
      {
        name: 'FFXIVQuickLauncher',
        role: '启动器本体',
        url: 'https://github.com/AtmoOmen/FFXIVQuickLauncher'
      },
      {
        name: 'Dalamud (Soil)',
        role: 'Dalamud 分支',
        url: 'https://github.com/Dalamud-DailyRoutines/Dalamud'
      },
      {
        name: 'DalamudAssets',
        role: '静态资源',
        url: 'https://github.com/Dalamud-DailyRoutines/DalamudAssets'
      },
      {
        name: 'PluginDistD17',
        role: '插件分发',
        url: 'https://github.com/Dalamud-DailyRoutines/PluginDistD17'
      }
    ] as readonly SoilRepoItem[]
  },
  credits: {
    thanksLine: '鸣谢：goatcorp/FFXIVQuickLauncher · 社区贡献者 · JetBrains OSS Sponsorship',
    jetbrainsUrl: 'https://www.jetbrains.com/community/opensource/#support',
    disclaimer:
      '非官方第三方启动器，与 SQUARE ENIX、盛趣游戏无附属关系；使用风险请自行评估，不承诺对所有环境异常提供即时支持。'
  }
} as const;
