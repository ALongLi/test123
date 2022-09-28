import React, { useEffect, useMemo } from 'react'
import { BrowserRouter } from 'react-router-dom'
import RenderRouter from './routers'
import { useSelector } from 'react-redux'

const App = () => {
  const userInfo = useSelector(({ common }) => common?.userInfo)
  // useEffect(() => {
  //   console.log('userInfo', userInfo)
  // }, [])
  return (
    <BrowserRouter>
      <RenderRouter roles={userInfo?.roles} />
    </BrowserRouter>
  )
}

export default App
