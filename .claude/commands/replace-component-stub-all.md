# /replace-component-stub-all

Replace stubs for one or more components/controllers across all `src/` files.

`$ARGUMENTS` = space-separated component or controller names (without extension).

## Steps

1. Split `$ARGUMENTS` on whitespace to get a list of names.
2. For each name in the list, execute the `/replace-component-stub` skill with that name as the argument.
3. Collect results from all individual runs.
4. Print a combined summary table:

   | Name | Files Updated | Skipped | Notes |
   |------|--------------|---------|-------|

5. Print total counts: `X names processed, Y files updated, Z stubs skipped`.

## Example

```
/replace-component-stub-all AsyncSection AsyncSectionFactory AsyncEditSection AsyncEditUnion AsyncUnion BusyLoader RightBarTemplate PortletHeadEle ControlPortletHead
```

Each name is processed independently; a failure for one name does not stop the others.
