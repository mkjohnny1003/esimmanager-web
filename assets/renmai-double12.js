/* Card Master Double 12 lifetime IAP campaign. Store checkout is authoritative. */
(function () {
  'use strict';
  const START = Date.parse('2026-12-08T00:00:00+08:00');
  const END = Date.parse('2026-12-13T00:00:00+08:00');
  const CAMPAIGN = 'renmai-double12-2026';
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

  const path = location.pathname;
  const locale = path.startsWith('/renmaimaster/en/') ? 'en' :
    path.startsWith('/renmaimaster/ja/') ? 'ja' :
    path.startsWith('/renmaimaster/ko/') ? 'ko' : 'zh';
  const copy = {
    zh: { name: '人脈大師', kicker: '雙 12 限時特惠', title: '永久解鎖，限時特價', item: '去廣告 · 無限新增名片 · 商務功能', old: 'NT$150', price: 'NT$30', currency: 'NT$', amount: '30', deadline: '台灣時間 12/12 24:00 截止', countdown: '優惠倒數', unit: '時 : 分 : 秒', cta: '前往 App Store 免費下載 ↗', details: '查看優惠詳情 ↓', instruction: '已安裝？打開 App → 設定 → 永久移除廣告。', fine: '僅限 iOS App 內一次性購買。各地價格與切換時間可能不同，請以 Apple 購買確認畫面為準；Android 不適用。', close: '關閉優惠視窗', recommend: '雙 12 限時特惠 · 永久解鎖 NT$30', regular: '原價 NT$150' },
    en: { name: 'Card Master', kicker: 'Double 12 limited offer', title: 'Lifetime unlock, limited price', item: 'No ads · Unlimited new cards · Business tools', old: 'US$5.00', price: 'US$1.00', currency: 'US$', amount: '1.00', deadline: 'Ends Dec 13, 00:00 Taiwan time (Dec 12, 24:00)', countdown: 'Time remaining', unit: 'hr : min : sec', cta: 'Get the free app on the App Store ↗', details: 'See offer details ↓', instruction: 'Already installed? Open Settings → Lifetime Unlock.', fine: 'One-time iOS in-app purchase. Storefront prices and changeover times may vary. Confirm the price in Apple’s purchase sheet. Not available on Android.', close: 'Close offer', recommend: 'Double 12 offer · Lifetime unlock US$1.00', regular: 'Regularly US$5.00' },
    ja: { name: 'Card Master', kicker: 'ダブル12 期間限定セール', title: '永久アンロックを特別価格で', item: '広告なし · 名刺を無制限に追加 · ビジネス機能', old: '¥800', price: '¥150', currency: '¥', amount: '150', deadline: '台湾時間 12月12日 24:00 まで', countdown: '残り時間', unit: '時 : 分 : 秒', cta: 'App Storeで無料ダウンロード ↗', details: 'セールの詳細 ↓', instruction: 'インストール済みなら、アプリの設定から永久アンロック。', fine: 'iOSアプリ内の買い切り購入です。ストアごとに価格の切替時刻が異なる場合があります。購入前にAppleの決済画面で価格をご確認ください。Androidは対象外です。', close: '閉じる', recommend: 'ダブル12限定 · 永久アンロック ¥150', regular: '通常 ¥800' },
    ko: { name: 'Card Master', kicker: '더블 12 기간 한정 할인', title: '평생 이용권 특별 가격', item: '광고 제거 · 명함 무제한 추가 · 비즈니스 기능', old: '₩7,700', price: '₩1,100', currency: '₩', amount: '1,100', deadline: '대만 시간 12월 13일 00:00 종료', countdown: '남은 시간', unit: '시 : 분 : 초', cta: 'App Store에서 무료 다운로드 ↗', details: '할인 자세히 보기 ↓', instruction: '이미 설치했다면 앱 설정에서 평생 이용권을 구매하세요.', fine: 'iOS 앱 내 일회성 구매입니다. 국가별 가격 전환 시점은 다를 수 있으니 Apple 구매 확인 화면의 가격을 확인하세요. Android는 제외됩니다.', close: '할인 창 닫기', recommend: '더블 12 할인 · 평생 이용권 ₩1,100', regular: '정가 ₩7,700' }
  }[locale];
  const store = 'https://apps.apple.com/' + ({zh:'tw',en:'us',ja:'jp',ko:'kr'}[locale]) + '/app/id6809885544';
  const mounts = document.querySelectorAll('[data-renmai-promo]');
  const price = document.querySelector('[data-renmai-regular-price]');
  const originalPrice = price && price.innerHTML;
  let modal, timer, expired = false, previousFocus, originalOverflow;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function track(action) {
    if (typeof window.gtag === 'function') window.gtag('event', 'renmai_double12_' + action, { campaign_id: CAMPAIGN, transport_type: 'beacon' });
  }
  function content(isModal) {
    return `<div class="rm-offer-art" aria-hidden="true"><span class="rm-offer-stars">✦ ✧ ✦</span><strong>12<span>·</span>12</strong><small>DOUBLE 12</small></div>
      <div class="rm-offer-copy"><div class="rm-offer-brand"><img src="/renmaimaster/assets/app-icon-c61fa826.png" width="42" height="42" alt=""><span>${copy.name}</span></div>
      <p class="rm-offer-kicker">${copy.kicker}</p><h2>${copy.title}</h2><p class="rm-offer-item">${copy.item}</p>
      <div class="rm-offer-price"><del>${copy.old}</del><strong>${copy.price}</strong></div>
      <p class="rm-offer-deadline">${copy.deadline}</p><div class="rm-offer-countdown"><span>${copy.countdown}</span><b data-rm-clock>-- : -- : --</b><span>${copy.unit}</span></div>
      <a class="rm-offer-cta" data-rm-store href="${store}" target="_blank" rel="noopener noreferrer">${copy.cta}</a>
      ${isModal ? '<button class="rm-offer-secondary" type="button" data-rm-details>' + copy.details + '</button>' : ''}
      <p class="rm-offer-instruction">${copy.instruction}</p><p class="rm-offer-fine">${copy.fine}</p></div>`;
  }
  function closeModal() { if (modal && modal.open) modal.close(); }
  function expire() {
    if (expired) return;
    expired = true; clearInterval(timer); closeModal();
    if (modal) modal.remove();
    mounts.forEach(m => m.replaceChildren());
    if (price) price.innerHTML = originalPrice;
    document.removeEventListener('visibilitychange', tick);
    window.removeEventListener('pageshow', tick);
  }
  function tick() {
    if (!isActive(Date.now())) { expire(); return; }
    document.querySelectorAll('[data-rm-clock]').forEach(el => { el.textContent = remaining(Date.now()).join(' : '); });
  }
  mounts.forEach(m => {
    if (m.dataset.renmaiPromo === 'hero') m.innerHTML = '<section class="rm-offer rm-offer-banner" id="double12-offer">' + content(false) + '</section>';
    if (m.dataset.renmaiPromo === 'recommendation') m.innerHTML = '<a class="rm-offer-recommendation" href="/renmaimaster/?utm_source=related_apps&utm_medium=website&utm_campaign=' + CAMPAIGN + '#double12-offer"><strong>' + copy.recommend + '</strong><span>' + copy.regular + ' · ' + copy.deadline + ' →</span></a>';
  });
  if (price) price.innerHTML = '<del class="rm-offer-old-price">' + copy.old + '</del> <span class="rm-offer-new-price">' + copy.price + '</span><small class="rm-offer-price-label">' + copy.kicker + ' · ' + copy.deadline + '</small>';
  const home = document.querySelector('[data-renmai-promo="hero"]');
  if (home && typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
    modal = document.createElement('dialog'); modal.className = 'rm-offer rm-offer-modal';
    modal.setAttribute('aria-label', copy.kicker);
    modal.innerHTML = '<button class="rm-offer-close" type="button" data-rm-close aria-label="' + copy.close + '">×</button>' + content(true);
    document.body.appendChild(modal);
    modal.querySelector('[data-rm-close]').addEventListener('click', closeModal);
    modal.querySelector('[data-rm-details]').addEventListener('click', () => { closeModal(); home.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start'}); });
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    modal.addEventListener('close', () => { document.body.style.overflow = originalOverflow; if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true}); });
    let seen = false;
    try { seen = sessionStorage.getItem(CAMPAIGN + ':' + locale) === 'seen'; sessionStorage.setItem(CAMPAIGN + ':' + locale, 'seen'); } catch (_) { /* private browsing */ }
    if (!seen && !location.hash) { previousFocus = document.activeElement; originalOverflow = document.body.style.overflow; modal.showModal(); document.body.style.overflow = 'hidden'; modal.querySelector('[data-rm-close]').focus({preventScroll:true}); track('view'); }
  }
  document.querySelectorAll('[data-rm-store]').forEach(a => a.addEventListener('click', () => track('store_click')));
  document.querySelectorAll('.rm-offer-recommendation').forEach(a => a.addEventListener('click', () => track('recommendation_click')));
  tick(); timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick); window.addEventListener('pageshow', tick);
})();
