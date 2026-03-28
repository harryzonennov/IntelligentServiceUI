Convert the Vue 2 component named $ARGUMENTS from the legacy JS files into a Vue 3 SFC.

Steps:

1. Search for `var $ARGUMENTS = Vue.extend({` across all JS files under src/components/common/.
   Read the full component block until its closing `});`.

2. Convert to Vue 3 `<script setup lang="ts">` using these rules:

   | Vue 2 | Vue 3 |
   |---|---|
   | `Vue.extend({...})` | `<script setup lang="ts">` |
   | `props: { key: Type }` | `defineProps<T>()` with exported TypeScript interfaces |
   | `data()` | `ref()` / `reactive()` |
   | `computed: { x() }` | `const x = computed(() => ...)` |
   | `computed: { x: { get, set } }` | `computed({ get, set })` |
   | `watch: { x: fn }` | `watch(x, fn)` |
   | `created()` | top-level code in `<script setup>` |
   | `mounted()` | `onMounted()` |
   | `this.$emit('input', v)` | `emit('update:modelValue', v)` |
   | `this.$set(obj, k, v)` | `obj.k = v` (not needed in Vue 3) |
   | `this.xxx` | direct variable/function reference |
   | String-concatenated `template:` | proper `<template>` block |
   | `Vue.component(...)` registration | remove — use static imports instead |
   | `v-on:click` | `@click` |
   | `v-slot:name` | `#name` |

3. Handle unresolved legacy globals by stubbing them with TODO comments:
   - `AsyncPage.*` → stub + TODO
   - `ServiceUtilityHelper.*` → stub + TODO
   - `ServiceClassCheck.*` → stub + TODO
   - `ServiceCollectionsHelper.*` → stub + TODO
   - `ServiceValidatorHelper.*` → stub + TODO
   - `ServiceExceptionHelper.*` → stub + TODO
   - `ServiceFieldMetaUtility.*` → stub + TODO
   - `ServiceDataPickerHelper.*` → stub + TODO
   - `InputFieldUnion.*` → stub + TODO
   - `genRamdomPostIndex()` → replace with `Math.random().toString(36).slice(2, 10)` + TODO
   - Any other unrecognised global → stub + TODO

4. Code quality rules:
   - Add JSDoc comments to every function (what it does, params, return value)
   - Export TypeScript interfaces that parent components may need to import
   - Add `defineExpose()` listing all methods that form a public API (i.e. callable via template refs)
   - Use `<style scoped>` block (empty if no styles)
   - Follow the existing pattern in src/components/common/AbsInput.vue as a reference

5. Write the result to `src/components/common/$ARGUMENTS.vue`, if the `src/components/common/$ARGUMENTS.vue` file already exist, then skip it.

6. After writing, report:
   - Which legacy globals were stubbed and what they originally did
   - Any logic that could not be cleanly converted and why
   - Suggested next steps for wiring up the stubs
