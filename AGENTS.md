## Pull Request Guidelines

- AI-assisted contributions are welcome. Agents may draft descriptions, open authorized pull requests and respond to feedback.
- Use the English template in `.github/pull_request_template.md`. Explain what changed, why it matters and how it was tested.
- Review the diff, run relevant checks and report any gaps. Include screenshots for visual changes when available.
- Never attribute reviews, tests or approvals to someone who did not perform them.

## Bug Reports

When creating or submitting a bug report:

1. Read `.github/ISSUE_TEMPLATE/bug_report.yml`.
2. Follow its structure and preserve all sections.
3. Do not invent missing information. Explicitly mark unknown or unavailable details.
4. Do not omit sections simply because information is unavailable.
5. Distinguish between confirmed facts, assumptions, and information that still needs human input.
6. Do not fabricate reproduction steps, expected behavior, actual behavior, or environment details.
7. Ask the human for missing information when it is necessary to produce an accurate report.
8. Ensure the final report is consistent with the issue template before submission.

**Principle:** The agent may help investigate and structure a bug report, but must never fabricate information or present assumptions as facts.

## Upstream synchronization

- `master` mirrors `Suwayomi/Suwayomi-WebUI`; keep fork-specific changes on `release/orangepi`.
- When bringing upstream changes into `release/orangepi`, do not overwrite the fork's Node.js LTS setup with upstream's Node version:
    - keep the fork's Node.js LTS version in `.nvmrc`;
    - keep the matching `engines.node` range in `package.json`;
    - keep the Orange Pi workflow reading the Node version from `.nvmrc`.
- Resolve conflicts in these Node.js settings in favor of `release/orangepi`, while accepting unrelated upstream changes. Changing the Node.js LTS line is a deliberate maintenance change, separate from an upstream sync, and must update all three places together.
- Before publishing an upstream sync, verify that `.nvmrc`, `engines.node`, the Orange Pi workflow and the Node version used for the build agree.
