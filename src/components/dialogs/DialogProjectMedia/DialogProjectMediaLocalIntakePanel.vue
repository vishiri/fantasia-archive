<template>
  <div class="dialogProjectMedia__localIntake">
    <div class="dialogProjectMedia__localIntakeToolbar">
      <q-btn
        class="dialogProjectMedia__localIntakeAddMore"
        color="primary-bright"
        data-test-locator="dialogProjectMedia-localIntake-addMore"
        icon="mdi-plus"
        :label="$t('dialogs.projectMedia.localIntakeAddMoreButton')"
        no-wrap
        outline
        @click="emit('addMore')"
      />
    </div>
    <div
      class="dialogProjectMedia__localIntakeList"
      data-test-locator="dialogProjectMedia-localIntake-list"
    >
      <template
        v-for="(row, rowIndex) in rows"
        :key="row.id"
      >
        <div
          v-if="rowIndex > 0"
          class="dialogProjectMedia__localIntakeDivider fa-painted-divider--horizontal"
          data-test-locator="dialogProjectMedia-localIntake-divider"
        />
        <div
          class="dialogProjectMedia__localIntakeRow"
          :data-test-locator="`dialogProjectMedia-localIntake-row-${row.id}`"
        >
          <DialogProjectMediaLocalIntakeThumb
            class="dialogProjectMedia__localIntakeThumb"
            :file-name="row.fileName"
            :object-url="row.objectUrl"
            :row-id="row.id"
            :unsupported-tooltip="$t('dialogs.projectMedia.localIntakeUnsupportedTypeTooltip')"
            :warning-tooltip="$t('dialogs.projectMedia.massEditPreviewInvalidTooltip')"
          />
          <q-input
            class="dialogProjectMedia__localIntakeName"
            color="primary-bright"
            dark
            :data-test-locator="`dialogProjectMedia-localIntake-name-${row.id}`"
            dense
            filled
            hide-bottom-space
            :label="$t('dialogs.projectMedia.massEditColumnTitle')"
            :model-value="row.displayName"
            @update:model-value="onDisplayNameInput(row, $event)"
          />
          <q-input
            class="dialogProjectMedia__localIntakeFileType"
            color="primary-bright"
            dark
            :data-test-locator="`dialogProjectMedia-localIntake-fileType-${row.id}`"
            dense
            filled
            hide-bottom-space
            :label="$t('dialogs.projectMedia.localIntakeFileType')"
            :model-value="fileType(row.fileName)"
            readonly
          />
          <DialogProjectMediaMassEditTypeField
            class="dialogProjectMedia__localIntakeSubtype"
            dense
            field-locator="internalType"
            :help-keys="faProjectMediaInternalTypeHelpKeys"
            :label="$t('dialogs.projectMedia.massEditColumnInternalType')"
            locator-prefix="dialogProjectMedia-localIntake"
            :model-value="internalTypeModel(row)"
            :options="internalTypeOptions"
            :row-id="row.id"
            select-menu-class="faSelectInput__menu dialogProjectMedia__selectMenu"
            show-help
            @update:model-value="onInternalTypeInput(row, $event)"
          />
          <q-btn
            :aria-label="$t('dialogs.projectMedia.localIntakeRemoveAria')"
            class="dialogProjectMedia__localIntakeRemove"
            color="secondary"
            :data-test-locator="`dialogProjectMedia-localIntake-remove-${row.id}`"
            icon="mdi-close"
            outline
            @click="onRemove(row)"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { I_faProjectMediaLocalIntakeRow } from 'app/types/I_faProjectMediaDomain'
import { useI18n } from 'vue-i18n'

import DialogProjectMediaLocalIntakeThumb from './DialogProjectMediaLocalIntakeThumb.vue'
import DialogProjectMediaMassEditTypeField from './DialogProjectMediaMassEditTypeField.vue'
import {
  buildFaProjectMediaMassEditSelectOptionLists,
  faProjectMediaInternalTypeHelpKeys,
  patchFaProjectMediaLocalIntakeRow,
  readFaProjectMediaLocalIntakeDisplayName,
  splitFaProjectMediaLocalIntakeFileName,
  readFaSelectInputObjectId,
  removeFaProjectMediaLocalIntakeRow,
  selectFaProjectMediaMassEditOptionById
} from './scripts/dialogProjectMedia_manager'

defineOptions({
  name: 'DialogProjectMediaLocalIntakePanel'
})

const rows = defineModel<I_faProjectMediaLocalIntakeRow[]>('rows', { required: true })

const emit = defineEmits<{
  addMore: []
}>()

const { t } = useI18n()
const internalTypeOptions = buildFaProjectMediaMassEditSelectOptionLists(t).internalTypeOptions

function fileType (fileName: string): string {
  return splitFaProjectMediaLocalIntakeFileName(fileName).fileType
}

function internalTypeModel (row: I_faProjectMediaLocalIntakeRow) {
  return selectFaProjectMediaMassEditOptionById(internalTypeOptions, row.internalType)
}

function onDisplayNameInput (
  row: I_faProjectMediaLocalIntakeRow,
  value: string | number | null
): void {
  const displayName = readFaProjectMediaLocalIntakeDisplayName(value)
  rows.value = patchFaProjectMediaLocalIntakeRow(rows.value, row.id, { displayName })
}

function onInternalTypeInput (
  row: I_faProjectMediaLocalIntakeRow,
  value: unknown
): void {
  const internalType = readFaSelectInputObjectId(value)
  if (internalType === null) {
    return
  }
  rows.value = patchFaProjectMediaLocalIntakeRow(rows.value, row.id, { internalType })
}

function onRemove (row: I_faProjectMediaLocalIntakeRow): void {
  rows.value = removeFaProjectMediaLocalIntakeRow(rows.value, row.id)
}
</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.localIntake.scoped.scss"></style>
