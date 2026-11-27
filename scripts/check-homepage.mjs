import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const films = JSON.parse(await readFile('data/films.json', 'utf8'));
const app = await readFile('app.js', 'utf8');
const elements = new Map();
const getElement = (selector) => {
  if (!elements.has(selector)) {
    elements.set(selector, {
      value: '',
      innerHTML: '',
      textContent: '',
      hidden: false,
      dataset: {},
      style: { setProperty() {} },
      classList: { toggle() {} },
      add() {},
      addEventListener() {},
      setAttribute() {},
      showModal() {},
      close() {}
    });
  }
  return elements.get(selector);
};
const appendedScripts = [];
const context = {
  window: { FILMS: films },
  document: {
    querySelector: getElement,
    createElement: () => ({}),
    head: { appendChild: (node) => appendedScripts.push(node) }
  },
  localStorage: { getItem: () => '[]', setItem() {} },
  location: { search: '' },
  URLSearchParams,
  Option: function Option(text, value) { this.text = text; this.value = value; },
  Set,
  Map,
  Math,
  String,
  JSON
};

vm.runInNewContext(app, context);

const topCardCount = (getElement('#top-ten-grid').innerHTML.match(/<article class="top-card/g) || []).length;
if (topCardCount !== 10) {
  throw new Error(`Homepage must render ten featured movies (found ${topCardCount})`);
}
if (getElement('#film-grid').innerHTML.match(/class="film-card"/g)?.length !== films.length) {
  throw new Error('Homepage must render all movies on initial load');
}
if (!appendedScripts[0]?.textContent?.includes('"@type":"ItemList"')) {
  throw new Error('Homepage must inject film ranking structured data');
}
const homepage = await readFile('index.html', 'utf8');
if (!homepage.includes('privacy-consent.js') || !homepage.includes('privacy-settings')) {
  throw new Error('Homepage must include privacy controls');
}

console.log('Homepage check passed');
