// Funções puras de formatação e cálculo (D7 do design).
// A tarefa 3.3 acrescenta haversine, nível e distância formatada.

const TAMANHO_CODIGO = 8

/**
 * Máscara do código do QR: maiúsculas, só letras e números, até 8 caracteres,
 * com hífen depois do 4º ("k7p2qx9m" → "K7P2-QX9M"). A normalização final é do servidor.
 */
export function formatarCodigo(valor: string): string {
  const limpo = valor
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, TAMANHO_CODIGO)
  return limpo.length > 4 ? `${limpo.slice(0, 4)}-${limpo.slice(4)}` : limpo
}
