import type { I_faProjectDbExec } from 'app/types/I_faProjectDbSchemaDdl'

import {
  FA_PROJECT_MEDIA_DEFAULT_TYPE,
  FA_PROJECT_MEDIA_EXTERNAL_EMBED_COLUMN,
  FA_PROJECT_MEDIA_EXTERNAL_LINK_COLUMN,
  FA_PROJECT_MEDIA_EXTERNAL_TYPE_CHECK_SQL,
  FA_PROJECT_MEDIA_EXTERNAL_TYPE_COLUMN,
  FA_PROJECT_MEDIA_INTERNAL_EMBED_COLUMN,
  FA_PROJECT_MEDIA_INTERNAL_LINK_COLUMN,
  FA_PROJECT_MEDIA_INTERNAL_LINK_IN_PROJECT_COLUMN,
  FA_PROJECT_MEDIA_INTERNAL_LINK_OUTSIDE_PROJECT_COLUMN,
  FA_PROJECT_MEDIA_INTERNAL_TYPE_CHECK_SQL,
  FA_PROJECT_MEDIA_INTERNAL_TYPE_COLUMN,
  FA_PROJECT_MEDIA_TYPE_COLUMN,
  FA_PROJECT_TABLE_MEDIA
} from '../functions/faProjectDbSchemaDdl'

const MEDIA_REBUILD_TABLE_NAME = `${FA_PROJECT_TABLE_MEDIA}__fa_v12`

type T_tableInfoRow = {
  name: string
}

function readFaProjectTableColumnNames (
  db: I_faProjectDbExec,
  tableName: string
): Set<string> {
  const rows = (db.pragma(`table_info(${tableName})`) as T_tableInfoRow[] | undefined) ?? []
  return new Set(rows.map((row) => row.name))
}

function readSplitLocalLinkSource (
  columnNames: Set<string>,
  splitColumn: string,
  internalTypeValue: string
): string {
  if (columnNames.has(splitColumn)) {
    return splitColumn
  }
  if (columnNames.has(FA_PROJECT_MEDIA_INTERNAL_LINK_COLUMN)) {
    return `CASE WHEN ${FA_PROJECT_MEDIA_INTERNAL_TYPE_COLUMN} = '${internalTypeValue}' ` +
      `THEN ${FA_PROJECT_MEDIA_INTERNAL_LINK_COLUMN} ELSE '' END`
  }
  return "''"
}

/**
 * Rebuilds media to v12: split internal_link into inside and outside project links.
 * A legacy link is copied only into the column that matches internal_type.
 */
export function rebuildFaProjectMediaTableForV12 (db: I_faProjectDbExec): void {
  const columnNames = readFaProjectTableColumnNames(db, FA_PROJECT_TABLE_MEDIA)
  const inProjectSource = readSplitLocalLinkSource(
    columnNames,
    FA_PROJECT_MEDIA_INTERNAL_LINK_IN_PROJECT_COLUMN,
    'linked_in_project'
  )
  const outsideSource = readSplitLocalLinkSource(
    columnNames,
    FA_PROJECT_MEDIA_INTERNAL_LINK_OUTSIDE_PROJECT_COLUMN,
    'linked_outside'
  )
  db.exec(`
PRAGMA foreign_keys=OFF;
DROP TABLE IF EXISTS ${MEDIA_REBUILD_TABLE_NAME};
CREATE TABLE ${MEDIA_REBUILD_TABLE_NAME} (
  id TEXT NOT NULL PRIMARY KEY,
  display_name TEXT NOT NULL CHECK (length(display_name) > 0),
  ${FA_PROJECT_MEDIA_TYPE_COLUMN} TEXT NOT NULL DEFAULT '${FA_PROJECT_MEDIA_DEFAULT_TYPE}'
  CHECK (${FA_PROJECT_MEDIA_TYPE_COLUMN} IN ('external', 'internal')),
  ${FA_PROJECT_MEDIA_INTERNAL_TYPE_COLUMN} TEXT NOT NULL DEFAULT ''
  CHECK ${FA_PROJECT_MEDIA_INTERNAL_TYPE_CHECK_SQL},
  ${FA_PROJECT_MEDIA_EXTERNAL_TYPE_COLUMN} TEXT NOT NULL DEFAULT ''
  CHECK ${FA_PROJECT_MEDIA_EXTERNAL_TYPE_CHECK_SQL},
  ${FA_PROJECT_MEDIA_EXTERNAL_LINK_COLUMN} TEXT NOT NULL DEFAULT '',
  ${FA_PROJECT_MEDIA_EXTERNAL_EMBED_COLUMN} TEXT NOT NULL DEFAULT '',
  ${FA_PROJECT_MEDIA_INTERNAL_LINK_IN_PROJECT_COLUMN} TEXT NOT NULL DEFAULT '',
  ${FA_PROJECT_MEDIA_INTERNAL_LINK_OUTSIDE_PROJECT_COLUMN} TEXT NOT NULL DEFAULT '',
  ${FA_PROJECT_MEDIA_INTERNAL_EMBED_COLUMN} BLOB,
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL
);
INSERT INTO ${MEDIA_REBUILD_TABLE_NAME} (
  id,
  display_name,
  ${FA_PROJECT_MEDIA_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_INTERNAL_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_LINK_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_EMBED_COLUMN},
  ${FA_PROJECT_MEDIA_INTERNAL_LINK_IN_PROJECT_COLUMN},
  ${FA_PROJECT_MEDIA_INTERNAL_LINK_OUTSIDE_PROJECT_COLUMN},
  ${FA_PROJECT_MEDIA_INTERNAL_EMBED_COLUMN},
  created_at_ms,
  updated_at_ms
)
SELECT
  id,
  display_name,
  ${FA_PROJECT_MEDIA_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_INTERNAL_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_TYPE_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_LINK_COLUMN},
  ${FA_PROJECT_MEDIA_EXTERNAL_EMBED_COLUMN},
  ${inProjectSource},
  ${outsideSource},
  ${FA_PROJECT_MEDIA_INTERNAL_EMBED_COLUMN},
  created_at_ms,
  updated_at_ms
FROM ${FA_PROJECT_TABLE_MEDIA};
DROP TABLE ${FA_PROJECT_TABLE_MEDIA};
ALTER TABLE ${MEDIA_REBUILD_TABLE_NAME} RENAME TO ${FA_PROJECT_TABLE_MEDIA};
PRAGMA foreign_keys=ON;
`)
}

function faProjectMediaTableNeedsV12Rebuild (columnNames: Set<string>): boolean {
  const hasInProject = columnNames.has(FA_PROJECT_MEDIA_INTERNAL_LINK_IN_PROJECT_COLUMN)
  const hasOutside = columnNames.has(FA_PROJECT_MEDIA_INTERNAL_LINK_OUTSIDE_PROJECT_COLUMN)
  const hasLegacy = columnNames.has(FA_PROJECT_MEDIA_INTERNAL_LINK_COLUMN)
  return !hasInProject || !hasOutside || hasLegacy
}

/**
 * Idempotent v12 patch: rebuilds media when split local-link columns are missing
 * or the legacy internal_link column remains.
 */
export function applyFaProjectMediaInternalLinksV12SchemaPatch (db: I_faProjectDbExec): void {
  const columnNames = readFaProjectTableColumnNames(db, FA_PROJECT_TABLE_MEDIA)
  if (!faProjectMediaTableNeedsV12Rebuild(columnNames)) {
    return
  }
  rebuildFaProjectMediaTableForV12(db)
}
