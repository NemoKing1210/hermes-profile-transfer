export const UNASSIGNED_SECTION_KEY = 'section:unassigned'

function cleanText(value) {
  return String(value ?? '').trim()
}

/**
 * Group profile rows by their Hermes Bots section (`ui_meta.hermes-bots`).
 * Named sections sort alphabetically; unassigned profiles always come last.
 */
export function groupProfilesBySection(profiles = []) {
  const named = new Map()
  const unassigned = []

  for (const profile of profiles || []) {
    const sectionId = cleanText(profile?.sectionId)
    const sectionName = cleanText(profile?.sectionName)
    const id = sectionId || (sectionName ? `name:${sectionName}` : '')

    if (!id) {
      unassigned.push(profile)
      continue
    }

    let block = named.get(id)
    if (!block) {
      block = {
        id,
        key: `section:${id}`,
        name: sectionName || sectionId,
        items: [],
      }
      named.set(id, block)
    } else if (!block.name && sectionName) {
      block.name = sectionName
    }
    block.items.push(profile)
  }

  const blocks = Array.from(named.values()).sort((left, right) => left.name.localeCompare(right.name))
  if (unassigned.length) {
    blocks.push({
      id: null,
      key: UNASSIGNED_SECTION_KEY,
      name: '',
      items: unassigned,
    })
  }
  return blocks
}
