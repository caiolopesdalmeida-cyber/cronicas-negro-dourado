# Atlas de Aethrion · estado cartográfico

## Fonte e publicação

- assets/atlas/ guarda registros editoriais e esquemas de dados.
- src/data/atlas-public.js é a lista curada que alimenta a interface pública.
- site-public/ é a lista permitida de imagens e arquivos copiados para a publicação.
- O build não copia assets/atlas/, manuscritos ou outros diretórios de planejamento para dist/.
- Não manter dados reservados de Kharveth, Namaroth ou Vaeloria no conjunto público.

O site é estático. Ocultar um dado por JavaScript ou CSS não o protege; por isso, somente o conteúdo aprovado deve ser compilado.

## Estados editoriais

canon_status usa confirmed, incorporated, proposal, reserved ou unknown.
visibility usa open, partial, locked ou blocked.
discovery_status usa explored, fragmentary, unknown ou blocked.
narrative_release usa revealed, partial ou withheld.
spoiler_level usa none, minor ou major.

Esses campos respondem a perguntas diferentes. Um fato pode estar confirmado e continuar reservado; uma geometria pode ser proposta sem ser cânone.

## Cartografia de Vardhena

A Bíblia Cartográfica e o Adendo Cartográfico definem as relações de desenvolvimento: Arkhavel e Mortis Aurea no centro, Ghanivart a oeste em uma bacia interiorana, o Norte montanhoso e fragmentado, Valthera no litoral sul com porto em enseada protegida, Draemor a oeste ou noroeste do núcleo histórico e as tradições arcanas no interior meridional, a leste ou sudeste de Valthera.

O autor aprovou a distribuição espacial relativa e forneceu a referência visual para uma carta medieval mais densa, com pergaminho, relevo desenhado, rios, bosques, campos, caminhos e símbolos cartográficos. A base artística em assets/site/vardhena-cartography-base.png é uma interpretação visual; os nomes, áreas selecionáveis, relações e marcadores ficam em camadas vetoriais no componente. A arte não define fatos narrativos, coordenadas ou fronteiras exatas.

As posições relativas seguem o adendo autorizado para desenvolvimento. Contornos, costa, relevo, rios, caminhos, áreas de influência, portos e posições pontuais continuam propostas esquemáticas; não devem ser tratados como limites ou geometrias físicas definitivas. O GeoJSON permanece vazio até a aprovação de coordenadas e geometrias precisas.

## Interação cartográfica

A interface permite selecionar continentes, regiões e localidades, consultar detalhes e relações, filtrar registros por camada, alternar os períodos publicados e selecionar feições da carta de Vardhena. Eryndor permanece parcial; os demais continentes continuam sem cartografia pública.

O módulo Leaflet usa CRS.Simple para mapas planos locais, sem serviço de tiles. Ele só deve ser montado com um arquivo GeoJSON aprovado. Para planos locais, manter um único sistema XY coerente e documentar a orientação do eixo Y antes de desenhar coordenadas.

## Pendências

- Aprovação posterior de escala, linhas físicas e fronteiras, caso o projeto venha a usar coordenadas cartográficas exatas.
- Refinamento da carta vetorial e das camadas à medida que novos registros narrativos forem liberados.
- Não há geometria de Eryndor liberada; a tela mostra somente Luminar e Mirialis Selevim.
- Os três continentes desconhecidos não possuem regiões detalhadas no conjunto público.
