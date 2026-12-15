'use client'

import { useState } from 'react'

export default function ImportPanel({ connected, catalogCount }: { connected: boolean; catalogCount: number }) {
  const [phase, setPhase] = useState<'idle' | 'running' | 'ready' | 'done'>('idle')
  const [done, setDone] = useState(0)
  const [total, setTotal] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [error, setError] = useState('')

  async function call(body: object) {
    const res = await fetch('/api/admin/ml/import', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Error')
    return data
  }

  async function run() {
    setError('')
    setLog([])
    setPhase('running')
    try {
      const { total } = await call({ step: 'list' })
      setTotal(total)
      let offset = 0
      while (offset < total) {
        const r = await call({ step: 'batch', offset })
        offset = r.done
        setDone(offset)
        if (r.errors?.length) setLog((l) => [...l, ...r.errors])
      }
      setPhase('ready')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
      setPhase('idle')
    }
  }

  async function publish() {
    setError('')
    try {
      const r = await call({ step: 'publish' })
      setLog((l) => [...l, `Publicados ${r.published} productos en la tienda.`])
      setPhase('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    }
  }

  const pct = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="adm-card">
      <h2>Catálogo de Mercado Libre</h2>
      <p className="mute">La tienda tiene {catalogCount} productos. Importar trae todas tus publicaciones activas, con fotos, variantes, precios y descripciones. Las fotos se copian a tu sitio.</p>
      {!connected ? (
        <a className="btn" href="/api/admin/ml/login">Conectar Mercado Libre</a>
      ) : (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="ok">Mercado Libre conectado</span>
          <button className="btn m" onClick={run} disabled={phase === 'running'}>
            {phase === 'running' ? 'Importando…' : 'Importar catálogo'}
          </button>
          {phase === 'ready' && (
            <button className="btn" onClick={publish}>
              Publicar en la tienda
            </button>
          )}
          <a className="btn ghost" href="/api/admin/ml/login">Reconectar</a>
        </div>
      )}
      {(phase === 'running' || phase === 'ready' || phase === 'done') && total > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="bar"><span style={{ width: `${pct}%` }} /></div>
          <p className="note">{done} de {total} publicaciones procesadas</p>
        </div>
      )}
      {phase === 'ready' && <p><b>Listo.</b> Revisá que esté todo bien y tocá “Publicar en la tienda” para reemplazar el catálogo actual.</p>}
      {error && <p className="err" role="alert">{error}</p>}
      {log.length > 0 && (
        <details open={phase === 'done'}>
          <summary>Detalle ({log.length})</summary>
          <ul>{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
        </details>
      )}
    </div>
  )
}
