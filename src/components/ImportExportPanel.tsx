import type { ChangeEvent } from 'react'

import { Panel } from './Panel'
import { StatusView } from './StatusView'

type ImportExportPanelProps = {
  cardsJson: string
  importText: string
  status: string | null
  error: string | null
  canExport: boolean
  onImportTextChange: (value: string) => void
  onImportFile: (event: ChangeEvent<HTMLInputElement>) => void
  onImport: () => void
  onExport: () => void
}

export const ImportExportPanel = ({
  cardsJson,
  importText,
  status,
  error,
  canExport,
  onImportTextChange,
  onImportFile,
  onImport,
  onExport,
}: ImportExportPanelProps) => {
  return (
    <Panel
      title="Import / Export"
      subtitle="Portable JSON backup with validation before merge"
      actions={
        <button
          onClick={onExport}
          disabled={!canExport}
          className="rounded-full border border-cyan-300/40 px-4 py-2 text-sm text-cyan-200 transition hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Export JSON
        </button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
          <p className="text-sm font-semibold text-white">Export preview</p>
          {canExport ? (
            <textarea
              readOnly
              value={cardsJson}
              rows={10}
              className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950 px-3 py-3 text-xs text-slate-300 outline-none"
            />
          ) : (
            <StatusView
              title="Nothing to export"
              detail="Saved cards will appear here as formatted JSON."
            />
          )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
          <p className="text-sm font-semibold text-white">Import cards</p>
          <textarea
            value={importText}
            onChange={(event) => onImportTextChange(event.target.value)}
            rows={8}
            placeholder="Paste exported LexiLab JSON here"
            className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950 px-3 py-3 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-cyan-400/60"
          />
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <label className="inline-flex cursor-pointer items-center justify-center rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/5">
              Load file
              <input
                type="file"
                accept="application/json"
                onChange={onImportFile}
                className="sr-only"
              />
            </label>
            <button
              onClick={onImport}
              className="rounded-2xl bg-amber-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200"
            >
              Import and merge
            </button>
          </div>
          {status ? <p className="mt-3 text-sm text-emerald-300">{status}</p> : null}
          {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        </div>
      </div>
    </Panel>
  )
}
