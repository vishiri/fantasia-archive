import path from 'node:path'

import { FA_PROJECT_FILE_EXTENSION } from 'app/src-electron/shared/faProjectConstants'

import { resolveFaWrappedProjectFilePath } from './functions/resolveFaWrappedProjectFilePath'
import { createProjectManagementManagerSurface } from './projectManagementManagerSurface'

const projectManagementPathSurface = createProjectManagementManagerSurface({ path })

export const pathLooksLikeFaProjectFile = projectManagementPathSurface.pathLooksLikeFaProjectFile

export const ensureFaProjectExtension = projectManagementPathSurface.ensureFaProjectExtension

export const faDisplayNameFallbackFromProjectPath =
  projectManagementPathSurface.faDisplayNameFallbackFromProjectPath

export const faProjectSlugFromDisplayName = projectManagementPathSurface.faProjectSlugFromDisplayName

export const extractFaProjectPathsFromArgv = projectManagementPathSurface.extractFaProjectPathsFromArgv

export const dedupeFaProjectPathsLastWins = projectManagementPathSurface.dedupeFaProjectPathsLastWins

export const pickLastFaProjectPathForOsOpen = projectManagementPathSurface.pickLastFaProjectPathForOsOpen

export const resolveOsOpenFaProjectPathFromArgv =
  projectManagementPathSurface.resolveOsOpenFaProjectPathFromArgv

export function resolveFaWrappedProjectCreateFilePath (
  chosenFilePath: string,
  projectName: string
): string {
  return resolveFaWrappedProjectFilePath({
    basename: (filePath) => path.basename(filePath),
    chosenFilePath,
    dirname: (filePath) => path.dirname(filePath),
    extension: FA_PROJECT_FILE_EXTENSION,
    join: (...parts) => path.join(...parts),
    projectName
  })
}
