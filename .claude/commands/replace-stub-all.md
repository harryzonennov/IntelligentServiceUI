Replace stubs for one or more utility classes across all src/ files in one batch run.

The argument ($ARGUMENTS) is one or more space-separated utility class names, e.g.:
  DocumentConstants DocumentContentProp ServiceDOMUtilityHelper

Steps:

1. Split $ARGUMENTS on spaces to get a list of utility names.

2. For each name in the list, run the /replace-stub skill passing the name as the argument.
   Collect the per-file result table returned by each run.

3. After all utilities are processed, print a single combined summary table:

| Utility | File | Action | Notes |
|---------|------|--------|-------|
| DocumentConstants | src/components/common/controller/SerDocumentControlHelper.ts | updated | removed stub, added import |
| DocumentConstants | src/components/common/page/AsyncSection.vue | updated | removed stub, fixed 1 alias |
| DocumentContentProp | src/components/common/controller/ServiceEditorControlHelper.ts | already imported | skipped |
| ServiceDOMUtilityHelper | src/utils/DocumentManagerFactory.ts | updated | removed inline stub object |
| ... | ... | ... | ... |

At the end print a one-line count summary:
  Processed N utilities — X files updated, Y already imported, Z skipped (not yet migrated).
