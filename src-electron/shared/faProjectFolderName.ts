/**
 * Characters Fantasia Archive 1.0 rejects in a project name before that name is used as a folder
 * (New project and Project settings). Hyphen is included, matching that list.
 */
export const FA_PROJECT_FOLDER_RESERVED_CHARACTERS = [
  '/',
  '>',
  '<',
  '|',
  ':',
  '&',
  '\\',
  '-',
  '[',
  ']',
  '{',
  '}',
  '*',
  '?',
  "'",
  '"',
  '#',
  '%',
  '$',
  '!',
  '@'
] as const

/** Windows device names that cannot be a folder. Compared without case. */
const FA_PROJECT_FOLDER_RESERVED_STEMS = new Set([
  'con',
  'prn',
  'aux',
  'nul',
  'com1',
  'com2',
  'com3',
  'com4',
  'com5',
  'com6',
  'com7',
  'com8',
  'com9',
  'lpt1',
  'lpt2',
  'lpt3',
  'lpt4',
  'lpt5',
  'lpt6',
  'lpt7',
  'lpt8',
  'lpt9'
])

/**
 * True when the trimmed name cannot be a project folder.
 * Empty names are not reported here; callers treat those as a missing name.
 */
export function faProjectNameContainsReservedFolderCharacter (projectName: string): boolean {
  const name = projectName.trim()
  if (name.length === 0) {
    return false
  }
  for (const reserved of FA_PROJECT_FOLDER_RESERVED_CHARACTERS) {
    if (name.includes(reserved)) {
      return true
    }
  }
  if (name === '.' || name === '..' || name.endsWith('.')) {
    return true
  }
  if (/\p{Cc}/u.test(name)) {
    return true
  }
  return FA_PROJECT_FOLDER_RESERVED_STEMS.has(name.toLowerCase())
}
