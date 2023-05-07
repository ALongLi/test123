import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { platform, platformEnum } from '@/utils'
import {RenderRouter as RouterVL } from './routers/vl'
import {RenderRouter as RouterNSE } from './routers/nse'
Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}
const App = () => {
  return (
    <BrowserRouter>
      {platformEnum.NSE == platform ? <RouterNSE /> : <RouterVL />}
    </BrowserRouter>
  )
}

export default App
