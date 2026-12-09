import Spinner from './Spinner'
import './TelaAcordando.css'

/**
 * Tela "Acordando o servidor…" (componentes.md §20). O App mostra no lugar das telas
 * enquanto GET / não responde, e ela some sozinha quando a API responde.
 */
export default function TelaAcordando() {
  return (
    <main className="tela-acordando" aria-busy="true">
      <img
        className="tela-acordando__logo"
        src="/marca/recgo-logo.webp"
        alt="RecGO"
        width={220}
        height={73}
      />
      <Spinner tamanho={56} espessura={5} className="tela-acordando__spinner" />
      <div className="tela-acordando__textos" role="status">
        <h1 className="tela-acordando__titulo">Acordando o servidor…</h1>
        <p className="tela-acordando__apoio">Na primeira vez do dia isso pode levar até 1 minuto.</p>
      </div>
    </main>
  )
}
