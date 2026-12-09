import path from 'node:path'
import { expect, test } from 'vitest'

import { resolveFaWrappedProjectFilePath } from '../resolveFaWrappedProjectFilePath'

const pathApi = {
  basename: (filePath: string) => path.win32.basename(filePath),
  dirname: (filePath: string) => path.win32.dirname(filePath),
  join: (...parts: string[]) => path.win32.join(...parts)
}

test('resolveFaWrappedProjectFilePath nests the project file under a folder of its name', () => {
  const wrapped = resolveFaWrappedProjectFilePath({
    ...pathApi,
    chosenFilePath: 'D:\\dl\\proj.faproject',
    extension: 'faproject',
    projectName: 'Realm'
  })
  expect(wrapped).toBe('D:\\dl\\Realm\\Realm.faproject')
})

test('resolveFaWrappedProjectFilePath keeps a file that is already inside that folder', () => {
  const chosenFilePath = 'D:\\dl\\Realm\\notes.faproject'
  const wrapped = resolveFaWrappedProjectFilePath({
    ...pathApi,
    chosenFilePath,
    extension: 'faproject',
    projectName: 'Realm'
  })
  expect(wrapped).toBe(chosenFilePath)
})
