Scan one or more legacy JS files for all utility class definitions and convert each one to a TypeScript module in src/utils/.

The argument ($ARGUMENTS) is one or more space-separated paths to JS files to scan. Each path may be:
- A full path (e.g. src/components/ServiceHttpRequestHelper.js)
- Just a filename (e.g. ServiceHttpRequestHelper.js) — in that case look for it under src/components/

If multiple filenames are given (e.g. `ServiceHttpRequestHelper.js ServiceCollectionsHelper.js`), repeat all steps below for each file in order, then print a combined summary table at the end.

Steps (repeat for each file in $ARGUMENTS):

1. Resolve the file path and read the file.

2. Find every line matching either of these patterns and collect the class names:
   - `var <Name> = function () {`
   - `var <Name> = {`

   Exclude the following — they are Vue components, not utility classes:
   - Any name that extends Vue (i.e. followed by `Vue.extend(` elsewhere in the file)

3. Skip `ServiceUtilityHelper` — it has already been migrated to src/utils/ServiceUtilityHelper.ts.

4. For each remaining name in the list, run the /convert-js-util skill passing the name as the argument.
   - If `src/utils/<Name>.ts` already exists, skip it and note it as "already migrated".
   - Otherwise convert it and note it as "converted" or "failed".

After all files are processed, print a single combined summary table:

| File | Class | Status | Notes |
|------|-------|--------|-------|
| ServiceHttpRequestHelper.js | ServiceCollectionsHelper | converted | stubbed: none |
| ServiceHttpRequestHelper.js | ServiceValidatorHelper | converted | stubbed: jQuery, ServiceMessageHelper |
| ServiceHttpRequestHelper.js | ServiceUtilityHelper | skipped | already migrated |
| AnotherHelper.js | SomeClass | converted | stubbed: $http |
| ... | ... | ... | ... |
