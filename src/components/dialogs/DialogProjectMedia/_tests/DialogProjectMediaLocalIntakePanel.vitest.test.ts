import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'

vi.mock('vue-i18n', () => {
  return {
    useI18n: () => {
      return {
        t: (key: string) => key
      }
    }
  }
})

import type { I_faProjectMediaLocalIntakeRow } from 'app/types/I_faProjectMediaDomain'

import DialogProjectMediaLocalIntakePanel from '../DialogProjectMediaLocalIntakePanel.vue'

const shot: I_faProjectMediaLocalIntakeRow = {
  displayName: 'shot.png',
  fileName: 'shot.png',
  id: 'row-shot',
  internalType: 'linked_in_project',
  objectUrl: 'blob:shot'
}

const panelGlobal = {
  mocks: { $t: (key: string) => key },
  stubs: {
    DialogProjectMediaLocalIntakeThumb: {
      template: '<div data-test-locator="dialogProjectMedia-localIntake-thumb" />'
    },
    FaHelpTooltipIcon: {
      template: '<span class="faHelpTooltipIcon" v-bind="$attrs"><slot /></span>'
    },
    FaSelectInput: {
      props: {
        modelValue: {
          default: null,
          type: Object
        }
      },
      emits: ['update:modelValue'],
      template: `
        <div>
          <span data-test-locator="dialogProjectMedia-localIntake-subtype-value">
            {{ modelValue && modelValue.id }}
          </span>
          <button
            type="button"
            data-test-locator="dialogProjectMedia-localIntake-subtype-set"
            @click="$emit('update:modelValue', { id: 'linked_outside' })"
          />
          <button
            type="button"
            data-test-locator="dialogProjectMedia-localIntake-subtype-clear"
            @click="$emit('update:modelValue', null)"
          />
        </div>
      `
    },
    QTooltip: { template: '<div class="q-tooltip-stub"><slot /></div>' },
    QBtn: {
      props: {
        label: {
          default: '',
          type: String
        }
      },
      template: '<button type="button" v-bind="$attrs">{{ label }}<slot /></button>'
    },
    QInput: {
      props: {
        modelValue: {
          default: '',
          type: String
        }
      },
      emits: ['update:modelValue'],
      template: `
        <input
          v-bind="$attrs"
          :value="modelValue"
          @input="$emit('update:modelValue', $event.target.value)"
        />
      `
    }
  }
}

/**
 * DialogProjectMediaLocalIntakePanel
 * Add More, name, subtype, and remove stay on the session row.
 */
function latestRows (w: ReturnType<typeof mount>): I_faProjectMediaLocalIntakeRow[] {
  const updates = w.emitted('update:rows')
  const last = updates?.at(-1)?.[0]
  return last as I_faProjectMediaLocalIntakeRow[]
}

test('Test that DialogProjectMediaLocalIntakePanel edits and removes a local file row', async () => {
  const w = mount(DialogProjectMediaLocalIntakePanel, {
    global: panelGlobal,
    props: {
      rows: [{ ...shot }]
    }
  })
  const removeButton = w.get('[data-test-locator="dialogProjectMedia-localIntake-remove-row-shot"]')
  expect(removeButton.attributes('color')).toBe('secondary')
  expect(removeButton.attributes('outline')).toBe('')
  expect(w.findAll('[data-test-locator="dialogProjectMedia-localIntake-divider"]')).toHaveLength(0)
  const localTypeHelp = w.get(
    '[data-test-locator="dialogProjectMedia-localIntake-internalTypeHelp-row-shot"]'
  )
  expect(localTypeHelp.attributes('data-test-tooltip-text')).toBe([
    'dialogs.projectMedia.singleEditInternalTypeHelpEmbedded',
    'dialogs.projectMedia.singleEditInternalTypeHelpLinkedInProject',
    'dialogs.projectMedia.singleEditInternalTypeHelpLinkedOutside'
  ].join(' '))
  const localTypeHelpTooltip = localTypeHelp.get('.q-tooltip-stub')
  expect(localTypeHelpTooltip.attributes('anchor')).toBe('bottom right')
  expect(localTypeHelpTooltip.attributes('self')).toBe('top right')
  expect(w.get('[data-test-locator="dialogProjectMedia-localIntake-subtype-value"]').text())
    .toBe('linked_in_project')
  const title = w.get('[data-test-locator="dialogProjectMedia-localIntake-name-row-shot"]')
  const fileType = w.get('[data-test-locator="dialogProjectMedia-localIntake-fileType-row-shot"]')
  expect((title.element as HTMLInputElement).value).toBe('shot.png')
  expect((fileType.element as HTMLInputElement).value).toBe('.png')
  expect(fileType.attributes('readonly')).toBe('')
  await w.get('[data-test-locator="dialogProjectMedia-localIntake-addMore"]').trigger('click')
  expect(w.emitted('addMore')).toHaveLength(1)
  await title.setValue('Gate.png')
  const renamed = latestRows(w)
  expect(renamed[0]?.displayName).toBe('Gate.png')
  expect(renamed[0]?.internalType).toBe('linked_in_project')
  await w.setProps({ rows: renamed })
  const updateCount = w.emitted('update:rows')?.length
  await w.get('[data-test-locator="dialogProjectMedia-localIntake-subtype-clear"]').trigger('click')
  expect(w.emitted('update:rows')?.length).toBe(updateCount)
  await w.get('[data-test-locator="dialogProjectMedia-localIntake-subtype-set"]').trigger('click')
  const typed = latestRows(w)
  expect(typed[0]?.internalType).toBe('linked_outside')
  await w.setProps({ rows: typed })
  await w.get('[data-test-locator="dialogProjectMedia-localIntake-remove-row-shot"]').trigger('click')
  expect(latestRows(w)).toEqual([])
  w.unmount()
})

/**
 * DialogProjectMediaLocalIntakePanel
 * The divider sits between rows, so the last row has no line under it.
 */
test('Test that DialogProjectMediaLocalIntakePanel draws a divider only between rows', () => {
  const second: I_faProjectMediaLocalIntakeRow = {
    ...shot,
    fileName: 'notes.docx',
    id: 'row-notes'
  }
  const w = mount(DialogProjectMediaLocalIntakePanel, {
    global: panelGlobal,
    props: {
      rows: [{ ...shot }, second]
    }
  })
  expect(w.findAll('[data-test-locator="dialogProjectMedia-localIntake-divider"]')).toHaveLength(1)
  w.unmount()
})
