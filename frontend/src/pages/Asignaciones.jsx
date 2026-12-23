import { useState } from 'react'
import { api } from '../services/api'
import { useDatos, Aviso } from '../components/useDatos'

export default function Asignaciones() {
  const { datos, error, setError, recargar } = useDatos(() => Promise.all(['asignaciones', 'clientes', 'equipos'].map(api.listar)))
  const [f, setF] = useState({ id_cliente: '', id_equipo: '' })
  if (!datos) return error ? <Aviso error={error} /> : <p>Cargando…</p>
  const [as, cl, eq] = datos
  const hacer = p => p.then(() => { setError(''); recargar() }).catch(e => setError(e.message))
  const crear = e => {
    e.preventDefault()
    const hoy = new Date().toLocaleDateString('en-CA')
    hacer(api.crear('asignaciones', { id_cliente: +f.id_cliente, id_equipo: +f.id_equipo, fecha_asignacion: hoy, estado: 'activa' })
      .then(() => setF({ id_cliente: '', id_equipo: '' })))
  }
  const selector = (campo, texto, opciones) => <div className="col-md-5">
    <select className="form-select" required aria-label={texto} value={f[campo]} onChange={e => setF({ ...f, [campo]: e.target.value })}>
      <option value="">{texto}</option>
      {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select></div>

  return <>
    <h1 className="h3">Asignaciones</h1>
    <Aviso error={error} />
    <form className="row g-2 mb-3" onSubmit={crear}>
      {selector('id_cliente', 'Elige un cliente', cl.map(c => [c.id_cliente, c.nombre]))}
      {selector('id_equipo', 'Elige un equipo disponible', eq.filter(e => e.estado === 'disponible').map(e => [e.id_equipo, `${e.id_equipo} ${e.modelo}`]))}
      <div className="col-md-2"><button className="btn btn-primary w-100">Asignar</button></div>
    </form>
    <div className="table-responsive"><table className="table bg-white align-middle">
      <thead><tr><th>Cliente</th><th>Equipo</th><th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead>
      <tbody>{as.map(a => <tr key={a.id_asignacion}>
        <td>{cl.find(c => c.id_cliente == a.id_cliente)?.nombre}</td>
        <td>{a.id_equipo}</td><td>{String(a.fecha_asignacion).slice(0, 10)}</td><td>{a.estado}</td>
        <td>{a.estado === 'activa'
          ? <button className="btn btn-sm btn-outline-secondary" onClick={() => hacer(api.actualizar('asignaciones', a.id_asignacion, { estado: 'finalizada' }))}>Finalizar</button>
          : <button className="btn btn-sm btn-outline-danger" onClick={() => hacer(api.eliminar('asignaciones', a.id_asignacion))}>Eliminar</button>}</td>
      </tr>)}</tbody>
    </table></div>
  </>
}
