<template>
  <div class="dialogProjectMediaMassEditBlockFields">
    <q-input
      v-model="displayName"
      class="dialogProjectMediaMassEditBlockFields__cellInput"
      color="primary-bright"
      dark
      :dense="fieldDense"
      filled
      hide-bottom-space
      :label="$t('dialogs.projectMedia.massEditColumnTitle')"
      :data-test-locator="`${locatorPrefix}-title-${row.id}`"
    />

    <div
      class="dialogProjectMediaMassEditBlockFields__typeRow"
      :class="{
        'dialogProjectMediaMassEditBlockFields__typeRow--stack': stackTypeRow
      }"
    >
      <DialogProjectMediaMassEditTypeField
        :dense="fieldDense"
        field-locator="type"
        :help-keys="faProjectMediaTypeHelpKeys"
        :label="$t('dialogs.projectMedia.massEditColumnType')"
        :locator-prefix="locatorPrefix ?? 'dialogProjectMedia-massEdit'"
        :model-value="selectOptionById(typeOptions, row.type)"
        :options="typeOptions"
        :row-id="row.id"
        :select-menu-class="selectMenuClass"
        :show-help="stackTypeRow === true"
        @update:model-value="patchType"
      />
      <DialogProjectMediaMassEditTypeField
        v-if="isInternal"
        :dense="fieldDense"
        :disable="!fieldEnablement.internalType"
        field-locator="internalType"
        :help-keys="faProjectMediaInternalTypeHelpKeys"
        :label="$t('dialogs.projectMedia.massEditColumnInternalType')"
        :locator-prefix="locatorPrefix ?? 'dialogProjectMedia-massEdit'"
        :model-value="selectOptionById(internalTypeOptions, row.internalType)"
        :options="internalTypeOptions"
        :row-id="row.id"
        :select-menu-class="selectMenuClass"
        :show-help="stackTypeRow === true"
        @update:model-value="patchInternalType"
      />
      <DialogProjectMediaMassEditTypeField
        v-else
        :dense="fieldDense"
        :disable="!fieldEnablement.externalType"
        field-locator="externalType"
        :help-keys="faProjectMediaExternalTypeHelpKeys"
        :label="$t('dialogs.projectMedia.massEditColumnExternalType')"
        :locator-prefix="locatorPrefix ?? 'dialogProjectMedia-massEdit'"
        :model-value="selectOptionById(externalTypeOptions, row.externalType)"
        :options="externalTypeOptions"
        :row-id="row.id"
        :select-menu-class="selectMenuClass"
        :show-help="stackTypeRow === true"
        @update:model-value="patchExternalType"
      />
    </div>

    <q-input
      v-if="fieldEnablement.internalLinkInProject"
      v-model="internalLinkInProject"
      class="dialogProjectMediaMassEditBlockFields__cellInput"
      color="primary-bright"
      dark
      :dense="fieldDense"
      filled
      hide-bottom-space
      :label="$t('dialogs.projectMedia.massEditColumnInternalLinkInProject')"
      :data-test-locator="`${locatorPrefix}-internalLinkInProject-${row.id}`"
    />
    <q-input
      v-else-if="fieldEnablement.internalLinkOutsideProject"
      v-model="internalLinkOutsideProject"
      class="dialogProjectMediaMassEditBlockFields__cellInput"
      color="primary-bright"
      dark
      :dense="fieldDense"
      filled
      hide-bottom-space
      :label="$t('dialogs.projectMedia.massEditColumnInternalLinkOutsideProject')"
      :data-test-locator="`${locatorPrefix}-internalLinkOutsideProject-${row.id}`"
    />
    <q-input
      v-else-if="fieldEnablement.externalEmbed"
      v-model="externalEmbed"
      class="dialogProjectMediaMassEditBlockFields__cellInput dialogProjectMediaMassEditBlockFields__embedBody"
      color="primary-bright"
      dark
      :dense="fieldDense"
      filled
      hide-bottom-space
      :label="$t('dialogs.projectMedia.massEditColumnExternalEmbedBody')"
      :rows="4"
      :data-test-locator="`${locatorPrefix}-externalEmbed-${row.id}`"
      type="textarea"
    />
    <q-input
      v-else-if="!isInternal"
      v-model="externalLink"
      class="dialogProjectMediaMassEditBlockFields__cellInput"
      color="primary-bright"
      dark
      :dense="fieldDense"
      :disable="!fieldEnablement.externalLink"
      filled
      hide-bottom-space
      :label="$t('dialogs.projectMedia.massEditColumnExternalLink')"
      :data-test-locator="`${locatorPrefix}-externalLink-${row.id}`"
    />
    <q-btn
      v-if="localAddMediumLabelKey.length > 0"
      class="dialogProjectMediaMassEditBlockFields__localAddMedium"
      color="primary-bright"
      :data-test-locator="`${locatorPrefix}-localAddMedium-${row.id}`"
      icon="mdi-plus"
      :label="$t(localAddMediumLabelKey)"
      no-wrap
      outline
    />
  </div>
