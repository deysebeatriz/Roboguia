# RoboGuia - Padrão de Design

## Tamanhos de Ícones Padronizados

Importe o design system: `import { ICON_SIZES } from './DesignSystem';`

### Mapeamento de Tamanhos

| Contexto | Tamanho | Constante | Pixels |
|----------|---------|-----------|--------|
| Badges, notificações pequenas | xs | `ICON_SIZES.xs` | 16px |
| Botões pequenos, ícones inline | sm | `ICON_SIZES.sm` | 20px |
| Botões e cards padrão | md | `ICON_SIZES.md` | 24px |
| Botões grandes, headers, navegação | lg | `ICON_SIZES.lg` | 32px |
| Ícones em destaque | xl | `ICON_SIZES.xl` | 40px |
| Ícones principais de ferramentas | 2xl | `ICON_SIZES['2xl']` | 48px |
| Ícones hero, tela principal | 3xl | `ICON_SIZES['3xl']` | 64px |
| Setas de navegação ativa | - | 80 (fixo) | 80px |

## Tipografia

- **Títulos de tela**: Use `<h1>` (não adicione classes de texto, use padrão do globals.css)
- **Subtítulos**: Use `<h2>` ou `<h3>`
- **Textos descritivos**: Use `<p>` 
- **Labels**: Use `<label>` ou `<span>`

**IMPORTANTE**: Não use classes Tailwind para `font-size`, `font-weight` ou `line-height` a menos que seja especificamente solicitado.

## Cores para Acessibilidade

- **Fundo principal**: `bg-black`
- **Texto principal**: `text-white`
- **Bordas**: Sempre use `border-2`, `border-3` ou `border-4` para alto contraste
- **Cores de destaque**: Use cores vibrantes (`yellow-400`, `green-400`, `blue-600`, `red-600`)

## Espaçamentos

- **Gap pequeno**: `gap-2`
- **Gap médio**: `gap-3` ou `gap-4`
- **Gap grande**: `gap-6`
- **Padding de botões**: `p-3` para padrão, `p-4` para grandes

## Arredondamentos

- **Pequeno**: `rounded-lg`
- **Médio**: `rounded-xl`
- **Grande**: `rounded-2xl`
- **Círculo**: `rounded-full`

## Exemplos de Uso

### Botão com ícone
```tsx
<button className="p-3 bg-blue-600 rounded-lg">
  <Camera size={ICON_SIZES.md} />
</button>
```

### Card de ferramenta
```tsx
<Card className="p-6">
  <Icon size={ICON_SIZES.lg} />
  <h3>Título da Ferramenta</h3>
  <p>Descrição</p>
</Card>
```

### Navegação bottom
```tsx
<Navigation size={ICON_SIZES.lg} />
<span>Navegação</span>
```
