// src/pages/loans/RequestsInboxPage.jsx
// HU-4 · 4.1 Bandeja de solicitudes (con aviso de deuda 5.5)
// Filtros por estado, categoría y fecha, búsqueda, contadores y paginación.
// Aprobar y rechazar se registran en el servidor (RequestModals.jsx).

import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { RequestBadge, Pagination, EmptyState, Spinner } from '../../components/ui.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { CATEGORIAS } from '../../shared/constants.js'
import { money, plural } from '../../shared/format.js'
import { listarBandeja } from '../../services/loansService.js'
import { ApproveModal, RejectModal, RejectionReasonModal } from './RequestModals.jsx'

const PAGE_SIZE = 10

// Sin tildes ni mayúsculas, para la búsqueda
const normalizar = (texto) =>
  String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function RequestsInboxPage() {
  const toast = useToast()
  const [bandeja, setBandeja] = useState(null)
  const [error, setError] = useState('')
  const [estado, setEstado] = useState('enviada')
  const [categoria, setCategoria] = useState('')
  const [fecha, setFecha] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [aprobar, setAprobar] = useState(null)
  const [rechazar, setRechazar] = useState(null)
  const [verMotivo, setVerMotivo] = useState(null)

  const cargar = useCallback(() =>
    listarBandeja()
      .then((lista) => { setBandeja(lista); setError('') })
      .catch((err) => { setBandeja([]); setError(err.message) }), [])

  useEffect(() => { cargar() }, [cargar])

  if (bandeja === null) return <div className="page"><Spinner /></div>

  const contar = (e) => bandeja.filter((s) => s.estado === e).length

  // Filtros: estado (pestañas o select), categoría, fecha incluida en el rango y texto
  const term = normalizar(busqueda)
  const filtradas = bandeja
    .filter((s) => !estado || s.estado === estado)
    .filter((s) => !categoria || s.categoria === categoria)
    .filter((s) => !fecha || (s.fechaInicio <= fecha && fecha <= s.fechaFin))
    .filter((s) => !term || [s.estudiante, s.curso, s.equipo, s.id].some((v) => normalizar(v).includes(term)))
  const paginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE))
  const actual = Math.min(pagina, paginas)
  const visibles = filtradas.slice((actual - 1) * PAGE_SIZE, actual * PAGE_SIZE)

  // Aviso de deuda: solicitantes con penalidades entre las solicitudes por atender
  const conDeuda = [...new Map(
    bandeja.filter((s) => s.estado === 'enviada' && s.deudaMonto > 0).map((s) => [s.usuarioId, s.deudaMonto])
  ).values()]
  const deudaTotal = conDeuda.reduce((a, b) => a + b, 0)

  const cambiar = (fn) => (valor) => { fn(valor); setPagina(1) }

  // Después de aprobar o rechazar: aviso y bandeja actualizada
  function terminar(mensaje) {
    setAprobar(null)
    setRechazar(null)
    toast.success(mensaje)
    cargar()
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bandeja de solicitudes</h1>
          <p className="page-subtitle">{plural(bandeja.length, 'solicitud', 'solicitudes')} · Almacén H-102</p>
        </div>

        <div className="counter-tabs">
          {[['enviada', 'Enviadas'], ['aprobada', 'Aprobadas'], ['rechazada', 'Rechazadas']].map(([e, label]) => (
            <button
              key={e}
              type="button"
              className={'counter-tab' + (estado === e ? ' active' : '')}
              onClick={() => cambiar(setEstado)(e)}
            >
              {label} <strong>{contar(e)}</strong>
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">No pudimos cargar la bandeja. {error}</div>}

      {conDeuda.length > 0 && (
        <div className="alert alert-danger">
          <strong>Aviso de deuda pendiente.</strong>{' '}
          {plural(conDeuda.length, 'solicitante', 'solicitantes')} de esta bandeja{' '}
          {conDeuda.length === 1 ? 'tiene' : 'tienen'} penalidades sin regularizar por{' '}
          <strong>{money(deudaTotal)}</strong> en total. Sus filas están marcadas con el indicador de deuda.
        </div>
      )}

      {/* Filtros con la etiqueta dentro de la caja, como en el mockup 4.1 */}
      <div className="toolbar inbox-toolbar">
        <label className="toolbar-box">
          <span>Estado:</span>
          <select value={estado} onChange={(e) => cambiar(setEstado)(e.target.value)}>
            <option value="">todas</option>
            <option value="enviada">enviadas</option>
            <option value="aprobada">aprobadas</option>
            <option value="rechazada">rechazadas</option>
          </select>
        </label>
        <label className="toolbar-box">
          <span>Categoría:</span>
          <select value={categoria} onChange={(e) => cambiar(setCategoria)(e.target.value)}>
            <option value="">todas</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="toolbar-box">
          <span>Fecha:</span>
          <input type="date" value={fecha} onChange={(e) => cambiar(setFecha)(e.target.value)} />
        </label>
        <div className="toolbar-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar por estudiante, curso o equipo"
            value={busqueda}
            onChange={(e) => cambiar(setBusqueda)(e.target.value)}
          />
        </div>
      </div>

      <div className="card card-flush">
        {visibles.length === 0 ? (
          <EmptyState
            title="No hay solicitudes con estos filtros"
            text="Cambia el estado, la categoría o la fecha para ver otras solicitudes."
          />
        ) : (
          <div className="table-wrap">
            <table className="table table-inbox">
              <thead>
                <tr>
                  <th>SOLICITANTE</th>
                  <th>EQUIPO</th>
                  <th>FECHAS</th>
                  <th>MOTIVO</th>
                  <th>ANTIGÜEDAD</th>
                  <th>ESTADO</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((s) => (
                  <tr key={s.id} className={s.deuda ? 'row-highlight' : ''}>
                    <td>
                      {s.usuarioId
                        ? <Link to={'/manager/usuarios/' + s.usuarioId} className="cell-title">{s.estudiante}</Link>
                        : <span className="strong">{s.estudiante}</span>}
                      {s.deuda
                        ? <div className="debt-flag">Deuda {s.deuda}</div>
                        : <div className="cell-sub">{s.carrera}</div>}
                    </td>
                    <td>{s.equipo}</td>
                    <td className="mono nowrap">{s.fechas}</td>
                    <td className="inbox-motivo" title={s.motivo}>{s.motivo}</td>
                    <td className="mono nowrap">{s.antiguedad}</td>
                    <td><RequestBadge estado={s.estado} /></td>
                    <td className="actions">
                      {s.estado === 'enviada' && (
                        <>
                          <button type="button" className="btn-approve" onClick={() => setAprobar(s)}>Aprobar</button>
                          <button type="button" className="btn-reject" onClick={() => setRechazar(s)}>Rechazar</button>
                        </>
                      )}
                      {s.estado === 'aprobada' && (
                        <Link to={'/manager/solicitudes/' + s.id + '/entrega'}>Registrar entrega</Link>
                      )}
                      {s.estado === 'rechazada' && (
                        <button type="button" className="btn-link" onClick={() => setVerMotivo(s)}>Ver motivo</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={actual} pageSize={PAGE_SIZE} total={filtradas.length} noun="solicitudes" onChange={setPagina} />
      </div>

      {aprobar && (
        <ApproveModal
          solicitud={aprobar}
          onClose={() => setAprobar(null)}
          onDone={(s) => terminar('Solicitud ' + s.id + ' aprobada · unidad ' + s.unidad + ' asignada.')}
        />
      )}
      {rechazar && (
        <RejectModal
          solicitud={rechazar}
          onClose={() => setRechazar(null)}
          onDone={(s) => terminar('Solicitud ' + s.id + ' rechazada. El estudiante verá el motivo.')}
        />
      )}
      {verMotivo && <RejectionReasonModal solicitud={verMotivo} onClose={() => setVerMotivo(null)} />}
    </div>
  )
}
