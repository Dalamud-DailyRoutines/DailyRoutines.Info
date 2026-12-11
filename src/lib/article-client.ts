import { copyToClipboard, showToast } from './site-ui';

function bindReadingProgress(): void {
  const root = document.documentElement;
  const progressBar = document.querySelector<HTMLElement>('.dr-reading-progress__bar');

  if (!progressBar) {
    return;
  }

  let frameId = 0;
  const update = () => {
    frameId = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    progressBar.style.setProperty('--dr-read-progress', progress.toFixed(4));
  };

  const requestUpdate = () => {
    if (frameId !== 0) {
      return;
    }

    frameId = window.requestAnimationFrame(update);
  };

  const enableFallback = () => {
    if (root.classList.contains('dr-progress-fallback')) {
      requestUpdate();
      return;
    }

    root.classList.remove('dr-progress-timeline');
    root.classList.add('dr-progress-fallback');
    requestUpdate();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  };

  if (!CSS.supports('animation-timeline: scroll()')) {
    enableFallback();
    return;
  }

  root.classList.add('dr-progress-timeline');

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      if (window.scrollY !== 0) {
        return;
      }

      const computedTransform = window.getComputedStyle(progressBar).transform;
      const scaleX =
        computedTransform === 'none'
          ? 1
          : Number.parseFloat(computedTransform.match(/^matrix\(([^,]+)/)?.[1] ?? '1');

      if (!Number.isFinite(scaleX) || scaleX > 0.05) {
        enableFallback();
      }
    });
  });
}

function bindZoomableImages(): void {
  const overlay = document.querySelector<HTMLElement>('.dr-media-overlay');
  const overlayImage = overlay?.querySelector<HTMLImageElement>('.dr-media-overlay__image');

  if (!overlay || !overlayImage) {
    return;
  }

  if (overlay.parentElement !== document.body) {
    document.body.append(overlay);
  }

  let lastFocused: HTMLElement | null = null;

  const closeOverlay = () => {
    overlay.hidden = true;
    overlayImage.removeAttribute('src');
    overlayImage.removeAttribute('alt');
    document.body.classList.remove('dr-media-overlay-open');
    lastFocused?.focus();
    lastFocused = null;
  };

  const openOverlay = (target: HTMLImageElement) => {
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    overlayImage.src = target.currentSrc || target.src;
    overlayImage.alt = target.alt;
    overlay.hidden = false;
    document.body.classList.add('dr-media-overlay-open');
    overlay.focus();
  };

  const zoomableImages = document.querySelectorAll<HTMLImageElement>(
    '.dr-doc-content img[data-dr-zoomable="true"]'
  );

  for (const image of zoomableImages) {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');

    image.addEventListener('click', () => openOverlay(image));
    image.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return;
      }

      event.preventDefault();
      openOverlay(image);
    });
  }

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      closeOverlay();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) {
      closeOverlay();
    }
  });
}

function bindArticleVideos(): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const videos = document.querySelectorAll<HTMLVideoElement>(
    '.dr-doc-content video[data-dr-video="true"]'
  );

  if (videos.length === 0) {
    return;
  }

  const applyReducedMotionState = () => {
    for (const video of videos) {
      if (!reduceMotion.matches) {
        continue;
      }

      video.autoplay = false;
      video.pause();
    }
  };

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target as HTMLVideoElement;

            if (!entry.isIntersecting) {
              video.pause();
              continue;
            }

            if (!reduceMotion.matches && video.dataset.drAutoplay === 'true') {
              void video.play().catch(() => {});
            }
          }
        },
        {
          rootMargin: '96px 0px'
        }
      )
    : null;

  for (const video of videos) {
    video.dataset.drAutoplay = String(video.autoplay);

    video.addEventListener(
      'loadedmetadata',
      () => {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          video.style.setProperty('--dr-video-ratio', `${video.videoWidth} / ${video.videoHeight}`);
        }
      },
      { once: true }
    );

    observer?.observe(video);
  }

  applyReducedMotionState();
  reduceMotion.addEventListener('change', applyReducedMotionState);
}

