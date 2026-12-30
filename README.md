# Painel de Reels: página de vendas

Página que apresenta e vende o Painel de Reels. É HTML, CSS e JavaScript puros: não precisa instalar nada.

**No ar:** https://calazansgr.github.io/painel-reels-vendas/

O organizador de links (calazans.pro) é outro projeto: "Quero o painel" vai direto ao checkout e "Ver como funciona" traz a pessoa para cá.

| Projeto | O que é |
| --- | --- |
| **painel-reels-vendas** (este) | Página de vendas |
| [painel-reels](https://github.com/CalazansGr/painel-reels) | O produto |

## O que tem em cada lugar

| Caminho | O que é |
| --- | --- |
| `index.html` | Textos da página |
| `baixar.html` | Para quem já pagou: cria a senha, baixa e vê como instalar. O acesso é conferido no projeto `painel-reels-acesso` |
| `estilo.css` | Cores, letras, iPhone e Mac |
| `painel.js` | Animações, editor, troca de fundo e vozes |
| `midia/eu/` | Gravação bruta, vídeo pronto e vídeo com o fundo recortado |
| `midia/estilos/` | Vídeos do mural de estilos |
| `midia/vozes/` | Amostras das vozes |
| `midia/telas/` | Tela do painel que aparece no Mac |

## Mudanças comuns

- **Link do botão "Quero o painel":** troque `COMPRAR`, no começo de `painel.js`. Hoje ele abre o checkout da Kiwify.
- **Aparecer no Google:** apague a linha `noindex` de `index.html`.

## Ver no computador

```
python -m http.server 8780
```

Depois abra http://localhost:8780/. Abrindo o arquivo direto, a troca de fundo não funciona.
