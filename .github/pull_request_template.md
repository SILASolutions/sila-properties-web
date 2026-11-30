## What changed

<!-- A few lines a reviewer can read first. Link the task or issue if there is one. -->

## Why

<!-- The problem it solves, or the request it answers. -->

## How I checked

- [ ] `pnpm lint && pnpm typecheck && pnpm test` pass locally
- [ ] For visible changes: looked at it in the browser at 1920 and 390 wide (and in every section theme for a block)
- [ ] Ran the relevant browser tests (`pnpm e2e`, `pnpm e2e:visual`), or said below why not

## Also

- [ ] Schema changed: ran `pnpm payload generate:types` and `pnpm payload migrate:create`, and committed both
- [ ] New setting: added to `.env.example`
- [ ] New dependency: its one-line reason is here
- [ ] A design or behaviour decision: a record in `docs/adr/`
- [ ] Engine change (shared with sila-web): its own `engine`-scoped commit, and ported to the sister site (BLUEPRINT §15)
- [ ] No secrets, personal data or `.env` files in the diff

## Screenshots

<!-- Before and after, for anything visible. -->
