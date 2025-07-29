// React 18
// import ReactDOM from 'react-dom'
import ReactDOM from 'react-dom/client'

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
import 'antd/dist/antd.css' // 取消注释，确保基础样式
import '@ant-design/pro-form/dist/form.css'
import '@ant-design/pro-table/dist/table.css'
import '@ant-design/pro-descriptions/dist/descriptions.css'
// import '@ant-design/pro-layout/dist/layout.css'
import './utils/styleCheck' // 导入样式检查工具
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
