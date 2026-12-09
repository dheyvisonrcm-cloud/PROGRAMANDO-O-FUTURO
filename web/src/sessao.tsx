// Sessão do usuário (D7 do design): token, perfil (/usuarios/me), conquistas (/diario)
// e modo demo (GET /). É o único useContext do usuário, como pede o CLAUDE.md.
// O contexto e o hook useSessao ficam em contextoSessao.ts.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import * as api from './api'
import { ContextoSessao, useSessao, type Sessao } from './contextoSessao'

type DadosUsuario = [api.Perfil, api.Diario]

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

  // Ao abrir o app: modo demo e, se já houver token, perfil e conquistas.
  useEffect(() => {
    api
      .status()
      .then((s) => setDemoMode(s.demo_mode === true))
      .catch(() => setDemoMode(false))
    buscarDadosUsuario().then(aplicar)
  }, [aplicar])

  const resgatados = useMemo(
    () => new Set(diario?.conquistas.map((c) => c.id_monumento) ?? []),
    [diario],
  )

  const valor = useMemo<Sessao>(
    () => ({ token, perfil, diario, resgatados, demoMode, sessaoExpirada, entrar, sair, recarregar }),
    [token, perfil, diario, resgatados, demoMode, sessaoExpirada, entrar, sair, recarregar],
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
