import type { RelatedWord } from '../types'
import { Panel } from './Panel'
import { StatusView } from './StatusView'

type RelatedWordsPanelProps = {
  word: string
  associations: RelatedWord[]
  synonyms: RelatedWord[]
  loading: boolean
  error: string | null
  onSelect: (word: string) => void
}

const WordChipList = ({
  items,
  onSelect,
}: {
  items: RelatedWord[]
  onSelect: (word: string) => void
}) => {
  if (items.length === 0) {
    return <p className="text-sm text-slate-400">No related words available for this query.</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.word}
          onClick={() => onSelect(item.word)}
          className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:border-cyan-300/50 hover:bg-cyan-300/10"
        >
          {item.word}
        </button>
      ))}
    </div>
  )
}

export const RelatedWordsPanel = ({
  word,
  associations,
  synonyms,
  loading,
  error,
  onSelect,
}: RelatedWordsPanelProps) => {
  return (
    <Panel
      title="Synonym & Association Panel"
      subtitle="Datamuse-powered pivots for discovery and adjacent vocabulary"
      actions={<p className="text-sm text-slate-400">Active word: <span className="text-white">{word || 'None'}</span></p>}
    >
      {loading ? (
        <StatusView
          title="Loading related words"
          detail="Fetching semantic associations and synonyms."
        />
      ) : null}

      {!loading && error ? (
        <StatusView title="Related word lookup failed" detail={error} tone="error" />
      ) : null}

      {!loading && !error && !word ? (
        <StatusView
          title="Awaiting a word"
          detail="Search for a word to populate synonyms and conceptual neighbors."
        />
      ) : null}

      {!loading && !error && word ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-300/80">Synonyms</p>
            <div className="mt-4">
              <WordChipList items={synonyms} onSelect={onSelect} />
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-amber-300/80">Associations</p>
            <div className="mt-4">
              <WordChipList items={associations} onSelect={onSelect} />
            </div>
          </div>
        </div>
      ) : null}
    </Panel>
  )
}
