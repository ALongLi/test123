// React 18
// import ReactDOM from 'react-dom'
import ReactDOM from 'react-dom/client'
import VConsole from 'vconsole'

const vConsole = new VConsole()
// 或者使用配置参数进行初始化

// 调用 console 方法输出日志
console.log('Hello world')

// 完成调试后，可销毁 vConsole
// vConsole.destroy();
// import { persistStore } from 'redux-persist'
// import { PersistGate } from 'redux-persist/integration/react'
// 汉化
import moment from 'moment'
import 'moment/locale/zh-cn'
import { ConfigProvider } from 'antd'
import zh_CN from 'antd/es/locale/zh_CN'
import 'moment/dist/locale/zh-cn'
moment.locale('zh')

import './index.css'
// import './style/app.less'
// import 'antd/dist/antd.css'
import '@ant-design/pro-form/dist/form.css'
import '@ant-design/pro-table/dist/table.css'
import '@ant-design/pro-descriptions/dist/descriptions.css'
// import '@ant-design/pro-layout/dist/layout.css'
import App from './App'
import store from './store'
import { Provider } from 'react-redux'
// let persistor = persistStore(store)

ReactDOM.createRoot(document.getElementById('root')).render(
  <>
    <Provider store={store}>
      {/* <PersistGate loading={null} persistor={persistor}> */}
      <ConfigProvider locale={zh_CN}>
        <App />
      </ConfigProvider>
      {/* </PersistGate> */}
    </Provider>
  </>
)
