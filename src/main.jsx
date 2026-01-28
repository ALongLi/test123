// React 18
// import ReactDOM from 'react-dom'
import ReactDOM from 'react-dom/client'
// 默认不初始化 VConsole，按需在移动端通过手势触发后再动态加载

// 完成调试后，可销毁 vConsole
// vConsole.destroy();
// import { persistStore } from 'redux-persist'
// import { PersistGate } from 'redux-persist/integration/react'
// 汉化

import { ConfigProvider } from 'antd'
import zh_CN from 'antd/es/locale/zh_CN'
// import moment from 'moment'
// import 'moment/locale/zh-cn'
// import 'moment/dist/locale/zh-cn'
// moment.locale('zh')
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
dayjs.locale('zh-cn')
import {
  defaultTheme, // 默认主题
} from '@ant-design/compatible'
import './index.css'
// import '@unocss/reset/tailwind-v4.css'
import '@unocss/reset/normalize.css'
import 'uno.css'
// import './style/app.less'
// import 'antd/dist/antd.css'
// import '@ant-design/pro-form/dist/form.css'
// import '@ant-design/pro-table/dist/table.css'
// import '@ant-design/pro-descriptions/dist/descriptions.css'
// import '@ant-design/pro-layout/dist/layout.css'
import App from './App'
import store from './store'
import { Provider } from 'react-redux'
// let persistor = persistStore(store)

ReactDOM.createRoot(document.getElementById('root')).render(
  <>
    <Provider store={store}>
      {/* <PersistGate loading={null} persistor={persistor}> */}
      <ConfigProvider locale={zh_CN} theme={defaultTheme}>
        <App />
      </ConfigProvider>
      {/* </PersistGate> */}
    </Provider>
  </>
)
