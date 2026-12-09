import { useId, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import IconeOlho from '../assets/icones/visibility.svg?react'
import IconeOlhoFechado from '../assets/icones/visibility-off.svg?react'
import { formatarCodigo } from '../geo'
import MensagemErro from './MensagemErro'
import './Campo.css'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> & {
  rotulo: string
  /** Ícone de 22 à esquerda, em --azul-janela. */
  icone?: ReactNode
  /**
   * texto/email: campo comum.
   * senha: com o botão de mostrar/ocultar.
   * codigo: código do QR, fonte mono e máscara XXXX-XXXX.
   */
  tipo?: 'texto' | 'email' | 'senha' | 'codigo'
  valor: string
  aoMudar: (valor: string) => void
  /** Mensagem de erro abaixo do campo. */
  erro?: string | null
  /** Conteúdo abaixo do campo quando não há erro (ex.: a dica de senha do Cadastro). */
  dica?: ReactNode
}

/** Campo de texto (componentes.md §4). */
export default function Campo({
  rotulo,
  icone,
  tipo = 'texto',
  valor,
  aoMudar,
  erro,
  dica,
  disabled,
  className,
  ...resto
}: Props) {
  const id = useId()
  const idAbaixo = `${id}-abaixo`
  const [senhaVisivel, setSenhaVisivel] = useState(false)

  const tipoInput = tipo === 'email' ? 'email' : tipo === 'senha' && !senhaVisivel ? 'password' : 'text'

  const extras: InputHTMLAttributes<HTMLInputElement> =
    tipo === 'codigo'
      ? { autoCapitalize: 'characters', autoComplete: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 9 }
      : tipo === 'email'
        ? { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, inputMode: 'email' }
        : {}

  function aoDigitar(evento: ChangeEvent<HTMLInputElement>) {
    const texto = evento.target.value
    aoMudar(tipo === 'codigo' ? formatarCodigo(texto) : texto)
  }

  const classes = [
    'campo',
    tipo === 'codigo' && 'campo--codigo',
    erro && 'campo--erro',
    disabled && 'campo--desabilitado',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <label className="campo__rotulo" htmlFor={id}>
        {rotulo}
      </label>
      <div className="campo__caixa">
        {icone && (
          <span className="campo__icone" aria-hidden="true">
            {icone}
          </span>
        )}
        <input
          {...extras}
          {...resto}
          id={id}
          className="campo__entrada"
          type={tipoInput}
          value={valor}
          onChange={aoDigitar}
          disabled={disabled}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro || dica ? idAbaixo : undefined}
        />
        {tipo === 'senha' && (
          <button
            type="button"
            className="campo__acao toque-48"
            onClick={() => setSenhaVisivel((v) => !v)}
            aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={senhaVisivel}
            disabled={disabled}
          >
            {senhaVisivel ? <IconeOlhoFechado aria-hidden="true" /> : <IconeOlho aria-hidden="true" />}
          </button>
        )}
      </div>
      {erro ? (
        <MensagemErro id={idAbaixo} mensagem={erro} />
      ) : (
        dica && (
          <div id={idAbaixo} className="campo__dica">
            {dica}
          </div>
        )
      )}
    </div>
  )
}
