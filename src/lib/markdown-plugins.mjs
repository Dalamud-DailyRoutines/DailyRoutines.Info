import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';
import { visit } from 'unist-util-visit';

const rootDir = process.cwd();
const imageDimensionsCache = new Map();

const ALERT_LABELS = {
  root: {
    note: '注意',
    tip: '提示',
    important: '重要',
    warning: '警告',
    caution: '谨慎'
  },
  ja: {
    note: '注意',
    tip: 'ヒント',
    important: '重要',
    warning: '警告',
    caution: '注意'
  },
  ko: {
    note: '참고',
    tip: '팁',
    important: '중요',
    warning: '경고',
    caution: '주의'
  }
};

function detectLocaleFromFile(file) {
  const filePath = file?.history?.[0] ?? file?.path ?? '';
  if (/\.ja\.md$/i.test(filePath)) return 'ja';
  if (/\.ko\.md$/i.test(filePath)) return 'ko';
  return 'root';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderImgTag(url, alt, title, extraAttrs = []) {
  const attrs = [
    `src="${escapeHtml(url)}"`,
    `alt="${escapeHtml(alt || '')}"`,
    'loading="lazy"',
    'decoding="async"',
    ...extraAttrs
  ];

  if (title) {
    attrs.push(`title="${escapeHtml(title)}"`);
  }

  return `<img ${attrs.join(' ')}>`;
}

function buildImageComparisonHtml(images) {
  const [before, after] = images;
  const beforeImg = renderImgTag(before.url, before.alt, before.title);
  const afterImg = renderImgTag(after.url, after.alt, after.title);

  return [
    '<div class="dr-img-comp">',
    '  <div class="dr-img-comp__after">',
    `    ${afterImg}`,
    '  </div>',
    '  <div class="dr-img-comp__before">',
    `    ${beforeImg}`,
    '  </div>',
    '  <div class="dr-img-comp__slider">',
    '    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/><path d="m15 18-6-6 6-6"/></svg>',
    '  </div>',
    '</div>'
  ].join('\n');
}

function buildImageGalleryHtml(images) {
  const slides = images
    .map((img) => `    <div class="dr-img-gallery__slide">${renderImgTag(img.url, img.alt, img.title, ['data-dr-zoomable="true"'])}</div>`)
    .join('\n');

  const dots = images
    .map((_, i) => `    <button class="dr-img-gallery__dot" type="button" aria-label="Slide ${i + 1}" data-dr-index="${i}"></button>`)
    .join('\n');

  return [
    '<div class="dr-img-gallery" role="region" aria-label="Image Gallery" tabindex="0">',
    '  <div class="dr-img-gallery__viewport">',
    '    <div class="dr-img-gallery__track">',
    slides,
    '    </div>',
    '  </div>',
    '  <button class="dr-img-gallery__prev" type="button" aria-label="Previous">',
    '    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    '  </button>',
    '  <button class="dr-img-gallery__next" type="button" aria-label="Next">',
    '    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    '  </button>',
    '  <div class="dr-img-gallery__counter"></div>',
    '  <div class="dr-img-gallery__dots">',
    dots,
    '  </div>',
    '</div>'
  ].join('\n');
}

function collectImagesFromNodes(nodes) {
  const images = [];
  for (const node of nodes) {
    visit({ type: 'root', children: [node] }, 'image', (imgNode) => {
      images.push({
        url: imgNode.url,
        alt: imgNode.alt ?? '',
        title: imgNode.title ?? ''
      });
    });
  }
  return images;
}

function getParagraphText(node) {
  if (!node || node.type !== 'paragraph' || !Array.isArray(node.children)) {
    return '';
  }

  return node.children
    .filter((child) => child.type === 'text')
    .map((child) => child.value)
    .join('')
    .trim();
}

export function remarkCustomMediaBlocks() {
  return (tree) => {
    visit(tree, 'html', (htmlNode) => {
      if (typeof htmlNode.value === 'string' && htmlNode.value.includes('<video')) {
        htmlNode.value = enhanceRawVideoTags(htmlNode.value);
      }
    });

    if (!Array.isArray(tree.children)) {
      return;
    }

    const nextChildren = [];
    const children = tree.children;

    for (let i = 0; i < children.length; i += 1) {
      const node = children[i];

      if (node.type === 'paragraph' && Array.isArray(node.children) && node.children.length > 0) {
        const first = node.children[0];
        const last = node.children[node.children.length - 1];
        const startMatch = first?.type === 'text' ? first.value.match(/^\s*:::(img-comp|img-gallery)\s*(?:\r?\n|$)/) : null;
        const endMatch = last?.type === 'text' ? last.value.match(/(?:^|\r?\n)\s*:::\s*$/) : null;

        // 同一段落内的 :::img-comp / :::img-gallery
        if (startMatch && endMatch) {
          const kind = startMatch[1];
          const images = collectImagesFromNodes([node]);

          if (kind === 'img-comp' && images.length === 2) {
            nextChildren.push({ type: 'html', value: buildImageComparisonHtml(images) });
            continue;
          }

          if (kind === 'img-gallery' && images.length > 1) {
            nextChildren.push({ type: 'html', value: buildImageGalleryHtml(images) });
            continue;
          }

          if (kind === 'img-gallery' && images.length === 1) {
            nextChildren.push({
              type: 'paragraph',
              children: [{ type: 'image', url: images[0].url, alt: images[0].alt, title: images[0].title || null }]
            });
            continue;
          }
        }

        // 跨段落的 :::img-comp / :::img-gallery
        const singleLineStart = getParagraphText(node).match(/^:::(img-comp|img-gallery)$/);
        if (singleLineStart) {
          const kind = singleLineStart[1];
          let endIndex = -1;
          for (let j = i + 1; j < children.length; j += 1) {
            if (getParagraphText(children[j]) === ':::') {
              endIndex = j;
              break;
            }
          }

          if (endIndex !== -1) {
            const innerNodes = children.slice(i + 1, endIndex);
            const images = collectImagesFromNodes(innerNodes);

            if (kind === 'img-comp' && images.length === 2) {
              nextChildren.push({ type: 'html', value: buildImageComparisonHtml(images) });
              i = endIndex;
              continue;
            }

            if (kind === 'img-gallery' && images.length > 1) {
              nextChildren.push({ type: 'html', value: buildImageGalleryHtml(images) });
              i = endIndex;
              continue;
            }
          }
        }
      }

      nextChildren.push(node);
    }

    tree.children = nextChildren;
  };
}

export function remarkGithubAlerts() {
  return (tree, file) => {
    const locale = detectLocaleFromFile(file);
    const labels = ALERT_LABELS[locale] ?? ALERT_LABELS.root;

    visit(tree, 'blockquote', (node, index, parent) => {
      if (!parent || typeof index !== 'number' || !Array.isArray(node.children) || node.children.length === 0) {
        return;
      }

      const firstParagraph = node.children[0];
      if (firstParagraph?.type !== 'paragraph' || !Array.isArray(firstParagraph.children) || firstParagraph.children.length === 0) {
        return;
      }

      const firstText = firstParagraph.children[0];
      if (firstText?.type !== 'text') {
        return;
      }

      const match = firstText.value.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:\r?\n|$)/i);
      if (!match) {
        return;
      }

      const alertType = match[1].toLowerCase();
      const mappedVariant =
        alertType === 'tip' ? 'tip' :
        alertType === 'warning' || alertType === 'caution' ? 'caution' :
        'note';
      const title = labels[alertType] ?? labels.note;

      firstText.value = firstText.value.slice(match[0].length);
      if (!firstText.value) {
        firstParagraph.children.shift();
      }

      const bodyChildren = firstParagraph.children.length > 0
        ? node.children
        : node.children.slice(1);

      parent.children[index] = {
        type: 'drAlert',
        data: {
          hName: 'aside',
          hProperties: {
            className: ['dr-alert', `dr-alert--${mappedVariant}`],
            'data-alert-type': alertType
          }
        },
        children: [
          {
            type: 'paragraph',
            data: {
              hName: 'p',
              hProperties: { className: ['dr-alert__title'] }
            },
            children: [{ type: 'text', value: title }]
          },
          ...bodyChildren
        ]
      };
    });
  };
}

