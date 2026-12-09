// Sessão do usuário (D7 do design): token, perfil (/usuarios/me), conquistas (/diario),
// servidor acordado e modo demo (GET /). É o único useContext do usuário, como pede o CLAUDE.md.
// O contexto e o hook useSessao ficam em contextoSessao.ts.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import * as api from './api'
import { ContextoSessao, useSessao, type Sessao } from './contextoSessao'

type DadosUsuario = [api.Perfil, api.Diario]

/** Intervalo entre as chamadas a GET / enquanto o servidor não responde. */
const INTERVALO_ACORDAR_MS = 3000

/** Perfil e diário do usuário logado, ou null sem token ou com erro da API. */
async function buscarDadosUsuario(): Promise<DadosUsuario | null> {
  if (!api.lerToken()) return null
  try {
    return await Promise.all([api.meuPerfil(), api.obterDiario()])
  } catch (erro) {
    // Sessão expirada já é tratada pelo evento; sem conexão, os dados antigos continuam na tela.
    if (erro instanceof api.ErroApi) return null
    throw erro
  }
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => api.lerToken())
  const [perfil, setPerfil] = useState<api.Perfil | null>(null)
  const [diario, setDiario] = useState<api.Diario | null>(null)
  const [servidorAcordado, setServidorAcordado] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const [sessaoExpirada, setSessaoExpirada] = useState(false)

  const aplicar = useCallback((dados: DadosUsuario | null) => {
    if (!dados) return
    setPerfil(dados[0])
    setDiario(dados[1])
  }, [])

  const limparDados = useCallback(() => {
    setToken(null)
    setPerfil(null)
    setDiario(null)
  }, [])

  const recarregar = useCallback(() => buscarDadosUsuario().then(aplicar), [aplicar])

  const entrar = useCallback(
    async (resposta: api.TokenResposta) => {
      api.guardarToken(resposta.access_token)
      setToken(resposta.access_token)
      setSessaoExpirada(false)
      await recarregar()
    },
    [recarregar],
  )

  const sair = useCallback(() => {
    api.limparToken()
    setSessaoExpirada(false)
    limparDados()
  }, [limparDados])

  // 401/403 em rota privada: o api.ts já apagou o token; aqui a sessão acaba e o guarda leva ao login.
  useEffect(() => {
    const aoExpirar = () => {
      limparDados()
      setSessaoExpirada(true)
    }
    api.eventosApi.addEventListener('sessao-expirada', aoExpirar)
    return () => api.eventosApi.removeEventListener('sessao-expirada', aoExpirar)
  }, [limparDados])

  // Ao abrir o app: chama GET / até o servidor responder (o Render gratuito leva ~50 s para acordar)
  // e lê o modo demo. Essa espera não aciona a faixa "Sem conexão": com o servidor dormindo, o Render
  // responde sem CORS e o navegador acusa falha de rede mesmo com internet. Sem internet de fato,
  // a faixa aparece pelo evento "offline" do navegador.
  useEffect(() => {
    const controle = new AbortController()
    let proxima = 0
    const tentar = () => {
      api
        .status({ sinal: controle.signal, avisarSemConexao: false })
        .then((s) => {
          setDemoMode(s.demo_mode === true)
          setServidorAcordado(true)
        })
        .catch((erro: unknown) => {
          if (controle.signal.aborted) return
          if (erro instanceof api.ErroApi && erro.tipo === 'configuracao') {
            console.error(erro.message)
            return
          }
          proxima = window.setTimeout(tentar, INTERVALO_ACORDAR_MS)
        })
    }
    tentar()
    return () => {
      controle.abort()
      window.clearTimeout(proxima)
    }
  }, [])

  // Com o servidor acordado: se já houver token, perfil e conquistas.
  useEffect(() => {
    if (servidorAcordado) buscarDadosUsuario().then(aplicar)
  }, [servidorAcordado, aplicar])

  const resgatados = useMemo(
    () => new Set(diario?.conquistas.map((c) => c.id_monumento) ?? []),
    [diario],
  )

  const valor = useMemo<Sessao>(
    () => ({
      token,
      perfil,
      diario,
      resgatados,
      servidorAcordado,
      demoMode,
      sessaoExpirada,
      entrar,
      sair,
      recarregar,
    }),
    [token, perfil, diario, resgatados, servidorAcordado, demoMode, sessaoExpirada, entrar, sair, recarregar],
  )

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>
}

/** Guarda das rotas privadas: sem token, vai para /login, lembrando de onde veio. */
export function RotaPrivada() {
  const { token } = useSessao()
  const local = useLocation()
  if (!token) return <Navigate to="/login" replace state={{ de: local.pathname + local.search }} />
  return <Outlet />
}

/** Login e Cadastro: quem já tem token vai direto ao mapa. */
export function SoSemLogin() {
  const { token } = useSessao()
  if (token) return <Navigate to="/mapa" replace />
  return <Outlet />
}
