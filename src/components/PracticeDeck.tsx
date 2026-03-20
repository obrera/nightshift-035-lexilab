import type { QuizQuestion, SavedCard } from '../types'
import { Panel } from './Panel'
import { StatusView } from './StatusView'

type PracticeDeckProps = {
  cards: SavedCard[]
  quiz: QuizQuestion | null
  selectedOptionId: string | null
  score: number
  streak: number
  feedback: string | null
  onRemove: (id: string) => void
  onStartQuiz: () => void
  onAnswer: (cardId: string) => void
  onNext: () => void
}

export const PracticeDeck = ({
  cards,
  quiz,
  selectedOptionId,
  score,
  streak,
  feedback,
  onRemove,
  onStartQuiz,
  onAnswer,
  onNext,
}: PracticeDeckProps) => {
  return (
    <Panel
      title="Practice Deck"
      subtitle="Persistent study cards with a multiple-choice quiz mode"
      actions={
        <div className="flex gap-2 text-sm">
          <span className="rounded-full border border-white/10 px-3 py-1 text-slate-300">
            Cards {cards.length}
          </span>
          <span className="rounded-full border border-cyan-300/30 px-3 py-1 text-cyan-200">
            Score {score}
          </span>
          <span className="rounded-full border border-amber-300/30 px-3 py-1 text-amber-200">
            Streak {streak}
          </span>
        </div>
      }
    >
      {cards.length === 0 ? (
        <StatusView
          title="Deck is empty"
          detail="Save words from the explorer to build a practice set."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Saved cards</p>
              <button
                onClick={onStartQuiz}
                disabled={cards.length < 4}
                className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Start quiz
              </button>
            </div>
            {cards.length < 4 ? (
              <p className="mb-3 text-sm text-slate-400">
                Add at least 4 cards to unlock multiple-choice quiz mode.
              </p>
            ) : null}
            <div className="grid gap-3">
              {cards.map((card) => (
                <article key={card.id} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl text-white">{card.word}</h3>
                      <p className="mt-2 text-sm text-slate-200">{card.meaning}</p>
                      {card.note ? <p className="mt-2 text-sm text-slate-400">{card.note}</p> : null}
                    </div>
                    <button
                      onClick={() => onRemove(card.id)}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300 transition hover:border-rose-300/50 hover:text-rose-100"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/8 p-4">
            {!quiz ? (
              <StatusView
                title="Quiz idle"
                detail="Start a round to answer from your saved meanings and build a streak."
              />
            ) : (
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-amber-200/80">Quiz prompt</p>
                <h3 className="mt-2 font-serif text-3xl text-white">{quiz.prompt.word}</h3>
                {quiz.prompt.note ? (
                  <p className="mt-2 text-sm text-slate-300">{quiz.prompt.note}</p>
                ) : null}
                <div className="mt-5 grid gap-3">
                  {quiz.options.map((option) => {
                    const isSelected = selectedOptionId === option.id
                    const isCorrect = selectedOptionId !== null && option.id === quiz.prompt.id
                    const isWrong = isSelected && option.id !== quiz.prompt.id
                    const stateClass = isCorrect
                      ? 'border-emerald-300/50 bg-emerald-300/15 text-emerald-50'
                      : isWrong
                        ? 'border-rose-300/50 bg-rose-300/15 text-rose-50'
                        : 'border-white/10 bg-slate-950/70 text-slate-100 hover:border-amber-200/40'

                    return (
                      <button
                        key={option.id}
                        onClick={() => onAnswer(option.id)}
                        disabled={selectedOptionId !== null}
                        className={`rounded-2xl border p-3 text-left text-sm transition ${stateClass}`}
                      >
                        {option.meaning}
                      </button>
                    )
                  })}
                </div>
                {feedback ? <p className="mt-4 text-sm text-white">{feedback}</p> : null}
                <button
                  onClick={onNext}
                  disabled={selectedOptionId === null}
                  className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next question
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Panel>
  )
}
