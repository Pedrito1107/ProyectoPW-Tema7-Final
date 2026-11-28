// src/pages/loans/DeliveryPage.jsx
// HU-4 · 4.4 Registro de entrega
// Registra la entrega en el servidor: crea el préstamo con el código de la
// solicitud, la unidad pasa a «prestada» y la solicitud a «entregada».
// Después muestra su constancia (4.5).

import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Field, EmptyState, Spinner } from '../../components/ui.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { buscarSolicitud, registrarEntrega } from '../../services/loansService.js'

export default function DeliveryPage() {
  const { codigo } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  // undefined = cargando, null = no existe
  const [solicitud, setSolicitud] = useState(undefined)
  const [entregados, setEntregados] = useState([])
  const [fecha, setFecha] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    buscarSolicitud(codigo)
      .then((s) => {
        setSolicitud(s)
        setEntregados(s.accesorios)
        setFecha(s.fechaInicio + 'T09:00')
      })
      .catch(() => setSolicitud(null))
  }, [codigo])

  if (solicitud === undefined) return <div className="page"><Spinner /></div>

  if (!solicitud || solicitud.estado !== 'aprobada') {
    return (
      <div className="page">
        <h1 className="page-title">Registrar entrega</h1>
        <div className="card">
          <EmptyState
            title="No hay una solicitud aprobada con este código"
            text={'Solo se registra la entrega de solicitudes aprobadas. Código: ' + codigo + '.'}
            action={<Link to="/manager/solicitudes" className="btn btn-primary">Ir a la bandeja</Link>}
          />
        </div>
      </div>
    )
  }

  function cambiarAccesorio(nombre) {
    setEntregados((actuales) =>
      actuales.includes(nombre) ? actuales.filter((a) => a !== nombre) : [...actuales, nombre])
  }

  async function registrar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    setErrores({})
    try {
      await registrarEntrega(codigo, { fechaEntrega: fecha, accesorios: entregados, observaciones })
      toast.success('Entrega registrada. La unidad ' + solicitud.unidad + ' quedó como prestada.')
      navigate('/manager/prestamos/' + codigo + '/constancia')
    } catch (err) {
      setErrores(err.fields || {})
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/manager/solicitudes">Solicitudes</Link> / <span className="mono">{codigo}</span> / Registrar entrega
      </div>
      <h1 className="page-title">Registrar entrega</h1>

      <form className="card" onSubmit={registrar}>
        <dl className="details receipt-grid" style={{ display: 'grid' }}>
          <div><dt className="section-label">ESTUDIANTE</dt><dd>{solicitud.estudiante}</dd></div>
          <div><dt className="section-label">CÓDIGO DE PRÉSTAMO</dt><dd className="mono">{codigo}</dd></div>
          <div><dt className="section-label">EQUIPO Y UNIDAD</dt><dd>{solicitud.equipo} · <span className="mono">{solicitud.unidad}</span></dd></div>
          <div><dt className="section-label">DEVOLUCIÓN PACTADA</dt><dd className="mono">{solicitud.hasta} · 19:00</dd></div>
        </dl>

        <span className="section-label">ACCESORIOS ENTREGADOS</span>
        {solicitud.accesorios.length === 0 && <p className="text-muted">Este equipo no tiene accesorios registrados.</p>}
        {solicitud.accesorios.map((nombre) => (
          <label key={nombre} className="check-row">
            <input type="checkbox" checked={entregados.includes(nombre)} onChange={() => cambiarAccesorio(nombre)} /> {nombre}
          </label>
        ))}

        <div className="form-grid" style={{ marginTop: 16 }}>
          <Field label="FECHA DE ENTREGA" error={errores.fechaEntrega}>
            <input type="datetime-local" value={fecha} required onChange={(e) => setFecha(e.target.value)} />
          </Field>
        </div>
        <Field label="OBSERVACIONES DEL ESTADO INICIAL" error={errores.observaciones}>
          <textarea
            rows="3"
            maxLength={300}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Describe el estado en que se entrega la unidad (golpes, rayaduras, faltantes…)"
          />
        </Field>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <div className="form-actions">
          <Link to="/manager/solicitudes" className="btn btn-secondary">Cancelar</Link>
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? 'Registrando…' : 'Registrar entrega y generar constancia'}
          </button>
        </div>
      </form>
    </div>
  )
}
