import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import seoMediaIntegration from './src/integrations/seo-media.mjs';
import sitemapLastmodIntegration from './src/integrations/sitemap-lastmod.mjs';

const docsMeta = JSON.parse(fs.readFileSync(new URL('./docs-version.json', import.meta.url), 'utf8'));
const SPECHATCH_VERSION = docsMeta.spechatch_version || '0.0.0';

export default defineConfig({
  site: 'https://spechatch.dev',
  integrations: [
    seoMediaIntegration(),
    starlight({
      components: {
        Head: './src/components/Head.astro',
        Footer: './src/components/Footer.astro',
      },
      title: 'SpecHatch',
      description:
        'Open-source Spec-Driven Development (SDD) CLI for Git. Write specs before code, sync rules across 9 AI IDEs, connect via MCP, and prevent code drift.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        it: { label: 'Italiano', lang: 'it' },
        es: { label: 'Español', lang: 'es' },
        fr: { label: 'Français', lang: 'fr' },
      },
      logo: {
        src: './src/assets/spechatch-logo.svg',
        alt: 'SpecHatch',
        replacesTitle: true,
      },
      favicon: '/spechatch-icon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/ctasca/spechatch' },
      ],
      customCss: ['./src/styles/custom.css'],
      head: [
        {
          tag: 'meta',
          attrs: { name: 'spechatch-version', content: SPECHATCH_VERSION },
        },
        {
          tag: 'link',
          attrs: { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        },
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png' },
        },
        {
          tag: 'link',
          attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image', content: 'https://spechatch.dev/og-card.png' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:width', content: '1200' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:height', content: '630' },
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:card', content: 'summary_large_image' },
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:image', content: 'https://spechatch.dev/og-card.png' },
        },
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
          translations: {
            it: 'Inizia qui',
            es: 'Empieza aquí',
            fr: 'Commencer ici',
          },
          items: [
            {
              label: 'Methodology & Philosophy',
              translations: {
                it: 'Metodologia e Filosofia',
                es: 'Metodología y Filosofía',
                fr: 'Méthodologie et Philosophie',
              },
              slug: 'guides/methodology-and-philosophy',
            },
            {
              label: 'Truth-Driven Lifecycle Engineering (TDLE)',
              translations: {
                it: 'Truth-Driven Lifecycle Engineering (TDLE)',
                es: 'Ingeniería de Ciclo de Vida Guiada por la Verdad (TDLE)',
                fr: 'Ingénierie de Cycle de Vie Guidée par la Vérité (TDLE)',
              },
              slug: 'guides/truth-driven-lifecycle-engineering',
            },
            {
              label: 'Harness Engineering',
              translations: {
                it: 'Harness Engineering',
                es: 'Harness Engineering',
                fr: 'Harness Engineering',
              },
              slug: 'guides/harness-engineering',
            },
            {
              label: 'Getting Started (Local SDD)',
              translations: {
                it: 'Guida introduttiva (SDD locale)',
                es: 'Primeros pasos (SDD local)',
                fr: 'Démarrage rapide (SDD local)',
              },
              slug: 'guides/getting-started',
            },
            {
              label: 'Complete Step-by-Step Guide',
              translations: {
                it: 'Guida completa passo-passo',
                es: 'Guía completa paso a paso',
                fr: 'Guide complet étape par étape',
              },
              slug: 'guides/step-by-step-guide',
            },
          ],
        },
        {
          label: 'Use Cases',
          translations: {
            it: 'Casi d’uso',
            es: 'Casos de uso',
            fr: "Cas d'usage",
          },
          items: [
            {
              label: 'SDD Tools Compared: SpecHatch vs. Spec Kit vs. Kiro vs. OpenSpec',
              translations: {
                it: 'Strumenti SDD a confronto: SpecHatch, Spec Kit, Kiro, OpenSpec',
                es: 'Herramientas SDD comparadas: SpecHatch, Spec Kit, Kiro, OpenSpec',
                fr: 'Outils SDD comparés : SpecHatch, Spec Kit, Kiro, OpenSpec',
              },
              slug: 'guides/spec-driven-development-tools-compared',
            },
            {
              label: 'Spec-Driven Development vs. Vibe Coding',
              translations: {
                it: 'SDD e Vibe Coding a confronto',
                es: 'SDD frente a Vibe Coding con IA',
                fr: "SDD face au Vibe Coding avec l'IA",
              },
              slug: 'guides/spec-driven-development-vs-vibe-coding',
            },
            {
              label: 'SpecHatch vs GitHub Spec Kit',
              translations: {
                it: 'SpecHatch vs GitHub Spec Kit',
                es: 'SpecHatch vs GitHub Spec Kit',
                fr: 'SpecHatch vs GitHub Spec Kit',
              },
              slug: 'guides/spechatch-vs-github-spec-kit',
            },
            {
              label: 'Sync Cursor, Claude Code & Copilot Rules',
              translations: {
                it: 'Sincronizza regole Cursor, Claude e Copilot',
                es: 'Sincroniza reglas Cursor, Claude y Copilot',
                fr: 'Synchroniser Cursor, Claude et Copilot',
              },
              slug: 'guides/sync-cursor-claude-copilot-rules',
            },
            {
              label: 'Prevent AI Coding Agent Drift in Git',
              translations: {
                it: 'Previeni la deriva degli agenti AI in Git',
                es: 'Evita la deriva de agentes de IA en Git',
                fr: 'Éviter la dérive des agents IA dans Git',
              },
              slug: 'guides/prevent-ai-coding-agent-drift',
            },
            {
              label: 'Harness Engineering: Beyond Prompting',
              translations: {
                it: 'Harness Engineering: oltre il prompting',
                es: 'Harness Engineering: más allá del prompting',
                fr: 'Harness Engineering : au-delà du prompting',
              },
              slug: 'guides/harness-engineering-beyond-prompting',
            },
          ],
        },
        {
          label: 'AI Agents & Teams',
          translations: {
            it: 'Agenti AI e Team',
            es: 'Agentes de IA y Equipos',
            fr: 'Agents IA et Équipes',
          },
          items: [
            {
              label: 'AI Agents & Native MCP',
              translations: {
                it: 'Agenti AI e MCP nativo',
                es: 'Agentes de IA y MCP nativo',
                fr: 'Agents IA et MCP natif',
              },
              slug: 'guides/ai-agents-and-mcp',
            },
            {
              label: 'Bundled Skills & Rule Packs',
              translations: {
                it: 'Skill e Rule Pack integrati',
                es: 'Skills y Rule Packs incluidos',
                fr: 'Skills et Rule Packs intégrés',
              },
              slug: 'guides/bundled-skills-and-rules',
            },
            {
              label: 'Retrospectives & Planning Poker',
              translations: {
                it: 'Retrospettive e Planning Poker',
                es: 'Retrospectivas y Planning Poker',
                fr: 'Rétrospectives et Planning Poker',
              },
              slug: 'guides/retrospectives-and-planning-poker',
            },
            {
              label: 'AI Agent Security & Prompt Injection',
              translations: {
                it: 'Sicurezza Agenti AI e Prompt Injection',
                es: 'Seguridad de Agentes IA y Prompt Injection',
                fr: 'Sécurité des Agents IA et Prompt Injection',
              },
              slug: 'guides/agent-security-and-prompt-injection',
            },
            {
              label: 'Architectural Decisions',
              translations: {
                it: 'Decisioni Architetturali',
                es: 'Decisiones Arquitectónicas',
                fr: "Décisions d'Architecture",
              },
              slug: 'guides/architectural-decisions',
            },
            {
              label: 'External Spec Linking',
              translations: {
                it: 'Collegamento Esterno delle Specifiche',
                es: 'Enlace Externo de Especificaciones',
                fr: 'Liaison Externe des Spécifications',
              },
              slug: 'guides/external-spec-linking',
            },
            {
              label: 'Universal Agent Compiler',
              translations: {
                it: 'Compilatore Universale di Agenti',
                es: 'Compilador Universal de Agentes',
                fr: "Compilateur Universel d'Agents",
              },
              slug: 'guides/universal-agent-compiler',
            },
            {
              label: 'Incubator Server Setup',
              translations: {
                it: 'Configurazione Server Incubator',
                es: 'Configuración del Servidor Incubator',
                fr: 'Configuration du Serveur Incubator',
              },
              slug: 'guides/incubator-setup',
            },
            {
              label: 'Cloud Deployment Guide',
              translations: {
                it: 'Guida al Deploy su Cloud',
                es: 'Guía de Despliegue en la Nube',
                fr: 'Guide de Déploiement Cloud',
              },
              slug: 'guides/cloud-deployment-guide',
            },
            {
              label: 'Webhooks & Notifications',
              translations: {
                it: 'Webhook e Notifiche',
                es: 'Webhooks y Notificaciones',
                fr: 'Webhooks et Notifications',
              },
              slug: 'guides/webhooks-and-notifications',
            },
          ],
        },
        {
          label: 'Reference',
          translations: {
            it: 'Riferimento',
            es: 'Referencia',
            fr: 'Référence',
          },
          items: [
            {
              label: 'spechatch.project.yml Reference',
              translations: {
                it: 'Riferimento spechatch.project.yml',
                es: 'Referencia de spechatch.project.yml',
                fr: 'Référence spechatch.project.yml',
              },
              slug: 'guides/project-config-reference',
            },
            {
              label: 'Complete CLI Reference',
              badge: { text: `v${SPECHATCH_VERSION}`, variant: 'note' },
              translations: {
                it: 'Riferimento completo CLI',
                es: 'Referencia completa de CLI',
                fr: 'Référence complète de la CLI',
              },
              slug: 'guides/cli-reference',
            },
            {
              label: 'PyPI Package',
              translations: {
                it: 'Pacchetto PyPI',
                es: 'Paquete PyPI',
                fr: 'Paquet PyPI',
              },
              link: 'https://pypi.org/project/spechatch/',
            },
            {
              label: 'GitHub Repository',
              translations: {
                it: 'Repository GitHub',
                es: 'Repositorio GitHub',
                fr: 'Dépôt GitHub',
              },
              link: 'https://github.com/ctasca/spechatch',
            },
          ],
        },
      ],
    }),
    sitemapLastmodIntegration(),
  ],
});
