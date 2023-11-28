import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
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
  return <RouterProvider router={router} />
}

// if (import.meta.env.DEV) {
//   router = createHashRouter(routeList)
// }
// const App: React.FC = () => {
//   console.log('App', import.meta.env.DEV)
//   return <RouterProvider router={router} />
//   // return (
//   //   <BrowserRouter>
//   //     <RenderRouter />
//   //   </BrowserRouter>
//   // )
// }

// export default App
//test2339999999
export default App