function resolvePublicImageSize(src) {
  if (!src || !src.startsWith('/assets/')) {
    return null;
  }

  if (imageDimensionsCache.has(src)) {
    return imageDimensionsCache.get(src);
  }

  const fullPath = path.join(rootDir, 'public', src.replace(/^\/+/u, ''));
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  try {
    const buffer = fs.readFileSync(fullPath);
    const result = imageSize(buffer);
    if (result?.width && result?.height) {
      const dims = { width: result.width, height: result.height };
      imageDimensionsCache.set(src, dims);
      return dims;
    }
  } catch {
    // 非标准图片格式时忽略宽高注入
  }

  return null;
}

function normalizeMediaStyle(styleValue) {
  return String(styleValue)
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !/^(width|max-width|display|margin|margin-inline|margin-left|margin-right)\s*:/i.test(part))
    .join('; ');
}

function hasParentClass(ancestors, className) {
  return ancestors.some((node) => {
    const cls = node?.properties?.className;
    return Array.isArray(cls) && cls.includes(className);
  });
}

function enhanceRawVideoTags(html) {
  if (!html.includes('<video')) {
    return html;
  }

  return html.replace(/<video\b([^>]*)>/gi, (_match, rawAttrs) => {
    let attrs = rawAttrs ?? '';

    if (/style\s*=\s*"([^"]*)"/i.test(attrs)) {
      attrs = attrs.replace(/style\s*=\s*"([^"]*)"/i, (_styleMatch, styleValue) => {
        const normalizedStyle = normalizeMediaStyle(styleValue);
        return normalizedStyle ? `style="${normalizedStyle}"` : '';
      });
    }

    if (!/\sloading\s*=/i.test(attrs)) {
      attrs += ' loading="lazy"';
    }

    if (!/\bpreload\s*=/i.test(attrs)) {
      attrs += ' preload="none"';
    }

    if (!/\bplaysinline\b/i.test(attrs)) {
      attrs += ' playsinline';
    }

    if (!/\bdata-dr-video\s*=/i.test(attrs)) {
      attrs += ' data-dr-video="true"';
    }

    return `<video${attrs}>`;
  });
}

