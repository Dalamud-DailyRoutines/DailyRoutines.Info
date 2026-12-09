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
  descriptions: Record<SiteLocale, string>;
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
    },
    descriptions: {
      root: '版本更新记录、新增模块与重要行为变更。',
      ja: 'リリースノート、新規モジュール、重要な変更点です。',
      ko: '버전 업데이트 기록, 신규 모듈, 중요한 동작 변경 사항을 정리했습니다.'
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
    },
    descriptions: {
      root: '常见问题、排查方案与日常使用说明。',
      ja: 'よくある質問、トラブルシューティング、日常的な利用ガイドです。',
      ko: '자주 묻는 질문, 문제 해결 방법, 일상적인 사용 가이드를 모았습니다.'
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
    },
    descriptions: {
      root: 'IPC 与开发集成相关说明。',
      ja: 'IPC と開発連携に関する資料です。',
      ko: 'IPC 및 개발 연동과 관련된 참고 자료입니다.'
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
    },
    descriptions: {
      root: '补充资料与其他整理内容。',
      ja: '補足資料やその他の整理済みコンテンツです。',
      ko: '보충 자료와 기타 정리된 콘텐츠입니다.'
    }
  }
];

export interface SiteUiCopy {
  title: string;
  description: string;
  nav: {
    home: string;
    docs: string;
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
    categories: string;
    latest: string;
    articleCount: string;
    openCategory: string;
    noDescription: string;
  };
  docs: {
    overviewTitle: string;
    overviewDesc: string;
    introTitle: string;
    articleListTitle: string;
    emptyCategory: string;
    onThisPage: string;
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
    title: 'Daily Routines 信息中心',
    description: 'Daily Routines 官方文档、FAQ、更新日志与开发资料中心。',
    nav: {
      home: '官网首页',
      docs: '文档中心',
      sidebarEntry: '站点入口',
      sidebarCategories: '内容分区',
      menuLabel: '打开导航菜单',
      closeMenu: '关闭导航菜单'
    },
    search: {
      label: '搜索',
      cancel: '取消',
      placeholder: '搜索文档、模块或版本...',
      devWarning: '开发模式下未生成 Pagefind 索引，请运行 npm run build 后通过 preview 验证搜索。'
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
      categories: '内容分区',
      latest: '最近更新',
      articleCount: '篇文章',
      openCategory: '查看分区',
      noDescription: '暂无简介'
    },
    docs: {
      overviewTitle: '文档中心',
      overviewDesc: '这里集中整理了 Daily Routines 的常见问题、更新日志、开发资料与其他补充内容。',
      introTitle: '分类说明',
      articleListTitle: '文章列表',
      emptyCategory: '当前分类暂时还没有文章。',
      onThisPage: '本页目录',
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
    title: 'Daily Routines インフォメーションセンター',
    description: 'Daily Routines の FAQ、更新履歴、開発資料をまとめた公式サイトです。',
    nav: {
      home: 'ホーム',
      docs: 'ドキュメント',
      sidebarEntry: 'サイト',
      sidebarCategories: 'カテゴリ',
      menuLabel: 'メニューを開く',
      closeMenu: 'メニューを閉じる'
    },
    search: {
      label: '検索',
      cancel: 'キャンセル',
      placeholder: 'ドキュメントを検索...',
      devWarning: '開発モードでは検索インデックスが生成されません。npm run build 後に確認してください。'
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
      categories: 'カテゴリ',
      latest: '最近の更新',
      articleCount: '記事',
      openCategory: 'カテゴリを開く',
      noDescription: '説明はまだありません'
    },
    docs: {
      overviewTitle: 'ドキュメント',
      overviewDesc: 'このサイトでは、Daily Routines の FAQ、更新履歴、開発資料、補足情報をまとめています。',
      introTitle: '概要',
      articleListTitle: '記事一覧',
      emptyCategory: 'このカテゴリにはまだ記事がありません。',
      onThisPage: '目次',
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
    title: 'Daily Routines 정보 센터',
    description: 'Daily Routines 공식 문서, FAQ, 업데이트 내역, 개발 자료를 모아 둔 사이트입니다.',
    nav: {
      home: '홈',
      docs: '문서',
      sidebarEntry: '사이트',
      sidebarCategories: '분류',
      menuLabel: '메뉴 열기',
      closeMenu: '메뉴 닫기'
    },
    search: {
      label: '검색',
      cancel: '취소',
      placeholder: '문서 검색...',
      devWarning: '개발 모드에서는 검색 인덱스가 생성되지 않습니다. npm run build 후 확인하세요.'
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
      categories: '분류',
      latest: '최근 업데이트',
      articleCount: '개 문서',
      openCategory: '분류 열기',
      noDescription: '설명이 아직 없습니다'
    },
    docs: {
      overviewTitle: '문서',
      overviewDesc: '이 사이트에서는 Daily Routines 의 FAQ, 업데이트 내역, 개발 자료, 보충 정보를 한곳에서 확인할 수 있습니다.',
      introTitle: '개요',
      articleListTitle: '문서 목록',
      emptyCategory: '이 분류에는 아직 문서가 없습니다.',
      onThisPage: '목차',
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
