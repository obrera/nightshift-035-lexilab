export type DictionaryPhonetic = {
  text?: string
  audio?: string
}

export type DictionaryDefinition = {
  definition: string
  example?: string
  synonyms?: string[]
}

export type DictionaryMeaning = {
  partOfSpeech: string
  definitions: DictionaryDefinition[]
}

export type DictionaryEntry = {
  word: string
  phonetic?: string
  phonetics?: DictionaryPhonetic[]
  meanings: DictionaryMeaning[]
}

export type RelatedWord = {
  word: string
  score?: number
}

export type SavedCard = {
  id: string
  word: string
  meaning: string
  note: string
  createdAt: string
}

export type QuizQuestion = {
  prompt: SavedCard
  options: SavedCard[]
}
