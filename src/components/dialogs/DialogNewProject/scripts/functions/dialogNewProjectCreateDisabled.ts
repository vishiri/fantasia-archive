/**
 * True when the create action should stay disabled for the current name field value.
 * A wrapped project also stays disabled when the name cannot be a folder.
 */
export function isDialogNewProjectCreateDisabled (
  projectName: string,
  wrapInProjectFolder: boolean,
  projectNameContainsReservedFolderCharacter: (name: string) => boolean
): boolean {
  const trimmed = projectName.trim()
  if (trimmed.length === 0) {
    return true
  }
  if (!wrapInProjectFolder) {
    return false
  }
  return projectNameContainsReservedFolderCharacter(trimmed)
}
