import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'
import IconeRaio from '../assets/icones/bolt.svg?react'
import Spinner from './Spinner'
import './Botao.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * principal: terracota com sombra dura (componentes.md §1).
   * secundario: contorno azul-profundo (§2).
   * demo: tracejado azul-janela com o ícone bolt ("Teleportar · modo demo").
   * escuro: preenchido em azul-profundo ("Ativar localização").
   */
  variante?: 'principal' | 'secundario' | 'demo' | 'escuro'
  /** Principal: 40 de altura visual, com área de toque de 48. Secundário: 48. */
  compacto?: boolean
  /** Botão principal sobre o fundo --noite (Escanear QR): sombra mais escura. */
  sobreNoite?: boolean
  /** Mostra o spinner e não responde ao toque, sem mudar para o visual desabilitado. */
  carregando?: boolean
  /** Texto durante o carregamento, no gerúndio ("Entrando…"). Sem ele, fica o texto normal. */
  textoCarregando?: string
  /** Ícone opcional (20–22 px), à esquerda. */
  icone?: ReactNode
  /** Põe o ícone depois do texto ("Próxima camada →"). */
  iconeNoFim?: boolean
}

export default function Botao({
  variante = 'principal',
  compacto = false,
  sobreNoite = false,
  carregando = false,
  textoCarregando,
  icone,
  iconeNoFim = false,
  className,
  children,
  onClick,
  type = 'button',
  ...resto
}: Props) {
  const classes = [
    'botao',
    `botao--${variante}`,
    compacto && 'botao--compacto',
    compacto && variante === 'principal' && 'toque-48',
    sobreNoite && 'botao--noite',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  function aoClicar(evento: MouseEvent<HTMLButtonElement>) {
    if (carregando) {
      evento.preventDefault()
      return
    }
    onClick?.(evento)
  }

  const iconeFinal = icone ?? (variante === 'demo' ? <IconeRaio aria-hidden="true" /> : null)

  return (
    <button
      {...resto}
      type={type}
      className={classes}
      onClick={aoClicar}
      aria-busy={carregando || undefined}
      data-carregando={carregando || undefined}
    >
      {carregando ? (
        <Spinner tamanho={variante === 'principal' ? 20 : 18} />
      ) : (
        iconeFinal && !iconeNoFim && <span className="botao__icone">{iconeFinal}</span>
      )}
      <span>{carregando && textoCarregando ? textoCarregando : children}</span>
      {!carregando && iconeFinal && iconeNoFim && <span className="botao__icone">{iconeFinal}</span>}
    </button>
  )
}
