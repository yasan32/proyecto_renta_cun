import { useCallback, useEffect, useState } from 'react'
export function useDatos(cargar, deps = []) {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const recargar = useCallback(() => cargar().then(setDatos).catch(e => setError(e.message)), deps)
  useEffect(() => { recargar() }, [recargar])
  return { datos, error, setError, recargar }
}
export const Aviso = ({ error }) => error ? <div className="alert alert-danger" role="alert">{error}</div> : null
