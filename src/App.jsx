import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}
Array.prototype.insert = function (index, item) {
  this.splice(index, 0, item)
}
const App = () => {
  return (
    <BrowserRouter>
      <RenderRouter />
    </BrowserRouter>
  )
}
//test2339999999test
export default App
