import { defineConfig } from 'astro/config';

const isRepositoryPagesBuild = process.env.GITHUB_ACTIONS === 'true';

export default defineConfig({
  site: 'https://caiolopesdalmeida-cyber.github.io',
  base: isRepositoryPagesBuild ? '/cronicas-negro-dourado' : '/',
  publicDir: './site-public',
  output: 'static',
  trailingSlash: 'always',
  build: {
    assets: '_astro',
  },
});

