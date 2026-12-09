import { describe, expect, test } from 'vitest'

import {
  hasAnyDialogProjectSettingsWorldTemplatePlacement,
  hasAnyFaProjectWorldTemplatePlacement,
  resolveHideHierarchyTreeAfterEmptyWorldTemplateGate
} from '../faProjectWorldTemplatePlacementHideHierarchyTree'

describe('hasAnyFaProjectWorldTemplatePlacement', () => {
  test('Test that hasAnyFaProjectWorldTemplatePlacement is false for empty worlds', () => {
    expect(hasAnyFaProjectWorldTemplatePlacement([])).toBe(false)
    expect(hasAnyFaProjectWorldTemplatePlacement([{ placements: [] }])).toBe(false)
  })

  test('Test that hasAnyFaProjectWorldTemplatePlacement is true when any world has placements', () => {
    expect(
      hasAnyFaProjectWorldTemplatePlacement([
        { placements: [] },
        { placements: [{ id: 'p1' }] }
      ])
    ).toBe(true)
  })
})

describe('hasAnyDialogProjectSettingsWorldTemplatePlacement', () => {
  test('Test that hasAnyDialogProjectSettingsWorldTemplatePlacement reads templateLayout.placements', () => {
    expect(
      hasAnyDialogProjectSettingsWorldTemplatePlacement([
        { templateLayout: { placements: [] } }
      ])
    ).toBe(false)
    expect(
      hasAnyDialogProjectSettingsWorldTemplatePlacement([
        { templateLayout: { placements: [{ id: 'p1' }] } }
      ])
    ).toBe(true)
  })
})

describe('resolveHideHierarchyTreeAfterEmptyWorldTemplateGate', () => {
  test('Test that resolveHideHierarchyTreeAfterEmptyWorldTemplateGate returns null when dialog opened with placements', () => {
    expect(
      resolveHideHierarchyTreeAfterEmptyWorldTemplateGate({
        hadPlacementsBeforeDialogOpen: true,
        hasPlacementsAfterSave: false
      })
    ).toBeNull()
  })

  test('Test that resolveHideHierarchyTreeAfterEmptyWorldTemplateGate hides when still empty after save', () => {
    expect(
      resolveHideHierarchyTreeAfterEmptyWorldTemplateGate({
        hadPlacementsBeforeDialogOpen: false,
        hasPlacementsAfterSave: false
      })
    ).toBe(true)
  })

  test('Test that resolveHideHierarchyTreeAfterEmptyWorldTemplateGate shows when placements added', () => {
    expect(
      resolveHideHierarchyTreeAfterEmptyWorldTemplateGate({
        hadPlacementsBeforeDialogOpen: false,
        hasPlacementsAfterSave: true
      })
    ).toBe(false)
  })
})
