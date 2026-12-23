const express = require('express')
const cors = require('cors')
const mysql = require('mysql2/promise')

const db = mysql.createPool({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'renta_demo', dateStrings: true })

const texto = (min, max) => v => typeof v === 'string' && v.trim().length >= min && v.length <= max
const patron = r => v => r.test(String(v))
const uno = (...o) => v => o.includes(v)
const tablas = {
  equipos: { id: 'id_equipo', campos: { id_equipo: patron(/^\d{3,8}$/), modelo: texto(3, 100),
    serial: patron(/^[A-Za-z0-9-]{4,50}$/), estado: uno('disponible', 'asignado', 'mantenimiento') } },
  clientes: { id: 'id_cliente', campos: { nombre: texto(3, 100), area: texto(2, 50), correo: patron(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
    cedula: patron(/^\d{6,10}$/), celular: patron(/^3\d{9}$/), puesto: texto(2, 100) } },
  asignaciones: { id: 'id_asignacion', campos: { id_cliente: patron(/^\d+$/), id_equipo: patron(/^\d+$/),
    fecha_asignacion: patron(/^\d{4}-\d{2}-\d{2}$/), estado: uno('activa', 'finalizada') } }
}

const fallo = (status, message) => Object.assign(new Error(message), { status })
const ruta = fn => (req, res, next) => fn(req, res).catch(next)

function validar(campos, body = {}) {
  return Object.entries(campos).map(([n, ok]) => {
    if (body[n] === undefined || !ok(body[n])) throw fallo(400, `Dato no válido: ${n}`)
    return body[n]
  })
}
async function buscar(con, tabla, id) {
  const [[fila]] = await con.query('SELECT * FROM ?? WHERE ?? = ?', [tabla, tablas[tabla].id, id])
  if (!fila) throw fallo(404, 'No se encontró el registro')
  return fila
}
async function transaccion(fn) {
  const con = await db.getConnection()
  try {
    await con.beginTransaction()
    const r = await fn(con)
    await con.commit()
    return r
  } catch (e) { await con.rollback(); throw e } finally { con.release() }
}
const estadoEquipo = (con, id, estado) => con.query('UPDATE equipos SET estado = ? WHERE id_equipo = ?', [estado, id])

const app = express()
app.use(cors(), express.json())

app.post('/api/asignaciones', ruta(async (req, res) => {
  const { campos } = tablas.asignaciones
  validar(campos, req.body)
  const { id_cliente, id_equipo, fecha_asignacion } = req.body
  const id = await transaccion(async con => {
    await buscar(con, 'clientes', id_cliente)
    const [r] = await con.query("UPDATE equipos SET estado = 'asignado' WHERE id_equipo = ? AND estado = 'disponible'", [id_equipo])
    if (!r.affectedRows) throw fallo(409, 'El equipo no está disponible')
    const [a] = await con.query('INSERT INTO asignaciones SET ?', { id_cliente, id_equipo, fecha_asignacion, estado: 'activa' })
    return a.insertId
  })
  res.status(201).json(await buscar(db, 'asignaciones', id))
}))
app.put('/api/asignaciones/:id', ruta(async (req, res) => {
  if (req.body?.estado !== 'finalizada') throw fallo(400, 'Solo se puede finalizar una asignación')
  await transaccion(async con => {
    const a = await buscar(con, 'asignaciones', req.params.id)
    if (a.estado !== 'activa') throw fallo(409, 'La asignación ya está finalizada')
    await con.query("UPDATE asignaciones SET estado = 'finalizada' WHERE id_asignacion = ?", [a.id_asignacion])
    await estadoEquipo(con, a.id_equipo, 'disponible')
  })
  res.json(await buscar(db, 'asignaciones', req.params.id))
}))
app.delete('/api/asignaciones/:id', ruta(async (req, res) => {
  await transaccion(async con => {
    const a = await buscar(con, 'asignaciones', req.params.id)
    await con.query('DELETE FROM asignaciones WHERE id_asignacion = ?', [a.id_asignacion])
    if (a.estado === 'activa') await estadoEquipo(con, a.id_equipo, 'disponible')
  })
  res.status(204).end()
}))

for (const [tabla, { id, campos }] of Object.entries(tablas)) {
  app.get(`/api/${tabla}`, ruta(async (req, res) => {
    const [filas] = await db.query('SELECT * FROM ?? ORDER BY ??', [tabla, id])
    res.json(filas)
  }))
  app.get(`/api/${tabla}/:id`, ruta(async (req, res) => res.json(await buscar(db, tabla, req.params.id))))
  if (tabla === 'asignaciones') continue
  const datos = body => { validar(campos, body); return Object.fromEntries(Object.keys(campos).map(n => [n, body[n]])) }
  app.post(`/api/${tabla}`, ruta(async (req, res) => {
    const d = datos(req.body)
    const [r] = await db.query('INSERT INTO ?? SET ?', [tabla, d])
    res.status(201).json(await buscar(db, tabla, d[id] || r.insertId))
  }))
  app.put(`/api/${tabla}/:id`, ruta(async (req, res) => {
    await buscar(db, tabla, req.params.id)
    const d = datos({ ...req.body, [id]: req.params.id })
    if (tabla === 'equipos') {
      const [[a]] = await db.query("SELECT COUNT(*) n FROM asignaciones WHERE id_equipo = ? AND estado = 'activa'", [req.params.id])
      if ((a.n > 0) !== (d.estado === 'asignado')) throw fallo(409, 'El estado se cambia desde Asignaciones')
    }
    delete d[id]
    await db.query('UPDATE ?? SET ? WHERE ?? = ?', [tabla, d, id, req.params.id])
    res.json(await buscar(db, tabla, req.params.id))
  }))
  app.delete(`/api/${tabla}/:id`, ruta(async (req, res) => {
    await buscar(db, tabla, req.params.id)
    await db.query('DELETE FROM ?? WHERE ?? = ?', [tabla, id, req.params.id])
    res.status(204).end()
  }))
}

app.use((e, req, res, next) => {
  if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Ya existe un registro con esos datos' })
  if (e.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ message: 'No se puede eliminar: tiene asignaciones' })
  if (!e.status) console.error(e)
  res.status(e.status || 500).json({ message: e.status ? e.message : 'Error interno del servidor' })
})

if (require.main === module) app.listen(3000, () => console.log('API lista en http://localhost:3000/api'))
module.exports = app
