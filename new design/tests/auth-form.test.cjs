const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('jsdom');

test('React registration selects account type, validates passwords and sends the chosen type', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/signup' });
  global.window = dom.window;
  global.document = dom.window.document;
  global.HTMLElement = dom.window.HTMLElement;
  global.FormData = dom.window.FormData;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const React = require('react');
  const { createRoot } = require('react-dom/client');
  const source = ts.transpileModule(fs.readFileSync('components/auth/AuthForm.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const mod = { exports: {} };
  vm.runInThisContext('(function(require,module,exports){'+source+'\n})')(require, mod, mod.exports);
  const root = createRoot(document.getElementById('root'));
  const originalFetch = global.fetch;
  const calls = [];
  global.fetch = async (url, options) => { calls.push({ url, body: JSON.parse(options.body) }); return { ok: false, json: async () => ({ error: 'Test response' }) }; };
  try {
    await React.act(async () => root.render(React.createElement(mod.exports.AuthForm, { mode: 'signup' })));
    assert.equal(document.querySelectorAll('input[name=type]').length, 4);
    await React.act(async () => document.querySelector('input[value="Schronisko"]').click());
    assert.equal(document.querySelector('label[for=name]').textContent, 'Nazwa schroniska');
    const set = (id, value) => { document.getElementById(id).value = value; };
    set('name', 'Test Shelter'); set('email', 'shelter@example.test'); set('password', 'temporary-test-password'); set('confirm-password', 'different-test-password');
    await React.act(async () => document.querySelector('form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true })));
    assert.equal(calls.length, 0);
    assert.match(document.getElementById('confirm-password-error').textContent, /takie same/);
    set('confirm-password', 'temporary-test-password');
    await React.act(async () => document.querySelector('form').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true })));
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, '/api/auth/signup');
    assert.equal(calls[0].body.type, 'Schronisko');
    assert.equal(calls[0].body.name, 'Test Shelter');
    assert.equal(document.querySelector('.auth-submit').disabled, false);
  } finally {
    await React.act(async () => root.unmount());
    global.fetch = originalFetch;
    dom.window.close();
  }
});
