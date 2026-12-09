import fs from 'node:fs'
import path from 'node:path'

/** Creates the parent folder of a new project file, including a wrap folder that does not exist yet. */
export function ensureFaProjectCreateParentDirectory (filePath: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}
