import type { ReactNode } from 'react'

type PanelProps = {
  title: string
  subtitle: string
  actions?: ReactNode
  children: ReactNode
}

export const Panel = ({ title, subtitle, actions, children }: PanelProps) => {
  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_20px_70px_rgba(5,10,22,0.35)] backdrop-blur md:p-6">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">{title}</p>
          <h2 className="mt-2 font-serif text-2xl text-white">{subtitle}</h2>
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
