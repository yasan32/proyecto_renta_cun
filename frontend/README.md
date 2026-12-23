# Frontend: Renta de computadores (React + Vite + Bootstrap)

    npm install
    npm run dev      # http://localhost:5173

Sin `VITE_API_URL` usa datos ficticios en memoria.
Para conectar el backend: copia `.env.example` a `.env`, pon
`VITE_API_URL=http://localhost:3000/api` y reinicia.

## Lo que el backend debe ofrecer
- GET, POST en /equipos, /clientes, /asignaciones
- GET, PUT, DELETE en /{recurso}/:id
- PUT /asignaciones/:id recibe solo {estado}
- Errores: {"message": "..."} con 400, 404, 409 o 500
- Al asignar, el equipo pasa a `asignado`; al finalizar o borrar una asignación activa, a `disponible`
- Activar CORS
