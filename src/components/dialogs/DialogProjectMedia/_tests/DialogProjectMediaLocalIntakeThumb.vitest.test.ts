import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'

import DialogProjectMediaLocalIntakeThumb from '../DialogProjectMediaLocalIntakeThumb.vue'
import DialogProjectMediaMassEditPreviewThumb from '../DialogProjectMediaMassEditPreviewThumb.vue'

const thumbGlobal = {
  stubs: {
    DialogProjectMediaMassEditPreviewThumb: {
      name: 'DialogProjectMediaMassEditPreviewThumb',
      props: [
        'showImage',
        'showAudio',
        'showVideo',
        'showTypeIcon',
        'showWarning',
        'pending',
        'typeIconName',
        'typeIconTooltip'
      ],
      emits: ['load', 'error'],
      template: `
        <div>
          <button type="button" data-test-locator="thumb-load" @click="$emit('load')" />
          <button type="button" data-test-locator="thumb-error" @click="$emit('error')" />
        </div>
      `
    }
  }
}

function previewProps (w: ReturnType<typeof mount>) {
  return w.getComponent(DialogProjectMediaMassEditPreviewThumb).props()
}

/**
 * DialogProjectMediaLocalIntakeThumb
 * Kind comes from the file name. Load and error flip the preview flags.
 */
test('Test that DialogProjectMediaLocalIntakeThumb follows the file name kind', async () => {
  const w = mount(DialogProjectMediaLocalIntakeThumb, {
    global: thumbGlobal,
    props: {
      fileName: 'shot.png',
      objectUrl: 'blob:shot',
      rowId: 'row-shot',
      unsupportedTooltip: 'unsupported',
      warningTooltip: 'missing'
    }
  })
  expect(previewProps(w).showImage).toBe(true)
  expect(previewProps(w).pending).toBe(true)
  expect(previewProps(w).showWarning).toBe(false)
  await w.get('[data-test-locator="thumb-load"]').trigger('click')
  expect(previewProps(w).pending).toBe(false)
  expect(w.emitted('load')).toHaveLength(1)
  await w.get('[data-test-locator="thumb-error"]').trigger('click')
  expect(previewProps(w).showWarning).toBe(true)
  expect(previewProps(w).showImage).toBe(false)
  expect(w.emitted('error')).toHaveLength(1)
  await w.setProps({
    fileName: 'clip.mp4',
    objectUrl: 'blob:clip'
  })
  expect(previewProps(w).showVideo).toBe(true)
  expect(previewProps(w).showImage).toBe(false)
  expect(previewProps(w).showWarning).toBe(false)
  await w.get('[data-test-locator="thumb-load"]').trigger('click')
  expect(previewProps(w).showTypeIcon).toBe(true)
  await w.setProps({
    fileName: 'song.mp3',
    objectUrl: 'blob:song'
  })
  expect(previewProps(w).showAudio).toBe(true)
  expect(previewProps(w).showVideo).toBe(false)
  await w.setProps({ objectUrl: '' })
  expect(previewProps(w).showWarning).toBe(true)
  expect(previewProps(w).showAudio).toBe(false)
  await w.setProps({
    fileName: 'Spooky Autumn in Brno.docx',
    objectUrl: 'blob:doc'
  })
  expect(previewProps(w).showWarning).toBe(false)
  expect(previewProps(w).showImage).toBe(false)
  expect(previewProps(w).showTypeIcon).toBe(true)
  expect(previewProps(w).typeIconName).toBe('insert_drive_file')
  expect(previewProps(w).typeIconTooltip).toBe('unsupported')
  await w.setProps({ objectUrl: '' })
  expect(previewProps(w).showWarning).toBe(true)
  expect(previewProps(w).showTypeIcon).toBe(false)
  expect(previewProps(w).typeIconTooltip).toBe('')
  w.unmount()
})
