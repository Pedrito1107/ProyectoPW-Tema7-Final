// src/pages/loans/RequestModals.jsx
// HU-4 · 4.2 Modal de aprobación (asignar unidad) · 4.3 Modal de rechazo
// La disponibilidad de cada unidad en el rango la calcula el servidor
// (GET /api/v1/solicitudes/:codigo/unidades) y la aprobación se vuelve a
// validar allí antes de guardarse.

import { useState, useEffect } from 'react'
import { Modal, Field, StatusBadge, Spinner } from '../../components/ui.jsx'
import { dateOnly } from '../../shared/format.js'
import { opcionesDeAprobacion, aprobarSolicitud, rechazarSolicitud } from '../../services/loansService.js'

export function ApproveModal({ solicitud, onClose, onDone }) {
  const [opciones, setOpciones] = useState(null)
  const [unidad, setUnidad] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    opcionesDeAprobacion(solicitud.id)
      .then((o) => {
        setOpciones(o)
        setUnidad(o.unidades.find((u) => u.libre)?.id || '')
      })
      .catch((err) => {
        setOpciones({ unidades: [], capacidad: 0 })
        setError(err.message)
      })
  }, [solicitud.id])

  const libres = opciones ? opciones.unidades.filter((u) => u.libre) : []
  const sinUnidades = opciones && (libres.length === 0 || opciones.capacidad === 0)

  async function confirmar() {
    setEnviando(true)
    setError('')
    try {
      onDone(await aprobarSolicitud(solicitud.id, unidad))
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal
      title={'Aprobar solicitud · ' + solicitud.id}
      onClose={onClose}
      footer={
        sinUnidades ? (
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>
        ) : (
          <>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="button" className="btn btn-primary" disabled={!unidad || enviando || !opciones} onClick={confirmar}>
              {enviando ? 'Aprobando…' : 'Aprobar y asignar'}
            </button>
          </>
        )
      }
    >
      <p className="modal-text">
        {solicitud.estudiante} · {solicitud.equipo} · <span className="mono">{solicitud.fechas}</span>
      </p>

      {/* Alerta de penalidad / deuda pendiente */}
      {solicitud.deuda && (
        <div className="alert alert-danger" style={{ marginBottom: '10px' }}>
          El solicitante tiene una penalidad pendiente de <strong>{solicitud.deuda}</strong>.
        </div>
      )}

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {!opciones ? (
        <Spinner text="Revisando la disponibilidad…" />
      ) : sinUnidades ? (
        <div className="alert alert-warning">
          No hay unidades libres en todo el rango solicitado
          {libres.length > 0 && ' (las libres ya están comprometidas por reservas confirmadas)'}.
          {opciones.proximaLiberacion
            ? <> La primera se libera el <strong>{dateOnly(opciones.proximaLiberacion)}</strong>.</>
            : ' Sin fecha estimada de liberación.'}
        </div>
      ) : (
        <>
          <span className="section-label">UNIDAD A ASIGNAR</span>
          <div className="unit-options">
            {opciones.unidades.map((u) => (
              <label key={u.codigo} className={'unit-option ' + (unidad === u.id ? 'selected' : '')}>
                <span>
                  <input
                    type="radio"
                    name="unidad"
                    disabled={!u.libre}
                    checked={unidad === u.id}
                    onChange={() => setUnidad(u.id)}
                  />{' '}
                  <span className="mono">{u.codigo}</span>
                  <div className="cell-sub">{u.ubicacion}</div>
                </span>
                {u.libre
                  ? <span className="badge badge-success">Libre en el rango</span>
                  : <StatusBadge estado={u.estado} />}
              </label>
            ))}
          </div>
          <p className="inline-note">
            {libres.length} {libres.length === 1 ? 'unidad libre' : 'unidades libres'} en todo el rango solicitado.
          </p>
        </>
      )}
    </Modal>
  )
}

const MOTIVOS_RECHAZO = [
  'Penalidad pendiente',
  'Sin unidades libres en el rango solicitado',
  'Solicitante con deuda pendiente',
  'Motivo insuficiente para el curso',
  'Otro'
]

export function RejectModal({ solicitud, onClose, onDone }) {
  const [motivo, setMotivo] = useState('')
  const [detalle, setDetalle] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function confirmar() {
    const e = {}
    if (!motivo) e.motivo = 'Selecciona un motivo.'
    if (motivo === 'Otro' && detalle.trim().length < 10) e.detalle = 'Explica el motivo (mínimo 10 caracteres).'
    setErrores(e)
    if (Object.keys(e).length) return

    setEnviando(true)
    setError('')
    try {
      onDone(await rechazarSolicitud(solicitud.id, motivo, detalle))
    } catch (err) {
      setErrores(err.fields || {})
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <Modal
      title={'Rechazar solicitud · ' + solicitud.id}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-danger" disabled={enviando} onClick={confirmar}>
            {enviando ? 'Rechazando…' : 'Rechazar solicitud'}
          </button>
        </>
      }
    >
      <p className="modal-text">{solicitud.estudiante} · {solicitud.equipo}</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <Field label="MOTIVO DEL RECHAZO" error={errores.motivo} help="El estudiante verá este motivo en «Mis solicitudes».">
        <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
          <option value="" disabled>Selecciona un motivo</option>
          {MOTIVOS_RECHAZO.map((m) => <option key={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="DETALLE" error={errores.detalle}>
        <textarea
          rows="3"
          maxLength={250}
          value={detalle}
          onChange={(e) => setDetalle(e.target.value)}
          placeholder="Explica el motivo al estudiante"
        />
      </Field>
      <div className="modal-info-box">
        Este texto será visible para el estudiante en su detalle de solicitud.
      </div>
    </Modal>
  )
}

// Solicitud ya rechazada: solo se consulta el motivo registrado
export function RejectionReasonModal({ solicitud, onClose }) {
  return (
    <Modal
      title={'Motivo del rechazo · ' + solicitud.id}
      onClose={onClose}
      footer={<button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>}
    >
      <dl className="details">
        <dt>Solicitante</dt><dd>{solicitud.estudiante}</dd>
        <dt>Equipo</dt><dd>{solicitud.equipo}</dd>
        <dt>Fechas</dt><dd className="mono">{solicitud.fechas}</dd>
        <dt>Motivo</dt><dd>{solicitud.motivoRechazo}</dd>
      </dl>
    </Modal>
  )
}
