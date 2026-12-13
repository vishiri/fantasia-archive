import type {
  I_faProjectMediaLocalIntakeRow,
  I_faProjectMediaLocalIntakeSource,
  T_faProjectMediaPanel
} from 'app/types/I_faProjectMediaDomain'
import type { I_ref } from 'app/types/I_vueCompositionShims'

import { FA_DIALOG_PROJECT_MEDIA_ADD_LOCAL_PANEL } from 'app/src/scripts/faProjectMedia/functions/faProjectMediaPanel'
import {
  prependFaProjectMediaLocalIntakeRows,
  createFaProjectMediaLocalIntakeRows,
  listRemovedFaProjectMediaLocalIntakeRows,
  releaseFaProjectMediaLocalIntakeObjectUrls
} from 'app/src/scripts/faProjectMedia/functions/faProjectMediaLocalIntake'

export function createFaProjectMediaLocalIntakeId (): string {
  return crypto.randomUUID()
}

export function createObjectUrlForLocalMediaFile (file: Blob): string {
  return URL.createObjectURL(file)
}

export function revokeFaProjectMediaLocalIntakeObjectUrl (url: string): void {
  URL.revokeObjectURL(url)
}

export function createDialogProjectMediaLocalIntakeApi (input: {
  createId: () => string
  localIntakeRows: I_ref<I_faProjectMediaLocalIntakeRow[]>
  revokeObjectUrl: (url: string) => void
  selectedPanel: I_ref<T_faProjectMediaPanel>
}): {
    acceptLocalMediaFiles: (sources: readonly I_faProjectMediaLocalIntakeSource[]) => void
    watchLocalIntake: (
      watch: (source: () => unknown, effect: () => void) => void,
      dialogModel: I_ref<boolean>
    ) => void
  } {
  const localIntakeRows = input.localIntakeRows
  const revokeObjectUrl = input.revokeObjectUrl
  const selectedPanel = input.selectedPanel
  let previousRows = localIntakeRows.value

  function acceptLocalMediaFiles (
    sources: readonly I_faProjectMediaLocalIntakeSource[]
  ): void {
    const incoming = createFaProjectMediaLocalIntakeRows(sources, input.createId)
    if (incoming.length === 0) {
      return
    }
    localIntakeRows.value = prependFaProjectMediaLocalIntakeRows(localIntakeRows.value, incoming)
    selectedPanel.value = FA_DIALOG_PROJECT_MEDIA_ADD_LOCAL_PANEL
  }

  function revokeRemovedRows (): void {
    const removed = listRemovedFaProjectMediaLocalIntakeRows(previousRows, localIntakeRows.value)
    releaseFaProjectMediaLocalIntakeObjectUrls(removed, revokeObjectUrl)
    previousRows = localIntakeRows.value
  }

  function releaseLocalIntakeRows (): void {
    releaseFaProjectMediaLocalIntakeObjectUrls(localIntakeRows.value, revokeObjectUrl)
    localIntakeRows.value = []
  }

  function watchLocalIntake (
    watch: (source: () => unknown, effect: () => void) => void,
    dialogModel: I_ref<boolean>
  ): void {
    watch(() => localIntakeRows.value, revokeRemovedRows)
    watch(() => dialogModel.value, () => {
      if (dialogModel.value) {
        return
      }
      releaseLocalIntakeRows()
    })
  }

  return {
    acceptLocalMediaFiles,
    watchLocalIntake
  }
}
