// Define las columnas y validaciones de cada entidad
export const config = {
  equipos: { titulo: 'Equipos', uno: 'equipo', id: 'id_equipo', campos: [
    { n: 'id_equipo', t: 'Número de activo', p: '\\d{3,8}', ayuda: 'De 3 a 8 dígitos', fijo: true },
    { n: 'modelo', t: 'Modelo', p: '.{3,100}', ayuda: 'Mínimo 3 caracteres' },
    { n: 'serial', t: 'Serial', p: '[A-Za-z0-9\\-]{4,50}', ayuda: 'Letras y números, mínimo 4' },
    { n: 'estado', t: 'Estado', opciones: ['disponible', 'asignado', 'mantenimiento'] }
  ] },
  clientes: { titulo: 'Clientes', uno: 'cliente', id: 'id_cliente', campos: [
    { n: 'nombre', t: 'Nombre', p: '.{3,100}', ayuda: 'Mínimo 3 caracteres' },
    { n: 'area', t: 'Área', p: '.{2,50}', ayuda: 'Mínimo 2 caracteres' },
    { n: 'correo', t: 'Correo', type: 'email', ayuda: 'Escribe un correo válido' },
    { n: 'cedula', t: 'Cédula', p: '\\d{6,10}', ayuda: 'De 6 a 10 dígitos' },
    { n: 'celular', t: 'Celular', p: '3\\d{9}', ayuda: '10 dígitos, empieza por 3' },
    { n: 'puesto', t: 'Puesto', p: '.{2,100}', ayuda: 'Mínimo 2 caracteres' }
  ] }
}
