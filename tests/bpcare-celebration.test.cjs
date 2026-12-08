const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');
const campaign = require('../assets/bpcare-celebration.js');
const source = readFileSync(resolve(__dirname, '../assets/bpcare-celebration.js'), 'utf8');

test('Apple Taiwan release-time deadline is exclusive, independent of server time zone', () => {
  assert.equal(campaign.END, Date.parse('2026-12-10T15:00:00Z'));
  assert.equal(campaign.isActive(campaign.START - 1), false);
  assert.equal(campaign.isActive(campaign.START), true);
  assert.equal(campaign.isActive(campaign.END - 1), true);
  assert.equal(campaign.isActive(campaign.END), false);
  assert.equal(campaign.isActive(campaign.END + 86400000), false);
});

test('countdown keeps total hours and never becomes negative', () => {
  assert.deepEqual(campaign.remaining(campaign.END - 49 * 3600000), ['49', '00', '00']);
  assert.deepEqual(campaign.remaining(campaign.END - 1000), ['00', '00', '01']);
  assert.deepEqual(campaign.remaining(campaign.END + 1000), ['00', '00', '00']);
});

test('expired or not-yet-started campaigns do not access the page or storage', () => {
  for (const now of [campaign.START - 1, campaign.END, campaign.END + 1]) {
    vm.runInNewContext(source, { Date: { parse: Date.parse, now: () => now } });
  }
});

test('an open page expires, restores its regular price, and stops its timer', () => {
  let now = campaign.END - 1000;
  const mounts = ['recommendation', 'pricing'].map(kind => ({
    dataset: { bpcarePromo: kind }, innerHTML: '', replaceChildren() { this.innerHTML = ''; }
  }));
  const price = { innerHTML: 'NT$120' };
  const clock = { textContent: '' };
  let tick, cleared = false;
  const document = {
    querySelector: () => null,
    querySelectorAll(selector) {
      if (selector === '[data-bpcare-promo]') return mounts;
      if (selector === '[data-bpcare-regular-price]') return [price];
      if (selector === '[data-bp-clock]') return [clock];
      return [];
    },
    addEventListener() {}, removeEventListener() {}
  };
  vm.runInNewContext(source, {
    Date: { parse: Date.parse, now: () => now }, document,
    location: { pathname: '/menulens/' },
    window: { matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {} },
    setInterval(fn) { tick = fn; return 1; }, clearInterval() { cleared = true; }
  });
  assert.match(mounts[0].innerHTML, /utm_source=menulens/);
  assert.match(mounts[0].innerHTML, /台灣 iOS 限定/);
  assert.match(price.innerHTML, /NT\$60/);
  assert.equal(clock.textContent, '00 : 00 : 01');
  now = campaign.END;
  tick();
  assert.equal(price.innerHTML, 'NT$120');
  assert.ok(mounts.every(mount => mount.innerHTML === ''));
  assert.equal(cleared, true);
});

test('all five sister-app recommendations load the shared expiring campaign', () => {
  for (const file of ['index.html', 'renmaimaster/index.html', 'menulens/index.html', 'gutsy/index.html', 'wildwest/index.html']) {
    const html = readFileSync(resolve(__dirname, '..', file), 'utf8');
    assert.deepEqual(html.match(/data-bpcare-promo="[^"]+"/g), ['data-bpcare-promo="recommendation"'], file);
    assert.match(html, /<script defer src="(?:\.\.\/)?assets\/bpcare-celebration.js\?v=20261208"><\/script>/);
    assert.match(html, /<link rel="stylesheet" href="(?:\.\.\/)?assets\/bpcare-celebration.css\?v=20261208">/);
  }
});

test('BPCare retains free download and regular pricing without JavaScript', () => {
  const html = readFileSync(resolve(__dirname, '../bpcare/index.html'), 'utf8');
  assert.match(html, /data-bpcare-regular-price>NT\$120<\/div>/);
  assert.match(html, /"price": "0", "priceCurrency": "TWD"/);
  assert.match(html, /data-bpcare-promo="hero"/);
  assert.match(html, /data-bpcare-promo="pricing"/);
});
