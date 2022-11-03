import React from 'react'
import { Button, Result, Typography } from 'antd'

export default class ErrorBoundary extends React.Component {
  state = {
    error: null,
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    const { error } = this.state
    const { children } = this.props
    if (error) {
      return (
        <div>
          <Result status="error" title="页面出错了">
            <div className="desc">
              <pre>{error.stack}</pre>
            </div>
          </Result>
        </div>
      )
    }
    return children
  }
}
