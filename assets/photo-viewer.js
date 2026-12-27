/* Tap a photo to see it full screen. Photos inside links or buttons keep their normal action. */
(function () {
  var photos = [].filter.call(document.querySelectorAll('img'), function (img) {
    return !img.closest('a, button, nav, footer');
  });
  if (!photos.length) return;

  var css = document.createElement('style');
  css.textContent =
    '.kv-zoomable{cursor:zoom-in}' +
    '.kv-viewer{position:fixed;inset:0;z-index:2147483647;display:none;background:rgba(5,5,8,.97);cursor:zoom-out}' +
    '.kv-viewer.open{display:block}' +
    '.kv-viewer img{position:absolute;top:60px;left:8px;width:calc(100% - 16px);height:calc(100% - 76px);max-width:none;max-height:none;margin:0;border:0;border-radius:0;box-shadow:none;transform:none;object-fit:contain;background:transparent}' +
    '.kv-viewer button{position:absolute;top:10px;right:12px;width:44px;height:44px;border-radius:50%;border:1px solid #f4c542;background:#0b0b0f;color:#fff;font:24px/1 sans-serif;cursor:pointer}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'kv-viewer';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Full screen photo');
  var big = document.createElement('img');
  var close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close photo');
  box.appendChild(big);
  box.appendChild(close);
  document.body.appendChild(box);

  var last = null, overflow = '';

  function open(img) {
    last = img;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    box.classList.add('open');
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    history.pushState({ kvPhoto: true }, '');   /* so the phone's Back button closes the photo */
    close.focus({ preventScroll: true });
  }
  function hide() {
    if (!box.classList.contains('open')) return;
    box.classList.remove('open');
    document.documentElement.style.overflow = overflow;
    big.removeAttribute('src');
    if (last) last.focus({ preventScroll: true });
  }
  function dismiss() {
    if (history.state && history.state.kvPhoto) history.back();
    else hide();
  }

  photos.forEach(function (img) {
    img.classList.add('kv-zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'View full screen: ' + (img.alt || 'photo'));
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });
  box.addEventListener('click', dismiss);
  window.addEventListener('popstate', hide);
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') dismiss();
    if (e.key === 'Tab') { e.preventDefault(); close.focus(); }
  });
})();
