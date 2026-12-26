// Keep each picture's ordinary file link for new tabs and script-free visits.
(() => {
  const viewer = document.querySelector('#picture-viewer');
  if (!viewer?.showModal) return;
  const pictures = [...document.querySelectorAll('figure a')];
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('#picture-caption');
  const full = viewer.querySelector('[data-full]');
  let current = 0;

  function show(index) {
    current = (index + pictures.length) % pictures.length;
    const link = pictures[current];
    image.src = full.href = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
  }

  pictures.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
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
