import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(file, mocks, extras = {}) {
  const testModule = { exports: {} };
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }
  }).outputText, { module: testModule, exports: testModule.exports, require: name => mocks[name] || {}, URL, ...extras });
  return testModule.exports;
}

test('old, absent, invalid or inaccessible stored consent never authorizes analytics', () => {
  let stored = null;
  let readBlocked = false;
  const { readPreferences, createPreferences, PRIVACY_VERSION } = load('../app/cookie-consent.tsx', { react: { createContext: () => ({}) } }, {
    window: { localStorage: { getItem: () => { if (readBlocked) throw new Error('blocked'); return stored; } } }
  });
  for (const value of [null, 'accepted', 'rejected', '{}', '{"maps":true}', 'false']) {
    stored = value;
    assert.equal(readPreferences(), null);
  }
  stored = '{"maps":true,"analytics":false}';
  assert.equal(readPreferences(), null);
  stored = '{"maps":false,"analytics":false}';
  assert.equal(readPreferences().analytics, false);
  const choice = createPreferences(false, true);
  assert.equal(choice.policyVersion, PRIVACY_VERSION);
  assert.ok(Number.isFinite(Date.parse(choice.recordedAt)));
  stored = JSON.stringify(choice);
  assert.equal(readPreferences().analytics, true);
  stored = JSON.stringify({ ...choice, policyVersion: 'old' });
  assert.equal(readPreferences(), null);
  stored = JSON.stringify({ ...choice, recordedAt: 'invalid' });
  assert.equal(readPreferences(), null);
  stored = JSON.stringify({ maps: false, analytics: false, policyVersion: 'old' });
  assert.equal(readPreferences().analytics, false);
  assert.equal(readPreferences().recordedAt, undefined);
  readBlocked = true;
  assert.equal(readPreferences(), null);
});

function consentFixture() {
  const slots = [];
  const effects = [];
  const timers = [];
  const listeners = new Map();
  let cursor = 0;
  let context;
  const storage = { value: null, blockWrites: false, blockRemoval: false };
  let reloads = 0;
  const memo = (factory, dependencies) => {
    const index = cursor++;
    const previous = slots[index];
    if (!previous || dependencies.some((value, i) => !Object.is(value, previous.dependencies[i]))) {
      slots[index] = { value: factory(), dependencies };
    }
    return slots[index].value;
  };
  const react = {
    createContext: () => ({ Provider: 'provider' }),
    useContext: () => context,
    useMemo: memo,
    useCallback: (callback, dependencies) => memo(() => callback, dependencies),
    useRef: value => {
      const index = cursor++;
      slots[index] ??= { current: value };
      return slots[index];
    },
    useState: value => {
      const index = cursor++;
      if (!(index in slots)) slots[index] = value;
      return [slots[index], next => { slots[index] = next; }];
    },
    useEffect: (effect, dependencies) => memo(() => { effects.push(effect); }, dependencies),
  };
  const cookie = load('../app/cookie-consent.tsx', {
    react,
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) },
    './locale-provider': { useLanguage: () => ({ lang: 'it' }) },
  }, {
    window: {
      localStorage: {
        getItem: () => storage.value,
        setItem: (_, value) => { if (storage.blockWrites) throw new Error('quota'); storage.value = value; },
        removeItem: () => { if (storage.blockRemoval) throw new Error('blocked'); storage.value = null; },
      },
      setTimeout: callback => { timers.push(callback); return timers.length; },
      clearTimeout: () => {},
      addEventListener: (name, callback) => listeners.set(name, callback),
      removeEventListener: name => listeners.delete(name),
      location: { reload: () => { reloads += 1; } },
    },
  });
  const render = () => {
    cursor = 0;
    context = cookie.CookieConsentProvider({ children: null }).props.value;
    for (const effect of effects.splice(0)) effect();
    return context;
  };
  return {
    cookie, storage, render,
    ready: () => { render(); for (const callback of timers.splice(0)) callback(); return render(); },
    sync: key => listeners.get('storage')({ key }),
    get reloads() { return reloads; },
  };
}

