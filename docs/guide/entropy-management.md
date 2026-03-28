# Entropy Management

Entropy Management is the third pillar of Harness Engineering. It is the practice of measuring and reducing codebase drift — the gradual accumulation of dead code, stale documentation, naming inconsistencies, and broken architectural patterns over time.

## Why Entropy Matters

AI agents are prolific. In a single session, an agent might create 20 files, rename 3 functions, and add 2 new directories. Without entropy checks:

- `docs/MAP.md` goes stale within days
- Dead exports accumulate (agent creates helpers that are never used)
- Naming conventions drift (mix of `userService.ts` and `UserService.ts`)

Entropy Management provides automated scripts that catch drift early — ideally in CI before it reaches `main`.

## Built-In Scripts

All templates include an `scripts/entropy/` directory with four scripts.

### `doc-consistency.ts`

Checks that every directory mentioned in `docs/MAP.md` actually exists, and that every significant directory in `src/` is mentioned in `docs/MAP.md`.

```bash
pnpm entropy:docs
```

**Example output:**

```
✅ doc-consistency: 12 dirs checked, 0 issues
```

```
❌ doc-consistency: 2 issues found
  Missing from MAP.md: src/adapters
  In MAP.md but not found: src/services (renamed to src/service?)
```

### `dead-code-scanner.ts`

Scans all exported symbols across the codebase and reports any that are never imported anywhere.

```bash
pnpm entropy:dead-code
```

**Example output:**

```
⚠️  dead-code: 3 potentially unused exports
  src/utils/legacy-format.ts → formatLegacyDate()
  src/repository/archive.repository.ts → findArchivedPosts()
  src/types/index.ts → LegacyUser
```

### `naming-convention.ts`

Enforces file naming conventions per layer:

| Layer | Convention | Example |
|-------|-----------|---------|
| service | `*.service.ts` | `user.service.ts` |
| repository | `*.repository.ts` | `user.repository.ts` |
| components | PascalCase | `UserCard.tsx` |
| hooks | `use*.ts(x)` | `useUser.ts` |

```bash
pnpm entropy:naming
```

### `run-all.ts`

Runs all entropy checks sequentially and reports a combined score.

```bash
pnpm entropy:check
```

**Example output:**

```
🌡️  Entropy Check — my-app
────────────────────────────
  ✅ doc-consistency    0 issues
  ⚠️  dead-code         3 warnings
  ✅ naming-convention  0 issues
────────────────────────────
  Score: 97/100  (threshold: 80)
  Status: PASS
```

## Adding to CI

In your GitHub Actions workflow:

```yaml
- name: Entropy check
  run: pnpm entropy:check
```

Set the failure threshold in `scripts/entropy/run-all.ts`:

```ts
const FAIL_THRESHOLD = 80; // fail CI if entropy score drops below 80
```

## Custom Checks

Add your own entropy checks by creating a new file in `scripts/entropy/` and importing it in `run-all.ts`:

```ts
// scripts/entropy/api-contract-drift.ts
export async function checkApiContractDrift(): Promise<EntropyResult> {
  // Compare generated types to OpenAPI spec
  // Return { passed: boolean, issues: string[] }
}
```

## Recommended Cadence

| Check | When |
|-------|------|
| `entropy:docs` | Every PR |
| `entropy:naming` | Every PR |
| `entropy:dead-code` | Weekly scheduled CI run |
| `entropy:check` (all) | Before releases |
