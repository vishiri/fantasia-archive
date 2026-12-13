<template>
  <div
    class="dialogProjectMedia__addDropZone"
    :class="{ 'dialogProjectMedia__addDropZone--dragOver': isDragOver }"
    data-test-locator="dialogProjectMedia-addDropZone"
    @dragenter.prevent="onDragEnter"
    @dragleave.prevent="onDragLeave"
    @dragover.prevent
    @drop.prevent="onDrop"
  >
    <div
      class="row no-wrap dialogProjectMedia__addChoiceRow"
      data-test-locator="dialogProjectMedia-addChoiceRow"
    >
      <div class="dialogProjectMedia__addChoiceCol">
        <q-btn
          flat
          class="dialogProjectMedia__addChoiceBtn"
          color="primary-bright"
          data-test-locator="dialogProjectMedia-addOfflineMediaButton"
          :label="$t('dialogs.projectMedia.addOfflineMediaButton')"
          @click="onPickLocalFiles"
        />
      </div>
      <q-separator
        class="fa-separator-grey-lighter"
        inset
        vertical
        data-test-locator="dialogProjectMedia-addChoiceDivider"
      />
      <div class="dialogProjectMedia__addChoiceCol">
        <q-btn
          flat
          class="dialogProjectMedia__addChoiceBtn"
          color="primary-bright"
          data-test-locator="dialogProjectMedia-addOnlineMediaButton"
          :label="$t('dialogs.projectMedia.addOnlineMediaButton')"
          @click="emit('addOnlineMedia')"
        />
      </div>
    </div>
    <p
      class="dialogProjectMedia__addDropZoneHint dialogProjectMedia__addDropZoneHint--or fa-text-muted text-center"
      data-test-locator="dialogProjectMedia-addDropZoneHintOr"
    >
      {{ $t('dialogs.projectMedia.addMediaDropZoneOr') }}
    </p>
    <p
      class="dialogProjectMedia__addDropZoneHint dialogProjectMedia__addDropZoneHint--drag fa-text-muted text-center"
      data-test-locator="dialogProjectMedia-addDropZoneHintDrag"
    >
      {{ $t('dialogs.projectMedia.addMediaDropZoneDrag') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import type { I_faProjectMediaLocalIntakeSource } from 'app/types/I_faProjectMediaDomain'

import {
  createObjectUrlForLocalMediaFile,
  readFaProjectMediaLocalFileSources
} from './scripts/dialogProjectMedia_manager'

defineOptions({
  name: 'DialogProjectMediaAddDropZone'
})

const emit = defineEmits<{
  acceptLocalSources: [sources: I_faProjectMediaLocalIntakeSource[]]
  addOnlineMedia: []
  pickLocalFiles: []
}>()

const dragDepth = ref(0)
const isDragOver = computed(() => dragDepth.value > 0)

function emitSources (files: FileList | null): void {
  const sources = readFaProjectMediaLocalFileSources(files, createObjectUrlForLocalMediaFile)
  if (sources.length === 0) {
    return
  }
  emit('acceptLocalSources', sources)
}

function onDragEnter (): void {
  dragDepth.value += 1
}

function onDragLeave (): void {
  const nextDepth = dragDepth.value - 1
  dragDepth.value = nextDepth > 0 ? nextDepth : 0
}

function onPickLocalFiles (): void {
  emit('pickLocalFiles')
}

function onDrop (event: DragEvent): void {
  dragDepth.value = 0
  emitSources(event.dataTransfer?.files ?? null)
}

</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.addDropZone.scoped.scss"></style>
