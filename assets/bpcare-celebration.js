/* Taiwan-only IAP campaign. Keep the original page usable without JavaScript. */
(function () {
  'use strict';
  const START = Date.parse('2026-12-08T00:00:00+08:00');
  // Apple ASC end date 2026-12-11 maps to 2026-12-10 23:00 in Taiwan.
  const END = Date.parse('2026-12-10T23:00:00+08:00');
  const STORE = 'https://apps.apple.com/tw/app/id6816619503';
  const CAMPAIGN = 'bpcare-100-20261208';
  function isActive(now) { return now >= START && now < END; }
  function remaining(now) {
    const seconds = Math.max(0, Math.ceil((END - now) / 1000));
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(n => String(n).padStart(2, '0'));
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { START, END, isActive, remaining };
    return;
  }
  if (!isActive(Date.now())) return;

  const isBPCareHome = ['/bpcare/', '/bpcare/index.html'].includes(location.pathname);
  const home = isBPCareHome && document.querySelector('[data-bpcare-promo="hero"]');
  const source = location.pathname.split('/').filter(Boolean)[0] || 'esimmanager';
  const destination = '/bpcare/?utm_source=' + encodeURIComponent(source) +
    '&utm_medium=website&utm_campaign=' + CAMPAIGN + '#anniversary-offer';
  const mounts = document.querySelectorAll('[data-bpcare-promo]');
  const originalPrices = [];
  let dialog;
  let timer;
  let expired = false;
  let previousFocus;
  let originalOverflow;
  let returnFocus;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function track(action) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'bpcare_promotion_' + action, {
        campaign_id: CAMPAIGN, source_page: source, transport_type: 'beacon'
      });
    }
  }
  function content(modal) {
    const titleId = modal ? 'bp-celebration-title' : 'bp-offer-title';
    return `<div class="bp-offer-art" aria-hidden="true"><div class="bp-offer-orbit"></div><span class="bp-offer-hundred">100<span>+</span></span><span class="bp-offer-art-caption">THANK YOU</span></div>
      <div class="bp-offer-copy">
        <div class="bp-offer-brand"><img src="/assets/bpcare-icon.png" width="40" height="40" alt=""><span>我的血壓<span class="bp-offer-brand-note">台灣 iOS 限定</span></span></div>
        <p class="bp-offer-kicker">謝謝每一份支持 · 歡慶破百</p>
        <h2 id="${titleId}">歡慶破百<span>限時半價！</span></h2>
        <p class="bp-offer-item">永久移除廣告 · 一次買斷</p>
        <div class="bp-offer-price"><del>NT$120</del><strong><span>NT$</span>60</strong><b>50% OFF</b></div>
        <p class="bp-offer-deadline">優惠至 <time datetime="2026-12-10T23:00:00+08:00">2026/12/10 23:00</time>（台灣時間）</p>
        <div class="bp-offer-countdown" aria-hidden="true"><span>優惠倒數</span><b data-bp-clock>-- : -- : --</b><span>時 : 分 : 秒</span></div>
        <div class="bp-offer-actions"><a class="bp-offer-cta" data-bp-store href="${STORE}" target="_blank" rel="noopener noreferrer">前往 App Store 免費下載 <span aria-hidden="true">↗</span></a>${modal ? '<button class="bp-offer-secondary" type="button" data-bp-details>查看優惠詳情 ↓</button>' : ''}</div>
        <p class="bp-offer-instructions">已安裝？打開 App → 設定 → 永久移除廣告。</p>
        <p class="bp-offer-fine">所有功能仍免費。本優惠僅限台灣 App Store 的 iOS 內購，不適用 Android。價格更新可能稍有延遲，請確認 Apple 購買畫面顯示 NT$60 後再購買。</p>
      </div>`;
  }
  function closeDialog() {
    if (!dialog || !dialog.open) return;
    dialog.close();
  }
  function burst(container) {
    if (reducedMotion.matches) return;
    const old = container.querySelector('.bp-offer-particles');
    if (old) old.remove();
    const particles = document.createElement('div');
    particles.className = 'bp-offer-particles';
    particles.setAttribute('aria-hidden', 'true');
    const colors = ['#ffe299', '#ffa9ce', '#9af6ff', '#c7a2ff', '#ffb25c'];
    for (let i = 0; i < 72; i++) {
      const bit = document.createElement('i');
      const angle = Math.PI * 2 * i / 72;
      const distance = 140 + Math.random() * 440;
      bit.style.setProperty('--x', Math.cos(angle) * distance + 'px');
      bit.style.setProperty('--y', Math.sin(angle) * distance + 'px');
      bit.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      bit.style.setProperty('--delay', Math.random() * 0.45 + 's');
      bit.style.setProperty('--color', colors[i % colors.length]);
      particles.appendChild(bit);
    }
    container.appendChild(particles);
    setTimeout(() => particles.remove(), 4200);
  }
  function showDialog() {
    if (expired || !isActive(Date.now()) || !dialog || dialog.open) return;
    previousFocus = document.activeElement;
    originalOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.querySelector('[data-bp-close]').focus({ preventScroll: true });
    burst(dialog);
    track('view');
  }
  function expire() {
    if (expired) return;
    expired = true;
    clearInterval(timer);
    closeDialog();
    if (dialog) dialog.remove();
    mounts.forEach(mount => mount.replaceChildren());
    originalPrices.forEach(([element, html]) => { element.innerHTML = html; });
    document.removeEventListener('visibilitychange', tick);
    window.removeEventListener('pageshow', tick);
  }
  function tick() {
    if (!isActive(Date.now())) { expire(); return; }
    document.querySelectorAll('[data-bp-clock]').forEach(clock => {
      clock.textContent = remaining(Date.now()).join(' : ');
    });
  }

  mounts.forEach(mount => {
    const kind = mount.dataset.bpcarePromo;
    if (mount === home) {
      mount.innerHTML = '<section class="bp-offer bp-offer-banner" id="anniversary-offer" aria-labelledby="bp-offer-title">' + content(false) + '</section>';
    } else if (kind === 'recommendation') {
      mount.innerHTML = `<a class="bp-offer-recommendation" href="${destination}" data-bp-recommendation><span class="bp-offer-mini-tag">歡慶破百 · 限時半價</span><strong>永久移除廣告 <del>NT$120</del> <b>NT$60</b></strong><span>台灣 iOS 限定 · 12/10 23:00 止 · 查看優惠 →</span></a>`;
    } else if (kind === 'pricing') {
      mount.innerHTML = '<p class="bp-offer-price-note">✦ 歡慶破百，永久移除廣告限時半價！<br>2026/12/10 23:00（台灣時間）截止，結束後恢復 NT$120。<br>僅限台灣 App Store 的 iOS 版；所有功能仍免費。</p>';
    }
  });
  document.querySelectorAll('[data-bpcare-regular-price]').forEach(price => {
    originalPrices.push([price, price.innerHTML]);
    price.innerHTML = '<del class="bp-offer-old-price">NT$120</del> <span class="bp-offer-new-price">NT$60</span><small class="bp-offer-price-label">限時半價</small>';
  });

  if (home && typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
    dialog = document.createElement('dialog');
    dialog.className = 'bp-offer bp-offer-modal';
    dialog.setAttribute('aria-labelledby', 'bp-celebration-title');
    dialog.innerHTML = '<button class="bp-offer-close" type="button" data-bp-close aria-label="關閉優惠視窗">關閉 ×</button>' + content(true);
    document.body.appendChild(dialog);
    dialog.querySelector('[data-bp-close]').addEventListener('click', closeDialog);
    dialog.addEventListener('close', () => {
      document.body.style.overflow = originalOverflow;
      const focusTarget = returnFocus || previousFocus;
      returnFocus = null;
      if (focusTarget && focusTarget.isConnected) focusTarget.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
    dialog.querySelector('[data-bp-details]').addEventListener('click', () => {
      const offer = home.querySelector('#anniversary-offer');
      returnFocus = offer.querySelector('[data-bp-store]');
      closeDialog();
      offer.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    });
    const seenKey = CAMPAIGN + ':bpcare';
    let seen = false;
    try { seen = sessionStorage.getItem(seenKey) === 'seen'; sessionStorage.setItem(seenKey, 'seen'); } catch (_) { /* Storage can be disabled. */ }
    if (!seen && !location.hash) showDialog();
  }
  document.querySelectorAll('[data-bp-store]').forEach(link => link.addEventListener('click', () => track('store_click')));
  document.querySelectorAll('[data-bp-recommendation]').forEach(link => link.addEventListener('click', () => track('recommendation_click')));
  tick();
  timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('pageshow', tick);
})();
