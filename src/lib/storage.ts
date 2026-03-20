import type { SavedCard } from '../types'

export const STORAGE_KEY = 'lexilab.cards.v1'

const isSavedCard = (value: unknown): value is SavedCard => {
  if (!value || typeof value !== 'object') {
    return false
  }

  const card = value as Record<string, unknown>
  return (
    typeof card.id === 'string' &&
    typeof card.word === 'string' &&
    typeof card.meaning === 'string' &&
    typeof card.note === 'string' &&
    typeof card.createdAt === 'string'
  )
}

export const loadCards = (): SavedCard[] => {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isSavedCard)
  } catch {
    return []
  }
}

export const saveCards = (cards: SavedCard[]) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
}

export const parseImportedCards = (raw: string): SavedCard[] => {
  const parsed = JSON.parse(raw) as unknown

  if (!Array.isArray(parsed)) {
    throw new Error('Import file must contain an array of cards.')
  }

  const cards = parsed.filter(isSavedCard)
  if (cards.length !== parsed.length) {
    throw new Error('One or more cards are missing required fields.')
  }

  return cards
}
