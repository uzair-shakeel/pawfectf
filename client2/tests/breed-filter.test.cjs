const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('jsdom');

test('breed filter has the requested options and matches aliases and custom breeds', () => {
  const breedSource = fs.readFileSync('lib/dog-breeds.ts', 'utf8');
  const compiled = ts.transpileModule(breedSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const breedModule = { exports: {} };
  vm.runInThisContext(`(function(module,exports){${compiled}\n})`)(breedModule, breedModule.exports);
  const { dogBreeds } = breedModule.exports;
  assert.equal(dogBreeds.length, 80);
  assert.equal(dogBreeds[0], 'Kundelek / mieszaniec');
  assert.equal(dogBreeds[79], 'Inna rasa / typ');

  const intakeContext = { window: {} };
  vm.runInNewContext(
    fs.readFileSync('public/dashboard/intake-core.js', 'utf8'),
    intakeContext,
  );
  assert.deepEqual(
    Array.from(intakeContext.window.RafRafIntakeCore.breedOptions('dog')),
    Array.from(dogBreeds),
  );
  const serverBreeds = JSON.parse(
    fs.readFileSync('../server/data/species.json', 'utf8'),
  ).find(({ species }) => species === 'Pies').breeds;
  assert.deepEqual(serverBreeds, Array.from(dogBreeds));

  const appSource = fs.readFileSync('public/app.js', 'utf8');
  const helpers = appSource.slice(appSource.indexOf('const normal ='), appSource.indexOf('const announce ='));
  const dom = new JSDOM(
    '<select id="breed"><option value="all">Wszystkie rasy</option>' +
      dogBreeds.map((breed) => `<option>${breed}</option>`).join('') +
      '</select>',
  );
  const context = vm.createContext({ $: (selector) => dom.window.document.querySelector(selector) });
  vm.runInContext(`${helpers};globalThis.matchesBreed = matchesBreed;`, context);

  assert.equal(context.matchesBreed('Mieszaniec', 'Kundelek / mieszaniec'), true);
  assert.equal(context.matchesBreed('Szpic miniaturowy', 'Szpic miniaturowy (pomeranian)'), true);
  assert.equal(context.matchesBreed('Pomeranian', 'Szpic miniaturowy (pomeranian)'), true);
  assert.equal(context.matchesBreed('Owczarek niemiecki', 'Inna rasa / typ'), false);
  assert.equal(context.matchesBreed('Corgi', 'Inna rasa / typ'), true);
  dom.window.close();
});
