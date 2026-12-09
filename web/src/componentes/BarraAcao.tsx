import type { ReactNode } from 'react'
import { useTecladoAberto } from './useTecladoAberto'
import './BarraAcao.css'

type Props = {
  children: ReactNode
  /** Fundo --noite (Escanear QR). */
  escura?: boolean
}

/**
 * Barra de ação fixa (componentes.md §7), com 1 ou 2 botões empilhados.
 * Deve ser o último filho da coluna da tela: fica presa na base com sticky, sem cobrir o conteúdo.
 * Com o teclado aberto, deixa de ficar presa e os botões vão para logo abaixo do conteúdo (campo).
 */
export default function BarraAcao({ children, escura = false }: Props) {
  const tecladoAberto = useTecladoAberto()
  const classes = ['barra-acao', escura && 'barra-acao--escura', tecladoAberto && 'barra-acao--teclado']
    .filter(Boolean)
    .join(' ')
  return <div className={classes}>{children}</div>
}
