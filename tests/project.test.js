import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { continents, vardhenaRegions, publicPlaces, publicEntities, publicHistory, canPublish } from '../src/data/atlas-public.js';
import { archiveRecords } from '../src/data/editorial.js';

test('Aethrion lista exatamente os cinco continentes canônicos', () => {
  assert.deepEqual(continents.map((item) => item.name), ['Vardhena', 'Eryndor', 'Kharveth', 'Namaroth', 'Vaeloria']);
});

test('Arkhavel é um território histórico de Vardhena e nunca um continente', () => {
  assert.equal(continents.some((item) => item.id === 'arkhavel'), false);
  assert.ok(vardhenaRegions[0].summary.includes('cidade'));
  assert.match(vardhenaRegions[0].summary, /território histórico/i);
});

test('continentes reservados expõem apenas o nome e o estado desconhecido', () => {
  for (const id of ['kharveth', 'namaroth', 'vaeloria']) {
    const item = continents.find((continent) => continent.id === id);
    assert.equal(item.visibility, 'locked');
    assert.equal(item.discovery_status, 'unknown');
    assert.equal(item.mapState, 'withheld');
    assert.equal(item.geometry, undefined);
  }
});

test('Eryndor permanece parcial e Luminar é uma federação governada por conselho', () => {
  assert.equal(continents.find((item) => item.id === 'eryndor').visibility, 'partial');
  const luminar = publicEntities.find((item) => item.id === 'luminar');
  assert.match(luminar.kind, /federativo/i);
  assert.match(luminar.summary, /Conselho das Casas Mercantes e dos Capitães/);
  assert.equal(luminar.government, 'council');
  assert.equal(luminar.is_city, false);
  assert.equal(luminar.hereditary_monarchy, false);
});

test('a distribuição de Vardhena é aprovada sem tratar o desenho como geometria exata', () => {
  assert.ok(vardhenaRegions.length > 0);
  assert.ok(vardhenaRegions.every((region) => region.geometryState === 'schematic'));
  assert.ok(vardhenaRegions.every((region) => region.positionStatus === 'confirmed-relative'));
  assert.ok(vardhenaRegions.every((region) => !region.coordinates && !region.geometry));
  const geometry = JSON.parse(readFileSync(new URL('../assets/atlas/geometry/vardhena.geojson', import.meta.url), 'utf8'));
  assert.equal(geometry.features.length, 0);
});

test('localidades públicas mantêm IDs, origem e posições relativas sem coordenadas', () => {
  assert.deepEqual(publicPlaces.map((place) => place.id), ['arkhavel', 'draemor', 'melanis']);
  for (const place of publicPlaces) {
    assert.ok(place.name && place.kind && place.relativePosition && place.summary);
    assert.ok(place.canon_status && place.visibility && place.discovery_status);
    assert.ok(place.layers.length > 0);
    assert.equal(place.coordinates, undefined);
  }
  assert.match(publicPlaces.find((place) => place.id === 'melanis').summary, /cidade portuária que pertenceu ao Reino de Valthera/i);
});

test('a carta vetorial tem símbolos medievais e feições selecionáveis', () => {
  const map = readFileSync(new URL('../src/components/VardhenaMap.astro', import.meta.url), 'utf8');
  const sealedScroll = readFileSync(new URL('../src/components/SealedScroll.astro', import.meta.url), 'utf8');
  assert.match(map, /viewBox="0 0 1400 920"/);
  assert.match(map, /vardhena-cartography-base\.png/);
  assert.match(map, /data-map-region="v-03"/);
  assert.match(map, /data-map-region="v-06"/);
  assert.match(map, /data-map-place="draemor"/);
  assert.match(map, /role="button" tabindex="0"/);
  assert.match(map, /POSIÇÕES RELATIVAS APROVADAS/);
  assert.match(map, /SEM ESCALA/);
  assert.match(sealedScroll, /scroll-wax/);
  assert.match(sealedScroll, /scroll-paper/);
  assert.match(vardhenaRegions.find((region) => region.id === 'v-03').relativePosition, /Oeste/);
  assert.match(vardhenaRegions.find((region) => region.id === 'v-06').relativePosition, /Sul/);
  assert.match(publicPlaces.find((place) => place.id === 'draemor').relativePosition, /noroeste/i);
});

test('a abertura apresenta o estandarte canônico, permite pular e respeita movimento reduzido', () => {
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  const crest = readFileSync(new URL('../src/components/MortisCrest.astro', import.meta.url), 'utf8');
  const script = readFileSync(new URL('../src/scripts/site.js', import.meta.url), 'utf8');
  const styles = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(home, /data-intro-skip/);
  assert.match(home, /MORTIS AUREA/);
  assert.match(home, /EX TENEBRIS, AETERNITAS\./);
  assert.match(crest, /crest-ouroboros/);
  assert.match(crest, /tree-roots/);
  assert.match(crest, /crest-crown/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /reduceMotion \? 4500 : 6900/);
  assert.match(styles, /intro-veil\.is-static \.intro-standard/);
  assert.match(script, /get\('intro'\) === '1'/);
});

test('o filtro editorial bloqueia conteúdo retido e spoilers sem consentimento', () => {
  assert.equal(canPublish(continents.find((item) => item.id === 'kharveth')), false);
  assert.equal(canPublish({ canon_status: 'confirmed', visibility: 'open', discovery_status: 'explored', narrative_release: 'revealed', spoiler_level: 'major' }), false);
  assert.equal(canPublish({ canon_status: 'confirmed', visibility: 'open', discovery_status: 'explored', narrative_release: 'revealed', spoiler_level: 'minor' }), false);
  assert.equal(canPublish({ canon_status: 'proposal', visibility: 'open', discovery_status: 'explored', narrative_release: 'revealed', spoiler_level: 'none' }), false);
  assert.equal(canPublish({ canon_status: 'reserved', visibility: 'open', discovery_status: 'explored', narrative_release: 'revealed', spoiler_level: 'none' }), false);
  assert.equal(canPublish({ canon_status: 'confirmed', visibility: 'open', discovery_status: 'explored', narrative_release: 'revealed', spoiler_level: 'none' }), true);
});

test('registros do Arquivo têm origem e estados editoriais explícitos', () => {
  assert.ok(archiveRecords.length >= 3);
  for (const record of archiveRecords) {
    assert.ok(record.reference);
    assert.ok(record.canon_status);
    assert.ok(record.visibility);
    assert.ok(record.discovery_status);
    assert.ok(record.narrative_release);
    assert.ok(record.spoiler_level);
  }
});

test('períodos históricos públicos não inventam datas e possuem estados editoriais', () => {
  assert.equal(publicHistory.length, 2);
  for (const period of publicHistory) {
    assert.ok(period.id && period.label && period.period && period.reference);
    assert.equal(period.narrative_release, 'revealed');
    assert.equal(period.spoiler_level, 'none');
  }
});
