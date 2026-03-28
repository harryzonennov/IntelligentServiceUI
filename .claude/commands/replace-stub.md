Replace all local stubs for the utility named $ARGUMENTS with a real import from src/utils/.

The argument ($ARGUMENTS) is the exact utility class name (e.g. ServiceCollectionsHelper).

Steps:

1. Verify that `src/utils/$ARGUMENTS.ts` exists. If it does not, abort and report "not yet migrated".

2. Search all `.ts` and `.vue` files under `src/` for files that contain any of these patterns:
   - `const $ARGUMENTS` (stub object or undefined assignment)
   - `// TODO.*$ARGUMENTS` (TODO comment referencing the utility)
   - `$ARGUMENTS as unknown` (explicit unknown cast used as stub)

   Collect the unique file list. Skip any file that already has
   `import { $ARGUMENTS } from '@/utils/$ARGUMENTS'` — note it as "already imported".

3. For each file that needs updating:

   a. Read the full file.

   b. Remove the stub block. The stub will match one of these forms:

      Form A — inline object stub (one or more lines):
      ```
      // TODO: replace with $ARGUMENTS when ported
      const $ARGUMENTS = {
        ...
      }
      ```

      Form B — undefined stub (single line):
      ```
      /** @todo Import from ported $ARGUMENTS module */
      const $ARGUMENTS = undefined as unknown
      ```

      Form C — typed unknown stub (single line):
      ```
      // TODO: replace with $ARGUMENTS when ported
      const $ARGUMENTS: unknown = ...
      ```

      Remove the entire block including any preceding JSDoc or `// TODO` comment line(s).

   c. Add the real import. Find the last existing `import ... from '@/utils/...'` line in
      the file and insert the new import directly after it:
      ```ts
      import { $ARGUMENTS } from '@/utils/$ARGUMENTS'
      ```
      If no `@/utils/` import exists yet, add it after the last `import` line in the file.

   d. Fix call-site aliases. Search the file for patterns like:
      ```ts
      // TODO: replace $ARGUMENTS stub...
      const dc = $ARGUMENTS as Record<...> | undefined
      ```
      or any `const \w+ = \($ARGUMENTS as .+\)` alias that was only needed because
      the stub was `undefined`. Remove the alias variable declaration and the preceding
      TODO comment, then replace all uses of that alias variable (e.g. `dc?.`, `dc.`)
      in the same method/block with `$ARGUMENTS.` directly.

   e. Write the updated file.

4. After processing, report for this utility:

   | File | Action | Notes |
   |------|--------|-------|
   | src/components/common/AsyncSection.vue | updated | removed stub, added import, fixed 2 aliases |
   | src/utils/ServiceExtensionHelper.ts | already imported | skipped |
   | src/components/common/controller/ServiceBasicControlHelper.ts | updated | removed stub |
   | ... | ... | ... |