</template>

<script setup lang="ts">
import type { I_faProjectMediaMassEditRow } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'
import { computed } from 'vue'

import DialogProjectMediaMassEditTypeField from './DialogProjectMediaMassEditTypeField.vue'
import {
  applyFaProjectMediaMassEditExternalTypePatch,
  applyFaProjectMediaMassEditInternalTypePatch,
  applyFaProjectMediaMassEditTypePatch,
  faProjectMediaExternalTypeHelpKeys,
  faProjectMediaInternalTypeHelpKeys,
  faProjectMediaTypeHelpKeys,
  resolveFaProjectMediaLocalAddMediumLabelKey,
  resolveFaProjectMediaMassEditFieldEnablement,
  selectFaProjectMediaMassEditOptionById
} from 'app/src/scripts/faProjectMedia/faProjectMedia_manager'

defineOptions({
  name: 'DialogProjectMediaMassEditBlockFields'
})

const row = defineModel<I_faProjectMediaMassEditRow>('row', { required: true })

const props = withDefaults(defineProps<{
  dense?: boolean
  externalTypeOptions: I_faSelectInputObjectItem[]
  internalTypeOptions: I_faSelectInputObjectItem[]
  locatorPrefix?: string
  stackTypeRow?: boolean
  typeOptions: I_faSelectInputObjectItem[]
}>(), {
  dense: true,
  locatorPrefix: 'dialogProjectMedia-massEdit',
  stackTypeRow: false
})

const fieldDense = computed(() => {
  return props.dense ?? true
})

const selectMenuMatchControl = props.stackTypeRow
  ? ' faSelectInput__menu--matchControl'
  : ''

const selectMenuClass = `faSelectInput__menu dialogProjectMedia__selectMenu${selectMenuMatchControl}`

const selectOptionById = selectFaProjectMediaMassEditOptionById

const isInternal = computed(() => {
  return row.value.type === 'internal'
})

const fieldEnablement = computed(() => {
  return resolveFaProjectMediaMassEditFieldEnablement(row.value)
})

const localAddMediumLabelKey = computed(() => {
  return resolveFaProjectMediaLocalAddMediumLabelKey(row.value)
})

const displayName = computed({
  get (): string {
    return row.value.displayName
  },
  set (value: string): void {
    row.value = {
      ...row.value,
      displayName: value
    }
  }
})

const internalLinkInProject = computed({
  get (): string {
    return row.value.internalLinkInProject
  },
  set (value: string): void {
    row.value = {
      ...row.value,
      internalLinkInProject: value
    }
  }
})

const internalLinkOutsideProject = computed({
  get (): string {
    return row.value.internalLinkOutsideProject
  },
  set (value: string): void {
    row.value = {
      ...row.value,
      internalLinkOutsideProject: value
    }
  }
})

const externalEmbed = computed({
  get (): string {
    return row.value.externalEmbed
  },
  set (value: string): void {
    row.value = {
      ...row.value,
      externalEmbed: value
    }
  }
})

const externalLink = computed({
  get (): string {
    return row.value.externalLink
  },
  set (value: string): void {
    row.value = {
      ...row.value,
      externalLink: value
    }
  }
})

/**
 * Apply Type select and emit a replaced row object.
 */
function patchType (value: unknown): void {
  const next = { ...row.value }
  applyFaProjectMediaMassEditTypePatch(next, value)
  row.value = next
}

/**
 * Apply Internal Type select and emit a replaced row object.
 */
function patchInternalType (value: unknown): void {
  const next = { ...row.value }
  applyFaProjectMediaMassEditInternalTypePatch(next, value)
  row.value = next
}

/**
 * Apply External Type select and emit a replaced row object.
 */
function patchExternalType (value: unknown): void {
  const next = { ...row.value }
  applyFaProjectMediaMassEditExternalTypePatch(next, value)
  row.value = next
}
</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.massEditBlockFields.scoped.scss"></style>
