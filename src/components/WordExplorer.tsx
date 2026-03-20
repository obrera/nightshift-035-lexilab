import { Volume2 } from 'lucide-react'

import type { DictionaryEntry } from '../types'
import { Panel } from './Panel'
import { StatusView } from './StatusView'

type WordExplorerProps = {
  entries: DictionaryEntry[] | null
  loading: boolean
  error: string | null
  pendingWord: string
  selectedMeaning: string
  note: string
  onMeaningChange: (value: string) => void
  onNoteChange: (value: string) => void
  onSave: () => void
}

const getMeaningOptions = (entries: DictionaryEntry[]) =>
  entries.flatMap((entry) =>
    entry.meanings.flatMap((meaning) =>
      meaning.definitions.map((definition) => ({
        key: `${meaning.partOfSpeech}:${definition.definition}`,
        label: `${meaning.partOfSpeech}: ${definition.definition}`,
        value: definition.definition,
      })),
    ),
  )

export const WordExplorer = ({
  entries,
  loading,
  error,
  pendingWord,
  selectedMeaning,
  note,
  onMeaningChange,
  onNoteChange,
  onSave,
}: WordExplorerProps) => {
  const options = entries ? getMeaningOptions(entries) : []

  return (
    <Panel
      title="Word Explorer"
      subtitle="Dictionary lookup with pronunciation, meanings, and examples"
    >
      {loading ? (
        <StatusView
          title={`Loading ${pendingWord}`}
          detail="Fetching dictionary entries and pronunciation details."
        />
      ) : null}

      {!loading && error ? <StatusView title="Lookup failed" detail={error} tone="error" /> : null}

      {!loading && !error && !entries ? (
        <StatusView
          title="No word loaded"
          detail="Start with a search to inspect definitions, phonetics, and example usage."
        />
      ) : null}

      {!loading && !error && entries ? (
        <div className="space-y-5">
          {entries.map((entry) => {
            const phoneticText =
              entry.phonetic ?? entry.phonetics?.find((item) => item.text)?.text ?? 'No phonetic text'
            const audioUrl = entry.phonetics?.find((item) => item.audio)?.audio

            return (
              <article key={`${entry.word}-${phoneticText}`} className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
                <div className="flex flex-col gap-3 border-b border-white/10 pb-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="font-serif text-3xl text-white">{entry.word}</h3>
                    <p className="mt-1 text-sm text-cyan-200">{phoneticText}</p>
                  </div>
                  {audioUrl ? (
                    <audio controls className="max-w-full md:w-72">
                      <source src={audioUrl} />
                      Your browser does not support audio playback.
                    </audio>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm text-slate-400">
                      <Volume2 size={16} />
                      No audio available
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_0.85fr]">
                  <div className="space-y-4">
                    {entry.meanings.map((meaning) => (
                      <section key={`${entry.word}-${meaning.partOfSpeech}`} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <p className="text-xs uppercase tracking-[0.22em] text-amber-300/80">
                          {meaning.partOfSpeech}
                        </p>
                        <ol className="mt-3 space-y-3">
                          {meaning.definitions.slice(0, 4).map((definition) => (
                            <li key={definition.definition} className="rounded-2xl bg-slate-950/60 p-3">
                              <p className="text-sm text-slate-100">{definition.definition}</p>
                              {definition.example ? (
                                <p className="mt-2 text-sm italic text-slate-400">
                                  “{definition.example}”
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ol>
                      </section>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/8 p-4">
                    <p className="text-sm font-semibold text-white">Save to practice deck</p>
                    <label className="mt-4 block text-sm text-slate-300">
                      Meaning
                      <select
                        value={selectedMeaning}
                        onChange={(event) => onMeaningChange(event.target.value)}
                        className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400/60"
                      >
                        {options.map((option) => (
                          <option key={option.key} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="mt-4 block text-sm text-slate-300">
                      Note
                      <textarea
                        value={note}
                        onChange={(event) => onNoteChange(event.target.value)}
                        rows={4}
                        placeholder="Add a memory hook, root clue, or usage reminder"
                        className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400/60"
                      />
                    </label>
                    <button
                      onClick={onSave}
                      disabled={!selectedMeaning}
                      className="mt-4 w-full rounded-2xl bg-amber-300 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Save card
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : null}
    </Panel>
  )
}
