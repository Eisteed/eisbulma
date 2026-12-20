// Local, read-only playground. Compile the real setup in memory, including media queries.
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const directory = path.dirname(fileURLToPath(import.meta.url));
const setupDirectory = path.resolve(directory, '../src/styles/bulma-setup');
const port = Number(process.env.EISBULMA_DEMO_PORT || 4174);
const origin = `http://127.0.0.1:${port}`;
const declaration = () => /^\$([\w-]+):\s*([^;]+);/gm;

async function readSetup() {
  const sources = {};
  const groups = [];
  for (const filename of (await readdir(setupDirectory)).sort()) {
    if (!filename.endsWith('.scss')) continue;
    const name = filename.replace(/\.scss$/, '');
    const source = await readFile(path.join(setupDirectory, filename), 'utf8');
    sources[name] = source;
    if (name.startsWith('_') || name === 'extensions') continue;
    const variables = [...source.matchAll(declaration())].map((match) => ({
      name: match[1], value: match[2].trim(),
    }));
    if (variables.length) groups.push({ name, filename, variables });
  }
  return { sources, groups };
}

function applyValues(sources, groups, values) {
  const files = {};
  for (const group of groups) {
    files[group.name] = sources[group.name].replace(declaration(), (match, name) => {
      const value = values[group.name]?.[name];
      if (value === undefined) return match;
      // Only a Sass value is accepted, never an additional rule or import.
      if (typeof value !== 'string' || !value.trim() || /[;{}@]/.test(value) || value.length > 1000) {
        throw new Error(`Valeur invalide : ${group.filename} / $${name}`);
      }
      return `$${name}: ${value};`;
    });
  }
  return { ...sources, ...files };
}

function compile(sources) {
  return sass.compileString(`
    @use "eisbulma:_index";
    @use "eisbulma:spacing";
    :root {
      --eisbulma-preview-container-width: #{spacing.$container-max-width};
      --eisbulma-preview-page-gutter: #{spacing.$page-gutter};
    }
  `, {
    loadPaths: [path.resolve(directory, '../node_modules')],
    logger: sass.Logger.silent,
    style: 'expanded',
    importers: [{
      canonicalize(url) {
        const name = url.replace(/^eisbulma:/, '');
        return Object.hasOwn(sources, name) ? new URL(`eisbulma:${name}`) : null;
      },
      load(url) {
        return { contents: sources[url.pathname], syntax: 'scss' };
      },
    }],
  }).css;
}

// A neutral starting point for the demo only. "Valeurs du thème" loads the actual files.
const generic = {
  colors: {
    primary: '#4258d0', secondary: '#397e92', tertiary: '#dcc779',
    'scheme-main': '#ffffff', 'scheme-main-bis': '#f6f7fa', 'scheme-main-ter': '#edf0f5',
    'scheme-invert': '#1d2433', link: '#4258d0', text: '#414958',
    'text-strong': '$scheme-invert', 'text-weak': '#687386', border: '#c4cbd7',
    'border-weak': '#e2e6ee', info: '#377dba', success: '#29805b', warning: '#e5b64c',
    danger: '#c44559', 'grey-dark': '#414958', 'grey-light': '#9ca7b8', 'grey-lighter': '#e2e6ee',
  },
  typography: {
    'family-primary': '"Segoe UI", Arial, sans-serif',
    'family-secondary': '"Segoe UI", Arial, sans-serif',
  },
};

function respond(response, status, value, type = 'application/json; charset=utf-8') {
  response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  response.end(type.startsWith('application/json') ? JSON.stringify(value) : value);
}

const staticFiles = {
  '/': 'palette.html', '/palette.html': 'palette.html',
  '/palette.css': 'palette.css', '/palette.js': 'palette.js', '/palette-preview.html': 'palette-preview.html',
};

const server = http.createServer(async (request, response) => {
  try {
    // Keep this development service local and reject cross-origin requests.
    if (request.headers.host !== new URL(origin).host ||
        (request.headers.origin && request.headers.origin !== origin)) {
      return respond(response, 403, { error: 'Origine refusée.' });
    }
    const pathname = new URL(request.url, origin).pathname;
    if (request.method === 'GET' && pathname === '/api/setup') {
      const { groups } = await readSetup();
      return respond(response, 200, { groups, generic });
    }
    if (request.method === 'POST' && pathname === '/api/compile') {
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 65536) return respond(response, 413, { error: 'Configuration trop volumineuse.' });
      }
      const { values = {} } = JSON.parse(body);
      const { sources, groups } = await readSetup();
      const updated = applyValues(sources, groups, values);
      const css = compile(updated);
      return respond(response, 200, {
        css,
        files: Object.fromEntries(groups.map(({ name, filename }) => [filename, updated[name]])),
      });
    }
    if (request.method === 'GET' && Object.hasOwn(staticFiles, pathname)) {
      const filename = staticFiles[pathname];
      const type = filename.endsWith('.css') ? 'text/css' : filename.endsWith('.js') ? 'text/javascript' : 'text/html';
      return respond(response, 200, await readFile(path.join(directory, filename), 'utf8'), `${type}; charset=utf-8`);
    }
    respond(response, 404, { error: 'Page introuvable.' });
  } catch (error) {
    respond(response, 400, { error: error.message });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`EisBulma · Atelier Bulma : ${origin}/palette.html`);
  console.log('Aperçu en mémoire uniquement. Ctrl+C pour arrêter.');
});
server.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
