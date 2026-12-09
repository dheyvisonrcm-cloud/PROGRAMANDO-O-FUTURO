import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './LinkTexto.css'

type Props = {
  children: ReactNode
  className?: string
} & ({ para: string; onClick?: never } | { para?: never; onClick: () => void })

/**
 * Link de texto (componentes.md §3): 15/700 em --azul-janela, sublinhado.
 * A área de toque sobe para 48 de altura sem mudar o tamanho do texto.
 * Com `para`, navega; com `onClick`, é um botão.
 */
export default function LinkTexto({ para, onClick, children, className }: Props) {
  const classes = ['link-texto', className].filter(Boolean).join(' ')
  if (para !== undefined) {
    return (
      <Link to={para} className={classes}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={classes} onClick={onClick}>
      {children}
    </button>
  )
}
