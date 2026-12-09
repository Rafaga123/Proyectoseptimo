import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Reinicia el scroll al cambiar de ruta y resuelve anclas como /#que-es.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
      // Si el elemento aún no está montado, reintenta en el siguiente frame.
      const raf = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      })
      return () => cancelAnimationFrame(raf)
    }

    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
