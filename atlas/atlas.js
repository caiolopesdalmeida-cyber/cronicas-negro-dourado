const ATLAS_ASSETS="../assets/atlas/";
const $=selector=>document.querySelector(selector);
const NS="http://www.w3.org/2000/svg";
const labels={
  canon_status:{confirmed:"Confirmado",incorporated:"Incorporado",provisional:"Provisório",unknown:"Desconhecido"},
  visibility:{open:"Aberto",partial:"Parcial",locked:"Bloqueado",blocked:"Bloqueado"},
  discovery_status:{explored:"Explorado",fragmentary:"Fragmentário",unknown:"Desconhecido",blocked:"Bloqueado"},
  narrative_release:{revealed:"Revelado",partial:"Parcialmente revelado",withheld:"Não revelado"},
  spoiler_level:{none:"Sem spoilers",minor:"Spoiler leve",major:"Spoiler alto"}
};
let atlasData=null,policy=null,layers=[],routeData=null,selectedId="aethrion",geometryCache=null;
const state={
  list:$("#continent-list"), search:$("#continent-search"), count:$("#continent-count-status"),
  panel:$("#selected-content"), loading:$("#atlas-loading"), title:$("#selected-title"),
  eyebrow:$("#selected-eyebrow"), visibility:$("#selected-visibility"), statuses:$("#selected-statuses"),
  summary:$("#selected-summary"), records:$("#record-list"), map:$("#atlas-map"),
  mapEmpty:$("#map-empty"), mapMessage:$("#map-message"), mapTitle:$("#map-title"),
  layerControls:$("#layer-controls"), spoiler:$("#spoiler-toggle"), global:$("#atlas-status"),
  indexGrid:$("#continent-index-grid")
};
function make(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}
async function loadJson(path){
  const response=await fetch(ATLAS_ASSETS+path,{cache:"no-store"});
  if(!response.ok)throw new Error("Falha ao carregar "+path+" ("+response.status+")");
  return response.json();
}
function labelFor(field,value){
  return (labels[field]&&labels[field][value])||"Pendente";
}
function hasEditorialFields(record){
  return record&&typeof record.id==="string"&&
    ["canon_status","visibility","discovery_status","narrative_release","spoiler_level"].every(key=>typeof record[key]==="string");
}
function isReleased(record,parent,includeSpoilers){
  if(!hasEditorialFields(record)||!hasEditorialFields(parent))return false;
  if(!policy.canon_status.includes(record.canon_status)||!policy.visibility.includes(record.visibility))return false;
  if(!policy.discovery_status.includes(record.discovery_status)||!policy.narrative_release.includes(record.narrative_release))return false;
  if(!policy.canon_status.includes(parent.canon_status)||!policy.visibility.includes(parent.visibility))return false;
  if(!policy.discovery_status.includes(parent.discovery_status)||!policy.narrative_release.includes(parent.narrative_release))return false;
  if(record.narrative_release==="withheld"||record.visibility==="locked"||record.visibility==="blocked")return false;
  if(record.discovery_status==="unknown"||record.discovery_status==="blocked")return false;
  if(!includeSpoilers&&!policy.spoiler_level_without_opt_in.includes(record.spoiler_level))return false;
  return true;
}
function statusChips(record){
  const grid=make("div","status-grid");
  const fields=[
    ["canon_status","Cânone"],["visibility","Visibilidade"],["discovery_status","Descoberta"],
    ["narrative_release","Revelação"],["spoiler_level","Spoilers"]
  ];
  fields.forEach(pair=>{
    const chip=make("div","status-chip");
    chip.append(make("span","",pair[1]),make("span","",labelFor(pair[0],record[pair[0]])));
    grid.append(chip);
  });
  return grid;
}
function renderTabs(){
  state.list.replaceChildren();
  const worldRecord=atlasData.world;
  const entries=[{id:worldRecord.id,name:worldRecord.name,visibility:worldRecord.visibility,discovery_status:worldRecord.discovery_status},...worldRecord.continents];
  entries.forEach((entry,index)=>{
    const button=make("button","continent-option");
    button.type="button";button.role="tab";button.dataset.targetId=entry.id;
    button.setAttribute("aria-controls","continent-panel");
    button.setAttribute("aria-selected",String(entry.id===selectedId));
    button.tabIndex=entry.id===selectedId?0:-1;
    const name=make("span","continent-option-name",entry.name);
    const stateText=entry.id===worldRecord.id?"5 continentes":labelFor("visibility",entry.visibility)+" · "+labelFor("discovery_status",entry.discovery_status);
    button.append(name,make("span","continent-option-mark",index===0?"✳":"✦"),make("span","continent-option-state",stateText));
    state.list.append(button);
  });
  updateTabSearch();
}
function updateTabSearch(){
  const query=(state.search.value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").trim();
  let visible=0;
  state.list.querySelectorAll(".continent-option").forEach(button=>{
    const match=button.textContent.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").includes(query);
    button.hidden=!match;if(match)visible++;
  });
  state.count.textContent=visible+" visões disponíveis.";
}
function setSelected(id){
  selectedId=id;
  state.list.querySelectorAll(".continent-option").forEach(button=>{
    const active=button.dataset.targetId===id;
    button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
  });
  renderSelected().catch(error=>{state.global.textContent="Não foi possível abrir este registro.";console.error(error);});
}
function renderLayerControls(){
  state.layerControls.replaceChildren();
  layers.forEach(layer=>{
    const label=make("label","layer-control");
    const input=document.createElement("input");input.type="checkbox";input.value=layer.id;input.checked=layer.default_visible===true;
    input.addEventListener("change",()=>drawSelectedGeometry());
    label.append(input,make("span","",layer.name));
    state.layerControls.append(label);
  });
}
function showMapMessage(message){
  state.indexGrid.hidden=true;state.map.replaceChildren();state.map.hidden=true;state.mapEmpty.hidden=false;state.mapMessage.textContent=message;
}
function showWorldIndex(){
  state.map.replaceChildren();state.map.hidden=true;state.mapEmpty.hidden=true;state.indexGrid.replaceChildren();
  atlasData.world.continents.forEach((continent,index)=>{
    const button=make("button","index-continent-card");button.type="button";button.dataset.targetId=continent.id;
    button.append(make("span","index-number",String(index+1).padStart(2,"0")),make("b","",continent.name),make("small","",labelFor("visibility",continent.visibility)));
    button.addEventListener("click",()=>setSelected(continent.id));state.indexGrid.append(button);
  });
  state.indexGrid.append(make("p","index-footnote","Índice esquemático · sem escala, distância ou posição geográfica"));
  state.indexGrid.hidden=false;
}
function appendStatus(record,parent){
  state.statuses.replaceChildren(statusChips(record));
  state.visibility.textContent=labelFor("visibility",record.visibility);
}
function createRecordCard(record){
  const card=make("article","atlas-record");
  card.append(make("h4","",record.name));
  if(record.public_summary)card.append(make("p","",record.public_summary));
  if(record.reference)card.append(make("small","",record.reference));
  return card;
}
async function drawSelectedGeometry(){
  if(!geometryCache||!geometryCache.features){return;}
  const enabled=new Set([...state.layerControls.querySelectorAll("input:checked")].map(input=>input.value));
  let features=geometryCache.features.filter(feature=>{
    const properties=feature&&feature.properties||{};
    const layerId=properties.layer_id;
    return enabled.has(layerId)&&isReleased(properties,geometryCache.parent,state.spoiler.checked);
  });
  layers.filter(layer=>enabled.has(layer.id)&&Array.isArray(layer.features)).forEach(layer=>{
    const layerFeatures=layer.features.filter(feature=>{
      const properties=feature&&feature.properties||{};
      return (!properties.continent||properties.continent===selectedId)&&isReleased(properties,geometryCache.parent,state.spoiler.checked);
    });
    features=features.concat(layerFeatures);
  });
  if(selectedId==="eryndor"&&routeData){
    const routeFeatures=Array.isArray(routeData.features)?routeData.features:[];
    features=features.concat(routeFeatures.filter(feature=>{
      const properties=feature&&feature.properties||{};
      return enabled.has("routes")&&isReleased(properties,geometryCache.parent,state.spoiler.checked);
    }));
  }
  if(!features.length){showMapMessage(geometryCache.emptyMessage);return;}
  renderGeoJson(features);
}
function collectPositions(value,positions){
  if(!Array.isArray(value))return;
  if(value.length>=2&&typeof value[0]==="number"&&typeof value[1]==="number"){positions.push([value[0],value[1]]);return;}
  value.forEach(child=>collectPositions(child,positions));
}
function geometryPositions(geometry,positions){
  if(!geometry)return;
  if(geometry.type==="GeometryCollection"){(geometry.geometries||[]).forEach(item=>geometryPositions(item,positions));return;}
  collectPositions(geometry.coordinates,positions);
}
function formatPoint(point,bounds){
  const width=900,height=520,pad=50;
  const dx=Math.max(bounds.maxX-bounds.minX,0.000001),dy=Math.max(bounds.maxY-bounds.minY,0.000001);
  const scale=Math.min((width-2*pad)/dx,(height-2*pad)/dy);
  const drawnWidth=dx*scale,drawnHeight=dy*scale;
  const offsetX=(width-drawnWidth)/2,offsetY=(height-drawnHeight)/2;
  const x=offsetX+(point[0]-bounds.minX)*scale;
  const y=height-(offsetY+(point[1]-bounds.minY)*scale);
  return [x,y];
}
function pathForLine(line,bounds,closed){
  if(!Array.isArray(line)||!line.length)return "";
  const commands=line.map((point,index)=>{
    const xy=formatPoint(point,bounds);
    return (index?"L":"M")+xy[0].toFixed(2)+" "+xy[1].toFixed(2);
  });
  return commands.join(" ")+(closed?" Z":"");
}
function pathForGeometry(geometry,bounds){
  if(geometry.type==="LineString")return pathForLine(geometry.coordinates,bounds,false);
  if(geometry.type==="MultiLineString")return geometry.coordinates.map(line=>pathForLine(line,bounds,false)).join(" ");
  if(geometry.type==="Polygon")return geometry.coordinates.map(ring=>pathForLine(ring,bounds,true)).join(" ");
  if(geometry.type==="MultiPolygon")return geometry.coordinates.flatMap(polygon=>polygon.map(ring=>pathForLine(ring,bounds,true))).join(" ");
  return "";
}
function drawGeometry(geometry,bounds,layerId){
  if(!geometry)return;
  if(geometry.type==="GeometryCollection"){(geometry.geometries||[]).forEach(item=>drawGeometry(item,bounds,layerId));return;}
  const points=[];geometryPositions(geometry,points);
  if(geometry.type==="Point"||geometry.type==="MultiPoint"){
    points.forEach(point=>{
      const xy=formatPoint(point,bounds),circle=document.createElementNS(NS,"circle");
      circle.setAttribute("cx",xy[0]);circle.setAttribute("cy",xy[1]);circle.setAttribute("r","7");
      circle.setAttribute("class","geo-feature geo-"+layerId);state.map.append(circle);
    });
    return;
  }
  if(["LineString","MultiLineString","Polygon","MultiPolygon"].includes(geometry.type)){
    const path=document.createElementNS(NS,"path");path.setAttribute("d",pathForGeometry(geometry,bounds));
    path.setAttribute("class","geo-feature geo-"+layerId);path.setAttribute("fill-rule","evenodd");state.map.append(path);
  }
}
function renderGeoJson(features){
  const positions=[];
  features.forEach(feature=>geometryPositions(feature.geometry,positions));
  if(!positions.length){showMapMessage("Os registros liberados ainda não têm geometria cartográfica.");return;}
  const xs=positions.map(point=>point[0]),ys=positions.map(point=>point[1]);
  const bounds={minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};
  state.map.replaceChildren();
  features.forEach(feature=>{
    const layerId=feature.properties&&feature.properties.layer_id;
    if(layers.some(layer=>layer.id===layerId))drawGeometry(feature.geometry,bounds,layerId);
  });
  state.map.hidden=false;state.mapEmpty.hidden=true;
}
async function renderSelected(){
  const isWorld=selectedId==="aethrion";
  const continent=atlasData.world.continents.find(item=>item.id===selectedId);
  const record=isWorld?atlasData.world:continent;
  state.loading.hidden=true;state.panel.hidden=false;
  state.title.textContent=record.name;state.eyebrow.textContent=isWorld?"Visão geral do mundo":"Continente";
  appendStatus(record,record);state.mapTitle.textContent=isWorld?"Visão do mundo · sem escala":"Cartografia · sem escala geográfica";
  state.records.replaceChildren();
  geometryCache=null;showMapMessage("Aguardando registros liberados.");
  if(!isWorld&&(record.visibility==="locked"||record.visibility==="blocked")){
    state.summary.textContent="Este continente permanece desconhecido ou bloqueado nesta etapa da narrativa. O atlas não apresenta detalhes cartográficos.";
    state.records.append(make("p","record-empty","Nenhum registro narrativo foi liberado para exibição."));
    showMapMessage("Cartografia não liberada.");
    return;
  }
  if(isWorld){
    state.summary.textContent="Aethrion possui cinco continentes. A visão geral não indica posições relativas: nenhuma geometria global foi aprovada.";
    showWorldIndex();return;
  }
  const detail=await loadJson(record.data_file);
  state.summary.textContent=detail.public_summary||"Este registro não possui uma descrição pública nesta etapa.";
  const regionData=await loadJson("regions/"+record.id+".json");
  const routeRecords=record.id==="eryndor"&&routeData&&Array.isArray(routeData.routes)?routeData.routes:[];
  const candidates=[...(detail.records||[]),...(regionData.records||[]),...routeRecords];
  const visible=candidates.filter(item=>isReleased(item,record,state.spoiler.checked));
  if(visible.length){
    const resolved=await Promise.all(visible.map(async item=>{
      if(!item.entity_file)return item;
      const entity=await loadJson(item.entity_file);
      return {...entity,...item,name:item.name||entity.name,public_summary:item.public_summary||entity.public_summary};
    }));
    resolved.forEach(item=>state.records.append(createRecordCard(item)));
  }else state.records.append(make("p","record-empty","Nenhum registro adicional foi liberado para esta camada narrativa."));
  const geoPath=detail.geometry_file;
  let geo={features:[]};
  if(geoPath)geo=await loadJson(geoPath);
  geometryCache={features:geo.features||[],parent:record,emptyMessage:record.id==="eryndor"?"A cartografia detalhada de Eryndor permanece reservada. Rotas liberadas poderão ser exibidas em sua camada.":"Há um registro textual para este continente, mas nenhuma geometria foi aprovada."};
  await drawSelectedGeometry();
}
function onTabKey(event){
  if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
  const visible=[...state.list.querySelectorAll(".continent-option:not([hidden])")];
  const current=visible.indexOf(document.activeElement);let next=current;
  if(event.key==="Home")next=0;else if(event.key==="End")next=visible.length-1;
  else if(event.key==="ArrowDown")next=(current+1)%visible.length;else next=(current-1+visible.length)%visible.length;
  event.preventDefault();visible[next].focus();setSelected(visible[next].dataset.targetId);
}
async function initializeAtlas(){
  try{
    const results=await Promise.all([
      loadJson("world/aethrion.json"),loadJson("publication-policy.json"),
      loadJson("layers/physical.json"),loadJson("layers/political.json"),loadJson("layers/economic.json"),
      loadJson("layers/arcane.json"),loadJson("layers/historical.json"),loadJson("layers/narrative.json"),loadJson("layers/routes.json"),
      loadJson("routes/maritime-routes.json")
    ]);
    atlasData=results[0];policy=results[1];layers=results.slice(2,9);routeData=results[9];
    if(atlasData.world.continent_count!==5||atlasData.world.continents.length!==5)throw new Error("A lista de continentes não corresponde ao cânone configurado.");
    const requested=new URLSearchParams(location.search).get("continente");
    if(requested&&atlasData.world.continents.some(item=>item.id===requested))selectedId=requested;
    $("#continent-count").textContent=String(atlasData.world.continent_count);
    renderTabs();renderLayerControls();state.loading.hidden=true;state.panel.hidden=false;
    state.list.addEventListener("click",event=>{const button=event.target.closest("[data-target-id]");if(button)setSelected(button.dataset.targetId);});
    state.list.addEventListener("keydown",onTabKey);
    state.search.addEventListener("input",updateTabSearch);
    state.spoiler.addEventListener("change",()=>renderSelected().catch(console.error));
    await renderSelected();
  }catch(error){
    state.loading.textContent="Não foi possível carregar os dados do atlas. Tente novamente mais tarde.";
    state.global.textContent="Falha no carregamento do atlas.";
    console.error(error);
  }
}
initializeAtlas();
