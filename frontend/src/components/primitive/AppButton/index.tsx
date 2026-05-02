import { View, Text, Button } from '@tarojs/components'
import { tokens } from '@/tokens'
import type { ComponentTokens } from '@/tokens'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface AppButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
  children: string
}

const SIZE_TO_STYLE = {
  sm: { fontSize: tokens.fontSize['12'] as string, paddingX: tokens.spacing['3'] as string, paddingY: tokens.spacing['1'] as string },
  md: { fontSize: tokens.fontSize['14'] as string, paddingX: tokens.spacing['6'] as string, paddingY: tokens.spacing['2'] as string },
  lg: { fontSize: tokens.fontSize['16'] as string, paddingX: tokens.spacing['8'] as string, paddingY: tokens.spacing['3'] as string },
}

export default function AppButton({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  children,
}: AppButtonProps) {
  const btnTokens = tokens.component.button[variant]
  const sizeStyle = SIZE_TO_STYLE[size]

  const style = {
    backgroundColor: disabled ? btnTokens.disabledBg : (btnTokens as any).bg,
    color: btnTokens.text,
    borderRadius: btnTokens.radius,
    paddingTop: sizeStyle.paddingY,
    paddingBottom: sizeStyle.paddingY,
    paddingLeft: sizeStyle.paddingX,
    paddingRight: sizeStyle.paddingX,
    fontSize: sizeStyle.fontSize,
    fontWeight: tokens.fontWeight.semibold,
    textAlign: 'center' as const,
    lineHeight: '1.5',
    opacity: loading ? 0.7 : 1,
  }

  return (
    <Button
      style={style}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? `${children}...` : children}
    </Button>
  )
}
