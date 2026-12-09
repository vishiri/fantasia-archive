import { expect, test } from 'vitest'

import { faProjectNameContainsReservedFolderCharacter } from '../faProjectFolderName'

test('faProjectNameContainsReservedFolderCharacter matches the Fantasia Archive 1.0 reserved list', () => {
  expect(faProjectNameContainsReservedFolderCharacter('Realm')).toBe(false)
  expect(faProjectNameContainsReservedFolderCharacter('My Realm')).toBe(false)
  expect(faProjectNameContainsReservedFolderCharacter('My-Realm')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('A/B')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('A:B')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('A&B')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter("O'Brien")).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('100%')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('')).toBe(false)
})

test('faProjectNameContainsReservedFolderCharacter rejects Windows device names and trailing dots', () => {
  expect(faProjectNameContainsReservedFolderCharacter('CON')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('nul')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('Realm.')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('.')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('..')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('Re\u0001alm')).toBe(true)
  expect(faProjectNameContainsReservedFolderCharacter('   ')).toBe(false)
})
