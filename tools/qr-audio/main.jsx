import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import { audioDriveUrl, generateAudioQr, qrFileName } from './qr.js'
import './style.css'

function downloadQr(contents, filename, type) {
  const href = URL.createObjectURL(new Blob([contents], { type }))
  const anchor = document.createElement('a')
  anchor.href = href; anchor.download = filename
  document.body.append(anchor); anchor.click(); anchor.remove()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}

function App() {
  const [link, setLink] = useState('')
  const [reference, setReference] = useState('')
  const [recipient, setRecipient] = useState('')
  const [message, setMessage] = useState('Hay palabras que merecen escucharse con el corazón.')
  const [result, setResult] = useState(null)
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const generation = useRef(0)
  const preview = useRef(null)
  const canExport = Boolean(result && checked && !busy)

  function changeLink(value) {
    generation.current++
    setLink(value); setResult(null); setChecked(false); setError(''); setBusy(false)
  }

  async function generate(event) {
    event.preventDefault()
    const request = ++generation.current
    setResult(null); setChecked(false); setError(''); setBusy(true)
    try {
      const qr = await generateAudioQr(link)
      if (generation.current !== request) return
      setResult(qr)
      requestAnimationFrame(() => preview.current?.focus({ preventScroll: true }))
    } catch (err) {
      if (generation.current === request) setError(err.message || 'No se pudo generar el QR. Intenta nuevamente.')
    } finally {
      if (generation.current === request) setBusy(false)
    }
  }

  function clear() {
    changeLink(''); setReference(''); setRecipient('')
    setMessage('Hay palabras que merecen escucharse con el corazón.')
  }

  async function savePng() {
    if (!canExport) return
    const bytes = Uint8Array.from(atob(result.png.split(',')[1]), c => c.charCodeAt(0))
    downloadQr(bytes, qrFileName(reference) + '.png', 'image/png')
  }

  let validLink = null
  try { validLink = audioDriveUrl(link) } catch { /* Se explica al generar. */ }

  return <>
    <div className="workspace">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Ángeles, inicio">Ángeles<span>FLORES & DETALLES</span></a>
        <span className="internal">HERRAMIENTA DEL NEGOCIO</span>
      </header>
      <main id="inicio">
        <div className="intro"><span className="eyebrow">UN REGALO, UNA VOZ</span>
          <h1>Un mensaje que<br /><em>se lleva en el corazón.</em></h1>
          <p>Convierte una dedicatoria de audio en un QR para acompañar tus flores.</p>
        </div>
        <div className="layout">
          <section className="editor" aria-labelledby="editor-title">
            <div className="section-head"><span className="step">01</span><div><h2 id="editor-title">Prepara tu dedicatoria</h2><p>El audio ya debe estar en Google Drive.</p></div></div>
            <form onSubmit={generate}>
              <label htmlFor="audio-link">Enlace del audio <span className="required">*</span></label>
              <textarea id="audio-link" value={link} onChange={e => changeLink(e.target.value)} rows={3} maxLength={2048}
                placeholder="https://drive.google.com/file/d/…/view" required spellCheck="false" autoComplete="off"
                aria-describedby={error ? 'link-help link-error' : 'link-help'} aria-invalid={Boolean(error)} />
              <p className="field-help" id="link-help">En Drive: comparte solo el archivo como <strong>«Cualquier persona con el enlace · Lector»</strong>. Mantén la carpeta privada.</p>
              <div className="two-fields"><div><label htmlFor="reference">Referencia del pedido <small>Opcional</small></label>
                <input id="reference" value={reference} onChange={e => setReference(e.target.value)} maxLength={50} placeholder="Ej. pedido-024" autoComplete="off" />
              </div><div><label htmlFor="recipient">Para <small>Opcional</small></label>
                <input id="recipient" value={recipient} onChange={e => setRecipient(e.target.value)} maxLength={40} placeholder="Ej. Mamá" autoComplete="off" />
              </div></div>
              <label htmlFor="message">Frase de la tarjeta <small>Opcional</small></label>
              <textarea id="message" rows={2} value={message} onChange={e => setMessage(e.target.value)} maxLength={140} />
              {error && <p className="error" role="alert" id="link-error">{error}</p>}
              <div className="form-actions"><button className="primary" disabled={busy} type="submit">{busy ? 'Preparando…' : 'Generar QR'} <span aria-hidden="true">↗</span></button>
                <button className="text-button" type="button" onClick={clear}>Limpiar pedido</button></div>
            </form>
            <aside className="howto"><h3>Del WhatsApp a la tarjeta</h3><ol>
              <li>Recibe el audio del comprador y súbelo a Drive.</li>
              <li>Copia el enlace del archivo y genera el QR aquí.</li>
              <li>Prueba el enlace sin iniciar sesión y descarga tu QR.</li>
            </ol></aside>
          </section>
          <section className="preview-panel" aria-labelledby="preview-title" ref={preview} tabIndex={-1}>
            <div className="section-head"><span className="step">02</span><div><h2 id="preview-title">Así se verá tu tarjeta</h2><p>Formato vertical · 10 × 15 cm</p></div></div>
            <article className="gift-card" id="gift-card">
              <div className="card-brand">Ángeles<span>FLORES & DETALLES</span></div>
              <div className="card-copy"><span className="flower" aria-hidden="true">✳</span>
                <p className="recipient">{recipient.trim() ? 'Para ' + recipient.trim() : 'Un detalle para ti'}</p>
                <h3>Alguien tiene algo<br />bonito que decirte.</h3>
                {message.trim() && <p className="dedication">{message.trim()}</p>}
              </div>
              <div className="qr-frame">{result ? <img src={result.png} alt="QR para abrir la dedicatoria en Google Drive" width="240" height="240" />
                : <div className="qr-placeholder"><span aria-hidden="true">▦</span><p>Tu QR aparecerá aquí</p></div>}</div>
              <p className="scan-label">Escanea y escucha tu mensaje</p>
              <p className="card-foot">Flores que acompañan. Palabras que se quedan.</p>
            </article>
            <div className="export-panel">
              {result && <a className="test-link" href={result.url} target="_blank" rel="noopener noreferrer">Abrir audio en Google Drive ↗</a>}
              {!result && validLink && <p className="ready-text">Enlace reconocido. Pulsa «Generar QR» para continuar.</p>}
              <label className="confirmation"><input type="checkbox" checked={checked} disabled={!result} onChange={e => setChecked(e.target.checked)} />
                <span>Abrí el enlace en incógnito y pude escuchar el audio sin iniciar sesión.</span></label>
              <div className="download-actions"><button type="button" disabled={!canExport} onClick={savePng}>Descargar QR PNG</button>
                <button type="button" disabled={!canExport} onClick={() => canExport && downloadQr(result.svg, qrFileName(reference) + '.svg', 'image/svg+xml')}>Descargar QR SVG</button></div>
              <button className="print-button" type="button" disabled={!canExport} onClick={() => canExport && window.print()}>Imprimir tarjeta</button>
              <p className="export-help" role="status">{result ? 'El QR está generado. ' : ''}{canExport ? 'Listo para descargar o imprimir.' : 'Comprueba el audio y marca la casilla para habilitar las descargas.'}</p>
            </div>
          </section>
        </div>
        <footer>El enlace se procesa en este navegador y no se guarda en la herramienta. Quien tenga el QR podrá abrir el audio compartido.</footer>
      </main>
    </div>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
