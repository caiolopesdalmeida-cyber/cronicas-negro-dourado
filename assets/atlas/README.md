# Dados do Atlas

## Organização

- `world/aethrion.json`: lista dos cinco continentes e seu estado editorial.
- `continents/`: registros públicos independentes por continente.
- `regions/`: índices e estados padrão para registros regionais; itens não liberados ficam fora do pacote público.
- `political-entities/` e `characters/`: fichas públicas liberadas.
- `routes/maritime-routes.json`: vocabulário e estrutura para rotas, portos, entrepostos, passagens e redes de personagens. Ainda não há rotas ou geometrias publicadas.
- `layers/`: configuração das camadas física, política, econômica, arcana, histórica, narrativa e marítima.
- `geometry/`: FeatureCollections GeoJSON vazias enquanto não houver geometrias aprovadas.
- `record.schema.json`: campos e estados editoriais obrigatórios.

Cada registro editorial deve definir `canon_status`, `visibility`, `discovery_status`, `narrative_release` e `spoiler_level`. A interface aplica a política em `publication-policy.json` e falha fechada quando qualquer campo obrigatório estiver ausente ou não autorizado.

## Separação entre dados internos e públicos

O GitHub Pages é estático: qualquer arquivo publicado pode ser baixado diretamente, mesmo que a interface não o mostre. Por isso, os arquivos públicos contêm apenas dados liberados para este pacote. Não colocar registros bloqueados, mapas internos, coordenadas ou detalhes ainda não autorizados em `assets/atlas/`. Manter o conhecimento interno fora do repositório público; a política da interface controla apresentação, não acesso.

O autor aprovou a distribuição relativa de Vardhena em 10/12/2026. O site a apresenta em uma ilustração vetorial sem escala, cuja silhueta, relevo, hidrografia, rotas e posições pontuais continuam esquemáticos. Essa ilustração não equivale a coordenadas geográficas nem a limites canônicos. Manter os GeoJSON vazios até a aprovação de geometria precisa. Não adicionar dados reservados de Eryndor, Kharveth, Namaroth ou Vaeloria ao pacote público.
