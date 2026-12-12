# SEO assistant playbook

This branch adds original, project-local agent instructions. It does not install third-party agent runtimes or change application behavior. Start with AGENTS.md and .agents/skills/anima-home-seo/SKILL.md. Tools that do not discover .agents/skills automatically should be pointed at SKILL.md explicitly.

## Upstream resources for future review
- https://github.com/AgriciDaniel/claude-seo — technical audit workflows
- https://github.com/coreyhaines31/marketingskills — content and CRO
- https://github.com/DarynaRodriguez/seo-skills — evidence-led keyword workflows
- https://github.com/vercel-labs/agent-skills — framework performance
- https://developers.google.com/search/docs — authoritative Google guidance
- https://nextjs.org/docs — framework guidance

These are reference links, not vendored or verified installations. Review upstream license, dependencies, scripts and permissions before importing any third-party skill; pin reviewed revisions. No external scripts are executed by this setup.

## First tasks
1. Inventory routes, metadata and indexability.
2. Establish GSC/GA4 baseline when authorized.
3. Map portfolio and category intent; review project content fields.
4. Prioritize fixes and implement on separate reviewable branches.
5. Verify before merging; no production or database changes by default.
