/**
 * Token 运行时 — 三层设计体系（primitive → semantic → component）
 *
 * 原始定义在 spec/tokens.json（lint 脚本和 AI 读取的单一切事实源）。
 * 本文件内联展开所有 $ref 引用，供组件和页面直接消费。
 * Token 变更时需同步更新 spec/tokens.json 和本文件。
 */

// --- helpers ---

type TokenNode = { [key: string]: string | TokenNode }

function resolveRefs(
  obj: unknown,
  lookup: Record<string, TokenNode>,
): unknown {
  if (typeof obj === 'string' && (obj as string).startsWith('$')) {
    const path = (obj as string).slice(1).split('.')
    for (const layer of ['primitive', 'semantic', 'component'] as const) {
      let current: string | TokenNode = lookup[layer]
      for (const seg of path) {
        if (typeof current !== 'object' || current === null) { current = undefined; break }
        current = (current as TokenNode)[seg] as string | TokenNode
      }
      if (current !== undefined) {
        return typeof current === 'string' && (current as string).startsWith('$')
          ? resolveRefs(current, lookup)
          : current
      }
    }
    return obj // unresolved ref kept as-is (broken link marker)
  }
  if (Array.isArray(obj)) return obj.map((v) => resolveRefs(v, lookup))
  if (typeof obj === 'object' && obj !== null) {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      out[k] = resolveRefs(v, lookup)
    }
    return out
  }
  return obj
}

// --- token source (mirrors spec/tokens.json) ---

const raw = {
  primitive: {
    color: {
      blue:   { '50': '#EFF6FF', '100': '#DBEAFE', '200': '#BFDBFE', '300': '#93C5FD', '400': '#60A5FA', '500': '#3B82F6', '600': '#2563EB', '700': '#1D4ED8', '800': '#1E40AF', '900': '#1E3A5F' },
      gray:   { '50': '#F9FAFB', '100': '#F3F4F6', '200': '#E5E7EB', '300': '#D1D5DB', '400': '#9CA3AF', '500': '#6B7280', '600': '#4B5563', '700': '#374151', '800': '#1F2937', '900': '#111827' },
      green:  { '50': '#ECFDF5', '100': '#D1FAE5', '500': '#10B981', '600': '#059669', '900': '#064E3B' },
      red:    { '50': '#FEF2F2', '100': '#FEE2E2', '500': '#EF4444', '600': '#DC2626', '900': '#7F1D1D' },
      amber:  { '50': '#FFFBEB', '100': '#FEF3C7', '500': '#F59E0B', '600': '#D97706', '900': '#78350F' },
      white:  '#FFFFFF',
      black:  '#000000',
    },
    spacing: {
      '0': '0px', '1': '2px', '2': '4px', '3': '6px', '4': '8px',
      '5': '10px', '6': '12px', '8': '16px', '10': '20px',
      '12': '24px', '16': '32px', '20': '40px', '24': '48px', '32': '64px',
    },
    fontSize: {
      '10': '10px', '12': '12px', '14': '14px', '16': '16px',
      '18': '18px', '20': '20px', '24': '24px', '30': '30px',
      '36': '36px', '48': '48px',
    },
    fontWeight: {
      regular: '400', medium: '500', semibold: '600', bold: '700', extrabold: '800',
    },
    radius: {
      none: '0px', sm: '4px', md: '8px', lg: '12px', xl: '16px', full: '9999px',
    },
    shadow: {
      none: 'none',
      sm: '0 1px 2px rgba(0,0,0,0.05)',
      md: '0 4px 6px rgba(0,0,0,0.07)',
      lg: '0 10px 15px rgba(0,0,0,0.10)',
      xl: '0 20px 25px rgba(0,0,0,0.15)',
    },
  },

  semantic: {
    color: {
      text: {
        primary:   '$color.gray.900',
        secondary: '$color.gray.700',
        tertiary:  '$color.gray.400',
        disabled:  '$color.gray.300',
        inverse:   '$color.white',
        link:      '$color.blue.500',
      },
      surface: {
        default: '$color.white',
        card:    '$color.gray.50',
        hover:   '$color.gray.100',
        overlay: 'rgba(0,0,0,0.5)',
        input:   '$color.gray.50',
      },
      border: {
        default: '$color.gray.200',
        subtle:  '$color.gray.100',
        focus:   '$color.blue.500',
      },
      action: {
        primary:        '$color.blue.500',
        primaryHover:   '$color.blue.600',
        primaryActive:  '$color.blue.700',
        secondary:      '$color.gray.100',
        secondaryHover: '$color.gray.200',
        danger:         '$color.red.500',
        dangerHover:    '$color.red.600',
        disabled:       '$color.gray.200',
      },
      status: {
        success: '$color.green.500',
        warning: '$color.amber.500',
        error:   '$color.red.500',
        info:    '$color.blue.500',
      },
    },
    spacing: {
      textGap:       '$spacing.2',
      itemGap:       '$spacing.4',
      sectionStack:  '$spacing.12',
      cardPadding:   '$spacing.8',
      inputPaddingY: '$spacing.2',
      inputPaddingX: '$spacing.4',
      pageMargin:    '$spacing.8',
    },
    radius: {
      button: '$radius.sm',
      card:   '$radius.md',
      input:  '$radius.sm',
      badge:  '$radius.full',
    },
    shadow: {
      card:        '$shadow.sm',
      buttonHover: '$shadow.md',
      modal:       '$shadow.lg',
    },
  },

  component: {
    button: {
      primary: {
        bg: '$color.action.primary', text: '$color.text.inverse',
        radius: '$radius.button', paddingX: '$spacing.6', paddingY: '$spacing.2',
        hoverBg: '$color.action.primaryHover', activeBg: '$color.action.primaryActive',
        disabledBg: '$color.action.disabled',
      },
      secondary: {
        bg: '$color.action.secondary', text: '$color.text.primary',
        radius: '$radius.button', paddingX: '$spacing.6', paddingY: '$spacing.2',
        hoverBg: '$color.action.secondaryHover',
      },
      danger: {
        bg: '$color.action.danger', text: '$color.text.inverse',
        radius: '$radius.button', paddingX: '$spacing.6', paddingY: '$spacing.2',
        hoverBg: '$color.action.dangerHover',
      },
      ghost: {
        bg: 'transparent', text: '$color.text.primary',
        radius: '$radius.button', paddingX: '$spacing.6', paddingY: '$spacing.2',
      },
    },
    input: {
      default: {
        bg: '$color.surface.input', border: '$color.border.default',
        text: '$color.text.primary', placeholder: '$color.text.tertiary',
        radius: '$radius.input', paddingX: '$spacing.4', paddingY: '$spacing.2',
        focusBorder: '$color.border.focus', errorBorder: '$color.status.error',
        disabledBg: '$color.surface.card', disabledText: '$color.text.disabled',
      },
    },
    card: {
      default: {
        bg: '$color.surface.card', padding: '$spacing.cardPadding',
        radius: '$radius.card', shadow: '$shadow.card', border: '$color.border.subtle',
      },
    },
  },
}

// --- resolve and export ---

export const tokens = resolveRefs(raw, {
  primitive: raw.primitive as TokenNode,
  semantic: raw.semantic as TokenNode,
  component: raw.component as TokenNode,
}) as typeof raw

export type Tokens = typeof tokens
export type ComponentTokens = typeof tokens.component
