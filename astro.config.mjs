import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import {
  rehypeRichMedia,
  remarkCustomMediaBlocks,
  remarkGithubAlerts
} from './src/lib/markdown-plugins.mjs';

export default defineConfig({
  site: 'https://info.atmoomen.top',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always'
  },
  i18n: {
    defaultLocale: 'zh-cn',
    locales: ['zh-cn', 'ja', 'ko'],
    routing: {
      prefixDefaultLocale: false
    }
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkCustomMediaBlocks, remarkGithubAlerts],
      rehypePlugins: [rehypeRichMedia]
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      }
    }
  }
});
