import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
// import { useSelector } from 'react-redux'
//test11222
const App = () => {
  return (
    <BrowserRouter>
      <RenderRouter />
    </BrowserRouter>
  )
}

export default App
