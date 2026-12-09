import IconeErro from '../assets/icones/error.svg?react'
import './MensagemErro.css'

type Props = {
  /** Texto do erro; vazio ou null não mostra nada, mas mantém a região anunciada pelo leitor de tela. */
  mensagem?: string | null
  id?: string
}

/**
 * Mensagem de erro sobre fundo claro (componentes.md §1 e §4): 14/600 em --erro, com o ícone error.
 * Fica acima do botão ou abaixo do campo. A região é aria-live para o leitor de tela anunciar.
 */
export default function MensagemErro({ mensagem, id }: Props) {
  return (
    <div id={id} className="mensagem-erro" aria-live="polite">
      {mensagem ? (
        <>
          <IconeErro aria-hidden="true" className="mensagem-erro__icone" />
          <span>{mensagem}</span>
        </>
      ) : null}
    </div>
  )
}
