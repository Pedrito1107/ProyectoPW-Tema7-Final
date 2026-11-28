// src/pages/reservations/CalendarPage.jsx
// HU-6 · 6.1 Calendario de ocupación · 6.2 Modal de reserva
// Elige un equipo, navega por meses y marca un rango con dos clics.
// La ocupación de cada día la calcula el servidor con las unidades, los
// préstamos, las solicitudes aprobadas y las reservas confirmadas.

import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { StatusBadge, Spinner } from '../../components/ui.jsx'
import ReservationModal from './ReservationModal.jsx'
import {
  calendarioDe, listarEquiposReservables, validarReserva, diasDelRango
} from '../../services/reservationsService.js'
import { FECHA_CORTE } from '../../shared/constants.js'
import { dateOnly } from '../../shared/format.js'

const DOW = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre']

export default function CalendarPage() {
  // ?equipo=e5 (desde «Reservar» en el detalle del equipo, HU-3); si no, el osciloscopio
  const [params] = useSearchParams()
  const pedido = params.get('equipo')
  const [equipos, setEquipos] = useState(null)
  const [equipoId, setEquipoId] = useState('')
  const [anio, setAnio] = useState(Number(FECHA_CORTE.slice(0, 4)))
  const [mes, setMes] = useState(Number(FECHA_CORTE.slice(5, 7)))
  const [cal, setCal] = useState(null)
  const [error, setError] = useState('')
  // { desde, hasta, abierto }: abierto = ya se marcó el inicio y falta el fin
  const [sel, setSel] = useState(null)
  const [libres, setLibres] = useState(null)
  const [reservar, setReservar] = useState(false)
  // Sube después de reservar para volver a pedir la ocupación
  const [tick, setTick] = useState(0)

  useEffect(() => {
    listarEquiposReservables()
      .then((lista) => {
        setEquipos(lista)
        setEquipoId(lista.find((e) => e.id === pedido)?.id || lista.find((e) => e.id === 'e1')?.id || lista[0]?.id || '')
      })
      .catch((err) => { setEquipos([]); setError(err.message) })
  }, [pedido])

  useEffect(() => {
    if (!equipoId) return
    let vigente = true
    calendarioDe(equipoId, anio, mes)
      .then((c) => { if (vigente) setCal(c) })
      .catch((err) => { if (vigente) setError(err.message) })
    return () => { vigente = false }
  }, [equipoId, anio, mes, tick])

  // Unidades libres en todo el rango marcado (cuando ya tiene inicio y fin)
  useEffect(() => {
    setLibres(null)
    if (!sel || sel.abierto || !equipoId) return
    let vigente = true
    validarReserva({ equipoId, desde: sel.desde, hasta: sel.hasta })
      .then((v) => { if (vigente && v.ok) setLibres(v.libres) })
      .catch(() => {})
    return () => { vigente = false }
  }, [sel, equipoId])

  if (equipos === null) return <div className="page"><Spinner /></div>

  const equipo = equipos.find((e) => e.id === equipoId)

  function cambiarMes(delta) {
    const d = new Date(anio, mes - 1 + delta, 1)
    setAnio(d.getFullYear())
    setMes(d.getMonth() + 1)
  }

  function cambiarEquipo(id) {
    setEquipoId(id)
    setSel(null)
  }

  // 1.er clic: inicio · 2.º clic: fin (se ordenan solas) · 3.er clic: vuelve a empezar
  function clicDia(c) {
    if (c.out || !c.seleccionable) return
    if (!sel || !sel.abierto) setSel({ desde: c.fecha, hasta: c.fecha, abierto: true })
    else setSel({ desde: c.fecha < sel.desde ? c.fecha : sel.desde, hasta: c.fecha < sel.desde ? sel.desde : c.fecha, abierto: false })
  }

  // El rango elegido se pinta sobre la ocupación que envía el servidor
  const celdas = (cal?.celdas || []).map((c) => (
    !c.out && sel && c.fecha >= sel.desde && c.fecha <= sel.hasta
      ? { ...c, tipo: 'selected', texto: 'selección' }
      : c
  ))

  const empiezaHoy = sel && sel.desde === FECHA_CORTE
  const futuro = sel && sel.desde > FECHA_CORTE
  const comprometidas = cal?.comprometidas || []

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendario de ocupación</h1>
          <p className="page-subtitle">{equipo?.nombre} · {cal ? cal.total : '—'} unidades</p>
        </div>
        <label className="toolbar-select">
          <span>Equipo:</span>
          <select value={equipoId} onChange={(e) => cambiarEquipo(e.target.value)}>
            {equipos.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </label>
      </div>

      {error && <div className="alert alert-danger" role="alert">No pudimos cargar el calendario. {error}</div>}

      <div className="calendar-layout">
        <section className="card">
          <div className="page-header" style={{ marginBottom: 12 }}>
            <div className="calendar-nav">
              <button type="button" className="btn btn-secondary" aria-label="Mes anterior" onClick={() => cambiarMes(-1)}>‹</button>
              <strong>{MESES[mes - 1]} {anio}</strong>
              <button type="button" className="btn btn-secondary" aria-label="Mes siguiente" onClick={() => cambiarMes(1)}>›</button>
            </div>
          </div>

          {!cal ? <Spinner /> : (
            <div className="calendar">
              {DOW.map((d) => <div key={d} className="calendar-dow">{d}</div>)}
              {celdas.map((d, i) => (
                <div
                  key={i}
                  role={d.seleccionable ? 'button' : undefined}
                  tabIndex={d.seleccionable ? 0 : undefined}
                  className={'calendar-day ' + (d.out ? 'out ' : d.tipo + ' ') + (d.hoy ? 'today' : '')}
                  style={d.out || !d.seleccionable ? { cursor: 'default' } : undefined}
                  onClick={() => clicDia(d)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && clicDia(d)}
                >
                  <span className="num">{d.num}</span>
                  {!d.out && <span>{d.hoy && d.tipo !== 'selected' ? 'hoy · ' : ''}{d.texto}</span>}
                </div>
              ))}
            </div>
          )}

          <div className="calendar-legend">
            <span><i className="legend-dot" style={{ background: '#F1F8F4' }} />Con unidades libres</span>
            <span><i className="legend-dot" style={{ background: '#EEF3F9' }} />Con unidades prestadas</span>
            <span><i className="legend-dot" style={{ background: '#FBF1D6' }} />Reservadas o sin disponibilidad</span>
            <span><i className="legend-dot" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary)' }} />Rango seleccionado</span>
          </div>
        </section>

        <aside>
          <div className="card">
            <span className="section-label">RANGO SELECCIONADO</span>
            {sel ? (
              <>
                <p className="mono strong" style={{ fontSize: 18, margin: '4px 0' }}>
                  {dateOnly(sel.desde).slice(0, 5)} → {dateOnly(sel.hasta)}
                </p>
                <p className="text-muted small">
                  {sel.abierto
                    ? 'Marca el día final del rango.'
                    : diasDelRango(sel.desde, sel.hasta) + ' días' + (libres === null ? '' : ' · ' + (libres === 0
                      ? 'sin unidades libres en el rango: pasarías a lista de espera'
                      : libres + ' unidades libres en todo el rango'))}
                </p>
              </>
            ) : (
              <p className="text-muted small">Haz clic en un día para marcar el inicio y en otro para el fin.</p>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!futuro}
              onClick={() => setReservar(true)}
            >
              Reservar este rango
            </button>
            {sel && !futuro && <p className="inline-note">La reserva debe empezar desde mañana. Para hoy usa un préstamo directo.</p>}
            {empiezaHoy
              ? <Link to={'/student/solicitar/' + equipoId} className="btn btn-secondary btn-block">Solicitar préstamo directo</Link>
              : <button type="button" className="btn btn-secondary btn-block" disabled>Solicitar préstamo directo</button>}
          </div>

          <div className="card">
            <span className="section-label">UNIDADES COMPROMETIDAS HOY</span>
            {comprometidas.length === 0
              ? <p className="text-muted small">Todas las unidades están disponibles hoy.</p>
              : (
                <ul className="unit-list">
                  {comprometidas.map((u) => (
                    <li key={u.codigo}><span className="mono">{u.codigo}</span><StatusBadge estado={u.estado} /></li>
                  ))}
                </ul>
              )}
          </div>
        </aside>
      </div>

      {reservar && sel && equipo && (
        <ReservationModal
          equipo={equipo}
          desde={sel.desde}
          hasta={sel.hasta}
          onClose={() => setReservar(false)}
          onDone={() => { setReservar(false); setSel(null); setTick((t) => t + 1) }}
        />
      )}
    </div>
  )
}
