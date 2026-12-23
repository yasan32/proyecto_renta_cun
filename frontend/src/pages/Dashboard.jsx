import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { useDatos, Aviso } from '../components/useDatos'

export default function Dashboard() {
  const { datos, error } = useDatos(() => Promise.all(['equipos', 'clientes', 'asignaciones'].map(api.listar)))
  if (!datos) return error ? <Aviso error={error} /> : <p>Cargando…</p>
  const [eq, cl, as] = datos
  const tarjetas = [
    ['Equipos disponibles', eq.filter(e => e.estado === 'disponible').length, '/equipos'],
    ['Equipos asignados', eq.filter(e => e.estado === 'asignado').length, '/equipos'],
    ['En mantenimiento', eq.filter(e => e.estado === 'mantenimiento').length, '/equipos'],
    ['Clientes', cl.length, '/clientes'],
    ['Asignaciones activas', as.filter(a => a.estado === 'activa').length, '/asignaciones']
  ]
  return <>
    <h1 className="h3 mb-3">Estado del inventario</h1>
    <div className="row g-3">{tarjetas.map(([t, n, to]) =>
      <div className="col-12 col-sm-6 col-lg-4" key={t}><Link className="placa" to={to}>{t}<b>{n}</b></Link></div>)}
    </div>
  </>
}
