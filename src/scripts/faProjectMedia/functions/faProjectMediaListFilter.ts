import type { I_faProjectMedia } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'

const kindImageIcon = 'image'
const kindAudioIcon = 'audio_file'
const kindVideoIcon = 'video_file'
const kindEmbedIcon = 'fa-solid fa-file-code'

/**
 * Active subtype id: local subtype on Local rows, online subtype on Online rows.
 */
export function resolveFaProjectMediaListItemSubtype (
  item: Pick<I_faProjectMedia, 'externalType' | 'internalType' | 'type'>
): string {
  if (item.type === 'internal') {
    return item.internalType
  }
  return item.externalType
}

function selectionAllows (selected: readonly string[], value: string): boolean {
  if (selected.length === 0) {
    return true
  }
  return selected.includes(value)
}

/**
 * Empty selections match every row. Each non-empty list is an OR. The three lists AND together.
 */
export function matchesFaProjectMediaListFilter (input: {
  itemKind: string
  itemSubtype: string
  itemType: string
  selectedKinds: readonly string[]
  selectedSubtypes: readonly string[]
  selectedTypes: readonly string[]
}): boolean {
  const typeOk = selectionAllows(input.selectedTypes, input.itemType)
  const subtypeOk = selectionAllows(input.selectedSubtypes, input.itemSubtype)
  const kindOk = selectionAllows(input.selectedKinds, input.itemKind)
  return typeOk && subtypeOk && kindOk
}

/**
 * List-filter subtype labels name the parent type so Local and Online rows stay distinct.
 */
export function prefixFaProjectMediaListFilterSubtypeOptions (
  groupLabel: string,
  options: readonly I_faSelectInputObjectItem[]
): I_faSelectInputObjectItem[] {
  return options.map((option) => {
    const name = `${groupLabel} - ${option.name}`
    const prefixed = {
      ...option,
      name
    }
    return prefixed
  })
}

/**
 * Image, Music, Video, and Embed. Ids match thumbnail preview kinds.
 */
export function buildFaProjectMediaListFilterKindOptions (
  t: (key: string) => string
): I_faSelectInputObjectItem[] {
  const image: I_faSelectInputObjectItem = {
    id: 'image',
    icon: kindImageIcon,
    name: t('dialogs.projectMedia.listFilterKindImage')
  }
  const audio: I_faSelectInputObjectItem = {
    id: 'audio',
    icon: kindAudioIcon,
    name: t('dialogs.projectMedia.listFilterKindMusic')
  }
  const video: I_faSelectInputObjectItem = {
    id: 'video',
    icon: kindVideoIcon,
    name: t('dialogs.projectMedia.listFilterKindVideo')
  }
  const embed: I_faSelectInputObjectItem = {
    id: 'embed',
    icon: kindEmbedIcon,
    name: t('dialogs.projectMedia.listFilterKindEmbed')
  }
  return [image, audio, video, embed]
}
