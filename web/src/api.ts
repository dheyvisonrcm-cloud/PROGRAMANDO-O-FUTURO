// Acesso à API (D3 do design). Um único ponto para:
// - o endereço da API (VITE_API_URL);
// - o token JWT no localStorage, enviado como Authorization: Bearer;
// - os erros: {"detail": "..."} vira ErroApi com a mensagem da API;
// - 401/403 em rota privada: limpa o token e avisa o app (evento "sessao-expirada");
// - falha de rede: ErroApi do tipo "rede" e evento "sem-conexao".

// ---------------------------------------------------------------- configuração

// Em dev sem VITE_API_URL, as chamadas vão para /api no próprio site, e o proxy do
// vite.config.ts repassa para o servidor local (http://127.0.0.1:8000). Assim o celular na rede
// local também alcança a API. No build, VITE_API_URL é obrigatória.
const URL_PADRAO_DEV = '/api'

function urlBase(): string {
  const url = import.meta.env.VITE_API_URL?.trim()
  if (url) return url.replace(/\/+$/, '')
  if (import.meta.env.DEV) return URL_PADRAO_DEV
  throw new ErroApi('O endereço da API não foi configurado (VITE_API_URL).', 0, 'configuracao')
}

const CHAVE_TOKEN = 'recgo.token'

// ---------------------------------------------------------------- token

export function lerToken(): string | null {
  try {
    return localStorage.getItem(CHAVE_TOKEN)
  } catch {
    return null
  }
}

export function guardarToken(token: string) {
  localStorage.setItem(CHAVE_TOKEN, token)
}

export function limparToken() {
  try {
    localStorage.removeItem(CHAVE_TOKEN)
  } catch {
    /* navegador sem localStorage: nada a limpar */
  }
}

// ---------------------------------------------------------------- erros e eventos

export type TipoErro = 'api' | 'rede' | 'sessao' | 'configuracao'

export const MENSAGEM_SEM_CONEXAO = 'Sem conexão. Confira sua internet e tente de novo.'
const MENSAGEM_SESSAO_EXPIRADA = 'Sua sessão expirou. Entre de novo.'
const MENSAGEM_DADOS_INVALIDOS = 'Confira os dados digitados e tente de novo.'
const MENSAGEM_ERRO_SERVIDOR = 'O servidor não conseguiu responder agora. Tente de novo em instantes.'

/** Erro de uma chamada à API. `message` já é o texto para mostrar ao usuário. */
export class ErroApi extends Error {
  readonly status: number
  readonly tipo: TipoErro

  constructor(mensagem: string, status: number, tipo: TipoErro) {
    super(mensagem)
    this.name = 'ErroApi'
    this.status = status
    this.tipo = tipo
  }
}

/**
 * Avisos da camada de API para o app:
 * - "sessao-expirada": token apagado por 401/403 em rota privada;
 * - "sem-conexao": uma chamada falhou por rede;
 * - "conectado": uma chamada recebeu resposta do servidor.
 */
export const eventosApi = new EventTarget()
export type EventoApi = 'sessao-expirada' | 'sem-conexao' | 'conectado'

function avisar(evento: EventoApi) {
  eventosApi.dispatchEvent(new Event(evento))
}

function mensagemDoDetail(corpo: unknown, status: number): string {
  const detail = (corpo as { detail?: unknown } | null)?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  // 422 do FastAPI: detail é uma lista de problemas de validação, em inglês
  if (Array.isArray(detail)) return MENSAGEM_DADOS_INVALIDOS
  if (status >= 500) return MENSAGEM_ERRO_SERVIDOR
  return `Erro ${status} ao falar com o servidor.`
}

// ---------------------------------------------------------------- requisição

type Opcoes = {
  metodo?: 'GET' | 'POST' | 'DELETE'
  corpo?: unknown
  /** Rota com login: envia o token e trata 401/403 como sessão expirada. */
  privada?: boolean
  /** Na rota privada, 403 é resposta de negócio (não encerra a sessão). Ex.: quiz bônus sem resgate. */
  manter403?: boolean
  /** false: a falha de rede não dispara "sem-conexao" (usado na espera do servidor acordando). */
  avisarSemConexao?: boolean
  sinal?: AbortSignal
}

