import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { config } from '../config'
import { useDatos, Aviso } from '../components/useDatos'

export default function Formulario({ recurso }) {
  const { id } = useParams()
  const ir = useNavigate()
  const { uno, campos } = config[recurso]
  const { datos, error, setError } = useDatos(() => id ? api.obtener(recurso, id) : Promise.resolve({ estado: 'disponible' }), [recurso, id])
  const [cambios, setCambios] = useState({})
  const [validado, setValidado] = useState(false)
  if (!datos) return error ? <Aviso error={error} /> : <p>Cargando…</p>
  const valores = { ...datos, ...cambios }

  const guardar = e => {
    e.preventDefault(); setValidado(true)
    if (!e.target.checkValidity()) return
    const d = Object.fromEntries(campos.map(c => [c.n, String(valores[c.n]).trim()]))
    if (d.id_equipo) d.id_equipo = Number(d.id_equipo)
    ;(id ? api.actualizar(recurso, id, d) : api.crear(recurso, d))
      .then(() => ir(`/${recurso}`)).catch(err => setError(err.message))
  }

  return <form noValidate onSubmit={guardar} className={validado ? 'was-validated' : ''} style={{ maxWidth: 520 }}>
    <h1 className="h3">{id ? 'Editar' : 'Crear'} {uno}</h1>
    <Aviso error={error} />
    {campos.map(c => {
      const props = { id: c.n, value: valores[c.n] ?? '', required: true, onChange: e => setCambios({ ...cambios, [c.n]: e.target.value }) }
      return <div className="mb-3" key={c.n}>
        <label className="form-label" htmlFor={c.n}>{c.t}</label>
        {c.opciones
          ? <select className="form-select" {...props}>{c.opciones.map(o => <option key={o}>{o}</option>)}</select>
          : <input className="form-control" type={c.type || 'text'} pattern={c.p} disabled={c.fijo && !!id} {...props} />}
        <div className="invalid-feedback">{c.ayuda}</div>
      </div>
    })}
    <button className="btn btn-primary me-2">Guardar {uno}</button>
    <Link to={`/${recurso}`}>Cancelar</Link>
  </form>
}
