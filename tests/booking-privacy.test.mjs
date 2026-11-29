import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const source = ts.transpileModule(readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText;

function home(lang = 'it') {
  const states = [];
  const opened = [];
  let cursor = 0;
  const datePicker = () => null;
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-11-30T12:00:00Z'])); }
  }
  const mocks = {
    react: { useState(initial) {
      const index = cursor++;
      if (!(index in states)) states[index] = initial;
      return [states[index], value => { states[index] = value; }];
    } },
    './shared-copy': { SHARED_COPY: Object.fromEntries(['it', 'en', 'fr', 'de', 'es'].map(key => [key, {}])) },
    './use-scroll-reveal': { useScrollReveal: () => ({ current: null }) },
    './cookie-consent': { useCookieConsent: () => ({ consent: 'rejected', accept() {} }) },
    './locale-provider': { useLanguage: () => ({ lang }) },
    './booking-date-picker': datePicker,
    './opening-hours-list': () => null,
    'next/link': 'a',
    'next/image': 'img',
  };
  const testModule = { exports: {} };
  vm.runInNewContext(source, {
    module: testModule, exports: testModule.exports, Date: FixedDate,
    window: { open: (...args) => opened.push(args) },
    require: name => name in mocks ? mocks[name] : require(name),
  });
  const render = () => { cursor = 0; return testModule.exports.default(); };
  return { render, opened, datePicker };
}

function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
}

function textContent(tree) {
  if (typeof tree === 'string') return tree;
  return [tree?.props?.children].flat(Infinity).map(textContent).join('');
}

test('booking privacy and optional-note guidance are associated with the form in every language', () => {
  for (const lang of ['it', 'en', 'fr', 'de', 'es']) {
    const all = nodes(home(lang).render());
    const form = all.find(node => node.type === 'form');
    const fields = nodes(form);
    const notice = fields.find(node => node.props.id === 'booking-privacy-notice');
    assert.ok(notice, lang);
    assert.ok(nodes(notice).some(node => node.props.href === '/privacy'), lang);
    assert.ok(textContent(notice).length > 40, lang);
    const submit = fields.find(node => node.props.type === 'submit');
    assert.ok(submit.props['aria-describedby'].includes(notice.props.id), lang);
    const notes = fields.find(node => node.type === 'textarea');
    assert.equal(notes.props.required, undefined, lang);
    assert.ok(fields.some(node => node.props.id === notes.props['aria-describedby'] && node.props.children), lang);
    assert.ok(notes.props.maxLength <= 500, lang);
    assert.ok(!/allerg/i.test(notes.props.placeholder), lang);
    assert.equal(fields.some(node => node.type === 'input' && node.props.type === 'checkbox' && node.props.required), false, lang);
  }
});

test('booking details reach WhatsApp only after explicit valid submission and stay encoded in one parameter', () => {
  const instance = home();
  let tree = instance.render();
  let all = nodes(tree);
  const set = (node, value) => node.props.onChange({ target: { value } });
  const formNodes = nodes(all.find(node => node.type === 'form'));
  set(formNodes.find(node => node.type === 'select'), 'table');
  set(formNodes.find(node => node.props.autoComplete === 'name'), 'Test & ?# = Nome');
  set(formNodes.find(node => node.props.inputMode === 'numeric'), '2');
  all.find(node => node.type === instance.datePicker).props.onChange('02/12/2026');
  set(formNodes.filter(node => node.type === 'select')[1], '12:00');
  set(formNodes.find(node => node.type === 'textarea'), 'Tavolo fuori &text=altro#nota');
  tree = instance.render();
  assert.deepEqual(instance.opened, []);
  for (const node of nodes(tree).filter(node => node.props.href?.startsWith('https://wa.me/'))) {
    assert.equal(new URL(node.props.href).search, '');
  }
  const form = nodes(tree).find(node => node.type === 'form');
  let prevented = false;
  const event = valid => ({
    preventDefault() { prevented = true; },
    currentTarget: { elements: { namedItem: () => ({ setCustomValidity() {} }) }, reportValidity: () => valid },
  });
  form.props.onSubmit(event(false));
  assert.equal(instance.opened.length, 0);
  form.props.onSubmit(event(true));
  assert.equal(prevented, true);
  assert.equal(instance.opened.length, 1);
  const [href, target, features] = instance.opened[0];
  const url = new URL(href);
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/390499813795');
  assert.equal(url.hash, '');
  assert.deepEqual([...url.searchParams.keys()], ['text']);
  assert.ok(url.searchParams.get('text').includes('Test & ?# = Nome'));
  assert.ok(url.searchParams.get('text').includes('Tavolo fuori &text=altro#nota'));
  assert.equal(target, '_blank');
  assert.equal(features, 'noopener,noreferrer');
});
