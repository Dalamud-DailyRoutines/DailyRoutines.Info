export type SiteLocale = 'root' | 'ja' | 'ko';

export interface LocaleConfig {
  key: SiteLocale;
  code: string;
  lang: string;
  label: string;
  routePrefix: string;
}

export const LOCALES: readonly LocaleConfig[] = [
  { key: 'root', code: 'zh', lang: 'zh-CN', label: '简体中文', routePrefix: '' },
  { key: 'ja', code: 'ja', lang: 'ja-JP', label: '日本語', routePrefix: '/ja' },
  { key: 'ko', code: 'ko', lang: 'ko-KR', label: '한국어', routePrefix: '/ko' }
];

export const DEFAULT_LOCALE: SiteLocale = 'root';

export function getLocaleConfig(locale: SiteLocale): LocaleConfig {
  return LOCALES.find((item) => item.key === locale) ?? LOCALES[0];
}

export function isNonRootLocale(value: string | undefined): value is 'ja' | 'ko' {
  return value === 'ja' || value === 'ko';
}

export interface CategoryMeta {
  sourceDir: string;
  slug: string;
  order: number;
  titles: Record<SiteLocale, string>;
}

export const CATEGORY_CONFIGS: readonly CategoryMeta[] = [
  {
    sourceDir: 'Changelog',
    slug: 'changelog',
    order: 100,
    titles: {
      root: '更新日志',
      ja: '更新履歴',
      ko: '업데이트 내역'
    }
  },
  {
    sourceDir: 'FAQ',
    slug: 'faq',
    order: 90,
    titles: {
      root: '常见问题',
      ja: 'よくある質問',
      ko: '자주 묻는 질문'
    }
  },
  {
    sourceDir: 'Development',
    slug: 'development',
    order: 80,
    titles: {
      root: '开发文档',
      ja: '開発ドキュメント',
      ko: '개발 문서'
    }
  },
  {
    sourceDir: 'Others',
    slug: 'others',
    order: 10,
    titles: {
      root: '其他内容',
      ja: 'その他',
      ko: '기타'
    }
  }
];

export interface SiteUiCopy {
  title: string;
  description: string;
  nav: {
    home: string;
    dailyRoutines: string;
    soil: string;
    docs: string;
    authors: string;
    sidebarEntry: string;
    sidebarCategories: string;
    menuLabel: string;
    closeMenu: string;
  };
  search: {
    label: string;
    cancel: string;
    placeholder: string;
    devWarning: string;
    commandsHeading: string;
    docsHeading: string;
    hint: string;
    cmdCopyRepo: string;
    cmdCopyRepoDesc: string;
    cmdDrHome: string;
    cmdInstallGuide: string;
    cmdAuthors: string;
    cmdSoilHome: string;
    cmdSoilDownload: string;
    cmdSoilRequirements: string;
    cmdSoilReleases: string;
    cmdDocs: string;
    cmdCopyPageLink: string;
    cmdTheme: string;
  };
  toast: {
    undo: string;
    copiedRepo: string;
    copyFailed: string;
    themeSwitchedLight: string;
    themeSwitchedDark: string;
    filterCleared: string;
  };
  theme: {
    label: string;
    light: string;
    dark: string;
  };
  language: {
    label: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    freeLine: string;
    copyBtn: string;
    copiedBtn: string;
    installCta: string;
    docsCta: string;
    discordCta: string;
    metaVersionLabel: string;
    metaApiLabel: string;
    metaFallback: string;
    previewAlt: string;
    installHeading: string;
    steps: {
      title: string;
      desc: string;
    }[];
    verifyNote: string;
    discordVerifyBtn: string;
    latest: string;
    viewAllChangelog: string;
    authorsLabel: string;
    authorsCta: string;
    transifexLabel: string;
    discordLabel: string;
    githubLabel: string;
    disclaimer: string;
    categories: string;
    articleCount: string;
    openCategory: string;
    noDescription: string;
  };
  authors: {
    title: string;
    subtitle: string;
    totalBadge: string;
    supportBadge: string;
    voluntaryNotice: string;
    searchPlaceholder: string;
    filterAll: string;
    filterWithSupport: string;
    clearFilters: string;
    emptyTitle: string;
    emptyDesc: string;
    githubBtn: string;
    supportAfdian: string;
    supportKofi: string;
    supportOther: string;
    supportTitleAttr: string;
    backToHome: string;
  };
  docs: {
    overviewTitle: string;
    articleListTitle: string;
    emptyCategory: string;
    emptyCategoryAction: string;
    filterPlaceholder: string;
    clearFilters: string;
    filterEmptyTitle: string;
    filterEmptyDesc: string;
    matchCount: string;
    copyLink: string;
    linkCopied: string;
    copyCode: string;
    codeCopied: string;
    readingTime: string;
    backToTop: string;
    expandMore: string;
    collapseList: string;
    overviewStats: string;
    quickSearchHint: string;
    toggleCategory: string;
    lastUpdated: string;
    prev: string;
    next: string;
  };
  notFound: {
    title: string;
    heading: string;
    message: string;
    backHome: string;
  };
}

