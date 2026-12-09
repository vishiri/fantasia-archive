import { expect, test } from 'vitest'

import type { I_faProjectMedia } from 'app/types/I_faProjectMediaDomain'

import { filterFaProjectMediaListItems } from '../../faProjectMediaListFilterWiring'
import {
  buildFaProjectMediaListFilterKindOptions,
  prefixFaProjectMediaListFilterSubtypeOptions,
  resolveFaProjectMediaListItemSubtype
} from '../faProjectMediaListFilter'

function sampleItem (patch: Partial<I_faProjectMedia>): I_faProjectMedia {
  return {
    id: 'row',
    displayName: 'row',
    createdAtMs: 0,
    updatedAtMs: 0,
    type: 'external',
    internalType: '',
    externalType: 'linked',
    externalLink: 'https://cdn.example.com/a.png',
    externalEmbed: '',
    internalLinkInProject: '',
    internalLinkOutsideProject: '',
    internalEmbed: null,
    ...patch
  }
}

const none: string[] = []

test('Test that list filters keep every row when nothing is selected', () => {
  const items = [
    sampleItem({ id: 'pic' }),
    sampleItem({
      id: 'local',
      type: 'internal',
      internalType: 'embedded',
      externalType: ''
    })
  ]
  expect(filterFaProjectMediaListItems(items, none, none, none).map((item) => item.id)).toEqual([
    'pic',
    'local'
  ])
})

test('Test that list type and subtype filters OR inside a list and AND across lists', () => {
  const local = sampleItem({
    id: 'local',
    type: 'internal',
    internalType: 'linked_in_project',
    externalType: '',
    internalLinkInProject: 'notes/song.mp3'
  })
  const outside = sampleItem({
    id: 'outside',
    type: 'internal',
    internalType: 'linked_outside',
    externalType: '',
    internalLinkOutsideProject: 'C:/clip.mp4'
  })
  const online = sampleItem({
    id: 'online',
    externalLink: 'https://cdn.example.com/clip.mp4'
  })
  const items = [local, outside, online]
  expect(filterFaProjectMediaListItems(items, ['internal', 'external'], none, none)).toHaveLength(3)
  expect(filterFaProjectMediaListItems(items, ['internal'], none, none).map((item) => item.id))
    .toEqual(['local', 'outside'])
  expect(
    filterFaProjectMediaListItems(items, none, ['linked_outside', 'embed'], none).map((item) => item.id)
  ).toEqual(['outside'])
  expect(
    filterFaProjectMediaListItems(items, ['internal'], ['linked_in_project'], ['audio']).map((item) => item.id)
  ).toEqual(['local'])
  expect(resolveFaProjectMediaListItemSubtype(outside)).toBe('linked_outside')
  expect(resolveFaProjectMediaListItemSubtype(online)).toBe('linked')
})

test('Test that list media-type filter uses the thumbnail kind guess', () => {
  const image = sampleItem({
    id: 'image',
    externalLink: 'https://cdn.example.com/note.md'
  })
  const video = sampleItem({
    id: 'video',
    externalLink: 'https://cdn.example.com/clip.mp4'
  })
  const music = sampleItem({
    id: 'music',
    externalLink: 'https://cdn.example.com/track.mp3'
  })
  const embed = sampleItem({
    id: 'embed',
    externalType: 'embed',
    externalLink: 'https://cdn.example.com/a.png',
    externalEmbed: '<iframe></iframe>'
  })
  const items = [image, video, music, embed]
  expect(filterFaProjectMediaListItems(items, none, none, ['video', 'audio']).map((item) => item.id))
    .toEqual(['video', 'music'])
  expect(filterFaProjectMediaListItems(items, none, none, ['embed']).map((item) => item.id)).toEqual(['embed'])
  expect(filterFaProjectMediaListItems(items, none, none, ['image']).map((item) => item.id)).toEqual(['image'])
})

test('Test that list subtype labels keep the parent type prefix and the option id', () => {
  const options = prefixFaProjectMediaListFilterSubtypeOptions('Online', [
    {
      icon: 'fa-solid fa-link',
      id: 'linked',
      name: 'Linked'
    }
  ])
  expect(options).toEqual([
    {
      icon: 'fa-solid fa-link',
      id: 'linked',
      name: 'Online - Linked'
    }
  ])
})

test('Test that list media-type options use thumbnail kind ids', () => {
  const options = buildFaProjectMediaListFilterKindOptions((key) => key)
  expect(options.map((option) => option.id)).toEqual(['image', 'audio', 'video', 'embed'])
  expect(options.map((option) => option.name)).toEqual([
    'dialogs.projectMedia.listFilterKindImage',
    'dialogs.projectMedia.listFilterKindMusic',
    'dialogs.projectMedia.listFilterKindVideo',
    'dialogs.projectMedia.listFilterKindEmbed'
  ])
})
