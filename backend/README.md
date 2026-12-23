# API de renta de computadores (Express + MariaDB de XAMPP)
1. Importar `base_datos.sql` en phpMyAdmin (crea `renta_demo`, con datos ficticios).
2. `npm install` y `npm start`.

| Método | Ruta | Respuestas |
|---|---|---|
| GET | /api/{equipos, clientes, asignaciones} | 200 |
| GET | /api/{recurso}/:id | 200, 404 |
| POST | /api/{recurso} | 201, 400, 409 |
| PUT | /api/{recurso}/:id | 200, 400, 404, 409 |
| DELETE | /api/{recurso}/:id | 204, 404, 409 |
