// Contexto da sessão e o hook useSessao. O provedor e os guardas estão em sessao.tsx
// (separados para o fast refresh do Vite funcionar: um arquivo de componentes só exporta componentes).
import { createContext, useContext } from 'react'
import type * as api from './api'

export type Sessao = {
  token: string | null
  perfil: api.Perfil | null
  diario: api.Diario | null
  /** Ids dos monumentos já resgatados (conquistas do diário). */
  resgatados: ReadonlySet<number>
  /** false até GET / responder. Enquanto isso, o App mostra a tela "Acordando o servidor…". */
  servidorAcordado: boolean
  demoMode: boolean
  /** true depois de um 401/403 em rota privada, até o próximo login. O Login mostra o aviso. */
  sessaoExpirada: boolean
  /** Guarda o token do login (ou do visitante) e carrega perfil e conquistas. */
  entrar: (resposta: api.TokenResposta) => Promise<void>
  /** Apaga o token e os dados do usuário. */
  sair: () => void
  /** Busca de novo o perfil e as conquistas (depois de resgate, quiz, favorito...). */
  recarregar: () => Promise<void>
}

export const ContextoSessao = createContext<Sessao | null>(null)

export function useSessao(): Sessao {
  const sessao = useContext(ContextoSessao)
  if (!sessao) throw new Error('useSessao precisa estar dentro de <SessaoProvider>')
  return sessao
}
