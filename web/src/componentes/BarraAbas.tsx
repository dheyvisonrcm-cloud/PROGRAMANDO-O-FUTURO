import type { ComponentType, SVGProps } from 'react'
import { NavLink } from 'react-router'
import IconeMapa from '../assets/icones/map.svg?react'
import IconeMapaCheio from '../assets/icones/map-preenchido.svg?react'
import IconeMissoes from '../assets/icones/flag.svg?react'
import IconeMissoesCheio from '../assets/icones/flag-preenchido.svg?react'
import IconeAlbum from '../assets/icones/photo-album.svg?react'
import IconeAlbumCheio from '../assets/icones/photo-album-preenchido.svg?react'
import IconePerfil from '../assets/icones/person.svg?react'
import IconePerfilCheio from '../assets/icones/person-preenchido.svg?react'
import './BarraAbas.css'

type Icone = ComponentType<SVGProps<SVGSVGElement>>

const ABAS: { para: string; rotulo: string; icone: Icone; iconeAtivo: Icone }[] = [
  { para: '/mapa', rotulo: 'Mapa', icone: IconeMapa, iconeAtivo: IconeMapaCheio },
  { para: '/missoes', rotulo: 'Missões', icone: IconeMissoes, iconeAtivo: IconeMissoesCheio },
  { para: '/album', rotulo: 'Álbum', icone: IconeAlbum, iconeAtivo: IconeAlbumCheio },
  { para: '/perfil', rotulo: 'Perfil', icone: IconePerfil, iconeAtivo: IconePerfilCheio },
]

/** Barra de abas (componentes.md §6): Mapa, Missões, Álbum e Perfil. A aba ativa recebe aria-current="page". */
export default function BarraAbas() {
  return (
    <nav className="barra-abas" aria-label="Navegação principal">
      {ABAS.map(({ para, rotulo, icone: Vazado, iconeAtivo: Cheio }) => (
        <NavLink key={para} to={para} className="barra-abas__aba">
          {({ isActive }) => (
            <>
              <span className="barra-abas__arco">
                {isActive ? <Cheio aria-hidden="true" /> : <Vazado aria-hidden="true" />}
              </span>
              <span className="barra-abas__rotulo">{rotulo}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
