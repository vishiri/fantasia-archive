import type {
  I_bindDialogProjectMediaSessionChromeInput,
  I_createDialogProjectMediaDeps,
  I_dialogProjectMediaBound,
  I_dialogProjectMediaProps
} from 'app/types/I_createDialogProjectMedia'
import type { T_dialogName } from 'app/types/T_appDialogsAndDocuments'
import type {
  I_faProjectMedia,
  I_faProjectMediaLocalIntakeRow,
  I_faProjectMediaMassEditRow,
  T_faProjectMediaPanel
} from 'app/types/I_faProjectMediaDomain'

import { FA_DIALOG_PROJECT_MEDIA_ADD_LOCAL_PANEL } from 'app/src/scripts/faProjectMedia/functions/faProjectMediaPanel'
import { collectDialogProjectMediaBound } from './functions/collectDialogProjectMediaBound'
import {
  createDialogProjectMediaLocalIntakeApi,
  createFaProjectMediaLocalIntakeId,
  revokeFaProjectMediaLocalIntakeObjectUrl
} from './dialogProjectMediaLocalIntakeWiring'
import { bindFaProjectMediaSingleEditSlideEscape } from './functions/dialogProjectMediaSingleEditEscape'
import { wireDialogProjectMediaSingleEditPersistence } from './functions/dialogProjectMediaSingleEditNav'
import {
  blurDialogProjectMediaActiveElement,
  isDialogProjectMediaSingleEditSlideNavFieldActive
} from './functions/dialogProjectMediaSingleEditSlideArrowNav'

const addOnlineUrlsPanel: T_faProjectMediaPanel = 'mediaAddOnlineUrls'
const massEditPanel: T_faProjectMediaPanel = 'mediaMassEdit'

export function bindUseDialogProjectMedia (
  deps: I_createDialogProjectMediaDeps,
  props: I_dialogProjectMediaProps
): I_dialogProjectMediaBound {
  const dialogModel = deps.ref(false)
  deps.registerComponentDialogStackGuard(dialogModel)
  const documentName = deps.ref('')
  const searchQuery = deps.ref('')
  const selectedPanel = deps.ref(deps.normalizeFaProjectMediaPanel(undefined))
  const onlineUrlsDraft = deps.ref('')
  const massEditRows = deps.ref([] as I_faProjectMediaMassEditRow[])
  const listMediaItems = deps.ref([] as I_faProjectMedia[])
  const localIntakeRows = deps.ref([] as I_faProjectMediaLocalIntakeRow[])
  const localIntake = createDialogProjectMediaLocalIntakeApi({
    createId: createFaProjectMediaLocalIntakeId,
    localIntakeRows,
    revokeObjectUrl: revokeFaProjectMediaLocalIntakeObjectUrl,
    selectedPanel
  })
  localIntake.watchLocalIntake(deps.watch, dialogModel)
  const listLoadGeneration = { value: 0 }
  const isMassEditPanel = deps.computed(() => {
    return selectedPanel.value === massEditPanel
  })
  const isAddOnlineUrlsPanel = deps.computed(() => {
    return selectedPanel.value === addOnlineUrlsPanel
  })
  const isOnlineUrlsSubmitDisabled = deps.computed(() => {
    return !deps.hasFaProjectMediaOnlineUrlDraftContent(onlineUrlsDraft.value)
  })
  const isLocalIntakePanel = deps.computed(() => {
    return selectedPanel.value === FA_DIALOG_PROJECT_MEDIA_ADD_LOCAL_PANEL
  })
  const isProcessLocalMediaDisabled = deps.computed(() => {
    return localIntakeRows.value.length === 0
  })
  const singleEdit = deps.bindSingleEdit({
    applyListLoad: deps.applyListLoad,
    attachWindowKeydown: deps.attachWindowKeydown,
    bindSingleEditSave: deps.bindSingleEditSave,
    bindSlideEscape: bindFaProjectMediaSingleEditSlideEscape,
    blurActiveElement: () => {
      blurDialogProjectMediaActiveElement(document.activeElement)
    },
    computed: deps.computed,
    detachWindowKeydown: deps.detachWindowKeydown,
    dialogModel,
    isAddOnlineUrlsPanel,
    isDirtyFn: deps.isMassEditRowDirty,
    isMassEditPanel,
    isSlideFieldActive: isDialogProjectMediaSingleEditSlideNavFieldActive,
    listLoadGeneration,
    listMediaItems,
    loadListMedia: deps.loadListMedia,
    mapItemToRow: deps.mapMediaToMassEditRow,
    mapRowToUpsertItem: deps.mapRowToUpsertItem,
    onBeforeUnmount: deps.onBeforeUnmount,
    ref: deps.ref,
    runFaActionAwait: deps.runFaActionAwait,
    selectedPanel,
    watch: deps.watch,
    wirePersistence: wireDialogProjectMediaSingleEditPersistence
  })
  return bindDialogProjectMediaSessionChrome({
    deps,
    dialogModel,
    documentName,
    acceptLocalMediaFiles: localIntake.acceptLocalMediaFiles,
    isAddOnlineUrlsPanel,
    isLocalIntakePanel,
    isMassEditPanel,
    isOnlineUrlsSubmitDisabled,
    isProcessLocalMediaDisabled,
    listLoadGeneration,
    listMediaItems,
    localIntakeRows,
    massEditRows,
    onlineUrlsDraft,
    props,
    searchQuery,
    selectedPanel,
    singleEdit
  })
}

