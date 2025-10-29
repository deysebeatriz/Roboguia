/**
 * RoboGuia Design System
 * Sistema de design padronizado para acessibilidade
 */

// Tamanhos de ícones padronizados
export const ICON_SIZES = {
  xs: 16,    // Ícones pequenos em badges e notificações
  sm: 20,    // Ícones em botões pequenos ou texto inline
  md: 24,    // Ícones padrão em botões e cards
  lg: 32,    // Ícones em botões grandes e headers
  xl: 40,    // Ícones em destaque
  '2xl': 48, // Ícones principais de ferramentas
  '3xl': 64, // Ícones de tela principal ou hero
} as const;

// Espaçamentos padronizados
export const SPACING = {
  xs: 2,
  sm: 3,
  md: 4,
  lg: 6,
  xl: 8,
} as const;

// Bordas para acessibilidade (sempre grossas para alto contraste)
export const BORDERS = {
  thin: 2,
  medium: 3,
  thick: 4,
} as const;

// Arredondamentos
export const ROUNDED = {
  sm: 'rounded-lg',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  full: 'rounded-full',
} as const;

// Classes de padding para botões
export const BUTTON_PADDING = {
  sm: 'p-2',
  md: 'p-3',
  lg: 'p-4',
  xl: 'px-6 py-4',
} as const;

// Classes de gap
export const GAP = {
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-6',
} as const;
