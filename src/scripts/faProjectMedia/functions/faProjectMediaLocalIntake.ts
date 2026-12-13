import type {
  I_faProjectMediaLocalIntakeRow,
  I_faProjectMediaLocalIntakeSource,
  T_faProjectMediaLocalIntakeInternalType
} from 'app/types/I_faProjectMediaDomain'

const localIntakeInternalTypeIds = new Set<string>([
  'embedded',
  'linked_in_project',
  'linked_outside'
])

const defaultLocalIntakeInternalType: T_faProjectMediaLocalIntakeInternalType = 'linked_in_project'

export function isFaProjectMediaLocalIntakeInternalType (
  value: string
): value is T_faProjectMediaLocalIntakeInternalType {
  return localIntakeInternalTypeIds.has(value)
}

/**
 * Text field value from a Quasar input update.
 */
export function readFaProjectMediaLocalIntakeDisplayName (
  value: string | number | null
): string {
  if (typeof value === 'string') {
    return value
  }
  if (typeof value === 'number') {
    return String(value)
  }
  return ''
}

/**
 * Title is the file name without its last affix. The affix is the file type.
 * A leading dot, a trailing dot, or no dot leaves the title whole and the type empty.
 */
export function splitFaProjectMediaLocalIntakeFileName (fileName: string): {
  displayName: string
  fileType: string
} {
  const lastDot = fileName.lastIndexOf('.')
  const hasAffix = lastDot > 0 && lastDot < fileName.length - 1
  const displayName = hasAffix ? fileName.slice(0, lastDot) : fileName
  const fileType = hasAffix ? fileName.slice(lastDot) : ''
  return {
    displayName,
    fileType
  }
}

/**
 * Build processing rows from OS files. Blank names are skipped.
 * Title starts without the file affix. Local Type starts as linked inside the project folder.
 */
export function createFaProjectMediaLocalIntakeRows (
  sources: readonly I_faProjectMediaLocalIntakeSource[],
  createId: () => string
): I_faProjectMediaLocalIntakeRow[] {
  const rows: I_faProjectMediaLocalIntakeRow[] = []
  for (const source of sources) {
    if (source.name.trim().length === 0) {
      continue
    }
    const id = createId()
    const splitName = splitFaProjectMediaLocalIntakeFileName(source.name)
    const row: I_faProjectMediaLocalIntakeRow = {
      displayName: splitName.displayName,
      fileName: source.name,
      id,
      internalType: defaultLocalIntakeInternalType,
      objectUrl: source.objectUrl
    }
    rows.push(row)
  }
  return rows
}

export function prependFaProjectMediaLocalIntakeRows (
  current: readonly I_faProjectMediaLocalIntakeRow[],
  incoming: readonly I_faProjectMediaLocalIntakeRow[]
): I_faProjectMediaLocalIntakeRow[] {
  const rows = [...incoming, ...current]
  return rows
}

export function removeFaProjectMediaLocalIntakeRow (
  current: readonly I_faProjectMediaLocalIntakeRow[],
  id: string
): I_faProjectMediaLocalIntakeRow[] {
  return current.filter((row) => row.id !== id)
}

export function patchFaProjectMediaLocalIntakeRow (
  rows: readonly I_faProjectMediaLocalIntakeRow[],
  id: string,
  patch: {
    displayName?: string
    internalType?: string
  }
): I_faProjectMediaLocalIntakeRow[] {
  return rows.map((row) => patchOneFaProjectMediaLocalIntakeRow(row, id, patch))
}

/**
 * Object URLs for files the user picked or dropped.
 * Blank names are skipped and do not allocate a URL.
 */
export function readFaProjectMediaLocalFileSources<TFile extends { name: string }> (
  files: ArrayLike<TFile> | null,
  createObjectUrl: (file: TFile) => string
): I_faProjectMediaLocalIntakeSource[] {
  if (files === null) {
    return []
  }
  const sources: I_faProjectMediaLocalIntakeSource[] = []
  const count = files.length
  for (let index = 0; index < count; index += 1) {
    const file = files[index]
    if (file === undefined || file.name.trim().length === 0) {
      continue
    }
    const objectUrl = createObjectUrl(file)
    const source: I_faProjectMediaLocalIntakeSource = {
      name: file.name,
      objectUrl
    }
    sources.push(source)
  }
  return sources
}

export function listRemovedFaProjectMediaLocalIntakeRows (
  current: readonly I_faProjectMediaLocalIntakeRow[],
  next: readonly I_faProjectMediaLocalIntakeRow[]
): I_faProjectMediaLocalIntakeRow[] {
  const nextIds = new Set(next.map((row) => row.id))
  return current.filter((row) => !nextIds.has(row.id))
}

export function releaseFaProjectMediaLocalIntakeObjectUrls (
  rows: readonly I_faProjectMediaLocalIntakeRow[],
  revokeObjectUrl: (url: string) => void
): void {
  for (const row of rows) {
    if (row.objectUrl.length === 0) {
      continue
    }
    revokeObjectUrl(row.objectUrl)
  }
}

function patchOneFaProjectMediaLocalIntakeRow (
  row: I_faProjectMediaLocalIntakeRow,
  id: string,
  patch: {
    displayName?: string
    internalType?: string
  }
): I_faProjectMediaLocalIntakeRow {
  if (row.id !== id) {
    return row
  }
  const displayName = patch.displayName === undefined ? row.displayName : patch.displayName
  const internalType = resolvePatchedLocalIntakeInternalType(row.internalType, patch.internalType)
  return {
    displayName,
    fileName: row.fileName,
    id: row.id,
    internalType,
    objectUrl: row.objectUrl
  }
}

function resolvePatchedLocalIntakeInternalType (
  current: T_faProjectMediaLocalIntakeInternalType,
  next: string | undefined
): T_faProjectMediaLocalIntakeInternalType {
  if (next === undefined || !isFaProjectMediaLocalIntakeInternalType(next)) {
    return current
  }
  return next
}
