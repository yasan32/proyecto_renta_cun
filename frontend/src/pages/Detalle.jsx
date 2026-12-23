import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { config } from '../config'
import { useDatos, Aviso } from '../components/useDatos'

export default function Detalle({ recurso }) {
  const { id } = useParams()
  const { uno, campos, id: clave } = config[recurso]
  const { datos, error } = useDatos(() => Promise.all([api.obtener(recurso, id), api.listar('asignaciones')]), [recurso, id])
  if (!datos) return error ? <Aviso error={error} /> : <p>Cargando…</p>
  const [item, as] = datos
  const historial = as.filter(a => a[clave] == id)
  return <>
    <h1 className="h3">Detalle del {uno}</h1>
    <dl className="row bg-white p-3">{campos.map(c => [
      <dt className="col-sm-3" key={c.n}>{c.t}</dt>, <dd className="col-sm-9" key={c.n + 'v'}>{item[c.n]}</dd>])}</dl>
    <h2 className="h5">Historial de asignaciones</h2>
    <ul>{historial.map(a => <li key={a.id_asignacion}>Cliente {a.id_cliente}, equipo {a.id_equipo}, {String(a.fecha_asignacion).slice(0, 10)} ({a.estado})</li>)}</ul>
    {!historial.length && <p>Sin asignaciones.</p>}
    <Link className="btn btn-primary" to={`/${recurso}/${id}/editar`}>Editar {uno}</Link>
  </>
}
