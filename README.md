# Gnarly Eventos · site

Tudo que abre em **gnarlyeventos.com.br** fica neste repositório, uma pasta por página:

| Endereço | Pasta | O que é |
|---|---|---|
| gnarlyeventos.com.br | (raiz) | Página inicial, com um ingresso para cada festa |
| /antr2k | `antr2k/` | A Night To Remember + Nostalgias 2000 juntas (escolha da festa e área de trabalho da Nostalgias) |
| /antr | `antr/` | A Night To Remember (colégio). Usa os eventos e as fotos da pasta `antr2k/` |
| /2000 | `2000/` | Endereço da Nostalgias 2000: abre a `antr2k` já na Nostalgias |
| /michael | `michael/` | Festa do Michael Jackson |
| /lovatic | `lovatic/` | Lovatic Experience |
| /harry | `harry/` | Festa do Harry Styles |
| /aniversario | `aniversario/` | Ingresso de aniversariante de todas as festas |

## Como os eventos atualizam

O robô (`.github/workflows/publicar.yml`) roda **de hora em hora**: `scripts/sympla.mjs` busca os eventos
publicados no Sympla e grava o `eventos.json` de cada pasta. Evento que já passou some sozinho.
Para atualizar na hora: aba **Actions** → **Publicar página** → **Run workflow**.

## Esgotado, últimos ingressos, título, esconder

Edite o `ajustes.json` da pasta da festa (o id do evento está no `eventos.json` da mesma pasta):

```json
"eventos": {
  "s36c760": { "selo": "ultimos" },
  "s363ea0": { "selo": "esgotado" },
  "s376df9": { "titulo": "Baile de Formatura" },
  "s36bb03": { "ocultar": true }
}
```

## Aniversariante

- `aniversario/links.json`: o link de aniversariante de cada evento (um cadastro só, vale em todas as páginas).
- `aniversario/niver.js`: o fluxo e os textos das regras. Todas as páginas usam este arquivo; cada uma só dá o visual.

## Tokens do Sympla

Ficam em **Settings → Secrets and variables → Actions** com os nomes `SYMPLA_TOKEN_1` e `SYMPLA_TOKEN_2`.
Nunca coloque o token dentro dos arquivos.

> O GitHub pausa robôs agendados em repositórios sem nenhuma mudança por 60 dias.
> Se as datas pararem de atualizar, é só rodar o **Run workflow** uma vez.
