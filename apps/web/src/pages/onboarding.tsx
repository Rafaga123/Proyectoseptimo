import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/shared/logo'
import ThemeToggle from '../components/shared/theme-toggle'
import Progreso from '../components/onboarding/progreso'
import PasoPerfil from '../components/onboarding/paso-perfil'
import PasoDetalles from '../components/onboarding/paso-detalles'
import PasoResumen from '../components/onboarding/paso-resumen'
import { useTema } from '../hooks/use-tema'
import { useProfileStore } from '../store/profile'
import { obtenerUsuarioActual } from '../services/auth'
import { guardarPerfilUsuario } from '../services/profile'

export default function Onboarding() {
  const navigate = useNavigate()
  const tema = useTema((s) => s.tema)
  const usuario = obtenerUsuarioActual()

  const {
    pasoActual,
    datos,
    setPaso,
    seleccionarPerfil,
    actualizarGamer,
    actualizarDiseno,
    toggleSoftwareDiseno,
    actualizarProductividad,
    setPresupuesto,
    setExperiencia,
    marcarOmitido,
  } = useProfileStore()

  const [errorPaso, setErrorPaso] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Si alguien recarga en paso 2 o 3 sin perfil elegido, vuelve al paso 1 de forma segura.
  const pasoSeguro = pasoActual > 1 && !datos.perfil ? 1 : pasoActual

  function avanzar() {
    setErrorPaso('')
    if (pasoSeguro === 1) {
      if (!datos.perfil) {
        setErrorPaso('Elige un perfil de uso para continuar, o selecciona "Prefiero definirlo después".')
        return
      }
      setPaso(2)
      return
    }
    if (pasoSeguro === 2) {
      setPaso(3)
    }
  }

  function retroceder() {
    setErrorPaso('')
    if (pasoSeguro === 2) setPaso(1)
    else if (pasoSeguro === 3) setPaso(2)
  }

  async function finalizar() {
    setErrorPaso('')
    setGuardando(true)
    try {
      await guardarPerfilUsuario({ ...datos, omitido: false })
      navigate('/workspace')
    } catch {
      setErrorPaso('No pudimos guardar tu perfil. Inténtalo de nuevo en unos segundos.')
    } finally {
      setGuardando(false)
    }
  }

  async function omitirPorAhora() {
    setErrorPaso('')
    marcarOmitido()
    setGuardando(true)
    try {
      await guardarPerfilUsuario({ ...datos, omitido: true })
      navigate('/workspace')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="bmp onboarding-page" data-theme={tema}>
      <header className="bmp-wrap auth-top">
        <Link to="/" aria-label="Build My PC, volver al inicio">
          <Logo />
        </Link>
        <div className="onb-top-actions">
          <ThemeToggle />
          <Link to="/" className="auth-back">
            Volver al inicio
          </Link>
        </div>
      </header>

      <main className="bmp-wrap onb-main">
        <div className="onb-card">
          {usuario?.username && (
            <p className="onb-greeting">
              Cuenta lista para <strong>@{usuario.username}</strong> — define cómo usarás tu PC.
            </p>
          )}

          <Progreso
            pasoActual={pasoSeguro}
            tienePerfil={Boolean(datos.perfil)}
            onIrPaso={(paso) => {
              setErrorPaso('')
              setPaso(paso)
            }}
          />

          {pasoSeguro === 1 && (
            <PasoPerfil
              seleccionado={datos.perfil}
              error={errorPaso}
              onSeleccionar={(p) => {
                setErrorPaso('')
                seleccionarPerfil(p)
              }}
            />
          )}

          {pasoSeguro === 2 && datos.perfil && (
            <PasoDetalles
              perfil={datos.perfil}
              gamer={datos.gamer}
              diseno={datos.diseno}
              productividad={datos.productividad}
              onGamer={actualizarGamer}
              onDiseno={actualizarDiseno}
              onToggleSoftware={toggleSoftwareDiseno}
              onProductividad={actualizarProductividad}
            />
          )}

          {pasoSeguro === 3 && (
            <>
              {errorPaso && (
                <p className="auth-alert" role="alert">
                  {errorPaso}
                </p>
              )}
              <PasoResumen
                datos={datos}
                onPresupuesto={setPresupuesto}
                onExperiencia={setExperiencia}
                onIrPaso={(paso) => {
                  setErrorPaso('')
                  setPaso(paso)
                }}
              />
            </>
          )}

          <footer className="onb-footer">
            <div className="onb-footer-left">
              {pasoSeguro > 1 && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={retroceder}
                  disabled={guardando}
                >
                  Atrás
                </button>
              )}
              <button
                type="button"
                className="onb-skip-btn"
                onClick={omitirPorAhora}
                disabled={guardando}
              >
                Prefiero definirlo después
              </button>
            </div>

            {pasoSeguro < 3 ? (
              <button type="button" className="btn btn-primary btn-lg" onClick={avanzar}>
                Continuar
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={finalizar}
                disabled={guardando}
              >
                {guardando ? 'Guardando perfil...' : 'Guardar perfil e ir al simulador'}
              </button>
            )}
          </footer>
        </div>
      </main>
    </div>
  )
}
