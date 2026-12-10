# O Universo de Arkhavel

Portal editorial estático em português para a saga **Crônicas do Negro e do Dourado**, preparado para GitHub Pages. A aplicação foi migrada para Astro para manter páginas e componentes consistentes, sem introduzir backend.

## Áreas

- **Portal:** abertura cinematográfica opcional, apresentação do Livro I, autor e navegação.
- **Biblioteca Imperial:** catálogo pesquisável e página de detalhes de *Cinzas do Passado*, com CTA para a Amazon Brasil.
- **Arquivo de Arkhavel:** registros pesquisáveis, filtros e referências ao Livro I.
- **Atlas de Aethrion:** seleção de continentes e regiões, detalhes, relações, camadas e períodos históricos liberados.
- **Ecos de Mortis** e **Notícias:** páginas e cartões preservados como “Em breve”.
- **Autor:** retrato fornecido pelo autor e ligação para @o__duque.

## Desenvolvimento local

Requer Node.js e pnpm.

~~~text
pnpm install
pnpm dev
~~~

Validação e build:

~~~text
pnpm validate
pnpm test
pnpm build
pnpm preview
~~~

Astro gera um site estático em dist/. O build cria sitemap e robots.txt. Em GitHub Actions, o endereço-base recebe o caminho do repositório; localmente usa a raiz.

## Ferramentas e custo

- Astro 7 e Leaflet 1.9 são bibliotecas open source, sem cobrança de licença ou serviço. Leaflet não inclui imagens de mapa, tiles nem hospedagem. O Atlas usa plano local CRS.Simple e GeoJSON aprovado.
- Node e pnpm executam compilação, validações e testes locais.
- GitHub Pages continua sendo a hospedagem prevista; nenhum push, publicação ou alteração externa foi feito nesta etapa.
- O projeto mantém compatibilidade estática. Não foram adicionados APIs, serviços pagos, geração remota de mapas ou dependências de autenticação.
- O workspace disponibiliza Figma, Canva, GitHub, OpenArt e Runway. O projeto existente já possui um arquivo visual no Figma; esta implementação trabalhou diretamente no código e nos assets presentes. Não houve uso de serviços que possam consumir créditos; nenhum crédito foi gasto.

## Integridade editorial e cartográfica

O autor decide o cânone e a direção visual. A interface pública usa registros curados separados dos dados de trabalho. Como o site é estático, conteúdo não publicado não pode ser protegido apenas com JavaScript ou CSS; ele não deve entrar no pacote público.

Aethrion possui cinco continentes. Vardhena está aberta; Eryndor é parcial; Kharveth, Namaroth e Vaeloria permanecem desconhecidos. Arkhavel é uma antiga cidade e território histórico de Vardhena, nunca um continente. Luminar é uma federação marítima governada por conselho. Nenhum dado cartográfico reservado é importado pela aplicação.

A Bíblia Cartográfica permitiu criar uma **proposta local de Vardhena**, que ainda precisa da aprovação do autor. O site público não contém sua geometria. A prancha marcada como não canônica está em review-only/, diretório ignorado pelo Git.

Especificações completas de estados editoriais, publicação e cartografia estão em docs/atlas/README.md.

## Imagens

As quatro ilustrações WebP em assets/site/ foram preparadas para o portal com base no Livro I. Elas criam atmosfera e não afirmam geografia canônica. A capa do livro e o retrato do autor foram preservados como fornecidos.

Os assets enviados ao build são copiados explicitamente para site-public/; o Astro não usa public/ nem copia o diretório de trabalho assets/atlas/.

## Som ambiente

O controle de ambiência usa a trilha fornecida pelo autor em `site-public/assets/site/aethrion-ecos-da-eternidade.wav`. Ela fica em repetição, começa e termina com transição suave de volume e só é carregada quando o visitante ativa o botão. O WAV tem aproximadamente 37 MB; `preload="none"` evita esse tráfego para quem não ligar o som.

## Links editoriais

- Amazon Brasil: https://www.amazon.com.br/dp/B0HV6X9HLR
- Instagram: https://www.instagram.com/o__duque/
- Figma: [O Universo de Arkhavel — Portal e Atlas](https://www.figma.com/design/5eCFz8ZsxN8nmFQysy9EAr)
