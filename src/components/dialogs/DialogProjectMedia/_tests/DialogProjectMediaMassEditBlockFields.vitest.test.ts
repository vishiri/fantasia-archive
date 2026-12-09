import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'

import type { I_faProjectMediaMassEditRow } from 'app/types/I_faProjectMediaDomain'
import type { I_faSelectInputObjectItem } from 'app/types/I_faSelectInput'

import DialogProjectMediaMassEditBlockFields from '../DialogProjectMediaMassEditBlockFields.vue'

const sampleRow: I_faProjectMediaMassEditRow = {
  id: 'row-1',
  displayName: 'bar',
  type: 'external',
  internalType: 'linked_outside',
  externalType: 'linked',
  externalLink: 'https://cdn.example.com/foo/bar.png',
  externalEmbed: '',
  internalLinkInProject: '',
  internalLinkOutsideProject: '',
  internalEmbed: null,
  createdAtMs: 0,
  updatedAtMs: 0,
  isNew: true
}

const typeOptions: I_faSelectInputObjectItem[] = [
  {
    id: 'internal',
    name: 'Internal'
  },
  {
    id: 'external',
    name: 'External'
  }
]

const internalTypeOptions: I_faSelectInputObjectItem[] = [
  {
    id: 'embedded',
    name: 'Embedded'
  }
]

const externalTypeOptions: I_faSelectInputObjectItem[] = [
  {
    id: 'linked',
    name: 'Linked'
  },
  {
    id: 'embed',
    icon: 'fa-solid fa-file-code',
    name: 'Embed'
  }
]

const fieldsGlobal = {
  mocks: { $t: (k: string) => k },
  stubs: {
    FaHelpTooltipIcon: {
      template: '<span class="faHelpTooltipIcon" v-bind="$attrs"><slot /></span>'
    },
    FaSelectInput: {
      name: 'FaSelectInput',
      props: ['dense', 'testLocator', 'label'],
      template: '<button type="button" :data-test-locator="testLocator">{{ label }}</button>'
    },
    QBtn: {
      props: {
        label: {
          default: '',
          type: String
        }
      },
      template: '<button type="button" v-bind="$attrs">{{ label }}</button>'
    },
    QTooltip: { template: '<div class="q-tooltip-stub"><slot /></div>' },
    QInput: {
      name: 'QInput',
      props: {
        dense: {
          default: true,
          type: Boolean
        },
        modelValue: {
          default: '',
          type: String
        }
      },
      emits: ['update:modelValue'],
      template: '<input v-bind="$attrs" :value="modelValue" />'
    }
  }
} as const

function mountFields (row: I_faProjectMediaMassEditRow) {
  return mount(DialogProjectMediaMassEditBlockFields, {
    global: fieldsGlobal,
    props: {
      externalTypeOptions,
      internalTypeOptions,
      row,
      typeOptions
    }
  })
}

/**
 * DialogProjectMediaMassEditBlockFields
 * Linked external rows keep External link; Embed rows swap in the embed body.
 */
test('Test that DialogProjectMediaMassEditBlockFields shows one local add link per local type', () => {
  const outside = mountFields({
    ...sampleRow,
    type: 'internal',
    internalType: 'linked_outside',
    externalType: ''
  })
  const outsideButton = outside.get('[data-test-locator="dialogProjectMedia-massEdit-localAddMedium-row-1"]')
  expect(outsideButton.text()).toBe('dialogs.projectMedia.massEditAddLocalOutsideProjectMedium')
  expect(outsideButton.attributes('icon')).toBe('mdi-plus')
  outside.unmount()

  const inside = mountFields({
    ...sampleRow,
    type: 'internal',
    internalType: 'linked_in_project',
    externalType: ''
  })
  expect(inside.get('[data-test-locator="dialogProjectMedia-massEdit-localAddMedium-row-1"]').text()).toBe(
    'dialogs.projectMedia.massEditAddLocalInProjectMedium'
  )
  inside.unmount()

  const embedded = mountFields({
    ...sampleRow,
    type: 'internal',
    internalType: 'embedded',
    externalType: ''
  })
  expect(embedded.get('[data-test-locator="dialogProjectMedia-massEdit-localAddMedium-row-1"]').text()).toBe(
    'dialogs.projectMedia.massEditAddLocalEmbedMedium'
  )
  expect(
    embedded.find('[data-test-locator="dialogProjectMedia-massEdit-internalLinkInProject-row-1"]').exists()
  ).toBe(false)
  embedded.unmount()

  const online = mountFields({ ...sampleRow })
  expect(online.find('[data-test-locator="dialogProjectMedia-massEdit-localAddMedium-row-1"]').exists()).toBe(
    false
  )
  online.unmount()
})

test('Test that DialogProjectMediaMassEditBlockFields swaps link for embed body', () => {
  const linked = mountFields({ ...sampleRow })
  expect(
    linked.find('[data-test-locator="dialogProjectMedia-massEdit-externalLink-row-1"]').exists()
  ).toBe(true)
  expect(
    linked.find('[data-test-locator="dialogProjectMedia-massEdit-externalEmbed-row-1"]').exists()
  ).toBe(false)
  linked.unmount()

  const embed = mountFields({
    ...sampleRow,
    externalType: 'embed',
    externalEmbed: '<iframe></iframe>'
  })
  expect(
    embed.find('[data-test-locator="dialogProjectMedia-massEdit-externalEmbed-row-1"]').exists()
  ).toBe(true)
  expect(
    embed.find('[data-test-locator="dialogProjectMedia-massEdit-externalLink-row-1"]').exists()
  ).toBe(false)
  embed.unmount()
})

