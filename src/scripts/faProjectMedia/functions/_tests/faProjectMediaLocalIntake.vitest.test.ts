import { expect, test, vi } from 'vitest'

import type { I_faProjectMediaLocalIntakeRow } from 'app/types/I_faProjectMediaDomain'

import {
  prependFaProjectMediaLocalIntakeRows,
  createFaProjectMediaLocalIntakeRows,
  isFaProjectMediaLocalIntakeInternalType,
  listRemovedFaProjectMediaLocalIntakeRows,
  patchFaProjectMediaLocalIntakeRow,
  readFaProjectMediaLocalFileSources,
  readFaProjectMediaLocalIntakeDisplayName,
  releaseFaProjectMediaLocalIntakeObjectUrls,
  removeFaProjectMediaLocalIntakeRow,
  splitFaProjectMediaLocalIntakeFileName
} from '../faProjectMediaLocalIntake'

const shot: I_faProjectMediaLocalIntakeRow = {
  displayName: 'shot.png',
  fileName: 'shot.png',
  id: 'row-shot',
  internalType: 'linked_in_project',
  objectUrl: 'blob:shot'
}

/**
 * Local intake rows
 * Default subtype is inside the project. Blank names are dropped.
 */
test('Test that createFaProjectMediaLocalIntakeRows keeps named files inside the project', () => {
  let nextId = 0
  const rows = createFaProjectMediaLocalIntakeRows([
    {
      name: '   ',
      objectUrl: 'blob:blank'
    },
    {
      name: 'shot.png',
      objectUrl: 'blob:shot'
    }
  ], () => {
    nextId += 1
    return `id-${nextId}`
  })
  expect(rows).toEqual([
    {
      displayName: 'shot',
      fileName: 'shot.png',
      id: 'id-1',
      internalType: 'linked_in_project',
      objectUrl: 'blob:shot'
    }
  ])
  expect(isFaProjectMediaLocalIntakeInternalType('linked_in_project')).toBe(true)
  expect(isFaProjectMediaLocalIntakeInternalType('embed')).toBe(false)
  expect(readFaProjectMediaLocalIntakeDisplayName('Realm')).toBe('Realm')
  expect(splitFaProjectMediaLocalIntakeFileName('shot.png')).toEqual({
    displayName: 'shot',
    fileType: '.png'
  })
  expect(splitFaProjectMediaLocalIntakeFileName('archive.tar.gz')).toEqual({
    displayName: 'archive.tar',
    fileType: '.gz'
  })
  expect(splitFaProjectMediaLocalIntakeFileName('notes')).toEqual({
    displayName: 'notes',
    fileType: ''
  })
  expect(splitFaProjectMediaLocalIntakeFileName('.hidden')).toEqual({
    displayName: '.hidden',
    fileType: ''
  })
  expect(splitFaProjectMediaLocalIntakeFileName('file.')).toEqual({
    displayName: 'file.',
    fileType: ''
  })
  expect(readFaProjectMediaLocalIntakeDisplayName(4)).toBe('4')
  expect(readFaProjectMediaLocalIntakeDisplayName(null)).toBe('')
})

/**
 * Local intake rows
 * New files sit above the current rows. Rename, subtype, and remove keep the others.
 */
test('Test that local intake row edits prepend, patch, and remove by id', () => {
  const clip: I_faProjectMediaLocalIntakeRow = {
    ...shot,
    displayName: 'clip.mp4',
    fileName: 'clip.mp4',
    id: 'row-clip',
    objectUrl: 'blob:clip'
  }
  const prepended = prependFaProjectMediaLocalIntakeRows([shot], [clip])
  expect(prepended.map((row) => row.id)).toEqual(['row-clip', 'row-shot'])
  const renamed = patchFaProjectMediaLocalIntakeRow(prepended, 'row-shot', {
    displayName: 'Gate.png'
  })
  expect(renamed[1]?.displayName).toBe('Gate.png')
  expect(renamed[0]?.displayName).toBe('clip.mp4')
  const embedded = patchFaProjectMediaLocalIntakeRow(renamed, 'row-shot', {
    internalType: 'embedded'
  })
  expect(embedded[1]?.internalType).toBe('embedded')
  const ignored = patchFaProjectMediaLocalIntakeRow(embedded, 'row-shot', {
    internalType: 'online'
  })
  expect(ignored[1]?.internalType).toBe('embedded')
  const unchanged = patchFaProjectMediaLocalIntakeRow(ignored, 'missing', {
    displayName: 'nope'
  })
  expect(unchanged[1]?.displayName).toBe('Gate.png')
  expect(removeFaProjectMediaLocalIntakeRow(unchanged, 'row-shot')).toEqual([clip])
  const removed = listRemovedFaProjectMediaLocalIntakeRows(unchanged, [clip])
  expect(removed).toEqual([unchanged[1]])
})

/**
 * Local file sources
 * Blank names and holes do not allocate object URLs.
 */
test('Test that readFaProjectMediaLocalFileSources skips blank names', () => {
  const createObjectUrl = vi.fn((file: { name: string }) => `blob:${file.name}`)
  expect(readFaProjectMediaLocalFileSources(null, createObjectUrl)).toEqual([])
  const sparse = { length: 1 } as ArrayLike<{ name: string }>
  expect(readFaProjectMediaLocalFileSources(sparse, createObjectUrl)).toEqual([])
  const sources = readFaProjectMediaLocalFileSources([
    { name: '   ' },
    { name: 'shot.png' }
  ], createObjectUrl)
  expect(sources).toEqual([{
    name: 'shot.png',
    objectUrl: 'blob:shot.png'
  }])
  expect(createObjectUrl).toHaveBeenCalledTimes(1)
})

/**
 * Object URL release
 * Empty URLs are not revoked.
 */
test('Test that releaseFaProjectMediaLocalIntakeObjectUrls skips empty urls', () => {
  const revokeObjectUrl = vi.fn()
  const emptyUrl: I_faProjectMediaLocalIntakeRow = {
    ...shot,
    objectUrl: ''
  }
  releaseFaProjectMediaLocalIntakeObjectUrls([emptyUrl, shot], revokeObjectUrl)
  expect(revokeObjectUrl).toHaveBeenCalledTimes(1)
  expect(revokeObjectUrl).toHaveBeenCalledWith('blob:shot')
})