export const SITE_COPY: Record<SiteLocale, SiteUiCopy> = {
  root: {
    title: 'Daily Routines',
    description: 'Daily Routines 官网、Dalamud 插件库链、安装验证指引、开发者名录与文档中心。',
    nav: {
      home: 'Daily Routines',
      dailyRoutines: 'Daily Routines',
      soil: 'XIVLauncherCN (Soil)',
      docs: '文档中心',
      authors: '开发者',
      sidebarEntry: '站点入口',
      sidebarCategories: '内容分区',
      menuLabel: '打开导航菜单',
      closeMenu: '关闭导航菜单'
    },
    search: {
      label: '搜索或指令',
      cancel: '关闭',
      placeholder: '输入指令、模块名或文档关键词...',
      devWarning: '开发模式下未生成 Pagefind 索引，快捷指令可正常使用。',
      commandsHeading: '快捷指令',
      docsHeading: '文档结果',
      hint: '↑↓ 选择 · Enter 执行 · Esc 关闭',
      cmdCopyRepo: '复制 Daily Routines 插件库链',
      cmdCopyRepoDesc: 'https://plugins.atmoomen.top/pluginmaster.json',
      cmdDrHome: '前往 Daily Routines 官网',
      cmdInstallGuide: '查看安装与验证指引',
      cmdAuthors: '浏览开发者名录',
      cmdSoilHome: '前往 XIVLauncherCN (Soil)',
      cmdSoilDownload: '下载 XIVLauncherCN (Soil) 最新版',
      cmdSoilRequirements: '查看 Soil 环境与防云同步提示',
      cmdSoilReleases: '打开 Soil GitHub Releases',
      cmdDocs: '进入文档中心',
      cmdCopyPageLink: '复制当前页面链接',
      cmdTheme: '切换浅色 / 深色主题'
    },
    toast: {
      undo: '撤销',
      copiedRepo: '已复制插件库链',
      copyFailed: '复制失败，请手动复制',
      themeSwitchedLight: '已切换为浅色主题',
      themeSwitchedDark: '已切换为深色主题',
      filterCleared: '已重置筛选'
    },
    theme: {
      label: '切换主题',
      light: '浅色模式',
      dark: '深色模式'
    },
    language: {
      label: '选择语言'
    },
    home: {
      heroTitle: 'Daily Routines',
      heroSubtitle: '开箱即用、高性能、涵盖近 400 个易用性改动与自动化模块的 Dalamud 插件。',
      freeLine: '完全免费 · 无任何付费功能 · 谨防倒卖受骗',
      copyBtn: '复制',
      copiedBtn: '已复制',
      installCta: '安装与验证',
      docsCta: '文档中心',
      discordCta: 'Discord',
      metaVersionLabel: '版本',
      metaApiLabel: 'API',
      metaFallback: '长期稳定库链 · 支持 Dalamud 自动更新',
      previewAlt: 'Daily Routines 主界面预览',
      installHeading: '安装与验证',
      steps: [
        {
          title: '复制库链',
          desc: '复制上方第三方插件库链接。'
        },
        {
          title: '填入设置',
          desc: 'Dalamud 设置 → 插件 → 第三方插件，填入库链并保存。'
        },
        {
          title: '安装插件',
          desc: '在插件列表中搜索 Daily Routines 并安装。'
        },
        {
          title: '免费验证',
          desc: '前往 Discord 完成定期、免费的在线验证。'
        }
      ],
      verifyNote:
        '插件完全免费提供，从未通过任何渠道或委托任何人售卖，也无任何付费解锁功能。为遏制 6.X 版本频发的倒卖与篡改署名行为，7.0 起对部分模块采取定期、免费的在线验证模式。',
      discordVerifyBtn: '前往 Discord 验证',
      latest: '最近更新',
      viewAllChangelog: '全部日志',
      authorsLabel: '开发者',
      authorsCta: '查看全部',
      transifexLabel: 'Transifex 翻译',
      discordLabel: 'Discord',
      githubLabel: 'GitHub',
      disclaimer:
        '第三方社区工具，与 SQUARE ENIX、盛趣游戏无附属关系；使用风险请自行评估，不承诺对所有环境异常提供即时支持。',
      categories: '内容分区',
      articleCount: '篇文章',
      openCategory: '查看分区',
      noDescription: '暂无简介'
    },
    authors: {
      title: '开发者名录',
      subtitle: '参与 Daily Routines 开发与维护的社区贡献者',
      totalBadge: '位开发者',
      supportBadge: '位含赞助渠道',
      voluntaryNotice:
        '以下赞助链接均为纯自愿支持，无法因赞助给出任何承诺、回报或解锁任何插件功能。',
      searchPlaceholder: '搜索名称或 GitHub ID...',
      filterAll: '全部',
      filterWithSupport: '仅看含赞助',
      clearFilters: '重置',
      emptyTitle: '无匹配开发者',
      emptyDesc: '请更换关键词或重置筛选条件。',
      githubBtn: 'GitHub',
      supportAfdian: '爱发电',
      supportKofi: 'Ko-fi',
      supportOther: '支持',
      supportTitleAttr: '纯自愿赞助，无任何功能解锁或回报',
      backToHome: '返回首页'
    },
    docs: {
      overviewTitle: '文档中心',
      articleListTitle: '文章列表',
      emptyCategory: '当前分类暂时还没有文章。',
      emptyCategoryAction: '返回文档中心',
      filterPlaceholder: '筛选当前分类文章...',
      clearFilters: '重置',
      filterEmptyTitle: '无匹配文章',
      filterEmptyDesc: '请尝试更换关键词或重置筛选条件。',
      matchCount: '篇',
      copyLink: '复制链接',
      linkCopied: '已复制链接',
      copyCode: '复制',
      codeCopied: '已复制',
      readingTime: '分钟阅读',
      backToTop: '返回顶部',
      expandMore: '展开其余 {count} 篇',
      collapseList: '收起',
      overviewStats: '{categories} 个分区 · {articles} 篇文章',
      quickSearchHint: '搜索文档、模块或执行快捷指令...',
      toggleCategory: '展开或收起分区',
      lastUpdated: '最后更新',
      prev: '上一篇',
      next: '下一篇'
    },
    notFound: {
      title: '页面未找到',
      heading: '404 · 页面未找到',
      message: '请求的地址不存在或已被迁移，请返回首页或文档中心继续浏览。',
      backHome: '返回首页'
    }
  },
  ja: {
    title: 'Daily Routines',
    description: 'Daily Routines 公式サイト、Dalamud リポジトリ URL、導入・認証ガイド、開発者一覧、ドキュメント。',
    nav: {
      home: 'Daily Routines',
      dailyRoutines: 'Daily Routines',
      soil: 'XIVLauncherCN (Soil)',
      docs: 'ドキュメント',
      authors: '開発者',
      sidebarEntry: 'サイト',
      sidebarCategories: 'カテゴリ',
      menuLabel: 'メニューを開く',
      closeMenu: 'メニューを閉じる'
    },
    search: {
      label: '検索・コマンド',
      cancel: '閉じる',
      placeholder: 'コマンドやドキュメントを検索...',
      devWarning: '開発モードでは検索インデックスが生成されません。コマンドは利用可能です。',
      commandsHeading: 'クイックコマンド',
      docsHeading: 'ドキュメント検索結果',
      hint: '↑↓ 選択 · Enter 実行 · Esc 閉じる',
      cmdCopyRepo: 'Daily Routines リポジトリ URL をコピー',
      cmdCopyRepoDesc: 'https://plugins.atmoomen.top/pluginmaster.json',
      cmdDrHome: 'Daily Routines ホームへ',
      cmdInstallGuide: '導入・認証ガイドを見る',
      cmdAuthors: '開発者一覧を開く',
      cmdSoilHome: 'XIVLauncherCN (Soil) へ',
      cmdSoilDownload: 'XIVLauncherCN (Soil) 最新版をダウンロード',
      cmdSoilRequirements: '動作環境と注意点を見る',
      cmdSoilReleases: 'GitHub Releases を開く',
      cmdDocs: 'ドキュメントへ',
      cmdCopyPageLink: 'このページのリンクをコピー',
      cmdTheme: 'ライト / ダークテーマを切替'
    },
    toast: {
      undo: '元に戻す',
      copiedRepo: 'リポジトリ URL をコピーしました',
      copyFailed: 'コピーに失敗しました',
      themeSwitchedLight: 'ライトテーマに切り替えました',
      themeSwitchedDark: 'ダークテーマに切り替えました',
      filterCleared: 'フィルターをリセットしました'
    },
    theme: {
      label: 'テーマ切替',
      light: 'ライト',
      dark: 'ダーク'
    },
    language: {
      label: '言語を選択'
    },
    home: {
      heroTitle: 'Daily Routines',
      heroSubtitle: '300+ Dalamud 自動化・快適性向上モジュール群',
      freeLine: '完全無料 · 有料アンロック機能なし · 転売にご注意ください',
      copyBtn: 'コピー',
      copiedBtn: 'コピー済み',
      installCta: '導入と認証',
      docsCta: 'ドキュメント',
      discordCta: 'Discord',
      metaVersionLabel: 'Ver',
      metaApiLabel: 'API',
      metaFallback: '恒久リポジトリ URL · 自動更新対応',
      previewAlt: 'Daily Routines 画面プレビュー',
      installHeading: '導入と無料オンライン認証',
      steps: [
        {
          title: 'URL をコピー',
          desc: '上のリポジトリ URL をコピーします。'
        },
        {
          title: 'Dalamud に追加',
          desc: '設定 → 実験的機能（サードパーティ製）に貼り付けて保存します。'
        },
        {
          title: 'インストール',
          desc: 'プラグイン一覧から Daily Routines を検索して導入します。'
        },
        {
          title: '無料認証',
          desc: '公式 Discord で定期・無料のオンライン認証を完了します。'
        }
      ],
      verifyNote:
        '本プラグインは完全無料で提供されており、いかなる販売・有料アンロック機能もありません。6.X での転売や署名改ざんを抑止するため、7.0 より一部モジュールに定期的・無料のオンライン認証を導入しています。',
      discordVerifyBtn: 'Discord で認証',
      latest: '最近の更新',
      viewAllChangelog: 'すべて見る',
      authorsLabel: '開発者',
      authorsCta: '一覧を見る',
      transifexLabel: 'Transifex 翻訳',
      discordLabel: 'Discord',
      githubLabel: 'GitHub',
      disclaimer:
        'サードパーティ製ツールであり SQUARE ENIX とは無関係です。自己責任でご利用ください。',
      categories: 'カテゴリ',
      articleCount: '記事',
      openCategory: 'カテゴリを開く',
      noDescription: '説明はまだありません'
    },
    authors: {
      title: '開発者一覧',
      subtitle: 'Daily Routines の開発・保守に参加しているコミュニティ開発者',
      totalBadge: '名',
      supportBadge: '名が支援リンク設定',
      voluntaryNotice:
        '支援リンクは純粋な任意支援のためのものであり、機能アンロックや何らかの見返りはありません。',
      searchPlaceholder: '開発者名または GitHub ID で検索...',
      filterAll: 'すべて',
      filterWithSupport: '支援リンクあり',
      clearFilters: 'リセット',
      emptyTitle: '該当する開発者がいません',
      emptyDesc: '検索条件を変更するかリセットしてください。',
      githubBtn: 'GitHub',
      supportAfdian: 'Afdian',
      supportKofi: 'Ko-fi',
      supportOther: '支援',
      supportTitleAttr: '純粋な任意支援（見返り・機能制限解除なし）',
      backToHome: 'ホームへ戻る'
    },
    docs: {
      overviewTitle: 'ドキュメント',
      articleListTitle: '記事一覧',
      emptyCategory: 'このカテゴリにはまだ記事がありません。',
      emptyCategoryAction: 'ドキュメントへ戻る',
      filterPlaceholder: 'このカテゴリ内を検索...',
      clearFilters: 'リセット',
      filterEmptyTitle: '一致する記事がありません',
      filterEmptyDesc: 'キーワードを変更するかフィルターをリセットしてください。',
      matchCount: '件',
      copyLink: 'リンクをコピー',
      linkCopied: 'コピーしました',
      copyCode: 'コピー',
      codeCopied: 'コピー済み',
      readingTime: '分で読めます',
      backToTop: 'トップへ戻る',
      expandMore: '残り {count} 件を表示',
      collapseList: '折りたたむ',
      overviewStats: '{categories} カテゴリ · {articles} 記事',
      quickSearchHint: 'ドキュメント検索やコマンド実行...',
      toggleCategory: 'カテゴリを開閉',
      lastUpdated: '最終更新',
      prev: '前の記事',
      next: '次の記事'
    },
    notFound: {
      title: 'ページが見つかりません',
      heading: '404 · ページが見つかりません',
      message: 'お探しのページは存在しないか移動された可能性があります。',
      backHome: 'ホームへ戻る'
    }
  },
  ko: {
    title: 'Daily Routines',
    description: 'Daily Routines 공식 홈페이지, Dalamud 저장소 링크, 설치 및 인증 안내, 개발자 목록, 문서 센터.',
    nav: {
      home: 'Daily Routines',
      dailyRoutines: 'Daily Routines',
      soil: 'XIVLauncherCN (Soil)',
      docs: '문서',
      authors: '개발자',
      sidebarEntry: '사이트',
      sidebarCategories: '분류',
      menuLabel: '메뉴 열기',
      closeMenu: '메뉴 닫기'
    },
    search: {
      label: '검색 및 명령',
      cancel: '닫기',
      placeholder: '명령 또는 문서 검색...',
      devWarning: '개발 모드에서는 검색 인덱스가 생성되지 않습니다. 빠른 명령은 사용 가능합니다.',
      commandsHeading: '빠른 명령',
      docsHeading: '문서 결과',
      hint: '↑↓ 이동 · Enter 실행 · Esc 닫기',
      cmdCopyRepo: 'Daily Routines 저장소 URL 복사',
      cmdCopyRepoDesc: 'https://plugins.atmoomen.top/pluginmaster.json',
      cmdDrHome: 'Daily Routines 홈으로',
      cmdInstallGuide: '설치 및 인증 안내 보기',
      cmdAuthors: '개발자 목록 열기',
      cmdSoilHome: 'XIVLauncherCN (Soil) 홈으로',
      cmdSoilDownload: 'XIVLauncherCN (Soil) 최신 버전 다운로드',
      cmdSoilRequirements: '시스템 요구사항 보기',
      cmdSoilReleases: 'GitHub Releases 열기',
      cmdDocs: '문서 센터로 이동',
      cmdCopyPageLink: '현재 페이지 링크 복사',
      cmdTheme: '라이트 / 다크 테마 전환'
    },
    toast: {
      undo: '실행 취소',
      copiedRepo: '저장소 URL 을 복사했습니다',
      copyFailed: '복사에 실패했습니다',
      themeSwitchedLight: '라이트 테마로 전환했습니다',
      themeSwitchedDark: '다크 테마로 전환했습니다',
      filterCleared: '필터를 초기화했습니다'
    },
    theme: {
      label: '테마 전환',
      light: '라이트',
      dark: '다크'
    },
    language: {
      label: '언어 선택'
    },
    home: {
      heroTitle: 'Daily Routines',
      heroSubtitle: '300+ Dalamud 자동화 및 편의성 모듈 모음',
      freeLine: '완전 무료 · 유료 잠금 해제 기능 없음 · 무단 판매 사기 주의',
      copyBtn: '복사',
      copiedBtn: '복사됨',
      installCta: '설치 및 인증',
      docsCta: '문서 센터',
      discordCta: 'Discord',
      metaVersionLabel: 'Ver',
      metaApiLabel: 'API',
      metaFallback: '안정적인 저장소 URL · 자동 업데이트 지원',
      previewAlt: 'Daily Routines 화면 미리보기',
      installHeading: '설치 및 무료 온라인 인증',
      steps: [
        {
          title: 'URL 복사',
          desc: '상단의 저장소 주소를 복사합니다.'
        },
        {
          title: 'Dalamud 추가',
          desc: '설정 → 플러그인 → 서드파티 플러그인에 붙여넣고 저장합니다.'
        },
        {
          title: '플러그인 설치',
          desc: '플러그인 목록에서 Daily Routines 를 검색해 설치합니다.'
        },
        {
          title: '무료 인증',
          desc: '공식 Discord 에서 정기 무료 온라인 인증을 완료합니다.'
        }
      ],
      verifyNote:
        '본 플러그인은 완전 무료이며 어떠한 유료 판매나 잠금 해제 기능도 없습니다. 6.X 의 무단 판매 및 서명 변조를 막기 위해 7.0 부터 일부 모듈에 정기 무료 온라인 인증을 적용하고 있습니다.',
      discordVerifyBtn: 'Discord 인증 이동',
      latest: '최근 업데이트',
      viewAllChangelog: '전체 보기',
      authorsLabel: '개발자',
      authorsCta: '전체 보기',
      transifexLabel: 'Transifex 번역',
      discordLabel: 'Discord',
      githubLabel: 'GitHub',
      disclaimer:
        '비공식 서드파티 도구이며 SQUARE ENIX 와 무관합니다. 사용에 따른 책임은 본인에게 있습니다.',
      categories: '분류',
      articleCount: '개 문서',
      openCategory: '분류 열기',
      noDescription: '설명이 아직 없습니다'
    },
    authors: {
      title: '개발자 목록',
      subtitle: 'Daily Routines 개발과 유지보수에 참여한 커뮤니티 기여자',
      totalBadge: '명',
      supportBadge: '명 후원 링크',
      voluntaryNotice:
        '표시된 후원 링크는 순수 자발적 지원용이며, 어떠한 약속이나 기능 잠금 해제를 제공하지 않습니다.',
      searchPlaceholder: '이름 또는 GitHub ID 검색...',
      filterAll: '전체',
      filterWithSupport: '후원 링크만',
      clearFilters: '초기화',
      emptyTitle: '일치하는 개발자가 없습니다',
      emptyDesc: '검색어를 변경하거나 필터를 초기화해 주세요.',
      githubBtn: 'GitHub',
      supportAfdian: 'Afdian',
      supportKofi: 'Ko-fi',
      supportOther: '후원',
      supportTitleAttr: '순수 자발적 후원 (기능 잠금 해제 또는 대가 없음)',
      backToHome: '홈으로'
    },
    docs: {
      overviewTitle: '문서',
      articleListTitle: '문서 목록',
      emptyCategory: '이 분류에는 아직 문서가 없습니다.',
      emptyCategoryAction: '문서 센터로 돌아가기',
      filterPlaceholder: '현재 분류 내 문서 필터...',
      clearFilters: '초기화',
      filterEmptyTitle: '일치하는 문서가 없습니다',
      filterEmptyDesc: '검색어를 변경하거나 필터를 초기화해 주세요.',
      matchCount: '개',
      copyLink: '링크 복사',
      linkCopied: '링크 복사됨',
      copyCode: '복사',
      codeCopied: '복사됨',
      readingTime: '분 소요',
      backToTop: '맨 위로',
      expandMore: '나머지 {count}개 더 보기',
      collapseList: '접기',
      overviewStats: '{categories}개 분류 · {articles}개 문서',
      quickSearchHint: '문서 검색 또는 빠른 명령 실행...',
      toggleCategory: '분류 펼치기/접기',
      lastUpdated: '최근 수정',
      prev: '이전 문서',
      next: '다음 문서'
    },
    notFound: {
      title: '페이지를 찾을 수 없습니다',
      heading: '404 · 페이지를 찾을 수 없습니다',
      message: '요청하신 페이지가 존재하지 않거나 이동되었습니다.',
      backHome: '홈으로 돌아가기'
    }
  }
};