/**
 * DialogProjectMediaMassEditBlockFields
 * locatorPrefix and stackTypeRow change locators and the type-row class.
 */
test('Test that DialogProjectMediaMassEditBlockFields honors locatorPrefix and stack', () => {
  const stacked = mount(DialogProjectMediaMassEditBlockFields, {
    global: fieldsGlobal,
    props: {
      externalTypeOptions,
      internalTypeOptions,
      locatorPrefix: 'dialogProjectMedia-singleEdit',
      row: { ...sampleRow },
      stackTypeRow: true,
      typeOptions
    }
  })
  expect(
    stacked.find('[data-test-locator="dialogProjectMedia-singleEdit-title-row-1"]').exists()
  ).toBe(true)
  expect(
    stacked.find('[data-test-locator="dialogProjectMedia-massEdit-title-row-1"]').exists()
  ).toBe(false)
  expect(stacked.find('.dialogProjectMediaMassEditBlockFields__typeRow--stack').exists()).toBe(
    true
  )
  const typeHelp = stacked.get('[data-test-locator="dialogProjectMedia-singleEdit-typeHelp-row-1"]')
  expect(typeHelp.attributes('data-test-tooltip-text')).toBe(
    'dialogs.projectMedia.singleEditTypeHelpLocal dialogs.projectMedia.singleEditTypeHelpOnline'
  )
  const typeHelpTooltip = typeHelp.get('.q-tooltip-stub')
  expect(typeHelpTooltip.attributes('anchor')).toBe('bottom right')
  expect(typeHelpTooltip.attributes('self')).toBe('top right')
  expect(
    stacked.get('[data-test-locator="dialogProjectMedia-singleEdit-externalTypeHelp-row-1"]')
      .attributes('data-test-tooltip-text')
  ).toContain('dialogs.projectMedia.singleEditExternalTypeHelpLinked')
  expect(
    stacked.find('[data-test-locator="dialogProjectMedia-singleEdit-internalTypeHelp-row-1"]').exists()
  ).toBe(false)
  stacked.unmount()

  const massEdit = mountFields({ ...sampleRow })
  expect(
    massEdit.find('[data-test-locator="dialogProjectMedia-massEdit-typeHelp-row-1"]').exists()
  ).toBe(false)
  massEdit.unmount()
})

/**
 * DialogProjectMediaMassEditBlockFields
 * Dense is on by default and can be turned off.
 */
test('Test that DialogProjectMediaMassEditBlockFields dense defaults on and can be off', () => {
  const denseOn = mountFields({ ...sampleRow })
  expect(denseOn.getComponent({ name: 'QInput' }).props('dense')).toBe(true)
  expect(denseOn.getComponent({ name: 'FaSelectInput' }).props('dense')).toBe(true)
  denseOn.unmount()

  const denseOff = mount(DialogProjectMediaMassEditBlockFields, {
    global: fieldsGlobal,
    props: {
      dense: false,
      externalTypeOptions,
      internalTypeOptions,
      row: { ...sampleRow },
      typeOptions
    }
  })
  expect(denseOff.getComponent({ name: 'QInput' }).props('dense')).toBe(false)
  expect(denseOff.getComponent({ name: 'FaSelectInput' }).props('dense')).toBe(false)
  denseOff.unmount()
})

/**
 * DialogProjectMediaMassEditBlockFields
 * Type, local type, and online type patches replace the row.
 */
test('Test that DialogProjectMediaMassEditBlockFields patches type selects and text fields', async () => {
  const external = mountFields({ ...sampleRow })
  const externalFields = external.findAllComponents({ name: 'DialogProjectMediaMassEditTypeField' })
  await externalFields[0]?.vm.$emit('update:modelValue', {
    id: 'internal',
    name: 'Local'
  })
  await externalFields[1]?.vm.$emit('update:modelValue', {
    id: 'embed',
    name: 'Embed'
  })
  const externalInputs = external.findAllComponents({ name: 'QInput' })
  await externalInputs[0]?.vm.$emit('update:modelValue', 'renamed')
  await externalInputs[1]?.vm.$emit('update:modelValue', 'https://cdn.example.com/next.png')
  expect(external.emitted('update:row')?.length).toBeGreaterThan(0)
  external.unmount()

  const internal = mountFields({
    ...sampleRow,
    externalType: '',
    type: 'internal'
  })
  const internalFields = internal.findAllComponents({ name: 'DialogProjectMediaMassEditTypeField' })
  await internalFields[1]?.vm.$emit('update:modelValue', {
    id: 'linked_in_project',
    name: 'Inside'
  })
  const internalInputs = internal.findAllComponents({ name: 'QInput' })
  for (const input of internalInputs) {
    await input.vm.$emit('update:modelValue', 'linked-path')
  }
  expect(internal.emitted('update:row')?.length).toBeGreaterThan(0)
  internal.unmount()

  const outside = mountFields({
    ...sampleRow,
    externalType: '',
    internalType: 'linked_outside',
    type: 'internal'
  })
  for (const input of outside.findAllComponents({ name: 'QInput' })) {
    await input.vm.$emit('update:modelValue', 'outside-path')
  }
  outside.unmount()

  const embed = mountFields({
    ...sampleRow,
    externalEmbed: '<iframe></iframe>',
    externalType: 'embed'
  })
  for (const input of embed.findAllComponents({ name: 'QInput' })) {
    await input.vm.$emit('update:modelValue', '<iframe src="next"></iframe>')
  }
  embed.unmount()
})
