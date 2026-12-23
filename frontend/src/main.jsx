import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'
import Dashboard from './pages/Dashboard'
import Lista from './pages/Lista'
import Formulario from './pages/Formulario'
import Detalle from './pages/Detalle'
import Asignaciones from './pages/Asignaciones'

const menu = [['/', 'Inicio'], ['/equipos', 'Equipos'], ['/clientes', 'Clientes'], ['/asignaciones', 'Asignaciones']]

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <header className="barra"><div className="container d-flex flex-wrap gap-3 py-3">
      <strong className="me-auto">Renta de computadores</strong>
      <nav className="d-flex flex-wrap gap-3">{menu.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'}>{t}</NavLink>)}</nav>
    </div></header>
    <main className="container py-4">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        {['equipos', 'clientes'].map(r => [
          <Route key={r} path={`/${r}`} element={<Lista key={r} recurso={r} />} />,
          <Route key={r + 'n'} path={`/${r}/nuevo`} element={<Formulario key={r} recurso={r} />} />,
          <Route key={r + 'e'} path={`/${r}/:id/editar`} element={<Formulario key={r} recurso={r} />} />,
          <Route key={r + 'd'} path={`/${r}/:id`} element={<Detalle key={r} recurso={r} />} />
        ])}
        <Route path="/asignaciones" element={<Asignaciones />} />
        <Route path="*" element={<p>Esta página no existe.</p>} />
      </Routes>
    </main>
  </BrowserRouter>
)