function bindDialogProjectMediaSessionChrome (
  input: I_bindDialogProjectMediaSessionChromeInput
): I_dialogProjectMediaBound {
  const isPersistent = input.deps.computed(() => {
    return input.deps.resolveFaProjectMediaDialogPersistent({
      localIntakeHasRows: input.localIntakeRows.value.length > 0,
      onlineUrlsDraft: input.onlineUrlsDraft.value,
      selectedPanel: input.selectedPanel.value,
      singleEditDirty: input.singleEdit.isSingleEditDirty.value
    })
  })
  const dialogTitleI18nKey = input.deps.computed(() => {
    return input.deps.resolveFaProjectMediaDialogTitleI18nKey(input.selectedPanel.value)
  })
  const { saveAndBackToList, saveAndClose } = input.deps.bindMassEditSave({
    dialogModel: input.dialogModel,
    mapRowsToUpsertItems: input.deps.mapRowsToUpsertItems,
    massEditRows: input.massEditRows,
    runFaActionAwait: input.deps.runFaActionAwait,
    selectedPanel: input.selectedPanel
  })
  const showAddOnlineUrlsPanel = bindShowAddOnlineUrlsPanel(input.selectedPanel)
  const submitOnlineUrls = bindSubmitOnlineUrls(input)
  const openDialog = bindOpenDialog(input)
  input.deps.attachWatches({
    dialogModel: input.dialogModel,
    getDirectInput: () => input.props.directInput,
    getRequestedPanel: input.deps.getRequestedPanel,
    isDialogProjectMediaDirectInput: input.deps.isDialogProjectMediaDirectInput,
    isDialogProjectMediaStoreTarget: input.deps.isDialogProjectMediaStoreTarget,
    listLoadGeneration: input.listLoadGeneration,
    listMediaItems: input.listMediaItems,
    loadListMedia: input.deps.loadListMedia,
    massEditRows: input.massEditRows,
    onlineUrlsDraft: input.onlineUrlsDraft,
    openDialog,
    resolveDialogComponentStore: input.deps.resolveDialogComponentStore,
    selectedPanel: input.selectedPanel,
    singleEditBaseline: input.singleEdit.singleEditBaseline,
    singleEditDraft: input.singleEdit.singleEditDraft,
    singleEditSlideOpen: input.singleEdit.isSingleEditSlideOpen,
    watch: input.deps.watch
  })
  input.deps.onMounted(() => {
    if (input.deps.isDialogProjectMediaDirectInput(input.props.directInput)) {
      openDialog(input.props.directInput as T_dialogName)
    }
  })
  return collectDialogProjectMediaBound({
    acceptLocalMediaFiles: input.acceptLocalMediaFiles,
    dialogModel: input.dialogModel,
    dialogTitleI18nKey,
    documentName: input.documentName,
    isAddOnlineUrlsPanel: input.isAddOnlineUrlsPanel,
    isLocalIntakePanel: input.isLocalIntakePanel,
    isMassEditPanel: input.isMassEditPanel,
    isOnlineUrlsSubmitDisabled: input.isOnlineUrlsSubmitDisabled,
    isPersistent,
    isProcessLocalMediaDisabled: input.isProcessLocalMediaDisabled,
    listMediaItems: input.listMediaItems,
    localIntakeRows: input.localIntakeRows,
    massEditRows: input.massEditRows,
    onlineUrlsDraft: input.onlineUrlsDraft,
    saveAndBackToList,
    saveAndClose,
    searchQuery: input.searchQuery,
    selectedPanel: input.selectedPanel,
    showAddOnlineUrlsPanel,
    singleEdit: input.singleEdit,
    submitOnlineUrls
  })
}

function bindShowAddOnlineUrlsPanel (
  selectedPanel: I_bindDialogProjectMediaSessionChromeInput['selectedPanel']
): () => void {
  function showAddOnlineUrlsPanel (): void {
    selectedPanel.value = addOnlineUrlsPanel
  }
  return showAddOnlineUrlsPanel
}

function bindSubmitOnlineUrls (
  input: I_bindDialogProjectMediaSessionChromeInput
): () => void {
  function submitOnlineUrls (): void {
    input.deps.submitOnlineUrlsIntake({
      createMassEditRowsFromOnlineUrlsDraft: input.deps.createMassEditRowsFromOnlineUrlsDraft,
      massEditRows: input.massEditRows,
      onlineUrlsDraft: input.onlineUrlsDraft,
      selectedPanel: input.selectedPanel
    })
  }
  return submitOnlineUrls
}

function bindOpenDialog (
  input: I_bindDialogProjectMediaSessionChromeInput
): (name: T_dialogName) => void {
  function resolveOpenPanel (): T_faProjectMediaPanel {
    if (input.props.initialPanel !== undefined) {
      return input.deps.normalizeFaProjectMediaPanel(input.props.initialPanel)
    }
    return input.deps.getRequestedPanel()
  }
  function openDialog (name: T_dialogName): void {
    input.documentName.value = name
    input.selectedPanel.value = resolveOpenPanel()
    input.dialogModel.value = true
  }
  return openDialog
}
