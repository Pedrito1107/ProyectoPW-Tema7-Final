// src/pages/returns/ReturnPage.jsx
// HU-5 · 5.1 Registro de devolución · 5.2 Daños o faltantes
// Sin código en la URL muestra los préstamos vigentes para elegir uno.
// Al registrar, el servidor cierra el préstamo, calcula el retraso y la
// penalidad (que se suma a la deuda del estudiante) y la unidad vuelve a
// «Disponible» o pasa a «En mantenimiento» si hubo daños o faltantes.

import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Field, EmptyState, Spinner, DueIndicator } from '../../components/ui.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { money, plural, dateOnly } from '../../shared/format.js'
import { FECHA_CORTE } from '../../shared/constants.js'
import { listarPrestamosVigentes } from '../../services/loansService.js'
import { datosDevolucion, registrarDevolucion } from '../../services/returnsService.js'

export default function ReturnPage() {
  const { codigo = '' } = useParams()
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState(codigo)
  // undefined = cargando, null = no hay préstamo vigente con ese código
  const [datos, setDatos] = useState(undefined)
  const [vigentes, setVigentes] = useState(null)

  useEffect(() => {
    setBusqueda(codigo)
    if (!codigo) {
      listarPrestamosVigentes().then(setVigentes).catch(() => setVigentes([]))
      return
    }
    setDatos(undefined)
    datosDevolucion(codigo).then(setDatos).catch(() => setDatos(null))
  }, [codigo])

  function buscar() {
    const valor = busqueda.trim().toUpperCase()
    if (valor) navigate('/manager/devoluciones/' + valor)
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/manager/prestamos">Préstamos vigentes</Link> / Registrar devolución
      </div>
      <h1 className="page-title">Registrar devolución</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="return-search">
          <Field label="BUSCAR PRÉSTAMO">
            <input
              className="mono"
              value={busqueda}
              placeholder="PRE-2026-0291"
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') buscar() }}
            />
          </Field>
          <button type="button" className="btn btn-secondary" onClick={buscar}>Buscar</button>
        </div>
      </div>

      {!codigo ? (
        <VigentesParaElegir vigentes={vigentes} />
      ) : datos === undefined ? (
        <Spinner />
      ) : datos ? (
        // key: al buscar otro código el formulario empieza de nuevo
        <ReturnForm key={datos.prestamo.codigo} datos={datos} />
      ) : (
        <div className="card">
          <EmptyState
            title="No encontramos un préstamo vigente con ese código"
            text={'Revisa el código ' + codigo + ' en la lista de préstamos vigentes.'}
            action={<Link to="/manager/prestamos" className="btn btn-primary">Ver préstamos vigentes</Link>}
          />
        </div>
      )}
    </div>
  )
}