function bindCodeCopyButtons(): void {
  const main = document.querySelector<HTMLElement>('[data-docs-main]');
  const copyLabel = main?.dataset.copyCode ?? '复制';
  const copiedLabel = main?.dataset.codeCopied ?? '已复制';
  const blocks = document.querySelectorAll<HTMLPreElement>('.dr-doc-content pre:not([data-dr-copy-init])');

  for (const pre of blocks) {
    pre.dataset.drCopyInit = '1';
    const wrapper = document.createElement('div');
    wrapper.className = 'dr-code-block';
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.append(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dr-code-copy-btn';
    btn.textContent = copyLabel;
    btn.setAttribute('aria-label', copyLabel);

    btn.addEventListener('click', () => {
      const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      btn.classList.add('is-copied');
      btn.textContent = copiedLabel;

      void copyToClipboard(code).then((ok) => {
        if (ok) {
          showToast({ message: copiedLabel, tone: 'success' });
        } else {
          btn.classList.remove('is-copied');
          btn.textContent = copyLabel;
        }
      });

      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = copyLabel;
      }, 1800);
    });

    wrapper.append(btn);
  }
}

function bindHeadingAnchors(): void {
  const main = document.querySelector<HTMLElement>('[data-docs-main]');
  const copiedMsg = main?.dataset.linkCopied ?? '已复制链接';
  const headings = document.querySelectorAll<HTMLElement>(
    '.dr-doc-content :is(h2, h3, h4)[id]:not([data-dr-anchor-init])'
  );

  for (const heading of headings) {
    heading.dataset.drAnchorInit = '1';
    heading.classList.add('dr-heading-anchor-host');

    const anchor = document.createElement('button');
    anchor.type = 'button';
    anchor.className = 'dr-heading-anchor';
    anchor.textContent = '#';
    anchor.setAttribute('aria-label', copiedMsg);

    anchor.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(heading.id)}`;
      window.history.replaceState(null, '', `#${encodeURIComponent(heading.id)}`);
      void copyToClipboard(url).then((ok) => {
        if (ok) {
          showToast({ message: copiedMsg, tone: 'success' });
        }
      });
    });

    heading.append(anchor);
  }
}

function bindArticleShortcuts(): void {
  const prevLink = document.querySelector<HTMLAnchorElement>('[data-pager-prev]');
  const nextLink = document.querySelector<HTMLAnchorElement>('[data-pager-next]');

  if (!prevLink && !nextLink) {
    return;
  }

  window.addEventListener('keydown', (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      (document.activeElement as HTMLElement | null)?.isContentEditable ||
      document.querySelector('dialog[open]')
    ) {
      return;
    }

    if (event.key === '[' && prevLink) {
      event.preventDefault();
      prevLink.click();
    } else if (event.key === ']' && nextLink) {
      event.preventDefault();
      nextLink.click();
    }
  });
}

function bindImageComparisons(): void {
  const containers = document.querySelectorAll<HTMLElement>('.dr-img-comp:not([data-dr-init])');

  for (const container of containers) {
    container.dataset.drInit = '1';
    const before = container.querySelector<HTMLElement>('.dr-img-comp__before');
    const slider = container.querySelector<HTMLElement>('.dr-img-comp__slider');
    if (!before || !slider) {
      continue;
    }

    let dragging = false;

    const slide = (e: MouseEvent | TouchEvent) => {
      if (!dragging) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
      before.style.width = `${pct}%`;
      slider.style.left = `${pct}%`;
    };

    container.addEventListener('mousedown', (e) => {
      dragging = true;
      e.preventDefault();
    });

    container.addEventListener('touchstart', () => {
      dragging = true;
    }, { passive: true });

    const stop = () => {
      dragging = false;
    };

    window.addEventListener('mousemove', slide);
    window.addEventListener('touchmove', slide, { passive: true });
    window.addEventListener('mouseup', stop);
    window.addEventListener('touchend', stop);
  }
}

