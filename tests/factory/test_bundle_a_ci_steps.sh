#!/bin/bash
# Bundle A item 5 (#254): ci-steps.sh prints the run: steps of the jobs a pull request runs, from the workflow the project's ci: line names.
# shellcheck disable=SC1091
. "$(dirname "$0")/lib.sh"
CS="$PLUGIN/scripts/ci-steps.sh"
cd "$T" || exit 1
mkdir -p .github/workflows docs/agents
cat >.github/workflows/ci.yml <<'Y'
name: ci
on:
  push:
    branches: [main]
  pull_request:
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Types
        run: npm run typecheck
      - run: npm run lint
      - name: Several lines
        run: |
          npm ci
          npm test -- --offline
      - name: Folded
        run: >-
          echo one
          two
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: ./deploy.sh
Y
printf 'ci: workflow .github/workflows/ci.yml runs the tests on pull requests (check: `ci`)\n' >docs/agents/factory.md
out="$(bash "$CS" docs/agents/factory.md)"; ck steps-rc 0 "$?"
ck steps-list "npm run typecheck
npm run lint
npm ci; npm test -- --offline
echo one two
./deploy.sh" "$out"
# a workflow that does not run on pull requests prints none
cat >.github/workflows/push.yml <<'Y'
name: push
on: [push]
jobs:
  j:
    runs-on: ubuntu-latest
    steps:
      - run: make
Y
printf 'ci: workflow .github/workflows/push.yml runs on push\n' >docs/agents/factory.md
ck push-only-none "none" "$(bash "$CS" docs/agents/factory.md)"
cat >.github/workflows/inline.yml <<'Y'
name: inline
on: [push, pull_request]
jobs:
  j:
    runs-on: ubuntu-latest
    steps:
      - run: make test
Y
printf 'ci: workflow .github/workflows/inline.yml runs make test\n' >docs/agents/factory.md
ck inline-list "make test" "$(bash "$CS" docs/agents/factory.md)"
cat >.github/workflows/pr.yml <<'Y'
name: pr
on: pull_request
jobs:
  j:
    steps:
      - run: make a
Y
printf 'ci: workflow .github/workflows/pr.yml runs make a\n' >docs/agents/factory.md
ck scalar-on "make a" "$(bash "$CS" docs/agents/factory.md)"
# ci: none
printf 'ci: none\n' >docs/agents/factory.md
ck ci-none "none" "$(bash "$CS" docs/agents/factory.md)"
# a workflow path that is missing or leaves .github/workflows is refused
printf 'ci: workflow .github/workflows/missing.yml x\n' >docs/agents/factory.md
bash "$CS" docs/agents/factory.md >/dev/null 2>&1; ck missing-workflow-2 2 "$?"
printf 'ci: workflow ../etc/x.yml x\n' >docs/agents/factory.md
bash "$CS" docs/agents/factory.md >/dev/null 2>&1; ck escape-refused-2 2 "$?"
# this repository's own workflow
printf 'ci: workflow .github/workflows/factory-tests.yml runs `bash tests/run.sh` on pull requests (check: `factory tests (macos)`)\n' >own.md
own="$(cd "$REPO" && bash "$CS" "$T/own.md")"
ck own-has-suite "yes" "$(printf '%s\n' "$own" | grep -qx 'bash tests/run.sh' && echo yes || echo no)"
ck own-has-versions "yes" "$(printf '%s\n' "$own" | grep -q '^bash --version | head -1' && echo yes || echo no)"
# #319 (contracts/326-standard.md section 6.1): each step carries its working directory: the step's own key, else the job's defaults.run,
# else the workflow's defaults.run, else none (then the line is the command alone, as before). Fixtures A, B, C are the contract's, exactly.
cat >.github/workflows/a.yml <<'Y'
name: a
on: pull_request
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Unit
        working-directory: apps/web
        run: npm test
      - run: npm run lint
        working-directory: "apps/api"
      - run: make check
Y
printf 'ci: workflow .github/workflows/a.yml x\n' >docs/agents/factory.md
out="$(bash "$CS" docs/agents/factory.md)"; ck wd-a-rc 0 "$?"
ck wd-a-step-level "[working-directory: apps/web] npm test
[working-directory: apps/api] npm run lint
make check" "$out"
cat >.github/workflows/b.yml <<'Y'
name: b
on: [pull_request]
jobs:
  site:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: apps/site
    steps:
      - run: npm ci
      - run: npm test
        working-directory: apps/site/e2e
  root:
    runs-on: ubuntu-latest
    steps:
      - run: bash tests/run.sh
