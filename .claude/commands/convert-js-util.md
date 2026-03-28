Convert the JS utility class named $ARGUMENTS from the legacy ServiceHttpRequestHelper.js into a TypeScript module in src/utils/.

Steps:

1. Search for the class definition in:
   - src/components/ServiceHttpRequestHelper.js

   The definition will match one of these patterns:
   - `var $ARGUMENTS = function () {`  followed by `$ARGUMENTS.methodName = function(...)` static method assignments
   - `var $ARGUMENTS = {` followed by method definitions inside the object literal

   Read the full class block and all its static method assignments.

2. If `src/utils/$ARGUMENTS.ts` already exists, skip conversion and report "already migrated".

3. Convert to a TypeScript module following these rules:

   **Structure:**
   - No default export — use named exports only
   - Export each method as a standalone named function
   - Export a namespace object at the bottom for drop-in compatibility:
     ```ts
     export const $ARGUMENTS = { methodA, methodB, ... } as const
     ```

   **Type conversion:**
   - Add TypeScript types to all parameters and return values
   - Export interfaces/types that callers may need to import
   - Use `unknown` for params that accept mixed types
   - Use `Record<string, unknown>` for plain object params

   **Dependency handling:**
   - If the method calls another utility already migrated to src/utils/, import from there:
     `import { ServiceUtilityHelper } from '@/utils/ServiceUtilityHelper'`
   - If it calls a utility NOT yet migrated, stub the call with a TODO comment:
     `// TODO: replace with ServiceXxxHelper when ported`
   - jQuery (`$()`, `.toggleClass()`, `.tooltip()`, etc.) → stub with TODO
   - `$http` / HTTP calls → stub with TODO, note it needs fetch/axios replacement
   - Browser globals (`window.location`, `getUrlVar`, etc.) → keep as-is if standard, stub with TODO if legacy
   - `Vue.set`, `this.$emit` → not applicable in utils, remove or stub

   **Code quality:**
   - Add JSDoc to every exported function (purpose, params, return value)
   - Group related methods with `// ── Section name ───` banners
   - Preserve original logic faithfully — do not simplify or rewrite algorithms

4. Write the result to `src/utils/$ARGUMENTS.ts`

5. After writing, report:
   - Which methods were fully ported
   - Which were stubbed and why (jQuery, $http, missing dependency)
   - Any inter-utility dependencies added as imports
