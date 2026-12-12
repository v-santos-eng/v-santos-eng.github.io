# Logo VS

Uma linha contínua desenha o V, segue para o S e termina em um nó, como uma rota que chega ao destino.

## Arquivos

| Arquivo | Uso |
|---|---|
| `logo.svg` | Escuro, para fundo claro |
| `logo-light.svg` | Claro, para fundo escuro |
| `logo-mono.svg` | Uma cor. Colado no HTML, herda a cor do texto (`currentColor`) |
| `logo-animated.svg` | O traço se desenha em 1,2 s |
| `../assets/favicon.svg` | Ícone da aba do navegador |
| `../favicon.ico` | Ícone da aba em 16, 32 e 48 px |
| `../assets/apple-touch-icon.png` | Atalho no iPhone e no iPad, 180 px |
| `../assets/icon-512.png` | Perfis e aplicativos, 512 px |
| `../assets/og-vs.jpg` | Imagem de compartilhamento do site |

`logo-preview.html` e a pasta `concepts` guardam o estudo dos quatro conceitos.

## Cores

| Cor | Código | Onde |
|---|---|---|
| Noite | `#0e1114` | Logo em fundo claro, fundo dos ícones |
| Claro | `#eff1ee` | Logo em fundo escuro |
| Lima | `#d2f24a` | Logo nos ícones, no topo do site e na imagem de compartilhamento, sempre em fundo escuro |

## Área de respiro

Deixe livre, em todos os lados, pelo menos o diâmetro do nó. Isso dá cerca de 19% da largura do logo: um logo com 100 px de largura pede 19 px em volta. Meça a partir do desenho, não da borda do arquivo.

## Tamanho mínimo

- Logo em tela: 24 px de largura.
- Logo impresso: 8 mm de largura.
- Abaixo de 24 px, use o ícone (`../assets/favicon.svg`), que vai até 16 px.

## Animação

Cole o conteúdo de `logo-animated.svg` direto no HTML e defina a cor com CSS:

```css
.logo svg { color: #eff1ee; }
```

Em uma tag `<img>` a animação funciona, mas a cor fica sempre escura. Com a opção de reduzir movimento ligada no sistema, o logo aparece pronto, sem animação. Use uma vez por página.

## Usos proibidos

- Esticar, inclinar ou girar.
- Mudar a espessura do traço, tirar o nó ou separar o V do S.
- Usar cores fora da tabela. A exceção é a versão de uma cor, em impressão ou gravação.
- Aplicar gradiente, sombra, contorno ou efeito 3D.
- Usar lima sobre fundo claro: o contraste é baixo.
- Colocar sobre foto ou textura que atrapalhe a leitura.
- Redigitar "VS" em uma fonte no lugar do desenho.
