import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
// import { useSelector } from 'react-redux'
//testtest
const App = () => {
  return (
    <BrowserRouter>
      <RenderRouter />
    </BrowserRouter>
  )
}

export default App
