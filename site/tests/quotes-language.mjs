import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require = createRequire(import.meta.url), cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const compiledModule={exports: {}};
  const code = ts.transpile(fs.readFileSync(file, 'utf8'), {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true});
  vm.runInNewContext(code, {module:compiledModule, exports: compiledModule.exports, require: name => {
    if (name === 'next/link') return ({href, children, className}) => React.createElement('a', {href, className}, children);
    if (!name.startsWith('.')) return require(name);
    const target = path.resolve(path.dirname(file), name);
    return load(fs.existsSync(target + '.tsx') ? target + '.tsx' : target + '.ts');
  }});
  cache.set(file, compiledModule.exports);
  return compiledModule.exports;
}
for (const file of ['app/LandingValues.tsx', 'app/OccupationHistory.tsx', 'app/QuoteBlock.tsx']) {
  const Component = load(file).default;
  const render = lang => renderToStaticMarkup(React.createElement(Component, {lang, hidden: false, mapDestination: '/map'}));
  const english = render('en'), georgian = render('ka');
  assert.ok(!english.includes('<blockquote'), file + ': English has no writer quotations');
  assert.ok(!english.includes('Quotation in Georgian'));
  if (file.endsWith('QuoteBlock.tsx')) {
    assert.equal(english, ''); assert.ok(georgian.includes('landing-quote'));
  } else assert.ok(georgian.includes('<blockquote'), file + ': Georgian keeps its quotations');
}
console.log('Passed: English hides writers’ quotations in the hero, values and history; Georgian keeps them.');