async function requisitar<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const {
    metodo = 'GET',
    corpo,
    privada = false,
    manter403 = false,
    avisarSemConexao = true,
    sinal,
  } = opcoes
  const cabecalhos: Record<string, string> = { Accept: 'application/json' }
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json'

  if (privada) {
    const token = lerToken()
    if (!token) {
      avisar('sessao-expirada')
      throw new ErroApi(MENSAGEM_SESSAO_EXPIRADA, 401, 'sessao')
    }
    cabecalhos.Authorization = `Bearer ${token}`
  }

  let resposta: Response
  try {
    resposta = await fetch(urlBase() + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: sinal,
    })
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro
    if (erro instanceof DOMException && erro.name === 'AbortError') throw erro
    if (avisarSemConexao) avisar('sem-conexao')
    throw new ErroApi(MENSAGEM_SEM_CONEXAO, 0, 'rede')
  }
  avisar('conectado')

  const dados: unknown = await resposta.json().catch(() => null)

  if (!resposta.ok) {
    const encerraSessao =
      privada && (resposta.status === 401 || (resposta.status === 403 && !manter403))
    if (encerraSessao) {
      limparToken()
      avisar('sessao-expirada')
      throw new ErroApi(MENSAGEM_SESSAO_EXPIRADA, resposta.status, 'sessao')
    }
    throw new ErroApi(mensagemDoDetail(dados, resposta.status), resposta.status, 'api')
  }
  return dados as T
}

// ---------------------------------------------------------------- tipos (D3)
// Campos marcados "(bloco 4)" ou "(bloco 6)" só existem depois desses blocos do backend.

export type Cidade = 'Olinda' | 'Recife'

export type StatusApi = {
  status: string
  mensagem: string
  /** (bloco 4) Modo demo ligado no servidor. */
  demo_mode?: boolean
}

export type Usuario = {
  id_usuario: number
  nome: string
  email: string
  pontos_totais: number
}

export type TokenResposta = {
  access_token: string
  token_type: string
  usuario: Usuario
}

export type Brinde = {
  brinde_id: number
  nome_brinde: string
  imagem_url: string | null
}

export type Perfil = Usuario & {
  monumentos_conquistados: number
  brindes: Brinde[]
}

export type Monumento = {
  id_monumento: number
  nome_monumento: string
  descricao_monumento: string | null
  pontos: number
  latitude: number | null
  longitude: number | null
  cidade: Cidade | null
}

export type Narrativa = {
  id_narrativa_monumento: number
  id_monumento: number
  texto_narrativa: string
  desafio: string | null
  total_variantes: number
}

export type PosicaoResgate = {
  latitude: number
  longitude: number
  /** Precisão do GPS em metros (coords.accuracy). */
  precisao?: number
}

export type MissaoConcluida = {
  titulo: string
  pontos_recompensa: number
}

export type ResgateResposta = {
  mensagem: string
  pontos_ganhos: number
  total_pontos_atual: number
  monumento: string
  brinde_desbloqueado: string | null
  missoes_concluidas: MissaoConcluida[]
  /** (bloco 4) Id do monumento resgatado. */
  id_monumento?: number
}

export type Missao = {
  id_missao: number
  titulo: string
  descricao_missao: string
  tipo_regra: string
  pontos_recompensa: number
  concluida: boolean
  progresso: number
  total: number
  /** (bloco 4) Monumentos exigidos (vazio nas missões por cidade). */
  monumentos?: number[]
}

export type OpcaoQuiz = {
  letra: 'A' | 'B' | 'C' | 'D'
  texto: string
}

export type PerguntaQuiz = {
  id_quiz: number
  pergunta: string
  opcoes: OpcaoQuiz[]
}

export type QuizBonus = {
  id_monumento: number
  ja_conhecedor: boolean
  perguntas: PerguntaQuiz[]
}

export type RespostaQuiz = {
  id_quiz: number
  resposta: OpcaoQuiz['letra']
}

export type ResultadoQuizBonus = {
  resultado: { id_quiz: number; correta: boolean }[]
  acertos: number
  aprovado: boolean
  pontos_ganhos: number
  total_pontos_atual: number
}

export type Mensagem = { mensagem: string }

