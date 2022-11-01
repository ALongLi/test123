/* eslint-disable no-useless-escape */
import { useEffect, useRef, useState } from 'react'
import {
  RedoOutlined,
  UndoOutlined,
  SettingOutlined,
  SafetyOutlined,
  CodeOutlined,
  FullscreenOutlined,
  QuestionOutlined,
} from '@ant-design/icons'
import { Button, Tooltip, InputNumber, Radio, List, Modal, Input, Select } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'

import { useDebounceEffect } from 'ahooks'

const { Option } = Select

import './index.scss'
// -- Monaco Editor Imports --
import * as monaco from 'monaco-editor'
// import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
// import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'

// self.MonacoEnvironment = {
//   getWorker(_, label) {
//     if (label === 'json') {
//       return new jsonWorker()
//     }

//     return new editorWorker()
//   },
// }
import useUpdate from './hooks/useUpdate'
import beautify from './utils'
// import { debounce } from '@/utils/common'

// 编辑器的选项
const defaultOption = {
  automaticLayout: true, // 自适应布局
  scrollBeyondLastLine: true, // 取消代码后面空白
  // fixedOverflowWidgets: true, // 超出编辑器大小的使用fixed属性显示
  language: 'java',
  selectOnLineNumbers: true,
  roundedSelection: false,
  readOnly: false,
  cursorStyle: 'line',
  fixedOverflowWidgets: false, // 超出编辑器大小的使用fixed属性显示
  theme: 'myCoolTheme',
  wordWrap: true, //折行展示
  minimap: {
    enabled: false, // 小地图
  },
}

const defaultSuggestions = [
  {
    label: 'Collections.emptyMap',
    kind: 1,
    documentation: 'Collections.emptyMap',
    insertText: 'Collections.emptyMap()',
    detail: '',
  },
  {
    label: 'Collections.emptySet',
    kind: 1,
    documentation: 'Collections.emptySet',
    insertText: 'Collections.emptySet()',
    detail: '',
  },
  {
    label: 'Collections.emptyList',
    kind: 1,
    documentation: 'Collections.emptyList',
    insertText: 'Collections.emptyList()',
    detail: '',
  },
]
const detailLinks = [
  '/feature-manage/data-view/detailsView?ruleNo=',
  '/feature-manage/func/detailsView?ruleNo=',
  '/feature-manage/feature/detailsView?ruleNo=',
  '/cp-manager/attribute?ruleNo=',
]

