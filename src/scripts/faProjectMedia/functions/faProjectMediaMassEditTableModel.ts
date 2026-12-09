import type { I_faProjectMediaMassEditRow } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'

export const faProjectMediaExternalTypeHelpKeys = [
  'dialogs.projectMedia.singleEditExternalTypeHelpLinked',
  'dialogs.projectMedia.singleEditExternalTypeHelpEmbed'
]

export const faProjectMediaInternalTypeHelpKeys = [
  'dialogs.projectMedia.singleEditInternalTypeHelpEmbedded',
  'dialogs.projectMedia.singleEditInternalTypeHelpLinkedInProject',
  'dialogs.projectMedia.singleEditInternalTypeHelpLinkedInProjectNote',
  'dialogs.projectMedia.singleEditInternalTypeHelpLinkedOutside'
]

export const faProjectMediaTypeHelpKeys = [
  'dialogs.projectMedia.singleEditTypeHelpLocal',
  'dialogs.projectMedia.singleEditTypeHelpOnline'
]

const localAddMediumEmbedLabelKey = 'dialogs.projectMedia.massEditAddLocalEmbedMedium'
const localAddMediumInProjectLabelKey = 'dialogs.projectMedia.massEditAddLocalInProjectMedium'
const localAddMediumOutsideLabelKey = 'dialogs.projectMedia.massEditAddLocalOutsideProjectMedium'
const emptyLocalAddMediumLabelKey = ''

export function buildFaProjectMediaMassEditSelectOptionLists (t: (key: string) => string): {
  externalTypeOptions: I_faSelectInputObjectItem[]
  internalTypeOptions: I_faSelectInputObjectItem[]
  typeOptions: I_faSelectInputObjectItem[]
} {
  const typeInternal: I_faSelectInputObjectItem = {
    id: 'internal',
    icon: 'fa-solid fa-folder',
    name: t('dialogs.projectMedia.massEditTypeInternal')
  }
  const typeExternal: I_faSelectInputObjectItem = {
    id: 'external',
    icon: 'fa-solid fa-globe',
    name: t('dialogs.projectMedia.massEditTypeExternal')
  }
  const internalEmbedded: I_faSelectInputObjectItem = {
    id: 'embedded',
    icon: 'fa-solid fa-database',
    name: t('dialogs.projectMedia.massEditInternalTypeEmbedded')
  }
  const internalLinkedOutside: I_faSelectInputObjectItem = {
    id: 'linked_outside',
    icon: 'fa-solid fa-up-right-from-square',
    name: t('dialogs.projectMedia.massEditInternalTypeLinkedOutside')
  }
  const internalLinkedInProject: I_faSelectInputObjectItem = {
    id: 'linked_in_project',
    icon: 'fa-solid fa-link',
    name: t('dialogs.projectMedia.massEditInternalTypeLinkedInProject')
  }
  const externalLinked: I_faSelectInputObjectItem = {
    id: 'linked',
    icon: 'fa-solid fa-link',
    name: t('dialogs.projectMedia.massEditExternalTypeLinked')
  }
  const externalEmbed: I_faSelectInputObjectItem = {
    id: 'embed',
    icon: 'fa-solid fa-file-code',
    name: t('dialogs.projectMedia.massEditExternalTypeEmbed')
  }
  const typeOptions = [typeInternal, typeExternal]
  const internalTypeOptions = [
    internalEmbedded,
    internalLinkedInProject,
    internalLinkedOutside
  ]
  const externalTypeOptions = [externalLinked, externalEmbed]
  return {
    externalTypeOptions,
    internalTypeOptions,
    typeOptions
  }
}

/**
 * i18n key for the visual local-medium link under the matching Local Type.
 * Empty when Type is not Local or Local Type is unset.
 */
export function resolveFaProjectMediaLocalAddMediumLabelKey (
  row: Pick<I_faProjectMediaMassEditRow, 'internalType' | 'type'>
): string {
  if (row.type !== 'internal') {
    return emptyLocalAddMediumLabelKey
  }
  if (row.internalType === 'embedded') {
    return localAddMediumEmbedLabelKey
  }
  if (row.internalType === 'linked_in_project') {
    return localAddMediumInProjectLabelKey
  }
  if (row.internalType === 'linked_outside') {
    return localAddMediumOutsideLabelKey
  }
  return emptyLocalAddMediumLabelKey
}

export function selectFaProjectMediaMassEditOptionById (
  options: I_faSelectInputObjectItem[],
  id: string
): I_faSelectInputObjectItem | null {
  for (const option of options) {
    if (option.id === id) {
      return option
    }
  }
  return null
}
