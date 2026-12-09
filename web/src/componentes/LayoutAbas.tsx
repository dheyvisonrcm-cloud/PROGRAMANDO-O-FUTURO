import { Outlet } from 'react-router'
import BarraAbas from './BarraAbas'
import './LayoutAbas.css'

/** As 4 telas principais (Mapa, Missões, Álbum e Perfil), com a Barra de abas na base. */
export default function LayoutAbas() {
  return (
    <div className="layout-abas">
      <div className="layout-abas__conteudo">
        <Outlet />
      </div>
      <BarraAbas />
    </div>
  )
}
