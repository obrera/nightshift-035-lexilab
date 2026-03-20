type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export const SearchBar = ({ value, onChange, onSubmit }: SearchBarProps) => {
  return (
    <div className="rounded-[28px] border border-white/12 bg-slate-900/70 p-3 shadow-[0_24px_80px_rgba(5,10,22,0.42)] backdrop-blur">
      <div className="flex flex-col gap-3 md:flex-row">
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              onSubmit()
            }
          }}
          placeholder="Search a word like luminous, diligent, or ephemeral"
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base text-slate-100 outline-none ring-0 placeholder:text-slate-500 focus:border-cyan-400/60"
          aria-label="Search English words"
        />
        <button
          onClick={onSubmit}
          className="rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Explore
        </button>
      </div>
    </div>
  )
}
