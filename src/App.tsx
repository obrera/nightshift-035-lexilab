import type { ChangeEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { BookOpenText, BrainCircuit, Download, Sparkles } from 'lucide-react'

import { ImportExportPanel } from './components/ImportExportPanel'
import { PracticeDeck } from './components/PracticeDeck'
import { RelatedWordsPanel } from './components/RelatedWordsPanel'
import { SearchBar } from './components/SearchBar'
import { WordExplorer } from './components/WordExplorer'
import { createQuizQuestion } from './lib/quiz'
import { loadCards, parseImportedCards, saveCards } from './lib/storage'
import type { DictionaryEntry, RelatedWord, SavedCard } from './types'

const DEFAULT_WORD = 'lexicon'

const sanitizeWord = (value: string) => value.trim().toLowerCase()

const dedupeRelatedWords = (items: RelatedWord[]) => {
  const seen = new Set<string>()

  return items.filter((item) => {
    const normalized = item.word.toLowerCase()
    if (seen.has(normalized)) {
      return false
    }
    seen.add(normalized)
    return true
  })
}

function App() {
  const [inputValue, setInputValue] = useState(DEFAULT_WORD)
  const [activeWord, setActiveWord] = useState(DEFAULT_WORD)
  const [entries, setEntries] = useState<DictionaryEntry[] | null>(null)
  const [wordLoading, setWordLoading] = useState(false)
  const [wordError, setWordError] = useState<string | null>(null)
  const [associations, setAssociations] = useState<RelatedWord[]>([])
  const [synonyms, setSynonyms] = useState<RelatedWord[]>([])
  const [relatedLoading, setRelatedLoading] = useState(false)
  const [relatedError, setRelatedError] = useState<string | null>(null)
  const [cards, setCards] = useState<SavedCard[]>(() => loadCards())
  const [selectedMeaning, setSelectedMeaning] = useState('')
  const [note, setNote] = useState('')
  const [importText, setImportText] = useState('')
  const [importStatus, setImportStatus] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [quiz, setQuiz] = useState(createQuizQuestion(cards))
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    saveCards(cards)
  }, [cards])

  useEffect(() => {
    const controller = new AbortController()
    const word = sanitizeWord(activeWord)

    if (!word) {
      return () => controller.abort()
    }

    const fetchWord = async () => {
      try {
        setWordLoading(true)
        setWordError(null)

        const response = await fetch(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error('The dictionary API did not return a matching entry.')
        }

        const payload = (await response.json()) as DictionaryEntry[]
        setEntries(payload)

        const firstDefinition =
          payload.flatMap((entry) =>
            entry.meanings.flatMap((meaning) =>
              meaning.definitions.map((definition) => definition.definition),
            ),
          )[0] ?? ''

        setSelectedMeaning(firstDefinition)
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        setEntries(null)
        setSelectedMeaning('')
        setWordError(
          error instanceof Error ? error.message : 'Unable to load dictionary data right now.',
        )
      } finally {
        setWordLoading(false)
      }
    }

    void fetchWord()

    return () => controller.abort()
  }, [activeWord])

  useEffect(() => {
    const controller = new AbortController()
    const word = sanitizeWord(activeWord)

    if (!word) {
      setAssociations([])
      setSynonyms([])
      return () => controller.abort()
    }

    const fetchRelated = async () => {
      try {
        setRelatedLoading(true)
        setRelatedError(null)

        const [associationsResponse, synonymsResponse] = await Promise.all([
          fetch(`https://api.datamuse.com/words?ml=${encodeURIComponent(word)}&max=20`, {
            signal: controller.signal,
          }),
          fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(word)}&max=20`, {
            signal: controller.signal,
          }),
        ])

        if (!associationsResponse.ok || !synonymsResponse.ok) {
          throw new Error('Datamuse did not return a valid related word response.')
        }

        const [associationsPayload, synonymsPayload] = (await Promise.all([
          associationsResponse.json(),
          synonymsResponse.json(),
        ])) as [RelatedWord[], RelatedWord[]]

        setAssociations(dedupeRelatedWords(associationsPayload))
        setSynonyms(dedupeRelatedWords(synonymsPayload))
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        setAssociations([])
        setSynonyms([])
        setRelatedError(
          error instanceof Error ? error.message : 'Unable to load related words right now.',
        )
      } finally {
        setRelatedLoading(false)
      }
    }

    void fetchRelated()

    return () => controller.abort()
  }, [activeWord])

  const cardsJson = useMemo(() => JSON.stringify(cards, null, 2), [cards])

  const handleSearch = (nextWord = inputValue) => {
    const word = sanitizeWord(nextWord)
    if (!word) {
      return
    }

    setInputValue(word)
    setActiveWord(word)
    setImportStatus(null)
    setImportError(null)
  }

  const handleSaveCard = () => {
    if (!entries || !selectedMeaning) {
      return
    }

    const cardWord = entries[0]?.word ?? activeWord
    const duplicate = cards.some(
      (card) =>
        card.word.toLowerCase() === cardWord.toLowerCase() &&
        card.meaning.toLowerCase() === selectedMeaning.toLowerCase(),
    )

    if (duplicate) {
      setImportError('That word and meaning pair is already in your deck.')
      setImportStatus(null)
      return
    }

    const nextCard: SavedCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      word: cardWord,
      meaning: selectedMeaning,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    }

    setCards((current) => [nextCard, ...current])
    setNote('')
    setImportError(null)
    setImportStatus(`Saved ${cardWord} to the practice deck.`)
  }

  const handleRemoveCard = (id: string) => {
    setCards((current) => current.filter((card) => card.id !== id))
  }

  const handleStartQuiz = () => {
    setQuiz(createQuizQuestion(cards))
    setSelectedOptionId(null)
    setFeedback(null)
  }

  const handleAnswer = (cardId: string) => {
    if (!quiz || selectedOptionId !== null) {
      return
    }

    const correct = cardId === quiz.prompt.id
    setSelectedOptionId(cardId)
    setScore((current) => current + (correct ? 1 : 0))
    setStreak((current) => (correct ? current + 1 : 0))
    setFeedback(
      correct
        ? `Correct. ${quiz.prompt.word} means “${quiz.prompt.meaning}”.`
        : `Incorrect. ${quiz.prompt.word} means “${quiz.prompt.meaning}”.`,
    )
  }

  const handleNextQuestion = () => {
    setQuiz(createQuizQuestion(cards))
    setSelectedOptionId(null)
    setFeedback(null)
  }

  const handleImport = () => {
    try {
      const incomingCards = parseImportedCards(importText)
      const mergedCards = [...cards]

      for (const card of incomingCards) {
        const duplicate = mergedCards.some(
          (existing) =>
            existing.word.toLowerCase() === card.word.toLowerCase() &&
            existing.meaning.toLowerCase() === card.meaning.toLowerCase(),
        )

        if (!duplicate) {
          mergedCards.unshift(card)
        }
      }

      setCards(mergedCards)
      setImportStatus(`Imported ${incomingCards.length} cards and merged unique entries.`)
      setImportError(null)
      setImportText('')
    } catch (error) {
      setImportStatus(null)
      setImportError(error instanceof Error ? error.message : 'Import failed.')
    }
  }

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    void file.text().then((text) => {
      setImportText(text)
      setImportStatus(null)
      setImportError(null)
    })
  }

  const handleExport = () => {
    const blob = new Blob([cardsJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'lexilab-cards.json'
    link.click()
    URL.revokeObjectURL(url)
    setImportStatus('Exported your practice deck as lexilab-cards.json.')
    setImportError(null)
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#164e63_0%,#020617_38%,#020617_100%)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[36px] border border-white/10 bg-slate-950/70 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-100">
                <Sparkles size={14} />
                LexiLab: Vocabulary Studio
              </div>
              <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-tight text-white sm:text-5xl">
                Explore, connect, and practice English vocabulary in one dark-mode studio.
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Dictionary lookup, related-word pivots, and a persistent quiz deck combine into
                a focused workflow for discovery and retention.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                  <BookOpenText className="text-cyan-300" size={20} />
                  <p className="mt-3 text-sm font-semibold text-white">Rich definitions</p>
                  <p className="mt-1 text-sm text-slate-400">Phonetics, audio, parts of speech, and examples.</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                  <BrainCircuit className="text-amber-300" size={20} />
                  <p className="mt-3 text-sm font-semibold text-white">Word pivots</p>
                  <p className="mt-1 text-sm text-slate-400">Clickable synonym and association chips.</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                  <Download className="text-emerald-300" size={20} />
                  <p className="mt-3 text-sm font-semibold text-white">Portable deck</p>
                  <p className="mt-1 text-sm text-slate-400">Quiz your saved words and back them up as JSON.</p>
                </div>
              </div>
            </div>

            <div className="flex items-end">
              <SearchBar
                value={inputValue}
                onChange={setInputValue}
                onSubmit={() => handleSearch()}
              />
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6">
          <WordExplorer
            entries={entries}
            loading={wordLoading}
            error={wordError}
            pendingWord={activeWord}
            selectedMeaning={selectedMeaning}
            note={note}
            onMeaningChange={setSelectedMeaning}
            onNoteChange={setNote}
            onSave={handleSaveCard}
          />

          <RelatedWordsPanel
            word={activeWord}
            associations={associations}
            synonyms={synonyms}
            loading={relatedLoading}
            error={relatedError}
            onSelect={(word) => handleSearch(word)}
          />

          <PracticeDeck
            cards={cards}
            quiz={quiz}
            selectedOptionId={selectedOptionId}
            score={score}
            streak={streak}
            feedback={feedback}
            onRemove={handleRemoveCard}
            onStartQuiz={handleStartQuiz}
            onAnswer={handleAnswer}
            onNext={handleNextQuestion}
          />

          <ImportExportPanel
            cardsJson={cardsJson}
            importText={importText}
            status={importStatus}
            error={importError}
            canExport={cards.length > 0}
            onImportTextChange={setImportText}
            onImportFile={handleImportFile}
            onImport={handleImport}
            onExport={handleExport}
          />
        </main>
      </div>
    </div>
  )
}

export default App
