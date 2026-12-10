import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { continents, vardhenaRegions, publicPlaces, publicEntities } from '../src/data/atlas-public.js';

const expected = ['Vardhena', 'Eryndor', 'Kharveth', 'Namaroth', 'Vaeloria'];
assert.deepEqual(continents.map((record) => record.name), expected, 'Aethrion precisa listar os cinco continentes na ordem definida.');
assert.equal(continents.length, 5, 'Aethrion possui exatamente cinco continentes.');
assert.equal(continents.find((record) => record.id === 'vardhena').visibility, 'open');
assert.equal(continents.find((record) => record.id === 'eryndor').visibility, 'partial');
for (const id of ['kharveth', 'namaroth', 'vaeloria']) {
  const continent = continents.find((record) => record.id === id);
  assert.equal(continent.visibility, 'locked', id + ' deve permanecer bloqueado.');
  assert.equal(continent.mapState, 'withheld', id + ' não pode ter cartografia pública.');
}
assert.ok(continents.every((record) => record.id !== 'arkhavel'), 'Arkhavel não é um continente.');
assert.equal(vardhenaRegions.length, 6, 'O índice público contém somente as seis regiões confirmadas de Vardhena.');
assert.ok(vardhenaRegions.every((region) => region.geometryState === 'schematic'), 'As áreas ilustradas devem permanecer identificadas como esquemáticas.');
assert.ok(vardhenaRegions.every((region) => region.positionStatus === 'confirmed-relative'), 'A distribuição relativa aprovada deve estar identificada nos registros.');
assert.ok(vardhenaRegions.every((region) => ['confirmed', 'incorporated'].includes(region.canon_status)));
assert.deepEqual(publicPlaces.map((place) => place.id), ['arkhavel', 'draemor', 'melanis']);
assert.ok(publicEntities.find((entity) => entity.id === 'luminar').kind.includes('Reino-federativo'));
assert.ok(publicEntities.find((entity) => entity.id === 'mirialis-selevim'));

const publicAssetPath = path.resolve('site-public');
await access(path.join(publicAssetPath, 'capa-cinzas-do-passado.webp'));
await access(path.join(publicAssetPath, 'caio-almeida.webp'));
await access(path.join(publicAssetPath, 'assets', 'site', 'arkhavel-collapse.webp'));
await access(path.join(publicAssetPath, 'assets', 'site', 'aethrion-ecos-da-eternidade.wav'));
const publicNames = await readdir(publicAssetPath);
assert.ok(!publicNames.includes('atlas'), 'Dados de planejamento do Atlas não podem ser copiados para a raiz pública.');
assert.ok(!publicNames.includes('regions'), 'Regiões reservadas não podem ser copiadas para a raiz pública.');

const distPath = path.resolve('dist');
try {
  const distAtlas = path.join(distPath, 'assets', 'atlas');
  await access(distAtlas);
  assert.fail('O build público não deve incluir dados de planejamento do Atlas.');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const sourceText = await readFile('src/data/atlas-public.js', 'utf8');
assert.ok(!sourceText.includes('KH-01') && !sourceText.includes('NA-01') && !sourceText.includes('VA-01'), 'Identificadores internos dos continentes reservados não devem integrar os dados públicos.');
const regions = JSON.parse(await readFile('assets/atlas/regions/vardhena.json', 'utf8'));
assert.equal(regions.continent, 'vardhena');
assert.equal(regions.records.length, 6);
for (const region of regions.records) {
  assert.ok(region.id && region.name && region.record_type, 'Cada região de Vardhena precisa de ID, nome e tipo.');
  assert.ok(region.canon_status && region.visibility && region.discovery_status && region.narrative_release && region.spoiler_level);
  assert.equal(region.geometry, null, 'A proposta ainda não foi aprovada como geometria.');
  assert.equal(region.geometry_status, 'proposal');
}
const places = JSON.parse(await readFile('assets/atlas/places/vardhena.json', 'utf8'));
assert.equal(places.records.length, 3);
for (const place of places.records) {
  assert.ok(place.id && place.name && place.type && place.source.length);
  assert.equal(place.geometry, null);
  assert.equal(place.geometry_status, 'proposal');
}
const vardhenaGeometry = JSON.parse(await readFile('assets/atlas/geometry/vardhena.geojson', 'utf8'));
assert.equal(vardhenaGeometry.features.length, 0, 'O mapa ilustrativo não deve virar coordenadas geográficas sem validação.');
const schema = JSON.parse(await readFile('assets/atlas/record.schema.json', 'utf8'));
assert.ok(schema.properties.canon_status.enum.includes('proposal'));
assert.ok(schema.properties.canon_status.enum.includes('reserved'));
console.log('Validação editorial e de assets concluída.');