function VigentesParaElegir({ vigentes }) {
  if (!vigentes) return <Spinner />
  if (vigentes.length === 0) {
    return (
      <div className="card">
        <EmptyState title="No hay préstamos vigentes" text="Cuando se registre una entrega, el préstamo aparecerá aquí." />
      </div>
    )
  }
  return (
    <div className="card card-flush">
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>PRÉSTAMO</th><th>ESTUDIANTE</th><th>EQUIPO Y UNIDAD</th><th>VENCIMIENTO</th><th></th></tr></thead>
          <tbody>
            {vigentes.map((p) => (
              <tr key={p.codigo}>
                <td className="mono">{p.codigo}</td>
                <td>{p.estudiante}</td>
                <td>{p.equipo} · <span className="mono">{p.unidad}</span></td>
                <td className="mono">{p.vence} <DueIndicator dias={p.dias} /></td>
                <td className="actions"><Link to={'/manager/devoluciones/' + p.codigo}>Registrar devolución</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Días entre dos fechas YYYY-MM-DD
const diasEntre = (desde, hasta) =>
  Math.round((Date.parse(hasta + 'T00:00:00Z') - Date.parse(desde + 'T00:00:00Z')) / 86400000)

function ReturnForm({ datos }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { prestamo, accesorios, penalidadDia, otrasLibres, reserva } = datos

  // Fecha de retorno: hoy (fecha de corte), o la entrega si es posterior
  const entrega = prestamo.entrega.split(' ')[0].split('/').reverse().join('-')
  const [fecha, setFecha] = useState(FECHA_CORTE >= entrega ? FECHA_CORTE : prestamo.venceIso)
  const [estado, setEstado] = useState('sin_novedades')
  const [devueltos, setDevueltos] = useState(accesorios)
  const [descripcion, setDescripcion] = useState('')
  const [mantenimiento, setMantenimiento] = useState(true)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Al desmarcar un accesorio, el retorno deja de ser «sin novedades»
  function cambiarAccesorio(nombre) {
    const quedan = devueltos.includes(nombre) ? devueltos.filter((a) => a !== nombre) : [...devueltos, nombre]
    setDevueltos(quedan)
    if (quedan.length < accesorios.length && estado === 'sin_novedades') setEstado('faltantes')
  }

  const retraso = fecha ? Math.max(0, diasEntre(prestamo.venceIso, fecha)) : 0
  const penalidad = retraso * penalidadDia
  const aMantenimiento = estado !== 'sin_novedades' && mantenimiento

  async function guardar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    setErrores({})
    try {
      const r = await registrarDevolucion(prestamo.codigo, { fecha, estado, devueltos, descripcion, mantenimiento })
      toast.success(
        'Devolución de ' + r.codigo + ' registrada' +
        (r.penalidad ? ' · penalidad ' + money(r.penalidad) : ' sin penalidad') +
        ' · la unidad quedó ' + (r.unidadEstado === 'mantenimiento' ? 'en mantenimiento.' : 'disponible.'))
      navigate('/manager/prestamos')
    } catch (err) {
      setErrores(err.fields || {})
      setError(err.message)
      setEnviando(false)
    }
  }

  const acciones = (texto) => (
    <div className="form-actions">
      <Link to="/manager/prestamos" className="btn btn-secondary">Cancelar</Link>
      <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando…' : texto}</button>
    </div>
  )

  return (
    <form onSubmit={guardar}>
      <div className="card">
        <dl className="receipt-grid" style={{ marginTop: 0 }}>
          <div><dt className="section-label">CÓDIGO DE PRÉSTAMO</dt><dd className="mono" style={{ margin: 0 }}>{prestamo.codigo}</dd></div>
          <div><dt className="section-label">ESTUDIANTE</dt><dd style={{ margin: 0 }}>{prestamo.estudiante}</dd></div>
          <div><dt className="section-label">EQUIPO Y UNIDAD</dt><dd style={{ margin: 0 }}>{prestamo.equipo} · <span className="mono">{prestamo.unidad}</span></dd></div>
          <div><dt className="section-label">DEVOLUCIÓN PACTADA</dt><dd className="mono" style={{ margin: 0 }}>{prestamo.vence}</dd></div>
          <div><dt className="section-label">RETORNO REAL</dt><dd className="mono" style={{ margin: 0 }}>{fecha ? dateOnly(fecha) : '—'}</dd></div>
        </dl>

        <span className="section-label">VERIFICACIÓN DE ACCESORIOS</span>
        {accesorios.length === 0 && <p className="text-muted">No se entregaron accesorios con este préstamo.</p>}
        {accesorios.map((nombre) => {
          const falta = !devueltos.includes(nombre)
          return (
            <label
              key={nombre}
              className="check-row"
              style={falta ? { border: '1px solid #B4322B', background: '#FCEDEC', color: '#B4322B' } : undefined}
            >
              <input type="checkbox" checked={!falta} onChange={() => cambiarAccesorio(nombre)} />
              <span>{nombre}</span>
              {falta && <small className="text-danger" style={{ marginLeft: 'auto' }}>faltante</small>}
            </label>
          )
        })}
        {errores.devueltos && <p className="text-danger">{errores.devueltos}</p>}

        <span className="section-label">ESTADO DE RETORNO</span>
        <div className="radio-group">
          {[['sin_novedades', 'Sin novedades'], ['danos', 'Con daños'], ['faltantes', 'Faltantes']].map(([v, l]) => (
            <label key={v} className="radio">
              <input type="radio" name="estado" checked={estado === v} onChange={() => setEstado(v)} /> {l}
            </label>
          ))}
        </div>
        {errores.estado && <p className="text-danger">{errores.estado}</p>}

        <div className="form-grid" style={{ marginTop: 16 }}>
          <Field label="FECHA DE RETORNO" error={errores.fecha}>
            <input type="date" value={fecha} min={entrega} required onChange={(e) => setFecha(e.target.value)} />
          </Field>
        </div>

        {retraso > 0 ? (
          <div className="penalty-box">
            <strong>{plural(retraso, 'día', 'días')} de retraso.</strong> Penalidad calculada:{' '}
            {money(penalidad)} ({money(penalidadDia)} por día). Se suma a la deuda del estudiante, que no podrá
            solicitar equipos hasta regularizar.
          </div>
        ) : (
          <div className="alert alert-success" style={{ marginTop: 8 }}>
            Devolución a tiempo · 0 días de retraso. Sin penalidad.
            {estado === 'sin_novedades' && <> La unidad <span className="mono">{prestamo.unidad}</span> vuelve al estado «Disponible».</>}
          </div>
        )}

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {estado === 'sin_novedades' && acciones('Registrar devolución')}
      </div>

      {/* 5.2 · Paso siguiente cuando el retorno no es «sin novedades» */}
      {estado !== 'sin_novedades' && (
        <div className="card">
          <h2 className="card-title">Registrar daños o faltantes</h2>
          <Field label={estado === 'danos' ? 'DESCRIPCIÓN DEL DAÑO' : 'DESCRIPCIÓN DE LO QUE FALTA'} error={errores.descripcion}>
            <textarea
              rows="3"
              maxLength={300}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe el daño o lo que falta (mínimo 10 caracteres)"
            />
          </Field>

          <span className="section-label">ACCESORIOS FALTANTES</span>
          {accesorios.filter((a) => !devueltos.includes(a)).length === 0
            ? <p className="text-muted">Todos los accesorios entregados volvieron.</p>
            : accesorios.filter((a) => !devueltos.includes(a)).map((nombre) => (
              <label key={nombre} className="check-row"><input type="checkbox" checked readOnly /> {nombre}</label>
            ))}

          <label className="switch-row" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={mantenimiento} onChange={(e) => setMantenimiento(e.target.checked)} />
            {' '}Derivar la unidad a mantenimiento
          </label>

          <div className="alert alert-warning">
            <strong>Efecto sobre el inventario.</strong> La unidad <span className="mono">{prestamo.unidad}</span>{' '}
            {aMantenimiento
              ? <>pasará a «En mantenimiento» en lugar de volver a «Disponible»; el equipo seguirá con {plural(otrasLibres, 'unidad libre', 'unidades libres')}.</>
              : <>volverá a «Disponible».</>}
            {aMantenimiento && reserva && <> Hay una reserva del {reserva.rango} ({reserva.estudiante}) que podría necesitar reasignarse.</>}
          </div>

          {acciones('Guardar y cerrar devolución')}
        </div>
      )}
    </form>
  )
}
