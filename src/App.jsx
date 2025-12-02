import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { routeList } from './routers'
const router = createBrowserRouter(routeList)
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
    <RouterProvider
      router={router}
      future={{
        v7_startTransition: true,
      }}
    />
  )
}
//test2339999999test
export default App
