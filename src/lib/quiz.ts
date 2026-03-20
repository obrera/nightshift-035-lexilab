import type { QuizQuestion, SavedCard } from '../types'

const shuffle = <T,>(items: T[]) => {
  const next = [...items]

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[next[index], next[swapIndex]] = [next[swapIndex], next[index]]
  }

  return next
}

export const createQuizQuestion = (cards: SavedCard[]): QuizQuestion | null => {
  if (cards.length < 4) {
    return null
  }

  const prompt = cards[Math.floor(Math.random() * cards.length)]
  const distractors = shuffle(cards.filter((card) => card.id !== prompt.id)).slice(0, 3)
  const options = shuffle([prompt, ...distractors])

  return { prompt, options }
}
