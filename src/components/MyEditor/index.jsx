import '@wangeditor/editor/dist/css/style.css' // 引入 css
import {message} from 'antd'
import React, { useState, useEffect } from 'react'
import { DomEditor } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-react'
import {getEnv} from '@/utils'
import { getFetchUrl } from '@/config/serviceUrl'
function Index(props) {
  const env=getEnv()
  const serviceUrl=getFetchUrl('file/eros/upload','default')
  const { value, onChange,readOnly=false } = props
  // const toolbar=  DomEditor.getToolbar(editor)
  //const keys=  toolbar.getConfig().toolbarKeys
  const [editor, setEditor] = useState(null)
  const [html, setHtml] = useState(value)

  //工具栏配置
  const toolbarConfig = {
    excludeKeys: ['group-video'],
  }
  // 编辑器配置
  const editorConfig = {
    // TS 语法
    // const editorConfig = {                         // JS 语法
    placeholder: '请输入内容...',
    readOnly,
    MENU_CONF:{
      uploadImage: {
        // base64LimitSize: 10 * 1024 * 1024, // 5kb
        uploadImgShowBase64: true,
        // 单个文件的最大体积限制，默认为 2M
        maxFileSize: 2 * 1024 * 1024,
        // 选择文件时的类型限制，默认为 ['image/*'] 。如不想限制，则设置为 []
        allowedFileTypes: ['image/*'],
        withCredentials: true, // 跨域是否传递 cookie ，默认为 false
        server: serviceUrl,
        headers: { 
          ...window.cusReqHeads,
         },
        fieldName: 'file',
        // meta: { token: 'xxx'},
        timeout: 10 * 1000,
        onBeforeUpload(file) {
          console.log('onBeforeUpload', file)
          return file // will upload this file
          // return false // prevent upload
        },
        onProgress(progress) {
          console.log('onProgress', progress)
        },
        onSuccess(file,res) {
          if(res.code=='0'){
            message.success('上传成功')
          }else{
            message.error('上传失败')
          }
      
        },
        onFailed(file, res) {
          message.error(res.message || '上传失败')
        },
        onError(file, err, res) {
          message.error(err.message || res.message || '上传失败')
        },
        customInsert(res, insertFn) {
          const imgSrc=`https://pages.ares.ctripcorp.com/nse/contract/${res.body}`
          // const { id, fileType = 'png', name = '' } = imgInfo
          // const imgUrl = getFetchUrl(env, 'financialCase/downloadImage')
          // const url = `${imgUrl}/${id}.${fileType}`
          // // const url = `${imgUrl}/${id}.${fileType}?disposition=inline`
          // const base64Url = `${imgUrl}/${id}.${fileType}`
          // const base64Url = await getBase64(url, true)
          const alt =''
          insertFn(imgSrc, alt, imgSrc)
        },
      },
    }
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