test('map activation stays separate and preference management preserves the existing choice', () => {
  const fixture = consentFixture();
  assert.equal(fixture.ready().analytics, false);
  fixture.render().accept();
  let choice = fixture.render();
  assert.equal(choice.consent, 'accepted');
  assert.equal(choice.analytics, false);
  const saved = fixture.storage.value;
  const settings = fixture.cookie.CookieSettingsButton();
  assert.equal(settings.props.href, '/privacy#preferenze');
  assert.equal(settings.props.onClick, undefined);
  assert.equal(fixture.storage.value, saved);
  choice.save(false, true);
  choice = fixture.render();
  assert.equal(choice.consent, 'rejected');
  assert.equal(choice.analytics, true);
  assert.equal(choice.canSendAnalytics(), true);
  choice.reject();
  assert.equal(choice.canSendAnalytics(), false, 'the existing event callback sees withdrawal immediately');
  assert.equal(fixture.render().analytics, false);
  assert.equal(JSON.parse(fixture.storage.value).analytics, false);
  assert.equal(fixture.reloads, 1);
});

test('storage failures disable both services and never reload into an older positive choice', () => {
  const fixture = consentFixture();
  fixture.ready().save(true, true);
  const active = fixture.render();
  assert.equal(active.canSendAnalytics(), true);
  fixture.storage.blockWrites = true;
  fixture.storage.blockRemoval = true;
  active.reject();
  const blocked = fixture.render();
  assert.equal(blocked.analytics, false);
  assert.equal(blocked.consent, 'rejected');
  assert.equal(blocked.storageUnavailable, true);
  assert.equal(active.canSendAnalytics(), false);
  assert.equal(JSON.parse(fixture.storage.value).analytics, true, 'simulate an inaccessible old choice');
  assert.equal(fixture.reloads, 0, 'a reload could restore the inaccessible old positive choice');
  blocked.save(true, true);
  assert.equal(fixture.render().analytics, false, 'failed persistence cannot authorize services');
  fixture.storage.blockRemoval = false;
  fixture.render().save(true, true);
  assert.equal(fixture.storage.value, null, 'remove a stale choice when quota prevents writing');
  fixture.storage.blockWrites = false;
  fixture.render().save(false, true);
  assert.equal(fixture.render().canSendAnalytics(), true);
  assert.equal(fixture.render().storageUnavailable, false);
});

test('cross-tab rejection, key removal, and clear stop existing analytics callbacks', () => {
  for (const change of ['reject', 'remove', 'clear']) {
    const fixture = consentFixture();
    fixture.ready().save(true, true);
    const active = fixture.render();
    fixture.sync('unrelated-setting');
    assert.equal(fixture.reloads, 0);
    fixture.storage.value = change === 'reject' ? JSON.stringify(fixture.cookie.createPreferences(false, false)) : null;
    assert.equal(active.canSendAnalytics(), false, 'the event gate sees persisted withdrawal before storage sync');
    fixture.sync(change === 'clear' ? null : fixture.cookie.COOKIE_CONSENT_KEY);
    assert.equal(fixture.render().analytics, false);
    assert.equal(fixture.reloads, 1, 'remove the already loaded analytics script and listeners');
  }
});

test('analytics waits for explicit consent, excludes admin and strips URL parameters', () => {
  let allowed = true;
  let pathname = '/';
  let state = { isReady: false, analytics: false, canSendAnalytics: () => allowed };
  const env = { NODE_ENV: 'production' };
  const { SiteAnalytics } = load('../app/site-analytics.tsx', {
    './cookie-consent': { useCookieConsent: () => state },
    'next/navigation': { usePathname: () => pathname },
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }) },
    '@vercel/analytics/react': { Analytics: () => null }
  }, { process: { env } });
  assert.equal(SiteAnalytics(), null);
  state = { ...state, isReady: true, analytics: false };
  assert.equal(SiteAnalytics(), null);
  state.analytics = true;
  const send = SiteAnalytics().props.beforeSend;
  assert.equal(send({ url: 'https://www.bardaluciano.it/menu?email=test#private' }).url, 'https://www.bardaluciano.it/menu');
  for (const path of ['/admin', '/admin/settings', '/keystatic', '/keystatic/branch/main', '/api', '/api/keystatic']) {
    assert.equal(send({ url: 'https://www.bardaluciano.it' + path }), null);
    pathname = path;
    assert.equal(SiteAnalytics(), null, 'private routes do not mount the analytics script');
  }
  pathname = '/';
  allowed = false;
  assert.equal(send({ url: 'https://www.bardaluciano.it/' }), null);
  env.NODE_ENV = 'development';
  assert.equal(SiteAnalytics(), null);
});