export default function CodeEditor(props) {
  const {
    style,
    className,
    options,
    value,
    showFooter = true,
    showHead = true,
    height = 400,
    theme = 'myCoolTheme',
    language = 'java',
    side,
  } = props
  const { dataSource } = side

  const [curDataSource, setCurDataSource] = useState(dataSource?.[0] || [])
  const [searchVal, setSearchVal] = useState('')

  const [editor, setEditor] = useState(null)
  const [isEditorReady, setIsEditorReady] = useState(false)
  const [funcType, setFuncType] = useState('1')
  const [isMaxScreen, setIsMaxScreen] = useState(false)
  const editorRef = useRef(null)
  const rootRef = useRef(null)
  const mergeOptions = Object.assign({}, defaultOption, options, { language, theme, fontSize: 14 })
  const editorDidMount = (editor) => {
    try {
      props?.editorDidMount && props?.editorDidMount(editor, monaco)
    } catch (error) {
      console.log(error)
    }
  }
  monaco.languages.setLanguageConfiguration('java', {
    // wordPattern: /[a-zA-Z]+|([^`~!@#%^&*()-=+[{]}\|;:'",.<>\/?\s]+)/,
    wordPattern: /[a-zA-Z$*@#]+/,
  })
  monaco.languages.setMonarchTokensProvider('java', {
    defaultToken: '',
    tokenPostfix: '.java',
    keywords: [
      'Collections.emptySet()',
      'abstract',
      'continue',
      'for',
      'new',
      'switch',
      'assert',
      'default',
      'goto',
      'package',
      'synchronized',
      'boolean',
      'do',
      'if',
      'private',
      'this',
      'break',
      'double',
      'implements',
      'protected',
      'throw',
      'byte',
      'else',
      'import',
      'public',
      'throws',
      'case',
      'enum',
      'instanceof',
      'return',
      'transient',
      'catch',
      'extends',
      'int',
      'short',
      'try',
      'char',
      'final',
      'interface',
      'static',
      'void',
      'class',
      'finally',
      'long',
      'Integer',
      'strictfp',
      'volatile',
      'const',
      'float',
      'native',
      'super',
      'while',
      'true',
      'false',
      'Map',
      'Integer',
      'String',
      'Number',
      'Byte',
      'Short',
      'Long',
      'Float',
      'Double',
      'Boolean',
      'Character',
      'ArrayList',
      'LinkedList',
      'HashSet',
      'HashMap',
      'Object',
    ],
    operators: [
      '=',
      '>',
      '<',
      '!',
      '~',
      '?',
      ':',
      '==',
      '<=',
      '>=',
      '!=',
      '&&',
      '||',
      '++',
      '--',
      '+',
      '-',
      '*',
      '/',
      '&',
      '|',
      '^',
      '%',
      '<<',
      '>>',
      '>>>',
      '+=',
      '-=',
      '*=',
      '/=',
      '&=',
      '|=',
      '^=',
      '%=',
      '<<=',
      '>>=',
      '>>>=',
    ],
    // we include these common regular expressions
    symbols: /[=><!~?:&|+\-*\/\^%]+/,
    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
    digits: /\d+(_+\d+)*/,
    octaldigits: /[0-7]+(_+[0-7]+)*/,
    binarydigits: /[0-1]+(_+[0-1]+)*/,
    hexdigits: /[[0-9a-fA-F]+(_+[0-9a-fA-F]+)*/,
    tokenizer: {
      root: [
        [/\[error.*/, 'custom-error'],
        [/\[notice.*/, 'custom-notice'],
        [/\[info.*/, 'custom-info'],
        // [/(Integer|String|Number|Byte|Short|Long|Float|Double|Boolean|Character|ArrayList|LinkedList|HashSet| HashMap|Object| )/, 'custom-class'],
        [/[@]{2}[a-z][a-z0-9_]{2,63}/, 'custom-@@'],
        [/[*]{2}[a-z][a-z0-9_]{2,63}/, 'custom-**'],
        [/[#]{2}[a-z][a-z0-9_]{2,63}/, 'custom-##'],
        [/[$]{1}[a-z][a-z0-9_]{2,63}/, 'custom-$'],
        [/\[[a-zA-Z 0-9:]+\]/, 'custom-date'],
        // identifiers and keywords
        [
          /[a-zA-Z_$][\w$]*/,
          {
            cases: {
              '@keywords': { token: 'keyword.$0' },
              '@default': 'identifier',
            },
          },
        ],
        // whitespace
        { include: '@whitespace' },
        // delimiters and operators
        [/[{}()\[\]]/, '@brackets'],
        [/[<>](?!@symbols)/, '@brackets'],
        [
          /@symbols/,
          {
            cases: {
              '@operators': 'delimiter',
              '@default': '',
            },
          },
        ],
        // @ annotations.
        // [/@\s*[a-zA-Z_\$][\w\$]*/, 'annotation'],
        // numbers
        [/(@digits)[eE]([\-+]?(@digits))?[fFdD]?/, 'number.float'],
        [/(@digits)\.(@digits)([eE][\-+]?(@digits))?[fFdD]?/, 'number.float'],
        [/0[xX](@hexdigits)[Ll]?/, 'number.hex'],
        [/0(@octaldigits)[Ll]?/, 'number.octal'],
        [/0[bB](@binarydigits)[Ll]?/, 'number.binary'],
        [/(@digits)[fFdD]/, 'number.float'],
        [/(@digits)[lL]?/, 'number'],
        // delimiter: after number because of .\d floats
        [/[;,.]/, 'delimiter'],
        // strings
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/"/, 'string', '@string'],
        // characters
        [/'[^\\']'/, 'string'],
        [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
        [/'/, 'string.invalid'],
      ],
      whitespace: [
        [/[ \t\r\n]+/, ''],
        [/\/\*\*(?!\/)/, 'comment.doc', '@javadoc'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/.*$/, 'comment'],
      ],
      comment: [
        [/[^\/*]+/, 'comment'],
        // [/\/\*/, 'comment', '@push' ],    // nested comment not allowed :-(
        // [/\/\*/,    'comment.invalid' ],    // this breaks block comments in the shape of /* //*/
        [/\*\//, 'comment', '@pop'],
        [/[\/*]/, 'comment'],
      ],
      //Identical copy of comment above, except for the addition of .doc
      javadoc: [
        [/[^\/*]+/, 'comment.doc'],
        // [/\/\*/, 'comment.doc', '@push' ],    // nested comment not allowed :-(
        [/\/\*/, 'comment.doc.invalid'],
        [/\*\//, 'comment.doc', '@pop'],
        [/[\/*]/, 'comment.doc'],
      ],
      string: [
        [/[^\\"]+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/"/, 'string', '@pop'],
      ],
    },
  })

  // Define a new theme that contains only rules that match this language
  monaco.editor.defineTheme('myCoolTheme', {
    base: 'vs-dark',
    inherit: false,

    rules: [
      { token: 'custom-info', foreground: '808080' },
      { token: 'custom-error', foreground: 'ff0000', fontStyle: 'bold' },
      { token: 'custom-notice', foreground: 'FFA500' },
      { token: 'custom-class', foreground: '569CD6' },
      { token: 'custom-@@', foreground: 'd4b106' },
      { token: 'custom-**', foreground: '73d13d' },
      { token: 'custom-##', foreground: 'c678dd' },
      { token: 'custom-$', foreground: 'c41d7f' },
      { token: 'custom-date', foreground: '008800' },
      { token: '', foreground: 'D4D4D4', background: '1E1E1E' },
      { token: 'invalid', foreground: 'f44747' },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'variable', foreground: '74B0DF' },
      { token: 'variable.predefined', foreground: '4864AA' },
      { token: 'variable.parameter', foreground: '9CDCFE' },
      { token: 'variable.parameter.function', foreground: 'abb2bf' },
      { token: 'variable.function', foreground: 'abb2bf' },
      { token: 'support.function', foreground: 'abb2bf' },
      { token: 'token.storage.type.java', foreground: 'e5c07b' },
      { token: 'ariable.other.object', foreground: 'e5c07b' },
      { token: 'constant', foreground: '569CD6' },
      { token: 'comment', foreground: '608B4E' },
      { token: 'number', foreground: 'd19a66' },
      { token: 'number.float', foreground: 'd19a66' },
      { token: 'number.hex', foreground: '5BB498' },
      { token: 'brackets', foreground: 'd19a66' },
      { token: 'regexp', foreground: 'B46695' },
      { token: 'annotation', foreground: 'cc6666' },
      { token: 'type', foreground: '3DC9B0' },
      { token: 'delimiter', foreground: 'DCDCDC' },
      { token: 'delimiter.html', foreground: '808080' },
      { token: 'delimiter.xml', foreground: '808080' },
      { token: 'tag', foreground: '569CD6' },
      { token: 'tag.id.pug', foreground: '4F76AC' },
      { token: 'tag.class.pug', foreground: '4F76AC' },
      { token: 'meta.scss', foreground: 'A79873' },
      { token: 'meta.tag', foreground: 'CE9178' },
      { token: 'metatag', foreground: 'DD6A6F' },
      { token: 'metatag.content.html', foreground: '9CDCFE' },
      { token: 'metatag.html', foreground: '569CD6' },
      { token: 'metatag.xml', foreground: '569CD6' },
      { token: 'metatag.php', fontStyle: 'bold' },
      { token: 'key', foreground: '9CDCFE' },
      { token: 'string.key.json', foreground: '9CDCFE' },
      { token: 'string.value.json', foreground: 'CE9178' },
      { token: 'attribute.name', foreground: '9CDCFE' },
      { token: 'attribute.value', foreground: 'CE9178' },
      { token: 'attribute.value.number.css', foreground: 'B5CEA8' },
      { token: 'attribute.value.unit.css', foreground: 'B5CEA8' },
      { token: 'attribute.value.hex.css', foreground: 'D4D4D4' },
      { token: 'string', foreground: 'CE9178' },
      { token: 'string.sql', foreground: 'FF0000' },
      { token: 'keyword', foreground: '569CD6' },
      { token: 'keyword.flow', foreground: 'C586C0' },
      { token: 'keyword.json', foreground: 'CE9178' },
      { token: 'keyword.flow.scss', foreground: '569CD6' },
      { token: 'operator.scss', foreground: '909090' },
      { token: 'operator.sql', foreground: '778899' },
      { token: 'operator.swift', foreground: '909090' },
      { token: 'predefined.sql', foreground: 'FF00FF' },
    ],
    colors: {
      'editor.background': '#1E1E1E',
      'editor.foreground': '#D4D4D4',
      'editor.inactiveSelectionBackground': '#3A3D41',
      'editorIndentGuide.background': '#404040',
      'editorIndentGuide.activeBackground': '#707070',
      'editor.selectionHighlightBackground': '#ADD6FF26',
    },
  })
  const createEditor = () => {
    editor?.dispose()
    const editorInstance = monaco.editor.create(editorRef.current, {
      value,
      ...mergeOptions,
      theme: 'myCoolTheme',
    })

    setEditor(editorInstance)
    const javaFormatProvider = {
      provideDocumentFormattingEdits(model, options, token) {
        return [
          {
            text: beautify(model.getValue()), // put formatted text here
            range: model.getFullModelRange(),
          },
        ]
      },
    }
    // TODO 格式化有问题，采用的 js 的 语法格式化，
    monaco.languages.registerDocumentFormattingEditProvider('java', javaFormatProvider)

    editorInstance.onDidChangeModelContent((event) => {
      props?.onChange && props?.onChange(editorInstance.getValue(), event)
    })
    editorDidMount(editorInstance)
    setIsEditorReady(true)
  }

  useEffect(() => {
    createEditor()

    return () => {
      // editorRef.current = null
      editor?.dispose()
      console.log('卸载')
    }
  }, [])

  useUpdate(
    () => {
      console.log('useUpdate', value)

      if (value !== editor.getValue()) {
        editor.executeEdits('', [
          {
            range: editor.getModel().getFullModelRange(),
            text: value,
            forceMoveMarkers: true,
          },
        ])
        editor.pushUndoStop()
      }
    },
    [value],
    isEditorReady
  )

  useUpdate(() => {
    console.log('useUpdate', dataSource)
    // editor?.dispose()
    setFuncType('1')
    setCurDataSource(dataSource[1]?.filter(({ label }) => label.includes(searchVal)))

    createEditor()
    // if(init==0){
    let flatData = []
    if (Array.isArray(dataSource)) {
      flatData = [...defaultSuggestions, ...dataSource.flat()]
    }

    const completionItemProviderInstance = monaco.languages.registerCompletionItemProvider('java', {
      // triggerCharacters: ["##"],

      provideCompletionItems: (model, position) => {
        const { lineNumber, column } = position
        const wordUntilPosition = model.getWordUntilPosition(position)

        const textBeforePointer = model.getValueInRange({
          startLineNumber: lineNumber,
          startColumn: 0,
          endLineNumber: lineNumber,
          endColumn: column,
        })
        const word = wordUntilPosition.word
        const pre = ['##', '@@', '**', '~~']

        const str = wordUntilPosition.word.slice(0, 2)
        console.log({
          wordUntilPositionWord: wordUntilPosition.word,
          textBeforePointer,
        })

        //
        const suggestions = flatData.map((id) => ({
          label: id.label,
          kind: id.kind,
          documentation: id.documentation,
          insertText: id.insertText,
          detail: id.detail,
          // insertTextRules: id.insertTextRules || 1,
          // range: {
          //   startLineNumber: position.lineNumber,
          //   startColumn: wordUntilPosition.startColumn,
          //   endLineNumber: position.lineNumber,
          //   endColumn: wordUntilPosition.endColumn - 1,
          // },
        }))

        // if(word.startsWith("$") ){
        //   if(word.length>1){
        //     return { suggestions, incomplete: true,  }
        //   }else{
        //     return { suggestions:[], incomplete: true,  }
        //   }
        // }
        // if(pre.includes(str) ){
        //   if(word.length>2){

        //     return { suggestions, incomplete: true,  }
        //   }else{
        //     return { suggestions:[], incomplete: true,  }
        //   }
        // }
        // return Promise.resolve({ suggestions:[], incomplete: true,  })
        return Promise.resolve({ suggestions, incomplete: true })
      },
    })
    // }
    if (editor) {
      monaco.editor.setTheme('myCoolTheme')
    }
    // init++
    return () => {
      completionItemProviderInstance?.dispose()
      // editorRef.current = null
      editor?.dispose()
      console.log('卸载')
    }
  }, [side?.dataSource?.flat()?.length])

  const changeInsert = (val) => {
    if (editor) {
      let selection = editor.getSelection()
      editor.executeEdits(null, [
        {
          range: selection,
          text: val,
          forceMoveMarkers: true,
        },
      ])
    }
  }

  const openSideDetail = (item) => {
    // let label = item.label
    let label = labelFormat(item.label)
    if (funcType != 4) {
      window.open(`${detailLinks[funcType]}${label}`)
    } else {
      Modal.info({
        title: '描述信息',
        content: (
          <ProDescriptions
            dataSource={item}
            // request={async () => {
            //   return Promise.resolve({
            //     success: true,
            //     data: {
            //     },
            //   })
            // }}
            column={1}
            columns={[
              {
                title: '视图名称',
                dataIndex: 'label',
                copyable: true,
              },
              {
                title: '视图描述',
                dataIndex: 'detail',
              },
              {
                title: '指标类型',
                dataIndex: 'dataType',
              },
              {
                title: '指标默认值',
                dataIndex: 'defaultValue',
              },
            ]}></ProDescriptions>
        ),
      })
    }
  }

  const changeUndo = () => {
    if (editor) {
      editor.trigger('keyboard', 'undo', null)
    }
  }
  const changeRedo = () => {
    if (editor) {
      editor.trigger('keyboard', 'redo', null)
    }
  }

  // const handleFind = () => {
  //   if (editor) {
  //     editor.trigger('keyboard', 'actions.find', null)
  //   }
  // }

  // const handleReplace = () => {
  //   if (editor) {
  //     editor.getAction('editor.action.startFindReplaceAction').run()
  //   }
  // }
  const handleCompile = () => {
    props?.onCompile && props.onCompile(editor.getValue())
  }

  const handleFormat = () => {
    if (editor) {
      editor.getAction('editor.action.formatDocument').run()
    }
  }

  // const handletriggerSuggest = () => {
  //   if (editor) {
  //     editor.trigger('keyboard', 'editor.action.triggerSuggest', {})
  //   }
  // }
  const handleTest = () => {
    props?.onTest && props?.onTest(editor.getValue())
  }
  const handleFontSize = (fontSize) => {
    if (editor) {
      editor.updateOptions({
        fontSize,
      })
    }
  }

  const fullScreen = () => {
    setIsMaxScreen(!isMaxScreen)
    // if (!rootRef.current || !document.fullscreenEnabled) {
    //   return
    // }
    // if (document.fullscreenElement) {
    //   document.exitFullscreen()
    // } else {
    //   rootRef.current.requestFullscreen()
    // }
  }
  const sideBarChange = (e) => {
    setFuncType(e.target.value)
    setCurDataSource(
      dataSource[e.target.value]?.filter(({ label }) => label.includes(searchVal?.toLowerCase()))
    )
  }

  const handleThemeChange = (theme) => {
    if (editor) {
      monaco.editor.setTheme(theme)
    }
  }
  useDebounceEffect(
    () => {
      if (searchVal && side) {
        setCurDataSource(
          dataSource[funcType].filter(({ label }) => label.includes(searchVal?.toLowerCase()))
        )
      } else {
        setCurDataSource(dataSource?.[funcType])
      }
    },
    [searchVal],
    {
      wait: 600,
    }
  )

  const labelFormat = (label) => {
    return label.replace(/^[#]{2}|[@]{2}|[*]{2}|[~]{2}|[$]/, '')
    // return label
  }
  const renderSide = () => {
    if (!side) return null
    const { width, render, search = true, showTags = [true, true, true, true, false] } = side

    const tagContainer = 'tag_container tag_container_' + showTags.filter(Boolean).length

    if (typeof render == 'function') {
      return (
        <div className="side_container" style={{ width: width + 'px' }}>
          {render()}
        </div>
      )
    }
    return (
      <div
        className={
          'side_container ' + search ? 'side_container  search' : 'side_container no_search'
        }
        style={{ width: width + 'px' }}>
        <div className="head_container ">
          <Radio.Group
            defaultValue={funcType}
            value={funcType}
            onChange={sideBarChange}
            className={tagContainer}>
            {showTags[0] && <Radio.Button value="0">数据视图</Radio.Button>}
            {showTags[1] && <Radio.Button value="1">函数</Radio.Button>}
            {showTags[2] && <Radio.Button value="2">特征</Radio.Button>}
            {showTags[3] && <Radio.Button value="3">属性</Radio.Button>}
            {showTags[4] && <Radio.Button value="4">指标</Radio.Button>}
          </Radio.Group>
          {search && (
            <div className="search">
              <Input
                placeholder="输入名称搜索"
                value={searchVal}
                onPressEnter={(e) => {
                  e.preventDefault()
                }}
                onChange={(e) => setSearchVal(e.target.value)}
              />
            </div>
          )}
        </div>
        <List
          size="small"
          dataSource={curDataSource}
          className="list_container"
          renderItem={(item) => (
            <List.Item
              actions={[
                <a
                  key="list-insert"
                  // href="/feature-manage/func/detailsView?ruleNo=aceshi01"
                  // href={detailLinks[funcType] + item.label}
                  href="javascript:;"
                  onClick={() => openSideDetail(item)}>
                  详情
                </a>,
                <a
                  key="list-insert"
                  onClick={() => {
                    changeInsert(item.insertText)
                  }}>
                  插入
                </a>,
              ]}>
              {/* <p className="list_item"> {item.label}</p> */}
              <List.Item.Meta
                title={labelFormat(item.label)}
                description={
                  <>
                    <div>{item.dataType}</div>
                    <div>{item.detail}</div>
                  </>
                }
              />
              {/* {item.detail}   */}
            </List.Item>
          )}
        />
      </div>
    )
  }
  const helpDoc = () => {
    Modal.info({
      closable: true,
      width: '85%',
      content: (
        <div>
          <iframe
            src={location.origin + '/nse-script-help.html'}
            width="100%"
            height="700px"
            frameBorder="0"></iframe>
        </div>
      ),
    })
  }
  return (
    <div
      ref={rootRef}
      style={
        isMaxScreen
          ? {
              position: 'fixed',
              width: ' 100vw',
              height: '100vh',
              left: 0,
              top: 0,
              zIndex: 99,
            }
          : {}
      }>
      <div>
        {showHead && (
          <div className="head operate-container">
            <div>
              <div className="btn-group">
                <Tooltip title="撤销">
                  <Button className="btn" icon={<UndoOutlined />} onClick={changeUndo}>
                    撤销
                  </Button>
                </Tooltip>

                <Tooltip title="重做">
                  <Button className="btn" icon={<RedoOutlined />} onClick={changeRedo}>
                    重做
                  </Button>
                </Tooltip>
              </div>

              <div className="btn-group">
                <InputNumber
                  className="risk-editor-font-size"
                  min={12}
                  max={30}
                  defaultValue={14}
                  onChange={handleFontSize}
                />
              </div>

              <div className="btn-group ml8">
                <Tooltip title="格式化">
                  <Button icon={<CodeOutlined />} onClick={handleFormat}>
                    格式化
                  </Button>
                </Tooltip>
              </div>

              <div className="btn-group ml8">
                <Select defaultValue={theme} style={{ width: 120 }} onChange={handleThemeChange}>
                  <Option value="vs-light">vs-light</Option>
                  <Option value="myCoolTheme">vs-dark</Option>
                </Select>
              </div>

              {/* <div className="btn-group ml8">
                <Button icon={<FullscreenOutlined />} onClick={fullScreen}></Button>
              </div> */}
            </div>
            <div>
              <div className="btn-group ml8">
                {/* <Button icon={<QuestionOutlined />} onClick={handletriggerSuggest}></Button> */}
                <Tooltip title="帮助文档">
                  <Button icon={<QuestionOutlined />} onClick={helpDoc}></Button>
                </Tooltip>
                <Tooltip title="全屏">
                  <Button icon={<FullscreenOutlined />} onClick={fullScreen}></Button>
                </Tooltip>
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className={'monaco_editor_container border ' + className}
        style={{ ...style, height: isMaxScreen ? 'calc(100vh - 100px)' : height + 'px' }}>
        <div
          id="monaco_editor"
          style={{ width: `calc(100% - ${side ? side?.width : 0}px)` }}
          ref={editorRef}></div>
        {side && renderSide()}
      </div>

      {showFooter && (
        <div className="text-right operate-container">
          <Button
            icon={<SettingOutlined />}
            onClick={handleCompile}
            style={{ marginRight: '10px' }}>
            编译
          </Button>
          <Button icon={<SafetyOutlined />} onClick={handleTest}>
            测试
          </Button>
        </div>
      )}
    </div>
  )
}
