/**
 * Garde-fou du contrat commun.
 *
 *   npm run schema:check
 *
 * Valide chaque exemple de `examples/` contre `site-schema.json`. Si quelqu'un
 * fait évoluer le schéma sans mettre les exemples à jour (ou l'inverse), la
 * commande échoue — ce qui vaut mieux que de le découvrir en démo.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

const schema = readJson(join(root, 'site-schema.json'));
const categoryDefaults = readJson(join(root, 'category-defaults.json'));
const palettes = readJson(join(root, 'palettes.json'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const paletteIds = new Set(palettes.map((p) => p.id));
const examplesDir = join(root, 'examples');
const files = readdirSync(examplesDir).filter((f) => f.endsWith('.json'));

let failures = 0;

for (const file of files) {
  const data = readJson(join(examplesDir, file));
  const problems = [];

  if (!validate(data)) {
    for (const err of validate.errors ?? []) {
      problems.push(`${err.instancePath || '/'} ${err.message}`);
    }
  }

  // Contrôles qui dépassent ce qu'un JSON Schema exprime confortablement.
  if (data.theme?.paletteId && !paletteIds.has(data.theme.paletteId)) {
    problems.push(`/theme/paletteId "${data.theme.paletteId}" absent de palettes.json`);
  }

  const expected = categoryDefaults[data.meta?.category]?.sectionOrder;
  if (expected && Array.isArray(data.sectionOrder)) {
    const unknown = data.sectionOrder.filter((s) => !expected.includes(s));
    if (unknown.length) {
      problems.push(
        `/sectionOrder contient ${unknown.join(', ')} — hors des défauts de la catégorie "${data.meta.category}" (personnalisation volontaire ?)`,
      );
    }
  }

  // Non bloquant : `sectionOrder` est l'ordre de RENDU, `visible` l'interrupteur.
  // Une section peut rester dans l'ordre en étant masquée — c'est justement ce
  // qui permet à l'utilisateur de la réactiver sans la réinsérer.
  const notes = (data.sectionOrder ?? [])
    .filter((key) => data.sections?.[key]?.visible === false)
    .map((key) => `/sections/${key} est dans sectionOrder mais visible:false — masquée au rendu`);

  if (problems.length) {
    failures += 1;
    console.error(`\n  ✗ ${file}`);
    for (const p of problems) console.error(`      ${p}`);
  } else {
    console.log(`  ✓ ${file}`);
    for (const n of notes) console.log(`      · ${n}`);
  }
}

console.log('');
if (failures) {
  console.error(`${failures}/${files.length} exemple(s) invalide(s) — le contrat commun est cassé.\n`);
  process.exit(1);
}
console.log(`${files.length} exemples valides — contrat commun respecté.\n`);
