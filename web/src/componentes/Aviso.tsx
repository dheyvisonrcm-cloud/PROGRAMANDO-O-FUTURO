import type { ComponentType, ReactNode, SVGProps } from 'react'
import IconeDormindo from '../assets/icones/bedtime.svg?react'
import IconeSemGps from '../assets/icones/location-off.svg?react'
import IconeSol from '../assets/icones/wb-sunny.svg?react'
import IconeVerificado from '../assets/icones/verified.svg?react'
import IconeRelogio from '../assets/icones/schedule.svg?react'
import IconeForaDoLocal from '../assets/icones/wrong-location.svg?react'
import './Aviso.css'

export type VarianteAviso =
  | 'dormindo'
  | 'dormindo-sem-gps'
  | 'acordado'
  | 'resgatado'
  | 'sessao-expirada'
  | 'aviso-noite'
  | 'erro-noite'

const ICONES: Record<VarianteAviso, ComponentType<SVGProps<SVGSVGElement>>> = {
  dormindo: IconeDormindo,
  'dormindo-sem-gps': IconeSemGps,
  acordado: IconeSol,
  resgatado: IconeVerificado,
  'sessao-expirada': IconeRelogio,
  'aviso-noite': IconeSol,
  'erro-noite': IconeForaDoLocal,
}

type Props = {
  variante: VarianteAviso
  children: ReactNode
}

/** Aviso de estado (componentes.md §11): ícone de 22 + texto de 14. Anunciado pelo leitor de tela. */
export default function Aviso({ variante, children }: Props) {
  const Icone = ICONES[variante]
  return (
    <div className={`aviso aviso--${variante}`} role={variante === 'erro-noite' ? 'alert' : 'status'}>
      <Icone className="aviso__icone" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
