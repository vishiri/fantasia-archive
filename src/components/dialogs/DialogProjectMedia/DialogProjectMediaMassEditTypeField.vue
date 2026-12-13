<template>
  <div class="dialogProjectMediaMassEditTypeField">
    <FaSelectInput
      class="dialogProjectMediaMassEditTypeField__select"
      :model-value="modelValue"
      :chip-removable="false"
      dark
      :dense="dense"
      :disable="disable === true"
      filled
      :label="label"
      mode="otherType"
      :options="options"
      :popup-content-class="selectMenuClass"
      selection-presentation="inline"
      :test-locator="`${locatorPrefix}-${fieldLocator}-${rowId}`"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <FaHelpTooltipIcon
      v-if="showHelp"
      class="dialogProjectMediaMassEditTypeField__help"
      :aria-label="helpKeys.map((helpKey) => $t(helpKey)).join(' ')"
      :data-test-locator="`${locatorPrefix}-${fieldLocator}Help-${rowId}`"
      :data-test-tooltip-text="helpKeys.map((helpKey) => $t(helpKey)).join(' ')"
    >
      <q-tooltip
        anchor="bottom right"
        self="top right"
      >
        <div
          v-for="(helpKey, helpIndex) in helpKeys"
          :key="helpKey"
          class="dialogProjectMediaMassEditTypeField__helpText"
          :class="{
            'dialogProjectMediaMassEditTypeField__helpLine': helpIndex > 0
          }"
        >
          {{ $t(helpKey) }}
        </div>
      </q-tooltip>
    </FaHelpTooltipIcon>
  </div>
</template>

<script setup lang="ts">
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'

import FaHelpTooltipIcon from 'app/src/components/elements/FaHelpTooltipIcon/FaHelpTooltipIcon.vue'
import FaSelectInput from 'app/src/components/elements/FaSelectInput/FaSelectInput.vue'

defineOptions({
  name: 'DialogProjectMediaMassEditTypeField'
})

withDefaults(defineProps<{
  dense: boolean
  disable?: boolean
  fieldLocator: string
  helpKeys: readonly string[]
  label: string
  locatorPrefix: string
  modelValue: I_faSelectInputObjectItem | null
  options: I_faSelectInputObjectItem[]
  rowId: string
  selectMenuClass: string
  showHelp: boolean
}>(), {
  disable: false
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()
</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.massEditTypeField.scoped.scss"></style>
