import { PropsWithChildren } from 'react'
import { useLaunch } from '@tarojs/taro'
import './app.config'

function App({ children }: PropsWithChildren<object>) {
  useLaunch(() => {
    console.log('App launched')
  })

  return <>{children}</>
}

export default App
