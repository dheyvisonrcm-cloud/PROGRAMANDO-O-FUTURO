import { useEffect, useState } from 'react'

// Diferença mínima entre a janela e a área visível para considerar o teclado aberto.
const LIMITE_PX = 150

function campoEmFoco() {
  const el = document.activeElement
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
}

/**
 * true quando o teclado virtual está aberto (README do design: "Teclado").
 * Usa visualViewport: com o teclado, a área visível fica bem menor que a janela.
 */
export function useTecladoAberto() {
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const atualizar = () => setAberto(campoEmFoco() && window.innerHeight - vv.height > LIMITE_PX)
    vv.addEventListener('resize', atualizar)
    window.addEventListener('focusin', atualizar)
    window.addEventListener('focusout', atualizar)
    return () => {
      vv.removeEventListener('resize', atualizar)
      window.removeEventListener('focusin', atualizar)
      window.removeEventListener('focusout', atualizar)
    }
  }, [])

  return aberto
}
