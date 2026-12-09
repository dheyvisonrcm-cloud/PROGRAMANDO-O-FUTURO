import { useEffect, useState } from 'react'
import * as api from '../api'
import IconeSemConexao from '../assets/icones/cloud-off.svg?react'
import './FaixaSemConexao.css'

/** Tempo mínimo de "Tentando…": sem internet a falha é imediata, e o toque precisa de resposta visível. */
const TEMPO_MINIMO_TENTANDO_MS = 800

/**
 * Faixa "Sem conexão" (componentes.md §19), sobre qualquer tela (RNF03).
 * Aparece com o evento "offline" do navegador ou quando uma chamada do api.ts falha por rede;
 * some com o evento "online" ou quando uma chamada recebe resposta do servidor.
 * "Tentar de novo" chama GET /: se responder, a faixa some.
 */
export default function FaixaSemConexao() {
  const [semConexao, setSemConexao] = useState(() => !navigator.onLine)
  const [tentando, setTentando] = useState(false)

  useEffect(() => {
    const cair = () => setSemConexao(true)
    const voltar = () => setSemConexao(false)
    window.addEventListener('offline', cair)
    window.addEventListener('online', voltar)
    api.eventosApi.addEventListener('sem-conexao', cair)
    api.eventosApi.addEventListener('conectado', voltar)
    return () => {
      window.removeEventListener('offline', cair)
      window.removeEventListener('online', voltar)
      api.eventosApi.removeEventListener('sem-conexao', cair)
      api.eventosApi.removeEventListener('conectado', voltar)
    }
  }, [])

  if (!semConexao) return null

  const tentarDeNovo = async () => {
    if (tentando) return
    setTentando(true)
    const tempoMinimo = new Promise((fim) => window.setTimeout(fim, TEMPO_MINIMO_TENTANDO_MS))
    // O resultado chega pelos eventos: "conectado" esconde a faixa, "sem-conexao" a mantém.
    await Promise.allSettled([api.status(), tempoMinimo])
    setTentando(false)
  }

  return (
    <div className="faixa-sem-conexao" role="alert">
      <IconeSemConexao className="faixa-sem-conexao__icone" aria-hidden="true" />
      <div className="faixa-sem-conexao__textos">
        <span className="faixa-sem-conexao__titulo">Sem conexão</span>
        <span className="faixa-sem-conexao__apoio">
          O RecGO precisa de internet. Confira o Wi-Fi ou os dados móveis.
        </span>
      </div>
      <button
        type="button"
        className="faixa-sem-conexao__botao toque-48"
        onClick={tentarDeNovo}
        aria-busy={tentando || undefined}
      >
        {/* Os dois rótulos ocupam o mesmo lugar: o botão tem sempre a largura do maior. */}
        <span className={tentando ? 'faixa-sem-conexao__rotulo--oculto' : undefined}>Tentar de novo</span>
        <span className={tentando ? undefined : 'faixa-sem-conexao__rotulo--oculto'}>Tentando…</span>
      </button>
    </div>
  )
}
