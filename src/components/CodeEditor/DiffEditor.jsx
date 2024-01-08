import React, { useEffect, useRef } from 'react'
import monaco from './customMonaco.js'

// import monaco from './customMonaco'
export default function DiffEditor({ original, modified, showTable = 'false' }) {
  console.log("showTable--",showTable)
  const editorDomRef = useRef(null)
  const editorInstanceRef = useRef(null)
  const originalEditorRef = useRef(null)
  const modifiedEditorRef = useRef(null)

  useEffect(() => {
    const editor = (editorInstanceRef.current = monaco.editor.createDiffEditor(
      editorDomRef.current,
      {
        language: 'java',
        theme: 'myCoolTheme',
        automaticLayout: true,
        readOnly: true,
      }
    ))
    originalEditorRef.current = monaco.editor.createModel(original, 'java')
    modifiedEditorRef.current = monaco.editor.createModel(modified, 'java')
    editor.setModel({
      original: originalEditorRef.current,
      modified: modifiedEditorRef.current,
    })

    return () => {
      editor?.dispose()
      editorInstanceRef.current = null
      originalEditorRef.current = null
      modifiedEditorRef.current = null
    }
  }, [])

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
        <div style={{ width: '100%',height:'100%' }} ref={editorDomRef}></div>
      </div>
    </>
  )
}
