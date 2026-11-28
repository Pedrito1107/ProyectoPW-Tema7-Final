// src/pages/loans/DeliveryReceiptPage.jsx
// HU-4 · 4.5 Constancia de entrega (consultable por el encargado y el estudiante)
// El servidor solo entrega al estudiante las constancias de sus préstamos.
// «Imprimir» usa la impresión del navegador (también sirve para guardarla en PDF).

import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState, Spinner } from '../../components/ui.jsx'
import { constanciaDe } from '../../services/loansService.js'

// volver = ruta de regreso según quién la consulta.
export default function DeliveryReceiptPage({ volver = '/manager/prestamos', volverLabel = 'Préstamos vigentes' }) {
  const { codigo } = useParams()
  // undefined = cargando, null = no existe o no es suya
  const [c, setC] = useState(undefined)

  useEffect(() => {
    constanciaDe(codigo).then(setC).catch(() => setC(null))
  }, [codigo])

  if (c === undefined) return <div className="page"><Spinner /></div>

  if (!c) {
    return (
      <div className="page receipt">
        <h1 className="page-title">Constancia de entrega</h1>
        <div className="card">
          <EmptyState
            title="No encontramos esta constancia"
            text={'No hay una constancia disponible para el código ' + codigo + '.'}
            action={<Link to={volver} className="btn btn-primary">Volver a {volverLabel.toLowerCase()}</Link>}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page receipt">
      <div className="page-header">
        <div>
          <div className="breadcrumb"><Link to={volver}>{volverLabel}</Link> / Constancia</div>
          <h1 className="page-title">Constancia de entrega</h1>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>Imprimir o guardar en PDF</button>
        </div>
      </div>

      <article className="receipt-doc">
        <header>
          <span className="section-label">UNIVERSIDAD DE LIMA · FACULTAD DE INGENIERÍA</span>
          <h2>Constancia de entrega de equipo</h2>
        </header>

        <div className="receipt-grid">
          <div><span className="section-label">CÓDIGO DE PRÉSTAMO</span><p className="mono strong">{c.codigo}</p></div>
          <div><span className="section-label">ESTUDIANTE</span><p>{c.estudiante}</p><p className="cell-sub">{c.estudianteInfo}</p></div>
          <div><span className="section-label">CURSO ASOCIADO</span><p>{c.curso}</p>{c.docente && <p className="cell-sub">Docente: {c.docente}</p>}</div>
          <div><span className="section-label">EQUIPO Y UNIDAD</span><p>{c.equipo}</p><p className="mono">{c.unidad}</p></div>
          <div><span className="section-label">FECHAS</span><p className="mono">Entrega: {c.entrega}</p><p className="mono">Devolución: {c.devolucion}</p></div>
        </div>

        {c.observaciones && (
          <p><span className="section-label">ESTADO INICIAL</span><br />{c.observaciones}</p>
        )}

        <span className="section-label">ACCESORIOS ENTREGADOS</span>
        <table className="table" style={{ marginBottom: 20 }}>
          <thead><tr><th>ACCESORIO</th><th>ENTREGADO</th></tr></thead>
          <tbody>
            {c.accesorios.map(([a, ok]) => <tr key={a}><td>{a}</td><td>{ok}</td></tr>)}
          </tbody>
        </table>

        <p className="receipt-legal">
          Declaro recibir el equipo en las condiciones descritas y me comprometo a devolverlo en la fecha pactada.
          El retraso genera una penalidad de {c.penalidad} por día y suspende nuevos préstamos.
        </p>

        <div className="signatures">
          <div>Firma del estudiante</div>
          <div>Firma del encargado de almacén</div>
        </div>
      </article>
    </div>
  )
}
