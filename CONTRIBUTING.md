# Respawn contribution workflow

## Branches

Use short-lived branches with one purpose:

- `feature/<capability>` — one user-facing capability, such as `feature/onboarding`.
- `fix/<problem>` — a focused bug fix.
- `test/<purpose>` — integration, smoke or release-candidate testing. Test branches are not feature branches.
- `chore/<maintenance>` — tooling, documentation or dependency maintenance.

Do not put calendar day labels, `D1`, `D2` or similar schedule labels in branch names or commit messages.

## Commit size

Each commit should represent one reviewable change. Prefer commits such as:

```text
feat: add Familiar personality selector
feat: persist Familiar preferences
test: cover Familiar setup flow
fix: prevent duplicate Familiar setup
```

Keep database changes, API changes, UI changes and tests separate when practical. Commit after each verified feature slice, not after a large collection of unrelated work.

## Pull requests

Open a PR from the feature/fix branch into the integration branch. Keep the PR small and include:

- user-visible result
- files and schema changes
- verification commands and actual results
- screenshots or a short recording for UI changes
- known limitations and environment requirements

The author should not merge a PR with failing required checks. Release candidates should be tested from a dedicated `test/release-candidate` branch and never merged back into a feature branch.

## Local branch setup

```powershell
git switch -c feature/<capability>
git switch -c test/<purpose>
git switch feature/respawn-foundation
```

Branches are local until explicitly pushed. Do not push, open, merge or deploy a PR without approval.

## Recommended PR checks

Run these checks on every PR:

```powershell
npm.cmd run lint
npm.cmd run build
```

When backend tests exist, add a server test command and run it against an isolated test database. Never expose production credentials to pull-request jobs.

## Environment and security bots

Recommended GitHub Actions and bots:

- GitHub CodeQL for JavaScript security analysis.
- Dependabot for dependency and security update PRs.
- Gitleaks for accidentally committed secrets.
- Renovate instead of Dependabot if more detailed dependency grouping is needed.
- A custom CI workflow for lint, build, backend tests, schema validation and environment checks.

Environment checks should validate variable names and safe configuration shape only. They must never print secret values. Production deployment should use protected environments, required reviewers and a separate deployment workflow.
