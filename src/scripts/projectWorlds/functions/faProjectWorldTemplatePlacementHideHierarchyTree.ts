/**
 * True when any workspace hierarchy world has ≥1 template placement.
 */
export function hasAnyFaProjectWorldTemplatePlacement (
  worlds: ReadonlyArray<{ readonly placements: ReadonlyArray<unknown> }>
): boolean {
  return worlds.some((world) => world.placements.length > 0)
}

/**
 * True when any Project Settings world draft has ≥1 template placement.
 */
export function hasAnyDialogProjectSettingsWorldTemplatePlacement (
  worlds: ReadonlyArray<{
    readonly templateLayout: { readonly placements: ReadonlyArray<unknown> }
  }>
): boolean {
  return worlds.some((world) => world.templateLayout.placements.length > 0)
}

/**
 * When Project Settings opened with zero world template placements, map saved
 * placement presence to hideHierarchyTree. Returns null when gate does not apply.
 */
export function resolveHideHierarchyTreeAfterEmptyWorldTemplateGate (input: {
  hadPlacementsBeforeDialogOpen: boolean
  hasPlacementsAfterSave: boolean
}): boolean | null {
  if (input.hadPlacementsBeforeDialogOpen) {
    return null
  }
  return !input.hasPlacementsAfterSave
}
