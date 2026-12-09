import './Spinner.css'

type Props = {
  /** Diâmetro em px (20 no botão principal, 18 no secundário, 56 na tela "Acordando"). */
  tamanho?: number
  /** Largura do anel em px. */
  espessura?: number
  /** Classe extra, para trocar as cores do anel (ex.: tela "Acordando"). */
  className?: string
}

/** Anel girando na cor do texto (currentColor). É decorativo: o texto ao lado diz o que está acontecendo. */
export default function Spinner({ tamanho = 20, espessura = 3, className }: Props) {
  return (
    <span
      className={className ? `spinner ${className}` : 'spinner'}
      aria-hidden="true"
      style={{ width: tamanho, height: tamanho, borderWidth: espessura }}
    />
  )
}
