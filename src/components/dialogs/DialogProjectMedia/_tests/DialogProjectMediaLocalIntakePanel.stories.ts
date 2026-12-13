import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'

import type { I_faProjectMediaLocalIntakeRow } from 'app/types/I_faProjectMediaDomain'

import DialogProjectMediaLocalIntakePanel from '../DialogProjectMediaLocalIntakePanel.vue'

const sampleRows: I_faProjectMediaLocalIntakeRow[] = [
  {
    displayName: 'shot',
    fileName: 'shot.png',
    id: '550e8400-e29b-41d4-a716-446655440011',
    internalType: 'linked_in_project',
    objectUrl: ''
  },
  {
    displayName: 'clip',
    fileName: 'clip.mp4',
    id: '550e8400-e29b-41d4-a716-446655440012',
    internalType: 'embedded',
    objectUrl: ''
  }
]

const meta = {
  component: DialogProjectMediaLocalIntakePanel,
  parameters: {
    docs: {
      description: {
        component:
          'Project Media local processing list: Add More, file name, local type, and remove. Processing is not wired.'
      }
    },
    layout: 'padded'
  },
  tags: ['autodocs', 'skip-visual'],
  title: 'Components/dialogs/DialogProjectMediaLocalIntakePanel'
} satisfies Meta<typeof DialogProjectMediaLocalIntakePanel>

export default meta

export const Empty: StoryObj<typeof meta> = {
  render: () => ({
    components: { DialogProjectMediaLocalIntakePanel },
    setup () {
      const rows = ref<I_faProjectMediaLocalIntakeRow[]>([])
      return { rows }
    },
    template: '<DialogProjectMediaLocalIntakePanel v-model:rows="rows" />'
  })
}

export const WithFiles: StoryObj<typeof meta> = {
  render: () => ({
    components: { DialogProjectMediaLocalIntakePanel },
    setup () {
      const rows = ref<I_faProjectMediaLocalIntakeRow[]>(sampleRows.map((row) => {
        return { ...row }
      }))
      return { rows }
    },
    template: '<DialogProjectMediaLocalIntakePanel v-model:rows="rows" />'
  })
}
