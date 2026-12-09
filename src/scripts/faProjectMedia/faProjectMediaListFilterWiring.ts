import type { I_faProjectMedia, T_faProjectMediaPreviewKind } from 'app/types/I_faProjectMediaDomain'

import { resolveFaProjectMediaMassEditPreviewKind } from './functions/faProjectMediaMassEditPreviewKind'
import { resolveFaProjectMediaMassEditPreviewUrl } from './functions/faProjectMediaMassEditRow'
import {
  matchesFaProjectMediaListFilter,
  resolveFaProjectMediaListItemSubtype
} from './functions/faProjectMediaListFilter'

/**
 * Same kind the thumbnail uses: Embed when Online Type is Embed, otherwise the URL extension guess.
 */
export function resolveFaProjectMediaListItemKind (
  item: I_faProjectMedia
): T_faProjectMediaPreviewKind {
  if (item.type === 'external' && item.externalType === 'embed') {
    return 'embed'
  }
  const previewUrl = resolveFaProjectMediaMassEditPreviewUrl(item)
  return resolveFaProjectMediaMassEditPreviewKind(previewUrl)
}

/**
 * Keep media whose type, subtype, and thumbnail kind are allowed by the list filters.
 */
export function filterFaProjectMediaListItems<T extends I_faProjectMedia> (
  items: readonly T[],
  selectedTypes: readonly string[],
  selectedSubtypes: readonly string[],
  selectedKinds: readonly string[]
): T[] {
  const matched = items.filter((item) => {
    return matchesFaProjectMediaListFilter({
      itemKind: resolveFaProjectMediaListItemKind(item),
      itemSubtype: resolveFaProjectMediaListItemSubtype(item),
      itemType: item.type,
      selectedKinds,
      selectedSubtypes,
      selectedTypes
    })
  })
  return matched
}
