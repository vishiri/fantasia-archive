import type { IpcMainInvokeEvent } from 'electron'
import path from 'node:path'

import { faProjectNameContainsReservedFolderCharacter } from 'app/src-electron/shared/faProjectFolderName'
import type { I_faProjectCreateResult } from 'app/types/I_faProjectManagementDomain'

import { ensureFaProjectCreateParentDirectory } from './faProjectCreateParentDirectoryWiring'
import {
  ensureFaProjectExtension,
  faProjectSlugFromDisplayName,
  resolveFaWrappedProjectCreateFilePath
} from './projectManagementSharedPathWiring'

export function suggestedFaProjectCreateBasename (
  displayName: string,
  wrapInProjectFolder: boolean
): string {
  if (!wrapInProjectFolder) {
    return ensureFaProjectExtension(faProjectSlugFromDisplayName(displayName))
  }
  const folderName = displayName.trim()
  return path.join(folderName, ensureFaProjectExtension(folderName))
}

function rejectReservedFolderName (
  projectName: string,
  wrapInProjectFolder: boolean
): I_faProjectCreateResult | null {
  if (!wrapInProjectFolder) {
    return null
  }
  if (!faProjectNameContainsReservedFolderCharacter(projectName)) {
    return null
  }
  const errorMessage = 'Project name contains invalid folder characters'
  const errorName = 'FileError'
  const outcome = 'error' as const
  return {
    errorMessage,
    errorName,
    outcome
  }
}

function applyProjectFolderWrap (
  filePath: string,
  projectName: string,
  wrapInProjectFolder: boolean
): string {
  if (!wrapInProjectFolder) {
    return filePath
  }
  const wrappedPath = resolveFaWrappedProjectCreateFilePath(filePath, projectName)
  ensureFaProjectCreateParentDirectory(wrappedPath)
  return wrappedPath
}

function mapCreateTargetError (
  target: { errorMessage: string, errorName: string }
): I_faProjectCreateResult {
  const errorMessage = target.errorMessage
  const errorName = target.errorName
  const outcome = 'error' as const
  return {
    errorMessage,
    errorName,
    outcome
  }
}

/**
 * Save-dialog (or E2E) path, then the project-name folder when wrap is on.
 * A string is the file to create. Any other result stops creation.
 */
export async function resolveFaProjectCreateFilePath (input: {
  displayName: string
  event: IpcMainInvokeEvent
  resolveTargetPath: (
    event: IpcMainInvokeEvent,
    displayName: string,
    wrapInProjectFolder: boolean
  ) => Promise<string | null | { errorMessage: string, errorName: string }>
  wrapInProjectFolder: boolean
}): Promise<string | I_faProjectCreateResult> {
  const reservedFolderName = rejectReservedFolderName(
    input.displayName,
    input.wrapInProjectFolder
  )
  if (reservedFolderName !== null) {
    return reservedFolderName
  }
  const target = await input.resolveTargetPath(
    input.event,
    input.displayName,
    input.wrapInProjectFolder
  )
  if (target === null) {
    const outcome = 'canceled' as const
    return { outcome }
  }
  if (typeof target === 'object' && 'errorMessage' in target) {
    return mapCreateTargetError(target)
  }
  return applyProjectFolderWrap(target, input.displayName, input.wrapInProjectFolder)
}
