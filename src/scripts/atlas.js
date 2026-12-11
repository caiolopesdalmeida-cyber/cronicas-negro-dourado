import { continents, vardhenaRegions, publicPlaces, publicEntities, publicHistory, sealedArchives } from '../data/atlas-public.js';
import 'leaflet/dist/leaflet.css';

const list = document.querySelector('#atlas-continent-list');
if (list) {
  const options = [...list.querySelectorAll('[data-continent]')];
  const worldView = document.querySelector('#world-map-view');
  const continentView = document.querySelector('#continent-map-view');
  const workbench = document.querySelector('.atlas-workbench');
  if (workbench) workbench.hidden = true;
  document.querySelector('#atlas-back-world')?.addEventListener('click', () => {
    continentView.hidden = true;
    workbench.hidden = true;
    worldView.hidden = false;
    document.querySelector('.world-map-intro')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.querySelectorAll('[data-world-continent],[data-world-label]').forEach((node) => {
    const activate = () => {
      const id = node.dataset.worldContinent || node.dataset.worldLabel;
      const option = options.find((item) => item.dataset.continent === id);
      if (!option) return;
      option.click();
      worldView.hidden = true;
      workbench.hidden = false;
      continentView.hidden = false;
      continentView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } });
  });
  document.querySelectorAll('[data-open-continent]').forEach((node) => {
    const open = () => options.find((item) => item.dataset.continent === node.dataset.openContinent)?.click();
    node.addEventListener('click', open);
    node.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  });
  const regionList = document.querySelector('#atlas-record-list');
  const entityList = document.querySelector('#atlas-entity-list');
  const search = document.querySelector('#atlas-search');
  const layerControls = [...document.querySelectorAll('[data-layer]')];
  const periodButtons = [...document.querySelectorAll('[data-period]')];
  const selectedTitle = document.querySelector('#atlas-selected-title');
  const selectedKicker = document.querySelector('#atlas-selected-kicker');
  const selectedStatus = document.querySelector('#atlas-selected-status');
  const selectedSummary = document.querySelector('#atlas-selected-summary');
  const recordTitle = document.querySelector('#atlas-record-title');
  const recordCount = document.querySelector('#atlas-record-count');
  const stage = document.querySelector('#atlas-map-stage');
  const mapCanvas = document.querySelector('#atlas-map-canvas');
  const mapSvg = document.querySelector('.vardhena-map');
  const vardhenaMapWrap = document.querySelector('#vardhena-map-wrap');
  const eryndorMapWrap = document.querySelector('#eryndor-map-wrap');
  const placeholder = document.querySelector('#atlas-map-placeholder');
  const sealedPortal = document.querySelector('#atlas-sealed-portal');
  const fragmentToggle = document.querySelector('#sealed-fragment-toggle');
  const sealedFragment = document.querySelector('#sealed-portal-fragment');
  const sealedTouch = document.querySelector('#sealed-portal-touch');
  const sealedPortalResponse = document.querySelector('#sealed-portal-response');
  const mapLegend = document.querySelector('#atlas-map-legend');
  const mapReset = document.querySelector('#atlas-map-reset');
  const detail = document.querySelector('#atlas-detail-card');
  const detailClose = document.querySelector('#atlas-detail-close');
  const activeLayer = { id: null };
  let currentContinent = 'vardhena';

  const showRecord = (record, type, location) => {
    detail.hidden = false;
    document.querySelector('#atlas-detail-type').textContent = type;
    document.querySelector('#atlas-detail-title').textContent = record.name;
    document.querySelector('#atlas-detail-summary').textContent = record.summary;
    document.querySelector('#atlas-detail-location').textContent = location;
    document.querySelector('#atlas-detail-status').textContent = record.canon_status === 'confirmed' ? 'Cânone confirmado' : 'Registro parcial';
    const related = document.querySelector('#atlas-related');
    related.replaceChildren();
    (record.related || []).forEach((name) => {
      const normalized = name.toLocaleLowerCase('pt-BR');
      const relatedRegion = vardhenaRegions.find((item) => item.name.toLocaleLowerCase('pt-BR').includes(normalized));
      const relatedPlace = publicPlaces.find((item) => item.name.toLocaleLowerCase('pt-BR') === normalized);
      const relatedEntity = publicEntities.find((item) => item.name.toLocaleLowerCase('pt-BR') === normalized);
      const archiveTargets = {
        'draemor': 'draemor-rebuild',
        'porto de valthera': 'valthera-coast',
      };
      const item = document.createElement(relatedRegion || relatedPlace || relatedEntity ? 'button' : archiveTargets[normalized] ? 'a' : 'span');
      if (relatedRegion || relatedPlace || relatedEntity) {
        item.type = 'button';
        item.addEventListener('click', () => {
          if (relatedRegion) {
            selectMapRecord('region', relatedRegion.id);
            showRecord(relatedRegion, relatedRegion.kind, 'Vardhena · ' + relatedRegion.relativePosition);
          }
          if (relatedPlace) {
            selectMapRecord('place', relatedPlace.id);
            showRecord(relatedPlace, relatedPlace.kind, 'Vardhena · ' + relatedPlace.relativePosition);
          }
          if (relatedEntity) showRecord(relatedEntity, relatedEntity.kind, 'Eryndor · apresentação parcial');
        });
      } else if (archiveTargets[normalized]) {
        item.href = import.meta.env.BASE_URL + 'arquivo/registro/' + archiveTargets[normalized] + '/';
      }
      item.textContent = name;
      related.append(item);
    });
  };

  const applyRegionFilter = () => {
    const query = search.value.trim().toLocaleLowerCase('pt-BR');
    let visible = 0;
    [...regionList.querySelectorAll('[data-region], [data-place]')].forEach((button) => {
      const record = vardhenaRegions.find((item) => item.id === button.dataset.region)
        || publicPlaces.find((item) => item.id === button.dataset.place);
      const matchesLayer = !activeLayer.id || record.layers.includes(activeLayer.id);
      const matchesSearch = button.dataset.search.includes(query);
      button.hidden = !(matchesLayer && matchesSearch);
      if (!button.hidden) visible += 1;
    });
    recordCount.textContent = visible + (visible === 1 ? ' registro' : ' registros');
  };

  const chooseContinent = (id) => {
    const continent = continents.find((item) => item.id === id);
    if (!continent) return;
    currentContinent = id;
    // Cada continente abre sempre em estado neutro; Luminar só aproxima após clique explícito.
    eryndorMapWrap?.classList.remove('is-luminar-zoom');
    eryndorMapWrap?.querySelector('.eryndor-luminar-hotspot')?.setAttribute('aria-pressed', 'false');
    stage.dataset.zoom = '';
    if (worldView && continentView) { worldView.hidden = true; workbench.hidden = false; continentView.hidden = false; }
    options.forEach((button) => button.setAttribute('aria-selected', String(button.dataset.continent === id)));
    selectedTitle.textContent = continent.name;
    selectedKicker.textContent = 'Continente · ' + continent.name;
    selectedStatus.textContent = continent.statusLabel;
    selectedSummary.textContent = continent.summary;
    const archive = sealedArchives[id];
    const isLocked = continent.visibility === 'locked' && Boolean(archive);
    if (sealedPortal) {
      sealedPortal.hidden = !isLocked;
      if (isLocked) {
        sealedPortal.dataset.theme = archive.palette;
        sealedPortal.querySelector('#sealed-portal-seal').textContent = archive.seal;
        sealedPortal.querySelector('#sealed-portal-classification').textContent = archive.classification;
        sealedPortal.querySelector('#sealed-portal-status').textContent = archive.status;
        sealedPortal.querySelector('#atlas-sealed-epithet').textContent = archive.epithet;
        sealedPortal.querySelector('#sealed-portal-motto').textContent = archive.motto;
        sealedPortal.querySelector('#sealed-portal-overview').textContent = archive.overview;
        sealedPortal.querySelector('#sealed-portal-lore-title').textContent = archive.loreTitle;
        sealedPortal.querySelector('#sealed-portal-rumor').textContent = archive.culture;
        sealedPortal.querySelector('#sealed-portal-mystery').textContent = archive.mystery;
        sealedPortal.querySelector('#sealed-portal-fragment-label').textContent = archive.fragmentLabel;
        sealedPortal.querySelector('#sealed-portal-fragment-text').textContent = archive.fragment;
        sealedPortal.querySelector('#sealed-portal-code').textContent = id.slice(0,2).toUpperCase() + '-0' + archive.seal;
        sealedPortal.querySelector('#sealed-portal-signals').replaceChildren(...archive.signals.map((signal) => {
          const item = document.createElement('span');
          item.textContent = signal;
          return item;
        }));
        if (fragmentToggle && sealedFragment) {
          fragmentToggle.setAttribute('aria-expanded', 'false');
          fragmentToggle.querySelector('i').textContent = '＋';
          sealedFragment.hidden = true;
        }
      }
    }
    stage.hidden = isLocked;
    stage.dataset.state = continent.mapState;
    stage.dataset.continent = id;
    stage.dataset.sealed = String(continent.visibility === 'locked');
    const mapCopy = {
      vardhena: {
        label: 'Carta ilustrada · sem escala',
        title: 'Distribuição relativa aprovada.',
        description: 'O mapa preserva a organização aprovada pelo autor. Silhueta, limites, rios, caminhos e posições pontuais são traços ilustrativos, sem coordenadas.',
        status: 'POSIÇÕES RELATIVAS APROVADAS',
      },
      eryndor: {
        label: 'Reconhecimento inicial',
        title: 'O arquipélago foi avistado.',
        description: 'Este registro mostra apenas uma disposição ilustrativa de ilhas. Não há cidades, rotas, fronteiras, escala ou informação pública sobre o interior.',
        status: 'CARTA ESQUEMÁTICA · SEM ESCALA',
      },
      reserved: {
        label: 'Território selado',
        title: 'O mapa permanece fora de alcance.',
        description: 'O continente existe em Aethrion, mas sua geografia permanece desconhecida para o leitor. Este pergaminho não pode ser aberto nesta etapa.',
        status: 'CONHECIMENTO RESERVADO',
      },
    };
    const copy = mapCopy[id] || mapCopy.reserved;
    document.querySelector('.map-stage-label').textContent = copy.label;
    document.querySelector('#atlas-map-placeholder h4').textContent = copy.title;
    document.querySelector('#atlas-map-placeholder > p:not(.map-stage-label)').textContent = copy.description;
    document.querySelector('.map-stage-status').lastChild.textContent = ' ' + copy.status;
    const proposalLink = document.querySelector('.atlas-proposal-link');
    if (proposalLink) proposalLink.hidden = id !== 'vardhena';
    const isVardhena = id === 'vardhena';
    const isEryndor = id === 'eryndor';
    mapCanvas.hidden = !(isVardhena || isEryndor);
    placeholder.hidden = isVardhena || isEryndor;
    if (vardhenaMapWrap) vardhenaMapWrap.hidden = !isVardhena;
    if (eryndorMapWrap) eryndorMapWrap.hidden = !isEryndor;
    mapLegend.hidden = !isVardhena;
    mapReset.hidden = true;
    if (mapSvg) {
      mapSvg.dataset.selectedRegion = '';
      mapSvg.dataset.selectedPlace = '';
      mapSvg.dataset.activeLayer = '';
      mapSvg.dataset.period = selectedPeriodId;
    }
    regionList.querySelectorAll('[aria-pressed="true"]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    detail.hidden = true;

    regionList.hidden = !isVardhena;
    entityList.hidden = !isEryndor;
    document.querySelector('.atlas-record-block').hidden = isLocked;
    document.querySelector('.atlas-layer-block').hidden = !isVardhena;
    document.querySelector('.atlas-timeline-block').hidden = !isVardhena;
    recordTitle.textContent = isVardhena ? 'Regiões e localidades' : isEryndor ? 'Entidades conhecidas' : 'Estado de conhecimento';
    if (isVardhena) {
      activeLayer.id = null;
      layerControls.forEach((button) => button.setAttribute('aria-pressed', 'false'));
      applyRegionFilter();
      document.querySelector('#atlas-layer-caption').textContent = 'Posições relativas aprovadas · sem escala';
    } else if (isEryndor) {
      document.querySelector('#atlas-layer-caption').textContent = 'Camadas não liberadas';
      filterEntities();
    } else {
      recordCount.textContent = 'Sem registros públicos';
    }
  };

  const filterEntities = () => {
    const query = search.value.trim().toLocaleLowerCase('pt-BR');
    let visible = 0;
    entityList.querySelectorAll('[data-entity]').forEach((button) => {
      button.hidden = !button.dataset.search.includes(query);
      if (!button.hidden) visible += 1;
    });
    recordCount.textContent = visible + (visible === 1 ? ' registro' : ' registros');
  };

  options.forEach((button) => button.addEventListener('click', () => {
    chooseContinent(button.dataset.continent);
    const continent = continents.find((item) => item.id === button.dataset.continent);
    if (continent?.geometry_file && button.dataset.continent === 'vardhena') {
      mountApprovedGeometry(new URL(import.meta.env.BASE_URL + continent.geometry_file, window.location.origin).toString())
        .catch((error) => { document.querySelector('#atlas-selected-summary').textContent = error.message; });
    }
  }));
  layerControls.forEach((button) => button.addEventListener('click', () => {
    const next = button.dataset.layer;
    activeLayer.id = activeLayer.id === next ? null : next;
    layerControls.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.layer === activeLayer.id)));
    if (mapSvg) mapSvg.dataset.activeLayer = activeLayer.id || '';
    applyRegionFilter();
  }));
  search?.addEventListener('input', () => {
    if (currentContinent === 'vardhena') applyRegionFilter();
    if (currentContinent === 'eryndor') filterEntities();
  });
  const selectMapRecord = (type, id) => {
    if (!mapSvg) return;
    const selectedNode = mapSvg.querySelector(type === 'region' ? `[data-map-region="${id}"]` : `[data-map-place="${id}"]`);
    if (selectedNode) {
      const box = selectedNode.getBBox();
      stage.dataset.zoom = 'in';
      stage.style.setProperty('--zoom-x', `${(box.x + box.width / 2) / 14}%`);
      stage.style.setProperty('--zoom-y', `${(box.y + box.height / 2) / 9.2}%`);
    } else stage.dataset.zoom = '';
    mapSvg.dataset.selectedRegion = type === 'region' ? id : '';
    mapSvg.dataset.selectedPlace = type === 'place' ? id : '';
    mapSvg.querySelectorAll('[data-map-region]').forEach((item) => item.setAttribute('aria-pressed', String(type === 'region' && item.dataset.mapRegion === id)));
    mapSvg.querySelectorAll('[data-map-place]').forEach((item) => item.setAttribute('aria-pressed', String(type === 'place' && item.dataset.mapPlace === id)));
    regionList.querySelectorAll('[data-region], [data-place]').forEach((item) => {
      const selected = type === 'region' ? item.dataset.region === id : item.dataset.place === id;
      item.setAttribute('aria-pressed', String(selected));
    });
    mapReset.hidden = !id;
  };

  const openMapRecord = (type, id) => {
    if (type === 'region') {
      const region = vardhenaRegions.find((item) => item.id === id);
      if (!region) return;
      selectMapRecord(type, id);
      showRecord(region, region.kind, 'Vardhena · ' + region.relativePosition);
      return;
    }
    const place = publicPlaces.find((item) => item.id === id);
    if (!place) return;
    selectMapRecord(type, id);
    showRecord(place, place.kind, 'Vardhena · ' + place.relativePosition);
  };

  regionList?.querySelectorAll('[data-region], [data-place]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.region) openMapRecord('region', button.dataset.region);
    if (button.dataset.place) openMapRecord('place', button.dataset.place);
  }));
  mapSvg?.querySelectorAll('[data-map-region], [data-map-place]').forEach((item) => {
    const activate = () => {
      if (item.dataset.mapRegion) openMapRecord('region', item.dataset.mapRegion);
      if (item.dataset.mapPlace) openMapRecord('place', item.dataset.mapPlace);
    };
    item.addEventListener('click', activate);
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });
  const openEntity = (id) => {
    const entity = publicEntities.find((item) => item.id === id);
    if (!entity) return;
    if (id === 'luminar') {
      // Mesmo contrato de seleção usado por Mortis Aurea: zoom pertence ao palco do mapa.
      stage.dataset.zoom = 'in';
      stage.style.setProperty('--zoom-x', '68%');
      stage.style.setProperty('--zoom-y', '31%');
      mapReset.hidden = false;
      eryndorMapWrap?.classList.add('is-luminar-zoom');
      eryndorMapWrap?.querySelector('.eryndor-luminar-hotspot')?.setAttribute('aria-pressed', 'true');
    }
    showRecord(entity, entity.kind, 'Eryndor · maior ilha · baía portuária');
    detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  document.querySelectorAll('[data-world-city="luminar"]').forEach((node) => {
    const activateLuminar = () => {
      const worldMap = document.querySelector('.aethrion-world-map');
      worldMap?.classList.add('luminar-zoom');
      window.setTimeout(() => worldMap?.classList.remove('luminar-zoom'), 1100);
      const open = () => {
        const eryndorOption = options.find((item) => item.dataset.continent === 'eryndor');
        eryndorOption?.click();
        window.setTimeout(() => openEntity('luminar'), 80);
      };
      if (currentContinent !== 'eryndor') open();
      else openEntity('luminar');
    };
    node.addEventListener('click', activateLuminar);
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateLuminar();
      }
    });
  });
  document.querySelectorAll('[data-open-entity]').forEach((button) => {
    const activateEntity = () => {
      if (button.dataset.openEntity === 'luminar' && currentContinent !== 'eryndor') {
        const eryndorOption = options.find((item) => item.dataset.continent === 'eryndor');
        eryndorOption?.click();
        requestAnimationFrame(() => openEntity(button.dataset.openEntity));
      } else {
        openEntity(button.dataset.openEntity);
      }
    };
    button.addEventListener('click', activateEntity);
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateEntity();
      }
    });
  });
  entityList?.querySelectorAll('[data-entity]').forEach((button) => button.addEventListener('click', () => {
    openEntity(button.dataset.entity);
  }));
  detailClose?.addEventListener('click', () => {
    detail.hidden = true;
    mapReset.hidden = true;
    stage.dataset.zoom = '';
    eryndorMapWrap?.classList.remove('is-luminar-zoom');
    eryndorMapWrap?.querySelector('.eryndor-luminar-hotspot')?.setAttribute('aria-pressed', 'false');
    selectMapRecord('', '');
  });
  mapReset?.addEventListener('click', () => {
    detail.hidden = true;
    mapReset.hidden = true;
    eryndorMapWrap?.classList.remove('is-luminar-zoom');
    eryndorMapWrap?.querySelector('.eryndor-luminar-hotspot')?.setAttribute('aria-pressed', 'false');
    selectMapRecord('', '');
    stage.dataset.zoom = '';
  });

  let selectedPeriodId = publicHistory[0]?.id || '';
  periodButtons.forEach((button) => button.addEventListener('click', () => {
    const period = publicHistory.find((item) => item.id === button.dataset.period);
    if (!period) return;
    selectedPeriodId = period.id;
    periodButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    if (mapSvg) mapSvg.dataset.period = period.id;
    const output = document.querySelector('#atlas-period-detail');
    output.replaceChildren(document.createTextNode(period.summary + ' '));
    const reference = document.createElement('small');
    reference.textContent = period.reference;
    output.append(reference);
  }));

  /*
   * Quando uma geometria pública for aprovada e adicionada ao registro,
   * esta função renderiza GeoJSON em plano local com pan e zoom.
   * Até lá, ela não cria coordenadas artificiais.
   */
  const mountApprovedGeometry = async (geojsonUrl, target = '#atlas-map-canvas') => {
    if (!geojsonUrl) return null;
    const leaflet = await import('leaflet');
    const mapNode = document.querySelector(target);
    const map = leaflet.map(mapNode, { crs: leaflet.CRS.Simple, zoomControl: true, attributionControl: false });
    const response = await fetch(geojsonUrl);
    if (!response.ok) throw new Error('Não foi possível abrir a geometria aprovada.');
    const geometry = await response.json();
    const layer = leaflet.geoJSON(geometry, {
      style: () => ({ color: '#c8a761', weight: 2, fillColor: '#7e6c45', fillOpacity: .22 }),
      pointToLayer: (_feature, latlng) => leaflet.circleMarker(latlng, { radius: 6, color: '#e0c17e', fillColor: '#c1a267', fillOpacity: .9, weight: 1 }),
      onEachFeature: (feature, featureLayer) => {
        const title = feature.properties?.name;
        if (title) featureLayer.bindTooltip(title, { sticky: true });
        featureLayer.on('click', () => {
          const region = vardhenaRegions.find((item) => item.id === feature.properties?.id);
          if (region) showRecord(region, region.kind, 'Vardhena · ' + region.relativePosition);
        });
      },
    }).addTo(map);
    if (layer.getBounds().isValid()) map.fitBounds(layer.getBounds(), { padding: [28, 28] });
    document.querySelector('#atlas-map-placeholder').hidden = true;
    document.querySelector('#atlas-map-legend').hidden = false;
    const reset = document.querySelector('#atlas-map-reset');
    reset.hidden = false;
    reset.addEventListener('click', () => map.fitBounds(layer.getBounds(), { padding: [28, 28] }));
    return map;
  };



  sealedTouch?.addEventListener('click', () => {
    if (!sealedPortal) return;
    if (sealedPortal.classList.contains('is-awakening')) {
      sealedPortal.classList.remove('is-awakening');
      return;
    }
    sealedPortal.classList.add('is-awakening');
    if (sealedPortalResponse) sealedPortalResponse.textContent = 'O selo despertou — mas não cedeu.';
  });
  sealedPortal?.addEventListener('animationend', (event) => {
    if (event.target.matches('.gate-light')) {
      sealedPortal.classList.remove('is-awakening');
      if (sealedPortalResponse) sealedPortalResponse.textContent = 'O portal permanece selado. Talvez outro tempo revele o caminho.';
    }
  });

  fragmentToggle?.addEventListener('click', () => {
    if (!sealedFragment) return;
    const expanded = fragmentToggle.getAttribute('aria-expanded') === 'true';
    fragmentToggle.setAttribute('aria-expanded', String(!expanded));
    fragmentToggle.querySelector('i').textContent = expanded ? '＋' : '−';
    sealedFragment.hidden = expanded;
  });

  const queryParam = new URLSearchParams(window.location.search).get('continente');
  const initialContinent = continents.some((item) => item.id === queryParam) ? queryParam : null;
  if (initialContinent) {
    chooseContinent(initialContinent);
    const initialGeometry = initialContinent === 'vardhena' ? continents.find((item) => item.id === initialContinent)?.geometry_file : null;
    if (initialGeometry) {
      mountApprovedGeometry(new URL(import.meta.env.BASE_URL + initialGeometry, window.location.origin).toString())
        .catch((error) => { document.querySelector('#atlas-selected-summary').textContent = error.message; });
    }
  } else {
    worldView.hidden = false;
    continentView.hidden = true;
    workbench.hidden = true;
  }
}
