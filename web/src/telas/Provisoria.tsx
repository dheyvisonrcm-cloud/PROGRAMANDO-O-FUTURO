// TELAS PROVISÓRIAS (tarefa 2.5): só para as rotas existirem. Cada uma é trocada pela tela
// real no bloco 3 (núcleo) ou no bloco 5/6. O Login provisório já entra de verdade, para testar o guarda.
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import IconeEmail from '../assets/icones/mail.svg?react'
import IconeCadeado from '../assets/icones/lock.svg?react'
import * as api from '../api'
import Aviso from '../componentes/Aviso'
import Botao from '../componentes/Botao'
import Campo from '../componentes/Campo'
import MensagemErro from '../componentes/MensagemErro'
import { useSessao } from '../contextoSessao'

const estiloTela = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--esp-4)',
  padding: 'var(--topo-tela) var(--margem-tela) var(--esp-6)',
} as const

export function TelaProvisoria({ titulo }: { titulo: string }) {
  const { id } = useParams()
  const { perfil, resgatados, demoMode, sair } = useSessao()
  return (
    <main style={estiloTela}>
      <h1 style={{ fontSize: 'var(--texto-titulo)', fontWeight: 800, lineHeight: 1.15 }}>
        {titulo}
        {id ? ` ${id}` : ''}
      </h1>
      <p>Tela provisória. A tela real entra nas próximas tarefas.</p>
      {perfil && (
        <p>
          {perfil.nome} · {perfil.pontos_totais} pts · {resgatados.size} selo(s) · modo demo{' '}
          {demoMode ? 'ligado' : 'desligado'}
        </p>
      )}
      <Botao variante="secundario" onClick={sair}>
        Sair
      </Botao>
    </main>
  )
}

export function LoginProvisorio() {
  const { entrar, sessaoExpirada } = useSessao()
  const navegar = useNavigate()
  const local = useLocation()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [entrando, setEntrando] = useState(false)

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setErro(null)
    setEntrando(true)
    try {
      await entrar(await api.entrar({ email, senha }))
      const destino = (local.state as { de?: string } | null)?.de ?? '/mapa'
      navegar(destino, { replace: true })
    } catch (e) {
      setErro(e instanceof api.ErroApi ? e.message : 'Não foi possível entrar.')
      setEntrando(false)
    }
  }

  return (
    <form style={estiloTela} onSubmit={enviar}>
      <h1 style={{ fontSize: 'var(--texto-titulo)', fontWeight: 800, lineHeight: 1.15 }}>Login (provisório)</h1>
      {sessaoExpirada && (
        <Aviso variante="sessao-expirada">
          Sua sessão expirou. Entre de novo para continuar de onde parou; seus selos estão guardados.
        </Aviso>
      )}
      <Campo rotulo="E-mail" tipo="email" icone={<IconeEmail />} valor={email} aoMudar={setEmail} autoComplete="email" />
      <Campo rotulo="Senha" tipo="senha" icone={<IconeCadeado />} valor={senha} aoMudar={setSenha} autoComplete="current-password" />
      <MensagemErro mensagem={erro} />
      <Botao type="submit" carregando={entrando} textoCarregando="Entrando…">
        Entrar
      </Botao>
    </form>
  )
}
