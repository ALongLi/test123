import '@wangeditor/editor/dist/css/style.css' // 引入 css

import React, { useState, useEffect } from 'react'
import { DomEditor } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-react'
function Index(props) {
  const { value, onChange,readOnly=false } = props
  // const toolbar=  DomEditor.getToolbar(editor)
  //const keys=  toolbar.getConfig().toolbarKeys
  const [editor, setEditor] = useState(null)
  const [html, setHtml] = useState(value)
  // 编辑器配置
  const editorConfig = {
    // TS 语法
    // const editorConfig = {                         // JS 语法
    placeholder: '请输入内容...',
    readOnly
  }
  useEffect(() => {
    return () => {
      if (editor == null) return
      editor.destroy()
      setEditor(null)
    }
  }, [editor])
  useEffect(() => {
    if (editor == null) {
      return
    }
    const toolbar = DomEditor.getToolbar(editor)
    const keys = toolbar.getConfig().toolbarKeys
  }, [editor])
  const toolbarConfig = {
    excludeKeys: ['uploadImage', 'group-video'],
  }

  return (
    <>
      <div style={{ border: '1px solid #ccc', zIndex: 100 }}>
        <Toolbar
          editor={editor}
          defaultConfig={toolbarConfig}
          mode="default"
          style={{ borderBottom: '1px solid #ccc' }}
        />
        <Editor
          defaultConfig={editorConfig}
          value={html}
          onCreated={setEditor}
          onChange={(editor) => {
            const htmlVal = editor.getHtml()
            setHtml(htmlVal)
            onChange && onChange(htmlVal)
          }}
          mode="default"
          style={{ height: '500px', overflowY: 'hidden' }}
        />
      </div>
    </>
  )
}

export default Index
