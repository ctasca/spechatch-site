export const RELATED_HEADINGS: Record<string, string> = {
  en: 'Related guides',
  it: 'Guide correlate',
  es: 'Guías relacionadas',
  fr: 'Guides associés',
};

export const RELATED_GUIDES: Record<string, string[]> = {
  'getting-started': [
    'step-by-step-guide',
    'retrospectives-and-planning-poker',
    'project-config-reference',
  ],
  'methodology-and-philosophy': [
    'spec-driven-development-vs-vibe-coding',
    'spec-driven-development-tools-compared',
    'truth-driven-lifecycle-engineering',
  ],
  'truth-driven-lifecycle-engineering': [
    'harness-engineering',
    'prevent-ai-coding-agent-drift',
    'architectural-decisions',
  ],
  'step-by-step-guide': [
    'getting-started',
    'bundled-skills-and-rules',
    'cli-reference',
  ],
  'ai-agents-and-mcp': [
    'bundled-skills-and-rules',
    'universal-agent-compiler',
    'agent-security-and-prompt-injection',
  ],
  'agent-security-and-prompt-injection': [
    'universal-agent-compiler',
    'prevent-ai-coding-agent-drift',
    'ai-agents-and-mcp',
  ],
  'architectural-decisions': [
    'retrospectives-and-planning-poker',
    'prevent-ai-coding-agent-drift',
    'truth-driven-lifecycle-engineering',
  ],
  'external-spec-linking': [
    'incubator-setup',
    'webhooks-and-notifications',
    'project-config-reference',
  ],
  'universal-agent-compiler': [
    'bundled-skills-and-rules',
    'sync-cursor-claude-copilot-rules',
    'agent-security-and-prompt-injection',
  ],
  'incubator-setup': [
    'cloud-deployment-guide',
    'retrospectives-and-planning-poker',
    'external-spec-linking',
  ],
  'cloud-deployment-guide': [
    'incubator-setup',
    'webhooks-and-notifications',
    'project-config-reference',
  ],
  'webhooks-and-notifications': [
    'incubator-setup',
    'external-spec-linking',
    'cloud-deployment-guide',
  ],
  'project-config-reference': [
    'getting-started',
    'truth-driven-lifecycle-engineering',
    'cli-reference',
  ],
  'cli-reference': [
    'getting-started',
    'project-config-reference',
    'step-by-step-guide',
  ],
  'sync-cursor-claude-copilot-rules': [
    'universal-agent-compiler',
    'agent-security-and-prompt-injection',
    'ai-agents-and-mcp',
  ],
  'prevent-ai-coding-agent-drift': [
    'harness-engineering-beyond-prompting',
    'truth-driven-lifecycle-engineering',
    'architectural-decisions',
  ],
  'spec-driven-development-vs-vibe-coding': [
    'spec-driven-development-tools-compared',
    'spechatch-vs-github-spec-kit',
    'methodology-and-philosophy',
  ],
  'bundled-skills-and-rules': [
    'ai-agents-and-mcp',
    'universal-agent-compiler',
    'sync-cursor-claude-copilot-rules',
  ],
  'harness-engineering': [
    'harness-engineering-beyond-prompting',
    'truth-driven-lifecycle-engineering',
    'prevent-ai-coding-agent-drift',
  ],
  'harness-engineering-beyond-prompting': [
    'harness-engineering',
    'methodology-and-philosophy',
    'spec-driven-development-vs-vibe-coding',
  ],
  'retrospectives-and-planning-poker': [
    'incubator-setup',
    'architectural-decisions',
    'webhooks-and-notifications',
  ],
  'spec-driven-development-tools-compared': [
    'spechatch-vs-github-spec-kit',
    'spec-driven-development-vs-vibe-coding',
    'methodology-and-philosophy',
  ],
  'spechatch-vs-github-spec-kit': [
    'spec-driven-development-tools-compared',
    'getting-started',
    'prevent-ai-coding-agent-drift',
  ],
};
