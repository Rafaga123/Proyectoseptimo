import Navbar from '../components/landing/navbar'
import Hero from '../components/landing/hero'
import About from '../components/landing/about'
import CtaFinal from '../components/landing/cta-final'
import Footer from '../components/landing/footer'
import { useTema } from '../hooks/use-tema'

// Landing ligera: presentación, simulador de ejemplo, qué es la plataforma y acceso a registro/login.
// Las especificaciones detalladas, flujo y perfiles viven en /informacion.
export default function Landing() {
  const tema = useTema((s) => s.tema)

  return (
    <div className="bmp" data-theme={tema}>
      <Navbar />
      <main>
        <Hero />
        <About />
        <CtaFinal />
      </main>
      <Footer />
    </div>
  )
}
