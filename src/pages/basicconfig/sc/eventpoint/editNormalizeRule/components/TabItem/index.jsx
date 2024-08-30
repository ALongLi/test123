import React from 'react'
import { CodeEditor } from '@/components/CodeEditor'
function Index(props) {
  const { value } = props
  return (
    <div>
      <CodeEditor side={false} value={value} showFooter={false} showHead={false}></CodeEditor>
    </div>
  )
}
export default Index
