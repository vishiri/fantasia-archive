<template>
  <DialogProjectMediaMassEditPreviewThumb
    :alt="fileName"
    locator-prefix="dialogProjectMedia-localIntake-preview"
    :pending="pending"
    :probe-src="objectUrl"
    :row-id="rowId"
    :show-audio="showAudio"
    :show-image="showImage"
    :show-type-icon="showTypeIcon"
    :show-video="showVideo"
    :show-warning="showWarning"
    thumb-size="localIntake"
    :type-icon-name="typeIconName"
    :type-icon-tooltip="typeIconTooltip"
    :warning-tooltip="warningTooltip"
    @error="onError"
    @load="onLoad"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import DialogProjectMediaMassEditPreviewThumb from './DialogProjectMediaMassEditPreviewThumb.vue'
import {
  resolveFaProjectMediaLocalIntakePreviewKind,
  resolveFaProjectMediaMassEditPreviewTypeIconName
} from './scripts/dialogProjectMedia_manager'

defineOptions({
  name: 'DialogProjectMediaLocalIntakeThumb'
})

const props = defineProps<{
  fileName: string
  objectUrl: string
  rowId: string
  unsupportedTooltip: string
  warningTooltip: string
}>()

const emit = defineEmits<{
  error: []
  load: []
}>()

const loaded = ref(false)
const failed = ref(false)

const unsupportedFileIconName = 'insert_drive_file'
const kind = computed(() => {
  return resolveFaProjectMediaLocalIntakePreviewKind(props.fileName)
})
const isUnsupported = computed(() => kind.value === 'unsupported')
const hasUrl = computed(() => props.objectUrl.length > 0)
const showImage = computed(() => {
  return kind.value === 'image' && hasUrl.value && !failed.value
})
const pending = computed(() => showImage.value && !loaded.value)
const showTypeIcon = computed(() => {
  if (isUnsupported.value && hasUrl.value) {
    return true
  }
  const isMediaGlyph = kind.value === 'audio' || kind.value === 'video'
  return isMediaGlyph && loaded.value && !failed.value && hasUrl.value
})
const showWarning = computed(() => {
  if (isUnsupported.value && hasUrl.value) {
    return false
  }
  return !hasUrl.value || failed.value
})
const showAudio = computed(() => {
  return kind.value === 'audio' && hasUrl.value && !failed.value
})
const showVideo = computed(() => {
  return kind.value === 'video' && hasUrl.value && !failed.value
})
const typeIconName = computed(() => {
  const previewKind = kind.value
  if (previewKind === 'unsupported') {
    return unsupportedFileIconName
  }
  if (previewKind === 'image') {
    return ''
  }
  return resolveFaProjectMediaMassEditPreviewTypeIconName(previewKind)
})
const typeIconTooltip = computed(() => {
  if (!isUnsupported.value || !hasUrl.value) {
    return ''
  }
  return props.unsupportedTooltip
})

function resetProbe (): void {
  loaded.value = false
  failed.value = false
}

function onLoad (): void {
  loaded.value = true
  failed.value = false
  emit('load')
}

function onError (): void {
  loaded.value = false
  failed.value = true
  emit('error')
}

watch(() => [props.fileName, props.objectUrl], resetProbe)
</script>
