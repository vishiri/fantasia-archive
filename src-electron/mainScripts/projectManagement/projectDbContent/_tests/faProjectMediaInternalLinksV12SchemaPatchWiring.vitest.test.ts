import { expect, test } from 'vitest'

import { applyFaProjectMediaInternalLinksV12SchemaPatch } from '../faProjectMediaInternalLinksV12SchemaPatchWiring'

test('Test that applyFaProjectMediaInternalLinksV12SchemaPatch splits a legacy internal_link', () => {
  const execCalls: string[] = []
  const db = {
    exec: (sql: string) => {
      execCalls.push(sql)
    },
    pragma: () => {
      return [
        { name: 'internal_link' },
        { name: 'internal_type' },
        { name: 'external_embed' }
      ]
    }
  }

  applyFaProjectMediaInternalLinksV12SchemaPatch(db)
  expect(execCalls).toHaveLength(1)
  expect(execCalls[0]).toContain('internal_link_in_project')
  expect(execCalls[0]).toContain('internal_link_outside_project')
  expect(execCalls[0]).toContain("= 'linked_in_project'")
  expect(execCalls[0]).toContain("= 'linked_outside'")
  expect(execCalls[0]).not.toContain('internal_link TEXT')
})

test('Test that applyFaProjectMediaInternalLinksV12SchemaPatch keeps existing split columns', () => {
  const execCalls: string[] = []
  const db = {
    exec: (sql: string) => {
      execCalls.push(sql)
    },
    pragma: () => {
      return [
        { name: 'internal_link' },
        { name: 'internal_link_in_project' },
        { name: 'internal_link_outside_project' }
      ]
    }
  }

  applyFaProjectMediaInternalLinksV12SchemaPatch(db)
  expect(execCalls).toHaveLength(1)
  expect(execCalls[0]).toContain('internal_link_in_project,\n  internal_link_outside_project')
  expect(execCalls[0]).not.toContain("= 'linked_in_project'")
})

test('Test that applyFaProjectMediaInternalLinksV12SchemaPatch skips v12 media tables', () => {
  const execCalls: string[] = []
  const db = {
    exec: (sql: string) => {
      execCalls.push(sql)
    },
    pragma: () => {
      return [
        { name: 'internal_link_in_project' },
        { name: 'internal_link_outside_project' }
      ]
    }
  }

  applyFaProjectMediaInternalLinksV12SchemaPatch(db)
  expect(execCalls).toHaveLength(0)
})

test('Test that applyFaProjectMediaInternalLinksV12SchemaPatch uses empty sources when links are missing', () => {
  const execCalls: string[] = []
  const db = {
    exec: (sql: string) => {
      execCalls.push(sql)
    },
    pragma: () => {
      return [{ name: 'display_name' }]
    }
  }

  applyFaProjectMediaInternalLinksV12SchemaPatch(db)
  expect(execCalls).toHaveLength(1)
  expect(execCalls[0]).toContain("'',\n  '',")
})
