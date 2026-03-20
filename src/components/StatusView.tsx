type StatusViewProps = {
  title: string
  detail: string
  tone?: 'neutral' | 'error'
}

export const StatusView = ({
  title,
  detail,
  tone = 'neutral',
}: StatusViewProps) => {
  const color =
    tone === 'error'
      ? 'border-rose-400/30 bg-rose-400/10 text-rose-100'
      : 'border-white/10 bg-white/5 text-slate-300'

  return (
    <div className={`rounded-3xl border px-4 py-6 ${color}`}>
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-sm text-inherit/80">{detail}</p>
    </div>
  )
}
