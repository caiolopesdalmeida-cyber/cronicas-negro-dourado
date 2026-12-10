# O Universo de Arkhavel — portal da saga

Site estático em português, preparado para GitHub Pages. Inclui capa do livro, retrato do autor, arte original do universo, mockup 3D em CSS, links de compra na Amazon e Instagram, navegação responsiva e animações suaves com suporte a `prefers-reduced-motion`.

## Áreas do portal

- **Biblioteca Imperial:** catálogo inicial com o Livro I e acesso à página da Amazon.
- **Arquivo de Arkhavel:** marcos narrativos com capítulo e página de referência no Livro I.
- **Atlas Interativo:** módulo independente em `atlas/atlas.html`, com dados JSON separados da interface, estados editoriais por registro, camadas e suporte a GeoJSON.
- **Ecos de Mortis** e **Notícias e novidades:** visíveis no portal com o estado “Em breve”, até haver material editorial aprovado.
- **Crônicas do Negro e do Dourado:** apresentação do Livro I e acesso à página de compra.

## Direção visual

O portal usa uma identidade editorial de fantasia épica, com preto profundo (`#090909`), carvão (`#141414`), ouro envelhecido (`#B99A55`), ouro imperial (`#D6B56D`), prata antiga (`#A9A9A4`), pedra (`#77736B`), pergaminho (`#D8CCB0`) e branco suave (`#E8E4DC`). Títulos serifados e texto em fontes do sistema evitam requisições externas de fontes.

A arte de fundo existente e a capa oficial são preservadas. Referências visuais podem partir das descrições do Livro I, sem enviar o manuscrito a serviços externos ou converter imagens atmosféricas em cartografia ou fatos canônicos. O símbolo de Mortis Aurea deve seguir a descrição autoral registrada nas diretrizes do projeto.

As animações são discretas, funcionam sem JavaScript e respeitam `prefers-reduced-motion`. O menu pode ser usado por teclado, inclusive com `Escape` para fechá-lo.

O Atlas apresenta os cinco continentes de Aethrion. Arkhavel é tratada como antiga cidade e território histórico de Vardhena. Vardhena está aberta; Eryndor aparece parcialmente, sem cartografia detalhada; os demais continentes estão bloqueados. Os arquivos GeoJSON estão vazios até haver cartografia aprovada.

## Dados editoriais e visibilidade

Os registros usam `canon_status`, `visibility`, `discovery_status`, `narrative_release` e `spoiler_level`. A interface só apresenta registros aprovados pela política pública. Como o GitHub Pages é estático, os dados não liberados ficam fora dos arquivos públicos; um filtro de interface não é controle de acesso.

## Publicação

Este repositório é a fonte do site. O GitHub Pages publica a partir de `main` e da pasta raiz. Links: Amazon Brasil — https://www.amazon.com.br/dp/B0HV6X9HLR · Instagram — https://www.instagram.com/o__duque/.
