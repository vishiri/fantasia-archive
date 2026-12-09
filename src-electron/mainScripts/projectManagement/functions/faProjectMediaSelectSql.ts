/** SELECT list for full media rows (unaliased). */
export const FA_PROJECT_MEDIA_SELECT_SQL =
  'id, display_name, type, internal_type, external_type, external_link, ' +
  'external_embed, internal_link_in_project, internal_link_outside_project, ' +
  'internal_embed, created_at_ms, updated_at_ms'

/** SELECT list for full media rows aliased as m (document_media joins). */
export const FA_PROJECT_MEDIA_SELECT_SQL_ALIASED_M =
  'm.id, m.display_name, m.type, m.internal_type, m.external_type, m.external_link, ' +
  'm.external_embed, m.internal_link_in_project, m.internal_link_outside_project, ' +
  'm.internal_embed, m.created_at_ms, m.updated_at_ms'
