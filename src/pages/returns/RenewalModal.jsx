// src/pages/returns/RenewalModal.jsx
// HU-5 · 5.3 Modal de renovación (posible / bloqueada)
// Se renueva si el equipo lo admite, nadie lo espera en la lista de espera y
// la nueva fecha no supera la duración máxima. El servidor vuelve a validarlo
// y guarda el nuevo vencimiento.

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Modal, Field, Spinner } from '../../components/ui.jsx'
import { dateOnly, plural } from '../../shared/format.js'
import { infoRenovacion, renovarPrestamo } from '../../services/returnsService.js'

export function RenewalModal({ prestamo, onClose, onDone }) {
  const [info, setInfo] = useState(null)
  const [nuevaFecha, setNuevaFecha] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    infoRenovacion(prestamo.codigo)
      .then((i) => { setInfo(i); setNuevaFecha(i.sugerida) })
      .catch((err) => setError(err.message))
  }, [prestamo.codigo])

  const posible = info && info.admite && info.enEspera === 0 && !info.vencido

  async function confirmar() {
    setEnviando(true)
    setError('')
    try {
      onDone(await renovarPrestamo(prestamo.codigo, nuevaFecha))
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal
      title={'Renovar préstamo · ' + prestamo.codigo}
      onClose={onClose}
      footer={
        posible ? (
          <>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="button" className="btn btn-primary" disabled={enviando || !nuevaFecha} onClick={confirmar}>
              {enviando ? 'Renovando…' : 'Renovar'}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>
            {info?.enEspera > 0 && (
              <Link to="/manager/lista-espera" className="btn btn-secondary">Ver lista de espera</Link>
            )}
          </>
        )
      }
    >
      <p className="modal-text">
        {prestamo.estudiante} · {prestamo.equipo} · <span className="mono">{prestamo.unidad}</span>
      </p>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {!info && !error && <Spinner />}

      {/* CASO 1: renovación permitida */}
      {posible && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <Field label="VENCIMIENTO ACTUAL">
              <input type="text" value={dateOnly(info.vence)} disabled />
            </Field>
            <Field label="NUEVA FECHA" help={'Hasta el ' + dateOnly(info.maxima) + '.'}>
              <input
                type="date"
                value={nuevaFecha}
                min={info.vence}
                max={info.maxima}
                onChange={(e) => setNuevaFecha(e.target.value)}
              />
            </Field>
          </div>
          <div className="alert alert-success">
            Duración dentro del máximo permitido ({plural(info.duracionMaxima, 'día', 'días')} más como máximo).
            No hay estudiantes en lista de espera por este equipo.
          </div>
        </>
      )}

      {/* CASO 2: existe lista de espera */}
      {info?.enEspera > 0 && (
        <div className="alert alert-warning">
          Hay <strong>{plural(info.enEspera, 'estudiante', 'estudiantes')} en espera</strong> por este equipo.
          {!info.admite && ' Además, sus condiciones no admiten renovación.'}
        </div>
      )}

      {/* CASO 3: el equipo no permite renovar */}
      {info && !info.admite && info.enEspera === 0 && (
        <div className="alert alert-warning">
          <strong>Renovación no disponible.</strong> Las condiciones de este equipo no admiten renovación.
          El préstamo debe devolverse en la fecha pactada.
        </div>
      )}

      {/* CASO 4: ya venció */}
      {info?.vencido && info.admite && info.enEspera === 0 && (
        <div className="alert alert-warning">
          <strong>El préstamo ya venció.</strong> Registra primero la devolución.
        </div>
      )}
    </Modal>
  )
}
