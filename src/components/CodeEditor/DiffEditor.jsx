import React, { useEffect, useRef } from 'react'
import { isMobile } from '@/utils/hooks/useMediaQuery'

// import monaco from './customMonaco'
export default function DiffEditor({ original, modified, showTable = 'false' }) {
  console.log('showTable--', showTable)
  const editorDomRef = useRef(null)
  const editorInstanceRef = useRef(null)
  const originalEditorRef = useRef(null)
  const modifiedEditorRef = useRef(null)
  const isMobileDevice = isMobile()

  useEffect(() => {
    if (isMobileDevice) return
    let disposed = false
      ; (async () => {
        const { default: monaco } = await import('./customMonaco.js')
        if (disposed) return
        const editor = (editorInstanceRef.current = monaco.editor.createDiffEditor(
          editorDomRef.current,
          {
            language: 'java',
            theme: 'myCoolTheme',
            automaticLayout: true,
            readOnly: true,
          }
        ))
        originalEditorRef.current = monaco.editor.createModel('', 'java')
        modifiedEditorRef.current = monaco.editor.createModel('', 'java')
        editor.setModel({
          original: originalEditorRef.current,
          modified: modifiedEditorRef.current,
        })
      })()

    return () => {
      disposed = true
      editorInstanceRef.current?.dispose()
      editorInstanceRef.current = null
      originalEditorRef.current = null
      modifiedEditorRef.current = null
    }
  }, [isMobileDevice])

  useEffect(() => {
    if (originalEditorRef.current) {
      originalEditorRef.current.setValue(original || '')
    }
  }, [original])

  useEffect(() => {
    if (modifiedEditorRef.current) {
      modifiedEditorRef.current.setValue(modified || '')
    }
  }, [modified])
  return (
    <>
      <div
        className={'monaco_editor_container border '}
        style={{ height: showTable ? 'calc(100vh - 450px)' : 'calc(100vh - 200px)' }}>
        {isMobileDevice ? (
          <div
            style={{
              height: '100%',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#999',
            }}
          >
            暂不支持移动端展示
          </div>
        ) : (
          <div style={{ width: '100%', height: '100%' }} ref={editorDomRef}></div>
        )}
      </div>
    </>
  )
}
