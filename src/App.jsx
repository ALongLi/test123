import React from 'react'
import { BrowserRouter } from 'react-router-dom'
// import { platform, platformEnum } from '@/utils'
import RenderRouter from './routers'
Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}
const App = () => {
  return (
    <BrowserRouter>
      <RenderRouter />
    </BrowserRouter>
  )
}

export default App