export type Diario = {
  conquistas: { id_monumento: number; nome_monumento: string; cidade: Cidade | null; data_conquista: string }[]
  favoritos: { id_monumento: number; nome_monumento: string; cidade: Cidade | null }[]
  narrativas_salvas: {
    id_narrativa_monumento: number
    id_monumento: number
    nome_monumento: string
    texto_narrativa: string
    desafio: string | null
  }[]
  trilhas: unknown[]
  missoes: { id_missao: number; titulo: string; pontos_recompensa: number; data_conclusao: string | null }[]
  /** (bloco 6) Monumentos com o selo "Conhecedor" (quiz bônus aprovado). */
  conhecedor?: number[]
}

// ---------------------------------------------------------------- rotas

/** GET /: também acorda o servidor do Render. */
export const status = (opcoes: { sinal?: AbortSignal; avisarSemConexao?: boolean } = {}) =>
  requisitar<StatusApi>('/', opcoes)

export const cadastrar = (dados: { nome: string; email: string; senha: string }) =>
  requisitar<Usuario>('/cadastrar', { metodo: 'POST', corpo: dados })

export const entrar = (dados: { email: string; senha: string }) =>
  requisitar<TokenResposta>('/login', { metodo: 'POST', corpo: dados })

/** (bloco 4) Cria um visitante e devolve o token. */
export const entrarComoVisitante = () => requisitar<TokenResposta>('/visitante', { metodo: 'POST' })

export const meuPerfil = () => requisitar<Perfil>('/usuarios/me', { privada: true })

export const listarMonumentos = () => requisitar<Monumento[]>('/monumentos')

/** Sorteia uma pílula, sem repetir as já vistas (`excluir`). A lista completa vale a partir do bloco 4. */
export function sortearNarrativa(idMonumento: number, excluir: number[] = []) {
  const parametros = new URLSearchParams()
  excluir.forEach((id) => parametros.append('excluir', String(id)))
  const busca = excluir.length ? `?${parametros}` : ''
  return requisitar<Narrativa>(`/monumentos/${idMonumento}/narrativa${busca}`)
}

/** Resgate pelo código do QR, com a posição do aparelho (RF11, bloco 4). A posição não é guardada. */
export const resgatar = (qrcodeHash: string, posicao?: PosicaoResgate) =>
  requisitar<ResgateResposta>('/conquistas/resgatar', {
    metodo: 'POST',
    corpo: { qrcode_hash: qrcodeHash, ...posicao },
    privada: true,
  })

/** (bloco 4) "Simular leitura · modo demo": só existe com DEMO_MODE no servidor. */
export const resgatarDemo = (idMonumento: number) =>
  requisitar<ResgateResposta>(`/demo/resgatar/${idMonumento}`, { metodo: 'POST', privada: true })

export const listarMissoes = () => requisitar<Missao[]>('/missoes', { privada: true })

export const obterDiario = () => requisitar<Diario>('/diario', { privada: true })

export const favoritar = (idMonumento: number) =>
  requisitar<Mensagem>(`/favoritos/${idMonumento}`, { metodo: 'POST', privada: true })

export const desfavoritar = (idMonumento: number) =>
  requisitar<Mensagem>(`/favoritos/${idMonumento}`, { metodo: 'DELETE', privada: true })

export const salvarNarrativa = (idNarrativa: number) =>
  requisitar<Mensagem>(`/narrativas/${idNarrativa}/salvar`, { metodo: 'POST', privada: true })

/** (bloco 6) Perguntas do quiz bônus. 403 = ainda não resgatou (não encerra a sessão); 404 = sem quiz. */
export const obterQuizBonus = (idMonumento: number) =>
  requisitar<QuizBonus>(`/monumentos/${idMonumento}/quiz-bonus`, { privada: true, manter403: true })

/** (bloco 6) Envia as 3 respostas de uma vez; a correção é no servidor. */
export const responderQuizBonus = (idMonumento: number, respostas: RespostaQuiz[]) =>
  requisitar<ResultadoQuizBonus>(`/monumentos/${idMonumento}/quiz-bonus/responder`, {
    metodo: 'POST',
    corpo: { respostas },
    privada: true,
    manter403: true,
  })
