import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://spechatch.dev',
  integrations: [
    starlight({
      title: 'SpecHatch',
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
      customCss: ['./src/styles/custom.css'],
      head: [
        {
          tag: 'script',
          attrs: { type: 'module' },
          content: `
const initMermaid = async () => {
  const nodes = [...document.querySelectorAll('pre.mermaid')];
  if (!nodes.length) return;
  const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs');
  for (const el of nodes) {
    if (!el.dataset.mermaidSrc) el.dataset.mermaidSrc = el.textContent ?? '';
  }
  const renderAll = async () => {
    const theme = document.documentElement.dataset.theme === 'light' ? 'default' : 'dark';
    mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'loose' });
    for (const el of nodes) {
      el.removeAttribute('data-processed');
      el.textContent = el.dataset.mermaidSrc || '';
    }
    await mermaid.run({ nodes });
  };
  await renderAll();
  new MutationObserver(() => { renderAll(); }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMermaid);
} else {
  initMermaid();
}
          `.trim(),
        },
      ],
      sidebar: [
        {
          label: 'Start Here',
          items: [
            { label: 'Methodology & Philosophy', slug: 'guides/methodology-and-philosophy' },
            { label: 'Getting Started (Local SDD)', slug: 'guides/getting-started' },
            { label: 'Complete Step-by-Step Guide', slug: 'guides/step-by-step-guide' },
          ],
        },
        {
          label: 'AI Agents & Teams',
          items: [
            { label: 'AI Agents & Native MCP', slug: 'guides/ai-agents-and-mcp' },
            { label: 'Universal Agent Compiler', slug: 'guides/universal-agent-compiler' },
            { label: 'Incubator Server Setup', slug: 'guides/incubator-setup' },
            { label: 'Cloud Deployment Guide', slug: 'guides/cloud-deployment-guide' },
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
