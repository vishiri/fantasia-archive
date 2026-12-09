import type { DeepReadonly } from 'vue'

import type { I_faActiveProject } from 'app/types/I_faActiveProjectDomain'
import type { I_faActionPayloadMap, T_faActionId } from 'app/types/I_faActionManagerDomain'
import type { T_faProjectMediaPanel } from 'app/types/I_faProjectMediaDomain'
import type { T_dialogName, T_documentName } from 'app/types/T_appDialogsAndDocuments'

/** Injected deps for createFaActionDefinitionHandlersDialogs (level-1 factory). */
export interface I_createFaActionDefinitionHandlersDialogsDeps {
  S_FaActiveProject: () => {
    activeProject: DeepReadonly<I_faActiveProject> | null
    createProjectFromUserInput: (
      projectName: string,
      wrapInProjectFolder?: boolean
    ) => Promise<'canceled' | 'created' | 'superseded'>
    hasActiveProject: boolean
    isProjectReplacementInFlight: () => boolean
    openProjectFromKnownPath: (filePath: string) => Promise<'canceled' | 'opened' | 'reused' | 'superseded'>
    readProjectContentEpoch: () => number
    openProjectFromUserDialog: () => Promise<'canceled' | 'opened' | 'reused' | 'superseded'>
  }
  S_FaRecentProjects: () => {
    refreshRecentProjects: () => Promise<void>
  }
  S_FaKeybinds: () => {
    refreshKeybinds: () => Promise<void>
  }
  S_FaAppNoteboard: () => {
    refreshNoteboard: () => Promise<boolean>
    setWindowOpen: (open: boolean) => void
    text: string
  }
  S_FaProjectNoteboard: () => {
    refreshProjectNoteboard: () => Promise<boolean>
    setWindowOpen: (open: boolean) => void
    text: string
  }
  S_FaProjectSidebar: () => {
    refreshProjectSidebar: () => Promise<boolean>
  }
  S_FaProjectStyling: () => {
    refreshProjectStyling: () => Promise<boolean>
  }
  S_FaProjectHierarchyTree: () => {
    refreshLayout: () => Promise<void>
    worlds: ReadonlyArray<{ placements: ReadonlyArray<unknown> }>
  }
  S_FaAppStyling: () => {
    refreshAppStyling: () => Promise<boolean>
  }
  S_FaUserSettings: () => {
    patchSettingsSilently: (updateObject: { hideHierarchyTree: boolean }) => Promise<void>
    refreshSettings: () => Promise<void>
    settings: {
      allowQuickPopupSameKeyClose: boolean
      hideHierarchyTree?: boolean | undefined
      preventFilledProjectNoteBoardPopup: boolean
    } | null
  }
  FaActionUserCanceledError: new () => Error
  buildFaActionPayloadPreview: (value: unknown) => string
  maybeAutoOpenFilledNoteboard: (input: {
    canOpen: boolean
    preventFilledPopup: boolean
    setWindowOpen: (open: boolean) => void
    text: string
  }) => void
  runFaAction: <TId extends T_faActionId>(id: TId, payload: I_faActionPayloadMap[TId]) => void
  openDialogComponent: (name: T_dialogName) => void
  openDialogMarkdownDocument: (name: T_documentName) => void
  hasAnyProjectMedia: () => Promise<boolean>
  setProjectMediaRequestedPanel: (panel: T_faProjectMediaPanel) => void
  setProjectSettingsInitialTab: (tab: string | null) => void
  tryDismissFaComponentDialogIfOpen: (name: T_dialogName) => boolean
  tryDismissFaMarkdownDocumentIfOpen: (name: T_documentName) => boolean
  canOpenFloatingWindowWhileNoModal: () => boolean
  notifyFaProjectAlreadyActiveWarning: () => void
  notifyFaProjectCreatedPositive: () => void
  notifyFaProjectLoadedPositive: () => void
  tipsTricksTriviaNotification: (force: boolean) => void
  checkForAppUpdates: (
    source: import('app/types/I_faAppUpdateCheck').T_faAppUpdateCheckSource
  ) => Promise<void>
  i18n: { global: { t: (key: string) => string } }
}
