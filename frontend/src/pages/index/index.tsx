import { View, Text } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import AppButton from '@/components/primitive/AppButton'
import { tokens } from '@/tokens'
import './index.config'

export default function IndexPage() {
  useDidShow(() => {
    console.log('Index page shown')
  })

  return (
    <View style={s.container}>
      <Text style={s.title}>Hello</Text>
      <Text style={s.subtitle}>
        所有样式均来自 spec/tokens.json
      </Text>
      <View style={s.buttonRow}>
        <AppButton variant='primary' onClick={() => console.log('primary')}>
          主操作
        </AppButton>
      </View>
      <View style={s.buttonRow}>
        <AppButton variant='secondary'>
          次要操作
        </AppButton>
      </View>
      <View style={s.buttonRow}>
        <AppButton variant='danger'>
          删除
        </AppButton>
      </View>
      <View style={s.buttonRow}>
        <AppButton variant='ghost'>
          取消
        </AppButton>
      </View>
    </View>
  )
}

const s = {
  container: {
    padding: tokens.spacing['16'],
    backgroundColor: tokens.color.surface.default,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: tokens.fontSize['24'],
    fontWeight: tokens.fontWeight.bold,
    color: tokens.color.text.primary,
    marginBottom: tokens.spacing['4'],
  },
  subtitle: {
    fontSize: tokens.fontSize['14'],
    color: tokens.color.text.secondary,
    marginBottom: tokens.spacing['16'],
  },
  buttonRow: {
    marginBottom: tokens.spacing['4'],
  },
}
