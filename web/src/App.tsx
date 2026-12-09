import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import FaixaSemConexao from './componentes/FaixaSemConexao'
import LayoutAbas from './componentes/LayoutAbas'
import TelaAcordando from './componentes/TelaAcordando'
import { useSessao } from './contextoSessao'
import { RotaPrivada, SessaoProvider, SoSemLogin } from './sessao'
import { LoginProvisorio, TelaProvisoria } from './telas/Provisoria'

/** Endereço desconhecido ou "/": mapa para quem está logado, login para quem não está. */
function Inicio() {
  const { token } = useSessao()
  return <Navigate to={token ? '/mapa' : '/login'} replace />
}

/** Rotas do D7 do design. Até GET / responder, a tela "Acordando o servidor…" fica no lugar delas. */
function Telas() {
  const { servidorAcordado } = useSessao()
  if (!servidorAcordado) return <TelaAcordando />

  // As telas provisórias são trocadas no bloco 3.
  return (
    <Routes>
      <Route element={<SoSemLogin />}>
        <Route path="/login" element={<LoginProvisorio />} />
        <Route path="/cadastro" element={<TelaProvisoria titulo="Cadastro" />} />
      </Route>

      <Route element={<RotaPrivada />}>
        <Route element={<LayoutAbas />}>
          <Route path="/mapa" element={<TelaProvisoria titulo="Mapa" />} />
          <Route path="/missoes" element={<TelaProvisoria titulo="Missões" />} />
          <Route path="/album" element={<TelaProvisoria titulo="Álbum" />} />
          <Route path="/perfil" element={<TelaProvisoria titulo="Perfil" />} />
        </Route>
        <Route path="/monumento/:id" element={<TelaProvisoria titulo="Monumento" />} />
        <Route path="/monumento/:id/escanear" element={<TelaProvisoria titulo="Escanear QR" />} />
        <Route path="/monumento/:id/recompensa" element={<TelaProvisoria titulo="Recompensa" />} />
        <Route path="/monumento/:id/quiz" element={<TelaProvisoria titulo="Quiz bônus" />} />
        <Route path="/diario" element={<TelaProvisoria titulo="Diário" />} />
      </Route>

      <Route path="*" element={<Inicio />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SessaoProvider>
        <FaixaSemConexao />
        <Telas />
      </SessaoProvider>
    </BrowserRouter>
  )
}
