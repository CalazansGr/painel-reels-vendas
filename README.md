# Site do @calazans.ia

Página de links da bio e página de venda do Painel de Reels. É HTML, CSS e JavaScript puros: não precisa instalar nada.

**No ar:** https://calazansgr.github.io/calazans-links/painel/

## O que tem em cada pasta

| Caminho | O que é |
| --- | --- |
| `index.html` | Entrada do site. Por enquanto leva direto para o painel; vai virar o organizador de links. |
| `painel/index.html` | Textos da página do painel |
| `painel/estilo.css` | Cores, letras, iPhone e Mac |
| `painel/painel.js` | Animações, editor, troca de fundo e vozes |
| `painel/midia/eu/` | Gravação bruta, vídeo pronto e vídeo com o fundo recortado |
| `painel/midia/estilos/` | Vídeos do mural de estilos |
| `painel/midia/vozes/` | Amostras das vozes |
| `painel/midia/telas/` | Tela do painel que aparece no Mac |

## Mudanças comuns

- **Link do botão "Quero o painel":** troque `COMPRAR`, no começo de `painel/painel.js`.
- **Aparecer no Google:** apague a linha `noindex` de `index.html` e de `painel/index.html`.

## Ver no computador

```
python -m http.server 8780
```

Depois abra http://localhost:8780/painel/. Abrindo o arquivo direto, a troca de fundo não funciona.

## Situação

- [x] Página de venda do painel
- [ ] Organizador de links
- [ ] Mentoria
- [ ] Contato
- [ ] Produtos grátis
