const $ = (selector) => document.querySelector(selector);
const descriptions = {
  colors: ['Couleurs', 'Identité, surfaces, textes, bordures et états.'],
  shapes: ['Formes', 'Rayons et bordures des composants.'],
  spacing: ['Espacements', 'Échelle m/p native, colonnes, Smart Grid, Fixed Grid et espacements des composants.'],
  states: ['États', 'Deltas hover/active, focus partagé et opacité des boutons désactivés. La sélection suit la palette link native.'],
  forms: ['Formulaires', 'Placeholders, focus, champs désactivés, icônes et aide. Validation par les couleurs natives success/danger.'],
  content: ['Contenu éditorial', 'Titres HTML alignés sur .title, rythme, citations, tableaux, liens et code.'],
  layers: ['Couches', 'Z-index natifs et intégrations WordPress/WooCommerce. Les couches des intégrations se vérifient sur le site.'],
  components: ['Composants', 'Tabs, pagination, breadcrumb, menu, notifications et panels.'],
  effects: ['Effets', 'Ombres, transitions, skeletons et chargements. Le mouvement réduit suit la préférence système.'],
  size: ['Tailles', 'Échelle des textes, images, ratios et dimensions des icônes.'],
  typography: ['Typographie', 'Familles, graisses, couleurs et hauteurs de ligne.'],
  breakpoints: ['Breakpoints', 'Seuils de la grille et de la navigation, recompilés en Sass.'],
  navbar: ['Navigation', 'Hauteur, espacements, onglets et menus déroulants.'],
  footer: ['Pied de page', 'Surface et espacement du footer.'],
};
const order = ['colors', 'shapes', 'spacing', 'states', 'forms', 'content', 'layers', 'components', 'effects', 'size', 'typography', 'breakpoints', 'navbar', 'footer'];
let groups = [];
let values = {};
let defaults = {};
let generic = {};
let compiled = null;
let timer;
let revision = 0;
let controller;

const clone = (value) => structuredClone(value);
const choose = (items) => items[Math.floor(Math.random() * items.length)];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
function element(tag, attributes = {}, text = '') {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}
function baseline() {
  const result = clone(defaults);
  if ($('#preset').value === 'generic') {
    for (const [group, overrides] of Object.entries(generic)) Object.assign(result[group], overrides);
  }
  return result;
}
function hex(hue, saturation, lightness) {
  const s = saturation / 100;
  const l = lightness / 100;
  const a = s * Math.min(l, 1 - l);
  const channel = (n) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}
