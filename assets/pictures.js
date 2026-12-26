// Keep each picture's ordinary file link for new tabs and script-free visits.
(() => {
  const viewer = document.querySelector('#picture-viewer');
  if (!viewer?.showModal) return;
  const pictures = [...document.querySelectorAll('figure a')];
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('#picture-caption');
  const full = viewer.querySelector('[data-full]');
  const strip = viewer.querySelector('.picture-strip');
  let current = 0;

  // Build only on demand. Arrow keys move between pictures with one stop
  // in the tab order for the whole strip.
  function buildStrip() {
    if (strip.childElementCount) return;
    pictures.forEach((link, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.tabIndex = -1;
      item.setAttribute('aria-label', link.closest('figure').querySelector('figcaption').textContent);
      const thumb = link.querySelector('img').cloneNode();
      thumb.alt = '';
      thumb.loading = 'lazy';
      item.append(thumb);
      item.addEventListener('click', () => show(index));
      strip.append(item);
    });
  }

  function centerPicture() {
    const item = strip.children[current];
    if (item) strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
  }

  function show(index) {
    buildStrip();
    const previous = strip.children[current];
    previous.removeAttribute('aria-current');
    previous.tabIndex = -1;
    current = (index + pictures.length) % pictures.length;
    const selected = strip.children[current];
    selected.setAttribute('aria-current', 'true');
    selected.tabIndex = 0;
    if (strip.contains(document.activeElement)) selected.focus({ preventScroll: true });
    centerPicture();
    const link = pictures[current];
    image.src = full.href = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
  }

  function bindViewer(link, index) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
      centerPicture();
    });
  }
  pictures.forEach(bindViewer);

  // Reuse the gallery's images and captions. The feature names still jump
  // to each group, and samples open that exact picture in the same viewer.
  for (const heading of document.querySelectorAll('.features [data-sample]')) {
    const index = pictures.findIndex(link => link.href.endsWith('/' + heading.dataset.sample + '.jpg'));
    if (index < 0) continue;
    const original = pictures[index];
    const sample = original.cloneNode(true);
    sample.className = 'feature-sample';
    sample.setAttribute('aria-label', original.closest('figure').querySelector('figcaption').textContent);
    bindViewer(sample, index);
    heading.append(sample);
  }

  new ResizeObserver(centerPicture).observe(strip);
  viewer.querySelector('[data-previous]').addEventListener('click', () => show(current - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
