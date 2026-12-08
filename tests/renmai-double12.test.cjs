const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');
const campaign = require('../assets/renmai-double12.js');
const source = readFileSync(resolve(__dirname, '../assets/renmai-double12.js'), 'utf8');

test('Double 12 is active until 12/12 24:00 Taiwan time, then expires', () => {
  assert.equal(campaign.END, Date.parse('2026-12-12T16:00:00Z'));
  assert.equal(campaign.isActive(campaign.START - 1), false);
  assert.equal(campaign.isActive(campaign.START), true);
  assert.equal(campaign.isActive(campaign.END - 1), true);
  assert.equal(campaign.isActive(campaign.END), false);
  assert.deepEqual(campaign.remaining(campaign.END - 1000), ['00', '00', '01']);
  assert.deepEqual(campaign.remaining(campaign.END + 1000), ['00', '00', '00']);
});

test('expired or not-yet-started campaign leaves the page untouched', () => {
  for (const now of [campaign.START - 1, campaign.END, campaign.END + 1]) {
    vm.runInNewContext(source, { Date: { parse: Date.parse, now: () => now } });
  }
});

test('live campaign shows local sale price and restores regular price at expiry', () => {
  let now = campaign.END - 1000;
  const mount = { dataset: { renmaiPromo: 'recommendation' }, innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const price = { innerHTML: '<span class="currency">US$</span>5.00' };
  let tick, stopped = false;
  const document = {
    querySelector: () => price,
    querySelectorAll(selector) {
      if (selector === '[data-renmai-promo]') return [mount];
      return [];
    },
    addEventListener() {}, removeEventListener() {}
  };
  vm.runInNewContext(source, {
    Date: { parse: Date.parse, now: () => now }, document,
    location: { pathname: '/renmaimaster/en/', hash: '' },
    window: { matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {} },
    setInterval(fn) { tick = fn; return 1; }, clearInterval() { stopped = true; }
  });
  assert.match(price.innerHTML, /US\$1\.00/);
  assert.match(mount.innerHTML, /Double 12 offer/);
  now = campaign.END;
  tick();
  assert.equal(price.innerHTML, '<span class="currency">US$</span>5.00');
  assert.equal(mount.innerHTML, '');
  assert.equal(stopped, true);
});

test('all four language pages and sister recommendations load the expiring offer', () => {
  for (const path of ['renmaimaster/index.html', 'renmaimaster/en/index.html', 'renmaimaster/ja/index.html', 'renmaimaster/ko/index.html']) {
    const html = readFileSync(resolve(__dirname, '..', path), 'utf8');
    assert.match(html, /data-renmai-promo="hero"/);
    assert.match(html, /data-renmai-regular-price/);
    assert.match(html, /renmai-double12\.js\?v=20261208/);
  }
  for (const path of ['index.html', 'bpcare/index.html', 'menulens/index.html', 'gutsy/index.html', 'wildwest/index.html']) {
    const html = readFileSync(resolve(__dirname, '..', path), 'utf8');
    assert.match(html, /data-renmai-promo="recommendation"/);
    assert.match(html, /renmai-double12\.js\?v=20261208/);
  }
});
