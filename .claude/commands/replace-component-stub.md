# /replace-component-stub

Replace all local stubs for the component or controller named $ARGUMENTS with a real import from `src/components/`.

## Steps

1. **Locate the real module** by searching for a file whose base name matches `$ARGUMENTS`:
   - `src/components/common/page/$ARGUMENTS.vue`
   - `src/components/common/control/$ARGUMENTS.vue`
   - `src/components/common/controller/$ARGUMENTS.ts`
   - `src/components/common/$ARGUMENTS.vue`
   - If not found, abort and report "Real module not found for $ARGUMENTS".

2. **Determine import style**:
   - For `.vue` files with a **default export** (no `export const XStatic` / `export const X =` in `<script setup>`):
     ```ts
     import $ARGUMENTS from '@/components/common/PAGE_OR_CONTROL_DIR/$ARGUMENTS.vue'
     ```
   - For `.vue` files that export a **named static object** (e.g. `export const AsyncPageStatic`):
     ```ts
     import { AsyncPageStatic as $ARGUMENTS } from '@/components/common/page/$ARGUMENTS.vue'
     ```
   - For `.ts` controller files:
     ```ts
     import { $ARGUMENTS } from '@/components/common/controller/$ARGUMENTS'
     ```

3. **Search all `.ts` and `.vue` files under `src/`** for stub patterns referencing `$ARGUMENTS`:
   - Form A — inline object stub:
     ```ts
     const $ARGUMENTS = {
       // TODO …
     }
     ```
   - Form B — undefined stub:
     ```ts
     const $ARGUMENTS = undefined as unknown
     ```
   - Form C — typed undefined:
     ```ts
     const $ARGUMENTS: unknown = undefined
     ```
   - Form D — component stub registered in `components: { … }` block inside an Options API object (treat as skippable if the `.vue` SFC itself is the stub host and the import will go at the top of `<script setup>`).

4. **For each file containing a stub**:
   a. Remove the stub block (the `const $ARGUMENTS = …` declaration and its JSDoc/TODO comment if present).
   b. Add the import line after the last existing `@/components/` import, or after the last `@/utils/` import if no `@/components/` import exists yet, or at the top of the imports block if neither exists.
   c. If the file used an alias (e.g. `const X = $ARGUMENTS`), verify the alias is still valid after the real import is added; update if needed.

5. **Report** a table: `File | Stub Form | Action | Notes`

## Notes
- Do **not** replace stubs in the file that *is* the real module (e.g. don't touch `AsyncPage.vue` when replacing the `AsyncPage` stub, because `AsyncPage.vue` is the source of truth).
- If a file has both a stub and a genuine reason to keep a local copy (e.g. circular dependency), add a `// CIRCULAR — cannot import` comment and skip.
- Preserve existing indentation and formatting.
