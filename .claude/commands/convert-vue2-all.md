Scan one or more legacy JS files for all Vue 2 component definitions and convert each one to Vue 3.

The argument ($ARGUMENTS) is one or more space-separated paths to JS files to scan. Each path may be:
- A full path (e.g. src/components/common/AsyncControlElement.js)
- Just a filename (e.g. AsyncControlElement.js) — in that case look for it under src/components/common/

If multiple filenames are given (e.g. `AsyncControlElement.js AsyncPageElement.js`), repeat all steps below for each file in order, then print a combined summary table at the end.

Steps (repeat for each file in $ARGUMENTS):

1. Resolve the file path and read the file in full.

2. Find every line matching `var <Name> = Vue.extend({` and collect the component names into a list.

3. For each name in the list, run the /convert-vue2 skill passing the name as the argument.
   - If `src/components/common/<Name>.vue` already exists, skip it and note it as "already converted".
   - Otherwise convert it and note it as "converted" or "failed".

After all files are processed, print a single combined summary table:

| File | Component | Status | Notes |
|------|-----------|--------|-------|
| AsyncControlElement.js | AbsInput | skipped | file already exists |
| AsyncControlElement.js | AbsSelect | converted | stubbed: AsyncPage, ServiceValidatorHelper |
| AsyncPageElement.js | AsyncListPage | converted | stubbed: none |
| ... | ... | ... | ... |
