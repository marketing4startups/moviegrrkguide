import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const loader = await readFile('plausible.js', 'utf8');

function run(config, choice = 'accepted') {
  const scripts = [];
  const errors = [];
  const context = {
    window: { PLAUSIBLE_CONFIG: config },
    document: {
      querySelector: () => null,
      head: { appendChild: (script) => scripts.push(script) },
      createElement: () => ({ dataset: {} })
    },
    localStorage: { getItem: () => choice },
    URL,
    console: { error: (message) => errors.push(message) }
  };
  vm.runInNewContext(loader, context);
  return { scripts, errors };
}

const disabled = run({ domain: '', server: '' });
if (disabled.scripts.length) throw new Error('Plausible must remain disabled without configuration');

const enabled = run({ domain: 'films.example.com', server: 'https://stats.example.com/' });
if (enabled.scripts.length !== 1) throw new Error('Plausible must load when configured');
if (enabled.scripts[0].src !== 'https://stats.example.com/js/script.js') throw new Error('Unexpected Plausible script URL');
if (enabled.scripts[0].dataset.domain !== 'films.example.com') throw new Error('Unexpected Plausible site domain');

const notConsented = run({ domain: 'films.example.com', server: 'https://stats.example.com/' }, 'rejected');
if (notConsented.scripts.length) throw new Error('Plausible must not load after analytics is rejected');

const invalid = run({ domain: 'https://films.example.com/path', server: 'http://stats.example.com' });
if (invalid.scripts.length || !invalid.errors.length) throw new Error('Invalid settings must be rejected explicitly');

console.log('Plausible check passed');
