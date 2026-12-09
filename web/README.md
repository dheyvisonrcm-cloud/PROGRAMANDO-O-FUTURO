# RecGO: site (`web/`)

Novo front-end do RecGO, em Vite, React e TypeScript. As regras do projeto estão no [CLAUDE.md](../CLAUDE.md).

## Como rodar

Use o Node 22 (`.nvmrc`).

```bash
cd web
npm ci
npm run dev
```

O site abre em http://localhost:5173. Para ter a API, rode em outro terminal, na raiz do repositório, `python backend/servidor_sqlite.py`. Ele usa um SQLite temporário em http://127.0.0.1:8000 e nunca usa o Neon.

Outros comandos:

- `npm run build`: gera o site em `dist/`;
- `npm run lint`: confere o código;
- `npm run preview`: abre o build. Ele registra o service worker no navegador.

## Variável `VITE_API_URL`

Ela guarda o endereço da API, sem barra no fim. O modelo está em [`.env.example`](.env.example).

- **Em dev, deixe sem definir.** O site chama `/api`, e o Vite repassa para `http://127.0.0.1:8000`.
- **No build, ela é obrigatória.** A API publicada fica em `https://programando-o-futuro-6zpg.onrender.com`. O endereço entra no build, então mudar a variável exige um novo deploy.

## Testar no celular

1. Ligue o celular e o computador na mesma rede Wi-Fi.
2. Suba a API com `python backend/servidor_sqlite.py`.
3. Rode `npm run dev -- --host`. Com `--host`, o site usa HTTPS, que o GPS e a câmera exigem.
4. No celular, abra o endereço `Network` que o Vite mostra, por exemplo `https://192.168.1.9:5173`. O certificado é autoassinado: aceite o aviso do navegador.
5. Se o Windows perguntar, permita o Node.js no firewall da rede privada.

## Deploy

O site é publicado como Static Site no Render. Os passos obrigatórios estão no [CLAUDE.md](../CLAUDE.md#stack-do-novo-front-end-web): comando de build, pasta `dist`, rewrite de `/*` para `/index.html` e `VITE_API_URL`.
