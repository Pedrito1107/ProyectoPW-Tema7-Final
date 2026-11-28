// src/pages/reservations/ManagerReservationsPage.jsx
// HU-6 · Reservas del almacén (vista del encargado, menú «Reservas»)
// No tiene mockup propio: sigue el patrón de tabla del panel del encargado.
// Solo lectura: la reserva la convierte en solicitud el propio estudiante.

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RequestBadge, Spinner, EmptyState } from '../../components/ui.jsx'
import { listarReservasAlmacen } from '../../services/reservationsService.js'

export default function ManagerReservationsPage() {
  // Se piden al abrir la vista para ver las reservas nuevas y las canceladas
  const [RESERVAS_ALMACEN, setReservas] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listarReservasAlmacen()
      .then(setReservas)
      .catch((e) => { setReservas([]); setError(e.message) })
  }, [])

  if (RESERVAS_ALMACEN === null) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reservas</h1>
          <p className="page-subtitle">
            {RESERVAS_ALMACEN.filter((r) => r.estado === 'confirmada').length} reservas confirmadas ·{' '}
            {RESERVAS_ALMACEN.filter((r) => r.estado === 'en_espera').length} en lista de espera ·{' '}
            {RESERVAS_ALMACEN.filter((r) => r.estado === 'cumplida').length} convertida en préstamo
          </p>
        </div>
        <Link to="/manager/lista-espera" className="btn btn-secondary">Ver lista de espera</Link>
      </div>

      {error && <div className="alert alert-danger" role="alert">No pudimos cargar las reservas. {error}</div>}

      <div className="card card-flush">
        {RESERVAS_ALMACEN.length === 0 && !error && (
          <EmptyState title="No hay reservas vigentes" text="Las reservas de los estudiantes aparecerán aquí." />
        )}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ESTUDIANTE</th>
                <th>EQUIPO</th>
                <th>RANGO</th>
                <th>ESTADO</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {RESERVAS_ALMACEN.map((r) => (
                <tr key={r.id}>
                  <td className="strong">{r.estudiante}</td>
                  <td>{r.equipo}</td>
                  <td className="mono">{r.rango}</td>
                  <td><RequestBadge estado={r.estado} /></td>
                  <td className="actions">
                    {r.estado === 'en_espera' && <Link to="/manager/lista-espera">Ver cola</Link>}
                    {r.estado === 'confirmada' && <span className="text-muted">Confirmada</span>}
                    {r.estado === 'cumplida' && (r.esPrestamo
                      ? <Link to={'/manager/prestamos/' + r.prestamo + '/constancia'}>Ver préstamo</Link>
                      : <Link to="/manager/solicitudes">Ver solicitud {r.prestamo}</Link>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