function bindImageGalleries(): void {
  const galleries = document.querySelectorAll<HTMLElement>('.dr-img-gallery:not([data-dr-init])');

  for (const gallery of galleries) {
    gallery.dataset.drInit = '1';
    const track = gallery.querySelector<HTMLElement>('.dr-img-gallery__track');
    const slides = gallery.querySelectorAll<HTMLElement>('.dr-img-gallery__slide');
    const prevBtn = gallery.querySelector<HTMLElement>('.dr-img-gallery__prev');
    const nextBtn = gallery.querySelector<HTMLElement>('.dr-img-gallery__next');
    const dots = gallery.querySelectorAll<HTMLElement>('.dr-img-gallery__dot');
    const counter = gallery.querySelector<HTMLElement>('.dr-img-gallery__counter');

    if (!track || slides.length === 0) {
      continue;
    }

    gallery.querySelectorAll('img').forEach((img) => {
      img.setAttribute('draggable', 'false');
    });

    if (slides.length <= 1) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      const dotsContainer = gallery.querySelector<HTMLElement>('.dr-img-gallery__dots');
      if (dotsContainer) dotsContainer.style.display = 'none';
      if (counter) counter.style.display = 'none';
      continue;
    }

    let index = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragOffset = 0;
    let startX = 0;
    let startY = 0;
    let isTouch = false;
    let dragStarted = false;

    const total = slides.length;

    const goTo = (targetIndex: number) => {
      index = ((targetIndex % total) + total) % total;
      track.style.transform = `translateX(-${index * 100}%)`;

      dots.forEach((dot, i) => {
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });

      if (counter) {
        counter.textContent = `${index + 1} / ${total}`;
      }
    };

    const goNext = () => goTo(index + 1);
    const goPrev = () => goTo(index - 1);

    prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      goPrev();
    });

    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      goNext();
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goTo(i);
      });
    });

    gallery.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(total - 1);
      }
    });

    const handleDragMove = (clientX: number) => {
      dragOffset = clientX - dragStartX;
      if (Math.abs(dragOffset) > 5) {
        dragStarted = true;
      }
      const pct = -index * 100 + (dragOffset / gallery.offsetWidth) * 100;
      track.style.transform = `translateX(${pct}%)`;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging) return;
      handleDragMove(e.clientX);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!dragging) return;
      const clientX = e.touches[0].clientX;
      const clientY = e.touches[0].clientY;

      const deltaX = Math.abs(clientX - startX);
      const deltaY = Math.abs(clientY - startY);

      if (deltaX > deltaY && deltaX > 5 && e.cancelable) {
        e.preventDefault();
      }

      handleDragMove(clientX);
    };

    const handleDragEnd = () => {
      if (!dragging) return;
      dragging = false;

      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleDragEnd);

      track.style.transition = '';

      const threshold = gallery.offsetWidth * 0.15;

      if (dragOffset < -threshold) {
        goNext();
      } else if (dragOffset > threshold) {
        goPrev();
      } else {
        goTo(index);
      }

      if (dragStarted) {
        const preventClick = (evt: MouseEvent) => {
          evt.stopPropagation();
          evt.preventDefault();
          window.removeEventListener('click', preventClick, true);
        };
        window.addEventListener('click', preventClick, true);
      }

      dragOffset = 0;
      dragStarted = false;
    };

    const handleDragStart = (clientX: number, clientY: number) => {
      dragging = true;
      dragStarted = false;
      startX = clientX;
      startY = clientY;
      dragStartX = clientX;
      dragOffset = 0;
      track.style.transition = 'none';

      if (isTouch) {
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleDragEnd);
      } else {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleDragEnd);
      }
    };

    gallery.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('.dr-img-gallery__prev, .dr-img-gallery__next, .dr-img-gallery__dot')) {
        return;
      }
      isTouch = false;
      handleDragStart(e.clientX, e.clientY);
    });

    gallery.addEventListener(
      'touchstart',
      (e) => {
        if ((e.target as HTMLElement).closest('.dr-img-gallery__prev, .dr-img-gallery__next, .dr-img-gallery__dot')) {
          return;
        }
        isTouch = true;
        handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    goTo(0);
  }
}

bindReadingProgress();
bindCodeCopyButtons();
bindHeadingAnchors();
bindArticleShortcuts();
bindImageComparisons();
bindImageGalleries();
bindZoomableImages();
bindArticleVideos();
