// Datos ficticios en memoria (se reinician al recargar la página)
const db = {
  equipos: [
    { id_equipo: 1001, modelo: 'Dell Latitude 5420', serial: 'DEMO-001', estado: 'asignado' },
    { id_equipo: 1002, modelo: 'Lenovo ThinkPad T14', serial: 'DEMO-002', estado: 'disponible' },
    { id_equipo: 1003, modelo: 'HP ProBook 455 G8', serial: 'DEMO-003', estado: 'mantenimiento' }
  ],
  clientes: [{ id_cliente: 1, nombre: 'Ana Prueba', area: 'Data', correo: 'ana@example.com', cedula: '1000000001', celular: '3000000001', puesto: 'Analista' }],
  asignaciones: [{ id_asignacion: 1, id_cliente: 1, id_equipo: 1001, fecha_asignacion: '2026-12-21', estado: 'activa' }]
}
const ids = { equipos: 'id_equipo', clientes: 'id_cliente', asignaciones: 'id_asignacion' }
const equipo = id => db.equipos.find(e => e.id_equipo == id)

export async function mock(method, path, body) {
  const [, r, id] = path.split('/')
  const lista = db[r], k = ids[r]
  const i = lista.findIndex(x => x[k] == id)
  if (id && i < 0) throw new Error('No se encontró el registro')
  if (method === 'GET') return structuredClone(id ? lista[i] : lista)
  if (method === 'DELETE') {
    if (r !== 'asignaciones' && db.asignaciones.some(a => a[k] == id)) throw new Error('No se puede eliminar: tiene asignaciones')
    if (r === 'asignaciones' && lista[i].estado === 'activa') equipo(lista[i].id_equipo).estado = 'disponible'
    lista.splice(i, 1); return null
  }
  for (const c of ['id_equipo', 'serial', 'correo', 'cedula'])
    if (r !== 'asignaciones' && body[c] && lista.some((x, j) => j !== i && x[c] == body[c])) throw new Error(`Ya existe un registro con ese ${c}`)
  if (method === 'POST') {
    const nuevo = { [k]: Math.max(0, ...lista.map(x => x[k])) + 1, ...body }
    if (r === 'asignaciones') equipo(body.id_equipo).estado = 'asignado'
    lista.push(nuevo); return nuevo
  }
  lista[i] = { ...lista[i], ...body }
  if (r === 'asignaciones' && body.estado === 'finalizada') equipo(lista[i].id_equipo).estado = 'disponible'
  return lista[i]
}