export function rehypeRichMedia() {
  return (tree) => {
    const ancestors = [];

    const walk = (node) => {
      if (!node || typeof node !== 'object') {
        return;
      }

      if (node.type === 'raw' && typeof node.value === 'string') {
        node.value = enhanceRawVideoTags(node.value);
      }

      if (node.type === 'element') {
        if (node.tagName === 'img') {
          const props = node.properties ?? (node.properties = {});
          const src = typeof props.src === 'string' ? props.src : '';
          const inComp = hasParentClass(ancestors, 'dr-img-comp');

          if (!props.loading) props.loading = 'lazy';
          if (!props.decoding) props.decoding = 'async';

          if (!inComp && !props['data-dr-zoomable'] && !props.dataDrZoomable) {
            props['data-dr-zoomable'] = 'true';
          }

          if (!inComp && src.startsWith('/assets/')) {
            const dims = resolvePublicImageSize(src);
            if (dims) {
              props.width = dims.width;
              props.height = dims.height;
            }
          }
        } else if (node.tagName === 'video') {
          const props = node.properties ?? (node.properties = {});
          if (typeof props.style === 'string') {
            const nextStyle = normalizeMediaStyle(props.style);
            if (nextStyle) {
              props.style = nextStyle;
            } else {
              delete props.style;
            }
          }
          if (!props.loading) props.loading = 'lazy';
          if (!props.preload) props.preload = 'none';
          if (props.playsInline === undefined && props.playsinline === undefined) {
            props.playsinline = true;
          }
          props['data-dr-video'] = 'true';
        }
      }

      if (Array.isArray(node.children)) {
        ancestors.push(node);
        for (const child of node.children) {
          walk(child);
        }
        ancestors.pop();
      }
    };

    walk(tree);
  };
}
