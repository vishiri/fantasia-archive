/** @vitest-environment jsdom */
import { mount } from '@vue/test-utils'
import { beforeEach, expect, test, vi } from 'vitest'

vi.mock('vue-i18n', () => {
  return {
    useI18n: () => {
      return {
        t: (key: string) => key
      }
    }
  }
})

import type { I_faProjectMedia } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'

import DialogProjectMediaListPanel from '../DialogProjectMediaListPanel.vue'

const listed: I_faProjectMedia = {
  createdAtMs: 0,
  displayName: 'saved',
  externalEmbed: '',
  externalLink: 'https://cdn.example.com/foo/bar.png',
  externalType: 'linked',
  id: 'saved',
  internalEmbed: null,
  internalLinkInProject: '',
  internalLinkOutsideProject: '',
  internalType: 'linked_outside',
  type: 'external',
  updatedAtMs: 0
}

const selectStub = {
  name: 'FaSelectInput',
  props: {
    modelValue: {
      default: () => [],
      type: Array
    }
  },
  emits: ['update:modelValue'],
  template: '<div class="fa-select-stub" />'
}

const gridStub = {
  name: 'DialogProjectMediaListGrid',
  props: {
    items: {
      default: () => [],
      type: Array
    }
  },
  emits: ['selectItem'],
  template: '<div data-test-locator="dialogProjectMedia-listGrid">{{ items.length }}</div>'
}

const listPanelGlobal = {
  mocks: {
    $t: (key: string) => key
  },
  stubs: {
    DialogProjectMediaListGrid: gridStub,
    FaSelectInput: selectStub,
    QBtn: {
      template: '<button type="button" v-bind="$attrs"><slot /></button>'
    },
    QIcon: { template: '<i />' },
    QInput: { template: '<input />' }
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

/**
 * DialogProjectMediaListPanel
 * Default items, filter selection, add, and thumb select.
 */
test('Test that DialogProjectMediaListPanel filters, adds, and selects', async () => {
  const onAddNew = vi.fn()
  const onSelectItem = vi.fn()
  const withoutItems = mount(DialogProjectMediaListPanel, {
    global: listPanelGlobal,
    props: {
      onAddNew,
      onSelectItem,
      searchQuery: ''
    }
  })
  expect(withoutItems.get('[data-test-locator="dialogProjectMedia-listGrid"]').text()).toBe('0')
  withoutItems.unmount()

  const w = mount(DialogProjectMediaListPanel, {
    global: listPanelGlobal,
    props: {
      items: [listed],
      onAddNew,
      onSelectItem,
      searchQuery: ''
    }
  })
  expect(w.get('[data-test-locator="dialogProjectMedia-listGrid"]').text()).toBe('1')

  const typePick: I_faSelectInputObjectItem[] = [{
    id: 'external',
    name: 'Online'
  }]
  const selects = w.findAllComponents({ name: 'FaSelectInput' })
  await selects[0]?.vm.$emit('update:modelValue', typePick)
  await selects[1]?.vm.$emit('update:modelValue', [{
    id: 'linked',
    name: 'Linked'
  }])
  await selects[2]?.vm.$emit('update:modelValue', [{
    id: 'image',
    name: 'Image'
  }])
  expect(w.get('[data-test-locator="dialogProjectMedia-listGrid"]').text()).toBe('1')

  await w.get('[data-test-locator="dialogProjectMedia-listAddNew"]').trigger('click')
  expect(onAddNew).toHaveBeenCalledTimes(1)

  await w.getComponent({ name: 'DialogProjectMediaListGrid' }).vm.$emit('selectItem', listed)
  expect(onSelectItem).toHaveBeenCalledWith(listed)
})
