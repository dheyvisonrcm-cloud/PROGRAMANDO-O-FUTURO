// PROVISÓRIO (tarefa 2.2): página de teste da base visual. Some na tarefa 2.5, com as rotas.
import IconeMapa from './assets/icones/map.svg?react'
import IconeMapaPreenchido from './assets/icones/map-preenchido.svg?react'

export default function App() {
  return (
    <main style={{ padding: 'var(--topo-tela) var(--margem-tela) var(--esp-6)', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--esp-4)' }}>
      <h1 style={{ fontSize: 'var(--texto-titulo)', fontWeight: 800, lineHeight: 1.15 }}>Teste da base visual</h1>
      <p id="fonte">Plus Jakarta Sans 400 · <b style={{ fontWeight: 600 }}>600</b> · <b>700</b> · <b style={{ fontWeight: 800 }}>800</b></p>
      <div style={{ display: 'flex', gap: 'var(--esp-4)', alignItems: 'center', fontSize: 48 }}>
        <span style={{ color: 'var(--terracota)' }}><IconeMapaPreenchido aria-hidden /></span>
        <span style={{ color: 'var(--azul-janela)' }}><IconeMapa aria-hidden /></span>
        <span style={{ fontSize: 'var(--texto-rotulo)' }}>ícones pintados por currentColor</span>
      </div>
      <img src="/monumentos/1.jpg" alt="Catedral de São Salvador do Mundo (Igreja da Sé)" style={{ borderRadius: 'var(--raio-card)' }} />
    </main>
  )
}
