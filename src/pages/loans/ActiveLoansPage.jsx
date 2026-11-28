// src/pages/loans/ActiveLoansPage.jsx
// HU-4 · 4.6 Préstamos vigentes (y vista «Vencidos» del menú lateral)
// «Renovar» abre el modal de HU-5 (5.3); «Registrar devolución» lleva a 5.1.

import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { DueIndicator, Spinner } from '../../components/ui.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { RenewalModal } from '../returns/RenewalModal.jsx'
import { listarPrestamosVigentes } from '../../services/loansService.js'
import { dateOnly } from '../../shared/format.js'

function LoanTable({ rows, lastHeader, onRenew, variant = '' }) {
  return (
    <div className={`loans-card ${variant}`}>
      <div className="table-wrap">
        <table className={`table ${variant.includes('border-danger') ? 'table-vencidos' : ''}`}>
          <thead>
            <tr>
              <th>PRÉSTAMO</th>
              <th>UNIDAD</th>
              <th>ESTUDIANTE</th>
              <th>VENCIMIENTO</th>
              <th>{lastHeader}</th>
              <th>ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.codigo}>
                {/* Código en negrita de color oscuro idéntico a Imagen 2 */}
                <td className="code-bold">{p.codigo}</td>
                <td className="mono">{p.unidad}</td>
                <td>{p.estudiante}</td>
                <td className="mono">{p.vence}</td>
                <td><DueIndicator dias={p.dias} /></td>
                <td className="actions">
                  <Link to={'/manager/devoluciones/' + p.codigo} className="link-action">
                    {p.dias > 0 ? 'Devolución' : 'Registrar devolución'}
                  </Link>
                  {p.dias > 0 && (
                    <>
                      <span className="action-dot">·</span>
                      <button type="button" className="btn-link link-action" onClick={() => onRenew(p)}>
                        Renovar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function ActiveLoansPage({ soloVencidos = false }) {
  const toast = useToast()
  const [renovar, setRenovar] = useState(null)
  const [prestamos, setPrestamos] = useState(null)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const cargar = useCallback(() =>
    listarPrestamosVigentes()
      .then((lista) => { setPrestamos(lista); setError('') })
      .catch((err) => { setPrestamos([]); setError(err.message) }), [])

  useEffect(() => { cargar() }, [cargar])

  if (prestamos === null) return <div className="page"><Spinner /></div>

  // Búsqueda por código de préstamo, unidad o estudiante
  const term = busqueda.trim().toUpperCase()
  const PRESTAMOS = prestamos.filter((p) =>
    !term || [p.codigo, p.unidad, p.estudiante].some((v) => String(v).toUpperCase().includes(term)))

  const vencidos = PRESTAMOS.filter((p) => p.dias < 0)
  const hoy = PRESTAMOS.filter((p) => p.dias === 0)
  const enCurso = PRESTAMOS.filter((p) => p.dias > 0)

  function renovado(r) {
    setRenovar(null)
    toast.success('Préstamo ' + r.codigo + ' renovado hasta el ' + dateOnly(r.vence) + '.')
    cargar()
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{soloVencidos ? 'Préstamos vencidos' : 'Préstamos vigentes'}</h1>
          <p className="page-subtitle">
            {soloVencidos
              ? vencidos.length + ' préstamos con retraso'
              : PRESTAMOS.length + ' préstamos activos · ' + hoy.length + ' vence hoy · ' + vencidos.length + ' vencidos'}
          </p>
        </div>
        <div className="toolbar-search" style={{ marginLeft: 'auto' }}>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar por código de préstamo: PRE-2026-0318"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">No pudimos cargar los préstamos. {error}</div>}

      <section className="loan-section">
        <h2 className="loan-section-title danger">VENCIDOS · {vencidos.length}</h2>
        <LoanTable rows={vencidos} lastHeader="RETRASO" onRenew={setRenovar} variant="border-danger" />
      </section>

      {!soloVencidos && (
        <>
          <section className="loan-section">
            <h2 className="loan-section-title warning">VENCEN HOY · {hoy.length}</h2>
            <LoanTable rows={hoy} lastHeader="RETRASO" onRenew={setRenovar} variant="border-warning bg-warning-light" />
          </section>

          <section className="loan-section">
            <h2 className="loan-section-title">EN CURSO · {enCurso.length}</h2>
            <LoanTable rows={enCurso} lastHeader="DÍAS RESTANTES" onRenew={setRenovar} variant="border-default" />
          </section>
        </>
      )}

      {renovar && <RenewalModal prestamo={renovar} onClose={() => setRenovar(null)} onDone={renovado} />}
    </div>
  )
}
