import { mock } from './mock'
const URL = import.meta.env.VITE_API_URL

async function http(method, path, body) {
  if (!URL) return mock(method, path, body)
  const r = await fetch(URL + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const data = r.status === 204 ? null : await r.json().catch(() => null)
  if (!r.ok) throw new Error(data?.message || `Error ${r.status} del servidor`)
  return data
}

export const api = {
  listar: r => http('GET', `/${r}`),
  obtener: (r, id) => http('GET', `/${r}/${id}`),
  crear: (r, d) => http('POST', `/${r}`, d),
  actualizar: (r, id, d) => http('PUT', `/${r}/${id}`, d),
  eliminar: (r, id) => http('DELETE', `/${r}/${id}`)
}
