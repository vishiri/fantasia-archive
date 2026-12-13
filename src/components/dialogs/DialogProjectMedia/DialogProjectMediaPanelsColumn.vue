<template>
  <div class="dialogProjectMedia__tabPanelsHost q-pa-none">
    <input
      ref="localFileInputRef"
      class="dialogProjectMedia__localFileInput"
      data-test-locator="dialogProjectMedia-localFileInput"
      multiple
      type="file"
      @change="onLocalFileInputChange"
    >
    <q-tab-panels
      :model-value="props.selectedPanel"
      animated
      transition-prev="slide-right"
      transition-next="slide-left"
      class="dialogProjectMedia__tabPanelsRoot q-pa-none"
    >
      <q-tab-panel
        :name="listPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSlideTitle
          :label="$t('dialogs.projectMedia.titleList')"
          test-locator="dialogProjectMedia-title-mediaList"
        />
        <DialogProjectMediaListPanel
          v-model:search-query="searchQuery"
          :items="props.listMediaItems"
          @add-new="emit('addNew')"
          @select-item="emit('selectListItem', $event)"
        />
      </q-tab-panel>
      <q-tab-panel
        :name="addPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSlideTitle
          :label="$t('dialogs.projectMedia.titleAdd')"
          test-locator="dialogProjectMedia-title-mediaAdd"
        />
        <DialogProjectMediaAddDropZone
          @accept-local-sources="emit('acceptLocalSources', $event)"
          @add-online-media="emit('addOnlineMedia')"
          @pick-local-files="openLocalFilePicker"
        />
      </q-tab-panel>
      <q-tab-panel
        :name="addLocalPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSlideTitle
          :label="$t('dialogs.projectMedia.titleAddLocal')"
          test-locator="dialogProjectMedia-title-mediaAddLocal"
        />
        <DialogProjectMediaLocalIntakePanel
          v-model:rows="localIntakeRows"
          @add-more="openLocalFilePicker"
        />
      </q-tab-panel>
      <q-tab-panel
        :name="addOnlineUrlsPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSlideTitle
          :label="$t('dialogs.projectMedia.titleAddOnline')"
          test-locator="dialogProjectMedia-title-mediaAddOnlineUrls"
        />
        <!-- Media addition online URLs -->
        <div
          class="dialogProjectMedia__addOnlineUrls"
          data-test-locator="dialogProjectMedia-addOnlineUrls"
        >
          <div class="dialogProjectMedia__addOnlineUrlsStack">
            <h6
              class="dialogProjectMedia__addOnlineUrlsTitle text-center"
              data-test-locator="dialogProjectMedia-addOnlineUrlsTitle"
            >
              {{ $t('dialogs.projectMedia.addOnlineUrlsTitle') }}
            </h6>
            <q-input
              ref="onlineUrlsInputRef"
              v-model="onlineUrlsDraft"
              class="dialogProjectMedia__addOnlineUrlsInput"
              color="primary-bright"
              dark
              data-test-locator="dialogProjectMedia-addOnlineUrlsInput"
              filled
              hide-bottom-space
              outlined
              type="textarea"
            />
          </div>
        </div>
      </q-tab-panel>
      <q-tab-panel
        :name="singleEditPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSingleEditPanel
          v-model:row="singleEditRow"
          :is-save-disabled="props.isSingleEditSaveDisabled"
          @close="emit('singleEditClose')"
          @save="emit('singleEditSave')"
        />
      </q-tab-panel>
      <q-tab-panel
        :name="massEditPanelKey"
        class="dialogProjectMedia__tabPanel q-pa-none"
      >
        <DialogProjectMediaSlideTitle
          :label="$t('dialogs.projectMedia.titleMassEdit')"
          test-locator="dialogProjectMedia-title-mediaMassEdit"
        />
        <div class="dialogProjectMedia__panelScroll dialogProjectMedia__panelScroll--massEdit">
          <DialogProjectMediaMassEditList v-model="massEditRows" />
        </div>
      </q-tab-panel>
    </q-tab-panels>
  </div>
