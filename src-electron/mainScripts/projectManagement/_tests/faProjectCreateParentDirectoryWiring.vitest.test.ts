import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterEach, expect, test } from 'vitest'

import { ensureFaProjectCreateParentDirectory } from '../faProjectCreateParentDirectoryWiring'

const tracked: string[] = []

afterEach(() => {
  for (const dir of tracked.splice(0)) {
    fs.rmSync(dir, {
      force: true,
      recursive: true
    })
  }
})

test('ensureFaProjectCreateParentDirectory creates a missing wrap folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fa-create-parent-'))
  tracked.push(root)
  const filePath = path.join(root, 'Realm', 'Realm.faproject')
  ensureFaProjectCreateParentDirectory(filePath)
  expect(fs.existsSync(path.dirname(filePath))).toBe(true)
  ensureFaProjectCreateParentDirectory(filePath)
  expect(fs.existsSync(path.dirname(filePath))).toBe(true)
})
