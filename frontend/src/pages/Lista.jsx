import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { config } from '../config'
import { useDatos, Aviso } from '../components/useDatos'

export default function Lista({ recurso }) {
  const { titulo, uno, id, campos } = config[recurso]
  const { datos, error, setError, recargar } = useDatos(() => api.listar(recurso), [recurso])
  const [q, setQ] = useState('')
  const [borrar, setBorrar] = useState(null)
  const filas = (datos || []).filter(f => Object.values(f).join(' ').toLowerCase().includes(q.toLowerCase()))

  const eliminar = () => api.eliminar(recurso, borrar)
    .then(() => { setError(''); recargar() }).catch(e => setError(e.message)).finally(() => setBorrar(null))

  return <>
    <div className="d-flex flex-wrap gap-2 mb-3">
      <h1 className="h3 me-auto">{titulo}</h1>
      <Link className="btn btn-primary" to={`/${recurso}/nuevo`}>Crear {uno}</Link>
    </div>
    <input className="form-control mb-3" placeholder={`Buscar ${uno}`} aria-label="Buscar" value={q} onChange={e => setQ(e.target.value)} />
    <Aviso error={error} />
    <div className="table-responsive"><table className="table bg-white align-middle">
      <thead><tr>{campos.slice(0, 4).map(c => <th key={c.n}>{c.t}</th>)}<th>Acciones</th></tr></thead>
      <tbody>{filas.map(f => <tr key={f[id]}>
        {campos.slice(0, 4).map(c => <td key={c.n}>{f[c.n]}</td>)}
        <td className="text-nowrap">
          <Link className="btn btn-sm btn-link" to={`/${recurso}/${f[id]}`}>Ver</Link>
          <Link className="btn btn-sm btn-link" to={`/${recurso}/${f[id]}/editar`}>Editar</Link>
          {borrar === f[id]
            ? <><button className="btn btn-sm btn-danger" onClick={eliminar}>Confirmar</button><button className="btn btn-sm btn-link" onClick={() => setBorrar(null)}>Cancelar</button></>
            : <button className="btn btn-sm btn-link text-danger" onClick={() => setBorrar(f[id])}>Eliminar</button>}
        </td></tr>)}
      </tbody>
    </table></div>
    {datos && !filas.length && <p>No hay resultados.</p>}
  </>
}
