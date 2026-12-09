<template>
  <div class="dialogProjectMedia__listPanel">
    <div class="dialogProjectMedia__listHeader">
      <q-btn
        class="dialogProjectMedia__listAddNew"
        color="primary-bright"
        data-test-locator="dialogProjectMedia-listAddNew"
        icon="mdi-plus"
        :label="$t('dialogs.projectMedia.listAddNewButton')"
        no-wrap
        outline
        @click="emit('addNew')"
      />
      <div class="dialogProjectMedia__listHeaderFilters">
        <FaSelectInput
          v-model="typeSelection"
          class="dialogProjectMedia__listFilter"
          dark
          dense
          filled
          :label="$t('dialogs.projectMedia.massEditColumnType')"
          mode="otherType"
          multiple
          :options="typeOptions"
          popup-content-class="faSelectInput__menu dialogProjectMedia__selectMenu"
          test-locator="dialogProjectMedia-listFilterType"
        />
        <FaSelectInput
          v-model="subtypeSelection"
          class="dialogProjectMedia__listFilter"
          dark
          dense
          filled
          :label="$t('dialogs.projectMedia.listFilterSubtype')"
          mode="otherType"
          multiple
          :options="subtypeOptions"
          popup-content-class="faSelectInput__menu dialogProjectMedia__selectMenu"
          test-locator="dialogProjectMedia-listFilterSubtype"
        />
        <FaSelectInput
          v-model="kindSelection"
          class="dialogProjectMedia__listFilter"
          dark
          dense
          filled
          :label="$t('dialogs.projectMedia.listFilterMediaType')"
          mode="otherType"
          multiple
          :options="kindOptions"
          popup-content-class="faSelectInput__menu dialogProjectMedia__selectMenu"
          test-locator="dialogProjectMedia-listFilterKind"
        />
        <div class="dialogProjectMedia__searchWrapper">
          <q-input
            v-model="searchQuery"
            dense
            dark
            class="dialogProjectMedia__searchInput"
            data-test-locator="dialogProjectMedia-search"
            :placeholder="$t('dialogs.projectMedia.searchPlaceholder')"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
      </div>
    </div>
    <div class="dialogProjectMedia__listScroll hasScrollbar">
      <DialogProjectMediaListGrid
        :items="filteredItems"
        @select-item="emit('selectItem', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { I_faProjectMedia } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import FaSelectInput from 'app/src/components/elements/FaSelectInput/FaSelectInput.vue'
import {
  buildFaProjectMediaListFilterKindOptions,
  buildFaProjectMediaMassEditSelectOptionLists,
  filterFaProjectMediaListItems,
  prefixFaProjectMediaListFilterSubtypeOptions
} from 'app/src/scripts/faProjectMedia/faProjectMedia_manager'
import DialogProjectMediaListGrid from './DialogProjectMediaListGrid.vue'

defineOptions({
  name: 'DialogProjectMediaListPanel'
})

const props = withDefaults(defineProps<{
  items?: I_faProjectMedia[]
}>(), {
  items: () => []
})

const emit = defineEmits<{
  addNew: []
  selectItem: [item: I_faProjectMedia]
}>()

const searchQuery = defineModel<string>('searchQuery', { required: true })

const { t } = useI18n()

const typeSelection = ref<I_faSelectInputObjectItem[]>([])
const subtypeSelection = ref<I_faSelectInputObjectItem[]>([])
const kindSelection = ref<I_faSelectInputObjectItem[]>([])

const selectOptionLists = computed(() => {
  return buildFaProjectMediaMassEditSelectOptionLists(t)
})

const typeOptions = computed(() => {
  return selectOptionLists.value.typeOptions
})

const subtypeOptions = computed(() => {
  const lists = selectOptionLists.value
  const localLabel = t('dialogs.projectMedia.massEditTypeInternal')
  const onlineLabel = t('dialogs.projectMedia.massEditTypeExternal')
  const localOptions = prefixFaProjectMediaListFilterSubtypeOptions(
    localLabel,
    lists.internalTypeOptions
  )
  const onlineOptions = prefixFaProjectMediaListFilterSubtypeOptions(
    onlineLabel,
    lists.externalTypeOptions
  )
  return [...localOptions, ...onlineOptions]
})

const kindOptions = computed(() => {
  return buildFaProjectMediaListFilterKindOptions(t)
})

function readSelectedIds (selection: I_faSelectInputObjectItem[]): string[] {
  return selection.map((item) => item.id)
}

const filteredItems = computed(() => {
  const selectedTypes = readSelectedIds(typeSelection.value)
  const selectedSubtypes = readSelectedIds(subtypeSelection.value)
  const selectedKinds = readSelectedIds(kindSelection.value)
  return filterFaProjectMediaListItems(
    props.items,
    selectedTypes,
    selectedSubtypes,
    selectedKinds
  )
})
</script>

<style lang="scss" scoped src="./styles/DialogProjectMedia.listPanel.scoped.scss"></style>
