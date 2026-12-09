/**
 * When the save dialog already points inside a folder of the project name, keep that file.
 * Otherwise place '<project name>.<extension>' inside a new folder of the project name.
 */
export function resolveFaWrappedProjectFilePath (input: {
  basename: (filePath: string) => string
  chosenFilePath: string
  dirname: (filePath: string) => string
  extension: string
  join: (...parts: string[]) => string
  projectName: string
}): string {
  const folderName = input.projectName.trim()
  const chosenDir = input.dirname(input.chosenFilePath)
  const parentIsProjectFolder = input.basename(chosenDir) === folderName
  if (parentIsProjectFolder) {
    return input.chosenFilePath
  }
  const fileName = `${folderName}.${input.extension}`
  return input.join(chosenDir, folderName, fileName)
}
