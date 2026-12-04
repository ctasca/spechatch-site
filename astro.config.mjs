import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://spechatch.dev',
  integrations: [
    starlight({
      title: 'spechatch',
      description:
        'Spec-Driven Development (SDD) CLI, Native 19-Tool MCP Server & Multi-Project Incubator Server for human + AI agent teams.',
      logo: {
        src: './src/assets/spechatch-logo.svg',
        replacesTitle: true,
      },
      favicon: '/spechatch-icon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/ctasca/spechatch' },
      ],
      editLink: {
        baseUrl: 'https://github.com/ctasca/spechatch/blob/main/',
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Start Here',
          items: [
            { label: 'Methodology & Philosophy', slug: 'guides/methodology-and-philosophy' },
            { label: 'Getting Started (Local SDD)', slug: 'guides/getting-started' },
          ],
        },
        {
          label: 'AI Agents & Teams',
          items: [
            { label: 'AI Agents & Native MCP', slug: 'guides/ai-agents-and-mcp' },
            { label: 'Incubator Server Setup', slug: 'guides/incubator-setup' },
            { label: 'Webhooks & Notifications', slug: 'guides/webhooks-and-notifications' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'spechatch.project.yml Reference', slug: 'guides/project-config-reference' },
            { label: 'Complete CLI Reference', slug: 'guides/cli-reference' },
            { label: 'PyPI Package', link: 'https://pypi.org/project/spechatch/' },
            { label: 'GitHub Repository', link: 'https://github.com/ctasca/spechatch' },
          ],
        },
      ],
    }),
  ],
});