Y
printf 'ci: workflow .github/workflows/b.yml x\n' >docs/agents/factory.md
ck wd-b-job-default-step-override-and-none "[working-directory: apps/site] npm ci
[working-directory: apps/site/e2e] npm test
bash tests/run.sh" "$(bash "$CS" docs/agents/factory.md)"
cat >.github/workflows/c.yml <<'Y'
name: c
on: pull_request
defaults:
  run:
    working-directory: packages/core
jobs:
  j:
    runs-on: ubuntu-latest
    steps:
      - run: npm test
  k:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: packages/cli
    steps:
      - run: npm test
Y
printf 'ci: workflow .github/workflows/c.yml x\n' >docs/agents/factory.md
ck wd-c-workflow-default-and-job-override "[working-directory: packages/core] npm test
[working-directory: packages/cli] npm test" "$(bash "$CS" docs/agents/factory.md)"
# edge cases of the same rule: a single-quoted directory, an expression printed as written, a multi-line run under a job default,
# a directory key after a multi-line run, and a job default that does not leak into the next job
cat >.github/workflows/d.yml <<'Y'
name: d
on: pull_request
jobs:
  one:
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash
        working-directory: ${{ matrix.dir }}
    steps:
      - run: |
          npm ci
          npm test
      - run: make
        working-directory: 'lib/x'
  two:
    runs-on: ubuntu-latest
    steps:
      - run: |
          make a
          make b
        working-directory: tools
      - run: make c
Y
printf 'ci: workflow .github/workflows/d.yml x\n' >docs/agents/factory.md
ck wd-d-edges "[working-directory: \${{ matrix.dir }}] npm ci; npm test
[working-directory: lib/x] make
[working-directory: tools] make a; make b
make c" "$(bash "$CS" docs/agents/factory.md)"
# #326 rework (lead's findings 1 to 3): the directory rule holds whatever the indentation, for a steps list at the indent of `steps:`, and a
# trailing comment is not part of the directory
cat >.github/workflows/e.yml <<'Y'
name: e
on: pull_request
jobs:
    build:
        runs-on: ubuntu-latest
        defaults:
            run:
                working-directory: app
        steps:
            - run: npm ci
            - run: npm test
              working-directory: sub
    other:
        runs-on: ubuntu-latest
        steps:
            - run: make
Y
printf 'ci: workflow .github/workflows/e.yml x\n' >docs/agents/factory.md
ck wd-e-four-space-indent "[working-directory: app] npm ci
[working-directory: sub] npm test
make" "$(bash "$CS" docs/agents/factory.md)"
cat >.github/workflows/f.yml <<'Y'
name: f
on: pull_request
jobs:
  t:
    runs-on: ubuntu-latest
    steps:
    - run: make test
      working-directory: sub
    - run: make lint
  u:
    runs-on: ubuntu-latest
    steps:
    - working-directory: tools
      run: make check
Y
printf 'ci: workflow .github/workflows/f.yml x\n' >docs/agents/factory.md
ck wd-f-steps-at-the-indent-of-steps "[working-directory: sub] make test
make lint
[working-directory: tools] make check" "$(bash "$CS" docs/agents/factory.md)"
cat >.github/workflows/g.yml <<'Y'
name: g
on: pull_request
defaults:
  run:
    working-directory: root # the workflow default
jobs:
  t:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: "app" # quoted, then a comment
    steps:
      - run: npm ci
      - run: make test
        working-directory: sub # the app
  u:
    runs-on: ubuntu-latest
    steps:
      - run: make
Y
printf 'ci: workflow .github/workflows/g.yml x\n' >docs/agents/factory.md
ck wd-g-trailing-comment-not-in-the-directory "[working-directory: app] npm ci
[working-directory: sub] make test
[working-directory: root] make" "$(bash "$CS" docs/agents/factory.md)"
# the old cases above have no working-directory and keep their values (the before-and-after equality); the repo's own workflow has none either
ck wd-own-workflow-no-directory 0 "$(printf '%s\n' "$own" | grep -c '^\[working-directory: ')"
ck wd-own-workflow-sets-none 0 "$(grep -cE 'working-directory|^ *defaults:' "$REPO/.github/workflows/factory-tests.yml")"
# text
has qa-done-ci "$PLUGIN/agents/qa-engineer.md" 'a hand back without them is incomplete'
has qa-done-names-script "$PLUGIN/agents/qa-engineer.md" 'scripts/ci-steps.sh'
has run-roles-names-script "$PLUGIN/references/run-roles.md" 'scripts/ci-steps.sh'
done_
