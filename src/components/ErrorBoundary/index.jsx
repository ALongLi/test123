import { Result } from 'antd'
import React from 'react'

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
    console.error(error)
    if (error) {
      return (
        <div>
          <Result status="error" title="页面出错了">
            <div>
              <pre>{error.stack}</pre>
            </div>
          </Result>
        </div>
      )
    }
    return children
  }
}