</template>

<script setup lang="ts">
import type {
  I_faProjectMedia,
  I_faProjectMediaLocalIntakeRow,
  I_faProjectMediaLocalIntakeSource,
  I_faProjectMediaMassEditRow,
  T_faProjectMediaPanel
} from 'app/types/I_faProjectMediaDomain'

import { nextTick, ref, watch } from 'vue'

import DialogProjectMediaAddDropZone from './DialogProjectMediaAddDropZone.vue'
import DialogProjectMediaListPanel from './DialogProjectMediaListPanel.vue'
import DialogProjectMediaLocalIntakePanel from './DialogProjectMediaLocalIntakePanel.vue'
import DialogProjectMediaMassEditList from './DialogProjectMediaMassEditList.vue'
import DialogProjectMediaSingleEditPanel from './DialogProjectMediaSingleEditPanel.vue'
import DialogProjectMediaSlideTitle from './DialogProjectMediaSlideTitle.vue'
import {
  createObjectUrlForLocalMediaFile,
  readFaProjectMediaLocalFileSources
} from './scripts/dialogProjectMedia_manager'

defineOptions({
  name: 'DialogProjectMediaPanelsColumn'
})

const props = withDefaults(defineProps<{
  isSingleEditSaveDisabled?: boolean
  listMediaItems?: I_faProjectMedia[]
  selectedPanel: T_faProjectMediaPanel
}>(), {
  isSingleEditSaveDisabled: true,
  listMediaItems: () => []
})

const emit = defineEmits<{
  acceptLocalSources: [sources: I_faProjectMediaLocalIntakeSource[]]
  addNew: []
  addOnlineMedia: []
  selectListItem: [item: I_faProjectMedia]
  singleEditClose: []
  singleEditSave: []
}>()

const searchQuery = defineModel<string>('searchQuery', { required: true })
const onlineUrlsDraft = defineModel<string>('onlineUrlsDraft', { default: '' })
const massEditRows = defineModel<I_faProjectMediaMassEditRow[]>('massEditRows', {
  default: () => []
})
const singleEditRow = defineModel<I_faProjectMediaMassEditRow | null>('singleEditRow', {
  default: null
})
const localIntakeRows = defineModel<I_faProjectMediaLocalIntakeRow[]>('localIntakeRows', {
  default: () => []
})

const listPanelKey: T_faProjectMediaPanel = 'mediaList'
const addPanelKey: T_faProjectMediaPanel = 'mediaAdd'
const addLocalPanelKey: T_faProjectMediaPanel = 'mediaAddLocal'
const addOnlineUrlsPanelKey: T_faProjectMediaPanel = 'mediaAddOnlineUrls'
const singleEditPanelKey: T_faProjectMediaPanel = 'mediaSingleEdit'
const massEditPanelKey: T_faProjectMediaPanel = 'mediaMassEdit'

const onlineUrlsInputRef = ref<{ focus: () => void } | null>(null)
const localFileInputRef = ref<HTMLInputElement | null>(null)

function emitLocalFileSources (files: FileList | null): void {
  const sources = readFaProjectMediaLocalFileSources(files, createObjectUrlForLocalMediaFile)
  if (sources.length === 0) {
    return
  }
  emit('acceptLocalSources', sources)
}

function onLocalFileInputChange (event: Event): void {
  const target = event.target as HTMLInputElement
  emitLocalFileSources(target.files)
  target.value = ''
}

function openLocalFilePicker (): void {
  const input = localFileInputRef.value
  if (input === null) {
    return
  }
  input.click()
}

function focusOnlineUrlsInput (): void {
  onlineUrlsInputRef.value?.focus()
}

function focusOnlineUrlsInputIfActivePanel (): void {
  if (props.selectedPanel !== addOnlineUrlsPanelKey) {
    return
  }
  void nextTick(focusOnlineUrlsInput)
}

watch(
  () => props.selectedPanel,
  focusOnlineUrlsInputIfActivePanel,
  { immediate: true }
)
</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.panelsColumn.scoped.scss"></style>