function randomPalette() {
  const hue = Math.floor(Math.random() * 360);
  return {
    primary: hex(hue, 55, 37), secondary: hex((hue + 45) % 360, 40, 40), tertiary: hex((hue + 170) % 360, 65, 75),
    'scheme-main': hex(hue, 20, 99), 'scheme-main-bis': hex(hue, 22, 96), 'scheme-main-ter': hex(hue, 23, 92),
    'scheme-invert': hex(hue, 25, 14), link: hex(hue, 65, 37), text: hex(hue, 15, 28),
    'text-strong': '$scheme-invert', 'text-weak': hex(hue, 12, 43), border: hex(hue, 18, 73),
    'border-weak': hex(hue, 16, 86), info: hex(210, 55, choose([38, 42, 46])),
    success: hex(150, 45, choose([30, 34, 38])), warning: hex(42, 75, choose([60, 65, 70])),
    danger: hex(350, 60, choose([38, 42, 46])), 'grey-dark': hex(hue, 10, 28),
    'grey-light': hex(hue, 10, 68), 'grey-lighter': hex(hue, 10, 88),
  };
}
function randomValue(group, name) {
  const original = defaults[group][name];
  if (group === 'colors') return randomPalette()[name] ?? original;
  // Keep structured values, layering and semantic state relationships coherent.
  // They remain editable manually and are exported with the other settings.
  if (['layers', 'states', 'forms'].includes(group) || ['spacing-values', 'aspect-ratios', 'image-dimensions'].includes(name)) return original;
  if (name === 'family-code') return choose(['Consolas, monospace', '"Courier New", monospace', 'monospace']);
  if (/^icon-dimensions/.test(name)) return `${choose(name.endsWith('large') ? [2.5, 3, 3.5] : name.endsWith('medium') ? [1.75, 2, 2.25] : name.endsWith('small') ? [0.875, 1, 1.125] : [1.25, 1.5, 1.75])}rem`;
  if (name === 'grid-column-count') return choose(['2', '3', '4']);
  if (name === 'grid-column-min') return choose(['8rem', '9rem', '12rem']);
  if (name === 'grid-gap' || name === 'column-gap') return choose(['0.5rem', '0.75rem', '1rem']);
  if (name.includes('family')) return choose(['"Segoe UI", Arial, sans-serif', 'Georgia, "Times New Roman", serif', 'Verdana, sans-serif', '"Courier New", monospace']);
  if (name.includes('weight')) return choose(['400', '500', '600', '700']);
  if (name === 'body-line-height') return choose(['1.4', '1.5', '1.6', '1.7', '1.8']);
  if (name === 'heading-line-height') return choose(['1.05', '1.15', '1.25', '1.35']);
  if (group === 'breakpoints') {
    if (name.endsWith('enabled')) return choose(['true', 'false']);
    const options = { gap: ['24px', '32px', '40px'], tablet: ['641px', '769px', '833px'], desktop: ['960px + (2 * $gap)', '1024px + (2 * $gap)'], widescreen: ['1152px + (2 * $gap)', '1200px + (2 * $gap)'], fullhd: ['1344px + (2 * $gap)', '1440px + (2 * $gap)'], navbar: ['$desktop', '$tablet'] };
    return choose(options[name] ?? [original]);
  }
  if (/radius-rounded/.test(name)) return choose(['999px', '9999px']);
  if (/radius/.test(name)) return choose(['0', '0.25rem', '0.5rem', '0.75rem', '1rem']);
  if (/shadow-size/.test(name)) return choose(['0 0 0 0', '0 1px 0 0', '0 4px 12px -4px']);
  if (/shadow/.test(name) && !/color/.test(name)) return choose(['none', '0 2px 6px rgb(0 0 0 / 0.08)', '0 8px 24px rgb(0 0 0 / 0.12)']);
  if (name === 'duration') return choose(['150ms', '250ms', '350ms']);
  if (name === 'speed') return choose(['60ms', '90ms', '120ms']);
  if (name === 'easing') return choose(['ease', 'ease-out', 'ease-in-out', 'linear']);
  if (/border.*style/.test(name)) return choose(['solid', 'dashed', 'dotted']);
  if (/border.*width/.test(name)) return choose(['1px', '2px', '3px']);
  if (name === 'container-max-width') return choose(['1080px', '1200px', '1320px', '1440px']);
  if (name === 'page-gutter') return choose(['16px', '20px', '24px', '32px']);
  if (name.startsWith('section-padding')) {
    const range = name.endsWith('large') ? [7, 8, 9] : name.endsWith('medium') ? [5, 6, 7] : [2, 3, 4];
    return `${choose(range)}rem 0`;
  }
  if (/^size-[1-7]$/.test(name)) {
    const scale = [3, 2.5, 2, 1.5, 1.25, 1, 0.875];
    return `${+(scale[Number(name.at(-1)) - 1] * choose([0.95, 1, 1.05])).toFixed(3)}rem`;
  }
  if (/^size-/.test(name)) return choose(name.endsWith('small') ? ['0.75rem', '0.875rem'] : name.endsWith('large') ? ['1.25rem', '1.5rem'] : ['1rem', '1.125rem']);
  if (/padding/.test(name)) {
    if (group === 'footer') return choose(['2rem 1rem', '4rem 1rem 2rem', '5rem 2rem 3rem']);
    if (name.includes('card-header')) return choose(['0.75rem 1rem', '1rem 1.5rem', '1.25rem 1.5rem']);
    return choose(name.endsWith('vertical') ? ['0.375em', '0.5em', '0.75em'] : ['0.75rem', '1rem', '1.5rem', '2rem']);
  }
  if (name === 'control-height' || name === 'tag-height') return choose(['2em', '2.5em', '3em']);
  if (name === 'height') return choose(['3.5rem', '4rem', '5rem', '6rem']);
  if (name === 'item-img-max-height') return choose(['2rem', '2.5rem', '3rem']);
  if (name === 'divider-height') return choose(['1px', '2px', '3px']);
  if (name === 'dropdown-offset') return choose(['0', '-0.25em', '0.5em']);
  if (name.endsWith('-z') || name === 'z') return choose(['20', '30', '40']);
  if (name === 'block-spacing') return choose(['1rem', '1.5rem', '2rem']);
  if (name.endsWith('-l')) return choose(['var(--bulma-border-l)', 'var(--bulma-border-weak-l)']);
  if (/background-color/.test(name)) return choose(['var(--bulma-scheme-main)', 'var(--bulma-scheme-main-bis)', 'var(--bulma-scheme-invert)']);
  if (/color|arrow/.test(name)) return choose(['var(--bulma-primary)', 'var(--bulma-link)', 'var(--bulma-text-strong)']);
  return original;
}
function randomize(groupName, variableName) {
  if (variableName) values[groupName][variableName] = randomValue(groupName, variableName);
  else {
    const targets = groupName ? groups.filter((group) => group.name === groupName) : groups;
    for (const group of targets) {
      if (group.name === 'colors') Object.assign(values.colors, randomPalette());
      else for (const variable of group.variables) values[group.name][variable.name] = randomValue(group.name, variable.name);
    }
  }
  renderControls();
  scheduleCompile();
}
function renderControls() {
  const container = $('#settings-groups');
  const open = new Set([...container.querySelectorAll('details[open]')].map((node) => node.dataset.group));
  const firstRender = !container.children.length;
  container.replaceChildren();
  for (const group of groups) {
    const [label, description] = descriptions[group.name] ?? [group.name, 'Variables du module.'];
    const details = element('details', { class: 'settings-group', 'data-group': group.name });
    details.open = open.has(group.name) || (firstRender && group.name === 'colors');
    const summary = element('summary', {}, label);
    summary.append(element('small', {}, `${group.variables.length} réglages`));
    details.append(summary, element('p', { class: 'group-description' }, `${group.filename} · ${description}`));
    const actions = element('div', { class: 'group-actions' });
    const random = element('button', { type: 'button' }, '↻ Randomiser');
    random.addEventListener('click', () => randomize(group.name));
    const reset = element('button', { type: 'button' }, 'Réinitialiser');
    reset.addEventListener('click', () => { values[group.name] = baseline()[group.name]; renderControls(); scheduleCompile(); });
    actions.append(random, reset);
    details.append(actions);
    for (const variable of group.variables) {
      const id = `setting-${group.name}-${variable.name}`;
      const row = element('div', { class: 'setting', 'data-search': `${group.name} ${label} ${variable.name}`.toLowerCase() });
      row.append(element('label', { for: id }, `$${variable.name}`));
      const controls = element('div', { class: 'setting-controls' });
      const input = element('input', { id, type: 'text', spellcheck: 'false', autocomplete: 'off' });
      input.value = values[group.name][variable.name];
      controls.append(input);
      let picker;
      if (/^#[0-9a-f]{6}$/i.test(input.value)) {
        picker = element('input', { type: 'color', 'aria-label': `Couleur ${variable.name}` });
        picker.value = input.value;
        picker.addEventListener('input', () => { input.value = picker.value; values[group.name][variable.name] = picker.value; scheduleCompile(); });
        controls.append(picker);
      }
      input.addEventListener('input', () => {
        values[group.name][variable.name] = input.value;
        if (picker && /^#[0-9a-f]{6}$/i.test(input.value)) picker.value = input.value;
        scheduleCompile();
      });
      const randomOne = element('button', { type: 'button', 'aria-label': `Randomiser ${group.name} ${variable.name}` }, '↻');
      randomOne.addEventListener('click', () => randomize(group.name, variable.name));
      controls.append(randomOne);
      row.append(controls);
      details.append(row);
    }
    container.append(details);
  }
  filterControls();
}
function filterControls() {
  const query = $('#filter').value.toLowerCase().trim().replace(/^\$/, '');
  for (const details of document.querySelectorAll('.settings-group')) {
    let matches = 0;
    for (const row of details.querySelectorAll('.setting')) {
      row.hidden = !row.dataset.search.includes(query);
      if (!row.hidden) matches++;
    }
    details.hidden = !matches;
    if (query && matches) details.open = true;
  }
}
function scheduleCompile() {
  revision++;
  controller?.abort();
  compiled = null;
  $('#export-scss').disabled = true;
  $('#export-json').disabled = true;
  $('#status').textContent = 'Modifications en attente…';
  clearTimeout(timer);
  timer = setTimeout(compilePreview, 450);
}
async function compilePreview() {
  const currentRevision = revision;
  controller = new AbortController();
  $('#status').textContent = 'Compilation Sass…';
  try {
    const response = await fetch('/api/compile', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values }), signal: controller.signal,
    });
    const result = await response.json();
    if (currentRevision !== revision) return;
    if (!response.ok) throw new Error(result.error);
    compiled = result;
    const frame = $('#preview');
    const scrollPosition = frame.contentDocument?.scrollingElement?.scrollTop ?? 0;
    frame.onload = () => {
      const doc = frame.contentDocument;
      doc.scrollingElement.scrollTop = scrollPosition;
      doc.querySelector('[data-menu-toggle]')?.addEventListener('click', (event) => {
        const button = event.currentTarget;
        const active = button.classList.toggle('is-active');
        button.setAttribute('aria-expanded', String(active));
        doc.querySelector('#demo-menu').classList.toggle('is-active', active);
      });
    };
    frame.srcdoc = fillPreview(rawPreview).replace('/* BULMA_SETUP */', () => result.css.replace(/<\/style/gi, '<\\/style'));
    $('#error').hidden = true;
    $('#status').textContent = `${groups.reduce((sum, group) => sum + group.variables.length, 0)} réglages · aperçu à jour`;
    $('#export-scss').disabled = false;
    $('#export-json').disabled = false;
  } catch (error) {
    if (error.name === 'AbortError' || currentRevision !== revision) return;
    $('#status').textContent = 'Réglage à corriger · dernier aperçu conservé';
    $('#error').textContent = error.message;
    $('#error').hidden = false;
  }
}
function download(filename, contents, type) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = element('a', { href: url, download: filename });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function fillPreview(template) {
  const colors = ['primary', 'secondary', 'tertiary', 'link', 'info', 'success', 'warning', 'danger'];
  return template
    .replace('<!-- COLOR_SWATCHES -->', colors.map((name) => `<div class="column is-half-mobile is-half-tablet is-one-quarter-desktop"><div class="swatch has-background-${name} has-text-${name}-invert"><strong>${name}</strong><code>${escapeHtml(values.colors[name])}</code></div></div>`).join(''))
    .replace('<!-- NEUTRAL_SWATCHES -->', ['grey-dark', 'grey-light', 'grey-lighter', 'border', 'border-weak'].map((name) => `<div class="column"><div class="surface"><span class="tag" style="background:var(--bulma-${name});color:var(--bulma-${name === 'grey-dark' ? 'scheme-main' : 'scheme-invert'})">${name}</span></div></div>`).join(''))
    .replace('<!-- COLOR_BUTTONS -->', colors.map((name) => `<div class="buttons"><button type="button" class="button is-${name}">${name}</button><button type="button" class="button is-${name} is-soft">Soft</button><button type="button" class="button is-${name} is-bold">Bold</button><button type="button" class="button is-${name} is-outlined">Outlined</button></div>`).join(''))
    .replace('<!-- STATUS_MESSAGES -->', ['info', 'success', 'warning', 'danger'].map((name) => `<div class="column is-half"><div class="notification is-${name}"><strong>${name}</strong><p>Un message pour accompagner une action.</p></div></div>`).join(''))
    .replace('<!-- TYPE_SCALE -->', Array.from({ length: 7 }, (_, index) => `<p class="type-sample is-size-${index + 1}">Taille ${index + 1} · Aa Bb Cc 0123</p>`).join(''));
}
let rawPreview = '';
async function start() {
  try {
    const [setupResponse, templateResponse] = await Promise.all([fetch('/api/setup'), fetch('palette-preview.html')]);
    if (!setupResponse.ok || !templateResponse.ok) throw new Error('Serveur de démonstration indisponible.');
    const setup = await setupResponse.json();
    groups = setup.groups.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    generic = setup.generic;
    defaults = Object.fromEntries(groups.map((group) => [group.name, Object.fromEntries(group.variables.map((variable) => [variable.name, variable.value]))]));
    values = baseline();
    rawPreview = await templateResponse.text();
    for (const group of groups) $('#export-file').append(element('option', { value: group.filename }, group.filename));
    renderControls();
    scheduleCompile();
  } catch (error) {
    $('#status').textContent = 'Démarrer l’atelier local';
    $('#error').textContent = `Depuis le dossier du thème, lancez npm run demo puis ouvrez http://127.0.0.1:4174/palette.html.\n${error.message}`;
    $('#error').hidden = false;
  }
}
$('#filter').addEventListener('input', filterControls);
$('#random-all').addEventListener('click', () => randomize());
$('#reset-all').addEventListener('click', () => { values = baseline(); renderControls(); scheduleCompile(); });
$('#preset').addEventListener('change', () => { values = baseline(); renderControls(); scheduleCompile(); });
for (const button of document.querySelectorAll('[data-width]')) {
  button.addEventListener('click', () => {
    for (const item of document.querySelectorAll('[data-width]')) item.setAttribute('aria-pressed', String(item === button));
    $('#preview').style.width = button.dataset.width === 'fluid' ? '100%' : `${button.dataset.width}px`;
  });
}
$('#export-scss').addEventListener('click', () => {
  if (compiled) download($('#export-file').value, compiled.files[$('#export-file').value], 'text/plain;charset=utf-8');
});
$('#export-json').addEventListener('click', () => {
  if (compiled) download('eisbulma-setup.json', JSON.stringify({ version: 1, values }, null, 2), 'application/json');
});
$('#import-json').addEventListener('click', () => $('#import-file').click());
$('#import-file').addEventListener('change', async (event) => {
  try {
    const file = event.target.files[0];
    if (!file) return;
    const imported = JSON.parse(await file.text());
    if (imported.version !== 1 || !imported.values || typeof imported.values !== 'object') throw new Error('Format de réglages inconnu.');
    const next = baseline();
    for (const group of groups) for (const variable of group.variables) {
      const value = imported.values[group.name]?.[variable.name];
      if (value !== undefined) {
        if (typeof value !== 'string') throw new Error(`Valeur invalide pour ${variable.name}.`);
        next[group.name][variable.name] = value;
      }
    }
    values = next;
    renderControls();
    scheduleCompile();
  } catch (error) { $('#error').textContent = error.message; $('#error').hidden = false; }
  event.target.value = '';
});
start();
