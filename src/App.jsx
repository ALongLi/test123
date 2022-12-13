import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
const App = () => {
  return (
    <BrowserRouter>
      <RenderRouter />
    </BrowserRouter>
  )
}

export default App
