/* eslint-disable no-useless-escape */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import AuthWrapper from '@/components/AuthWrapper'
import {
  RedoOutlined,
  UndoOutlined,
  SettingOutlined,
  SafetyOutlined,
  CodeOutlined,
  FullscreenOutlined,
  QuestionOutlined,
  QuestionCircleOutlined,
  ForkOutlined,
  HistoryOutlined,
  CopyOutlined,
  CommentOutlined,
  RightOutlined,
  LeftOutlined,
} from '@ant-design/icons'

import copy from 'copy-to-clipboard'

import {
  Button,
  Tooltip,
  InputNumber,
  Radio,
  List,
  Modal,
  Input,
  Select,
  Row,
  Col,
  Table,
  message,
  Switch,
  Checkbox,
} from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'

import { useAsyncEffect, useDebounceEffect, useLocalStorageState, useSetState } from 'ahooks'
import { useSelector } from 'react-redux'
import { isCanOption } from '@/components/AuthWrapper'
import { onAIAnalyzeOpen } from '@/utils/aiAnalyzeBus'

const { Option } = Select

import './index.scss'
// -- Monaco Editor Imports --
import * as monaco from 'monaco-editor'
import useCodeCompletion from './hooks/useCodeCompletion'

import DiffEditor from './DiffEditor'

import useUpdate from './hooks/useUpdate'
import beautify from './utils'
import { uniqueArr } from '@/utils/common'
import { buildScriptReferenceUrl } from '@/utils/scriptReference'
import { requestNSE as request } from '@/config/request'
import * as clogging from '@/utils/clogging'
import { PageNameEnum } from '@/config/pageName'
import CompletionLoading from './components/CompletionLoading'
import AIChatPanel from './components/AIChatPanel'
import { allSceneNeedDSLConvert, dslReverseConvert, dslParseConvert } from '@/services/script'

// import { debounce } from '@/utils/common'
const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id == 'finance'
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
  // 启用自动建议（对 monacopilot 很重要）
  quickSuggestions: {
    other: true,
    comments: false,
    strings: false,
  },
  suggestOnTriggerCharacters: true,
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
const languageKeywords = [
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
]
monaco.languages.setLanguageConfiguration('java', {
  // wordPattern: /[a-zA-Z]+|([^`~!@#%^&*()-=+[{]}\|;:'",.<>\/?\s]+)/,
  wordPattern: /[a-zA-Z$*@#]+/,
})
monaco.languages.setMonarchTokensProvider('java', {
  defaultToken: '',
  tokenPostfix: '.java',
  keywords: languageKeywords,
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
  symbols: /[=><!~?:&|+\-\/^%]+/,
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
      [/[*]+/, 'delimiter'],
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
// 脚本里的引用前缀与跳转目标，需与上方 tokenizer 的 custom-** / custom-$ 规则保持一致
const referenceLinkRules = {
  'custom-**': { prefixLength: 2, type: 'feature' },
  'custom-$': { prefixLength: 1, type: 'attribute' },
}
/** model.uri -> 当前 CP 点，属性跳转依赖它 */
const editorEventPointMap = new Map()
let referenceLinkProviderInited = false
let referenceCommandInited = false
let modelTokenCache = { key: '', lines: [] }
// Monaco 默认用 window.open(url, '_blank', 'noopener') 打开链接，新标签页不会切到前台；改走自定义 command
const REFERENCE_LINK_COMMAND = 'cxb.openScriptReference'

function ensureReferenceCommand() {
  if (referenceCommandInited) return
  referenceCommandInited = true
  monaco.editor.registerCommand(REFERENCE_LINK_COMMAND, (_accessor, url) => {
    if (url) {
      const win = window.open(url, '_blank')
      if (win) win.focus()
    }
  })
}

/** 取某个位置上的特征/属性引用对应的绝对地址，没有则返回空串 */
function getReferenceUrlAtPosition(model, position) {
  const lineText = model.getLineContent(position.lineNumber)
  const tokens = monaco.editor.tokenize(lineText, 'java')[0] || []
  const column = position.column - 1
  const eventPoint = editorEventPointMap.get(model.uri.toString()) || ''
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const rule = referenceLinkRules[(token.type || '').split('.')[0]]
    if (!rule) continue
    const endOffset = tokens[i + 1]?.offset ?? lineText.length
    if (column < token.offset || column >= endOffset) continue
    const code = lineText.slice(token.offset, endOffset).slice(rule.prefixLength)
    const url = buildScriptReferenceUrl(rule.type, code, eventPoint)
    return url ? `${window.location.origin}${url}` : ''
  }
  return ''
}

function ensureReferenceLinkProvider() {
  if (referenceLinkProviderInited) return
  referenceLinkProviderInited = true
  ensureReferenceCommand()
  monaco.languages.registerLinkProvider('java', {
    provideLinks(model) {
      const eventPoint = editorEventPointMap.get(model.uri.toString()) || ''
      const cacheKey = `${model.uri.toString()}@${model.getVersionId()}`
      if (modelTokenCache.key !== cacheKey) {
        modelTokenCache = { key: cacheKey, lines: monaco.editor.tokenize(model.getValue(), 'java') }
      }
      const links = []
      modelTokenCache.lines.forEach((tokens, lineIndex) => {
        const lineNumber = lineIndex + 1
        const lineText = model.getLineContent(lineNumber)
        tokens.forEach((token, tokenIndex) => {
          const rule = referenceLinkRules[(token.type || '').split('.')[0]]
          if (!rule) return
          const endOffset = tokens[tokenIndex + 1]?.offset ?? lineText.length
          const code = lineText.slice(token.offset, endOffset).slice(rule.prefixLength)
          const url = buildScriptReferenceUrl(rule.type, code, eventPoint)
          if (!url) return
          links.push({
            range: {
              startLineNumber: lineNumber,
              startColumn: token.offset + 1,
              endLineNumber: lineNumber,
              endColumn: endOffset + 1,
            },
            url: `command:${REFERENCE_LINK_COMMAND}?${encodeURIComponent(
              JSON.stringify([`${window.location.origin}${url}`])
            )}`,
            tooltip: 'Follow link',
          })
        })
      })
      return { links }
    },
  })
}

function CodeEditor(props, ref) {
  const {
    style,
    className,
    options,
    value,
    showFooter = true,
    //showRight,右侧的几个按钮,compare:比较，commit:提交, help:帮助,fullscreen:全屏
    showRight = {
      compare: true,
      commit: true,
      help: true,
      fullScreen: true,
      copy: false,
    },
    showHead = true,
    height = 600,
    theme = '',
    language = 'java',
    side,
    originalScript = '',
    historyList = [],
    historyType = 'feature',
    target = '',
    ruleNo = '', // 规则号如果存在就发起请求，否则用 historyList
    sceneNos = [], // 场景码  标准属性场景脚本使用
    isTestBtnShow = true, //是否显示测试按钮--名单库规则配置中不需要
    // 代码补全相关配置
    configName = '', // 配置名
    configDesc = '', // 配置描述
    configRemark = '', // 配置备注
    eventPoint = '', // CP点
    configDataType = '', // 配置数据类型
    needDSLConvert = false,
    onDSLConvertChange,
    onGetCompileParams, // 获取编译参数的函数，用于一键转DSL
    showAICompletionButton = true, // 是否显示 AI 补全按钮
  } = props
  const { dataSource } = side

  const syncFormValue = (editorInstance) => {
    if (!editorInstance) return
    props?.onChange?.(editorInstance.getValue())
  }

  const { userInfo } = useSelector(({ common }) => {
    return { userInfo: common.userInfo || {} }
  })
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const currentUserId = userInfo?.account || userInfo?.userName || userInfo?.employeeNo || ''
  const canUseAIChat = isCanOption(roles, ['B00000364'])

  const [curDataSource, setCurDataSource] = useState(dataSource?.[0] || [])
  const [searchVal, setSearchVal] = useState('')

  const [editor, setEditor] = useState(null)
  const [isEditorReady, setIsEditorReady] = useState(false)

  useImperativeHandle(
    ref,
    () => ({
      getValue: () => editor?.getValue?.() ?? value ?? '',
    }),
    [editor, value]
  )

  const [funcType, setFuncType] = useState('1')
  const [isMaxScreen, setIsMaxScreen] = useState(false)
  const [isCompletionLoading, setIsCompletionLoading] = useState(false) // 补全加载状态
  // AI 代码补全开关状态，默认开启，不需要持久化设置
  const [isAICompletionEnabled, setIsAICompletionEnabled] = useState(true)
  // AI 对话面板状态
  const [isAIChatPanelOpen, setIsAIChatPanelOpen] = useState(false)
  const [aiAutoSend, setAiAutoSend] = useState({ id: 0, prompt: '' })
  // AI 对话面板宽度
  const [chatPanelWidth, setChatPanelWidth] = useState(500)
  const [isDragging, setIsDragging] = useState(false)
  const [sidePanelCollapsed, setSidePanelCollapsed] = useState(false)
  const editorRef = useRef(null)
  const rootRef = useRef(null)
  const originalScriptRef = useRef(null)
  /** 当前编辑器 model 的 uri，用于登记脚本跳转所需的 CP 点 */
  const modelUriRef = useRef('')
  /** 脚本引用 Cmd/Ctrl+点击的自定义打开逻辑，卸载时需要移除 */
  const referenceClickCleanupRef = useRef(null)

  const [showDSLCheckbox, setShowDSLCheckbox] = useState(false)

  const [dslReverseLoading, setDslReverseLoading] = useState(false)
  const [dslParseLoading, setDslParseLoading] = useState(false)
  const [compileLoading, setCompileLoading] = useState(false)
  const [testLoading, setTestLoading] = useState(false)

  const [diffState, setDiffState] = useSetState({
    original: '',
    modified: '',
    originalSelectedKey: [],
    modifiedSelectedKey: [],
    showTable: false,
    tableDataSouce: historyList,
    openModal: false,
  })
  const [editorOpt, setEditorOpt] = useLocalStorageState('codeEditorOpt', {
    defaultValue: {
      theme: 'myCoolTheme',
      fontSize: 14,
    },
    theme: 'myCoolTheme',
  })
  const mergeOptions = Object.assign(
    {},
    defaultOption,
    options,
    { language, fontSize: 14 },
    editorOpt
  )
  if (theme) {
    mergeOptions.theme = theme
  }
  const editorDidMount = (editor) => {
    try {
      props?.editorDidMount && props?.editorDidMount(editor, monaco)
    } catch (error) {
      clogging.custom({
        type: 'error',
        title: '编辑器CodeEditor.editorDidMount出错',
        message: error.message,
      })
      console.log(error)
    }
  }
  const createEditor = () => {
    editor?.dispose()
    monaco.languages.setLanguageConfiguration('java', {
      // wordPattern: /[a-zA-Z]+|([^`~!@#%^&*()-=+[{]}\|;:'",.<>\/?\s]+)/,
      wordPattern: /[a-zA-Z$*@#]+/,
    })
    const editorInstance = monaco.editor.create(editorRef.current, {
      value,
      ...mergeOptions,
      // theme: 'myCoolTheme',
    })

    setEditor(editorInstance)
    ensureReferenceLinkProvider()
    const editorDom = editorInstance.getDomNode()
    const handleReferenceMouseDown = (e) => {
      if (e.button !== 0 || (!e.metaKey && !e.ctrlKey)) return
      if (!editorDom.contains(e.target)) return
      // 悬浮层里的 “Follow link” 走 Monaco 自己的命令，避免重复打开
      if (e.target.closest?.('.monaco-hover, .overflowingContentWidgets')) return
      const model = editorInstance.getModel()
      const position = editorInstance.getTargetAtClientPoint(e.clientX, e.clientY)?.position
      if (!model || !position) return
      const url = getReferenceUrlAtPosition(model, position)
      if (!url) return
      e.preventDefault()
      e.stopPropagation()
      const win = window.open(url, '_blank')
      if (win) win.focus()
    }
    document.addEventListener('mousedown', handleReferenceMouseDown, true)
    referenceClickCleanupRef.current = () =>
      document.removeEventListener('mousedown', handleReferenceMouseDown, true)
    const model = editorInstance.getModel()
    if (model) {
      modelUriRef.current = model.uri.toString()
      editorEventPointMap.set(modelUriRef.current, eventPoint || '')
    }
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
    editorInstance.onDidBlurEditorText(() => {
      syncFormValue(editorInstance)
    })
    editorDidMount(editorInstance)
    setIsEditorReady(true)
  }

  editor?.onMouseDown((e) => {
    const { lineNumber } = editor.getPosition()
    const { startColumn, endColumn } = e?.target?.range || {}
    if (startColumn == 1 && endColumn == 2) {
      // 表明处于第一个字符范围
      editor.setPosition({
        lineNumber,
        column: 1,
      })
    }
  })

  // 判断是否启用自动补全：金融租户 + 支持的编辑场景
  // 支持的类型：标准属性、拼接属性、系统属性、特征、数据视图、函数
  const supportedHistoryTypes = [
    'STANDARD_ATTRIBUTE', // 标准属性
    'COMPLEX_ATTRIBUTE', // 拼接属性
    'SYSTEM_ATTRIBUTE', // 系统属性
    'FEATURE', // 特征
    'DATA_VIEW', // 数据视图
    'FUNCTION', // 函数
  ]
  const isCodeCompletionEnabled = isFinanceTenant && supportedHistoryTypes.includes(historyType)

  // 将 historyType 映射到 userSceneConfigType
  const historyTypeMap = {
    STANDARD_ATTRIBUTE: 'standard_attribute',
    COMPLEX_ATTRIBUTE: 'complex_attribute',
    SYSTEM_ATTRIBUTE: 'system_attribute',
    FEATURE: 'feature',
    DATA_VIEW: 'data_view',
    FUNCTION: 'function',
  }
  const userSceneConfigType = historyTypeMap[historyType] || ''

  // 使用自动补全 hooks（不展示按钮时也不触发补全逻辑）
  useCodeCompletion({
    editorInstance: editor,
    enabled:
      isCodeCompletionEnabled && isEditorReady && isAICompletionEnabled && showAICompletionButton, // 需同时满足：金融租户、支持类型、编辑器就绪、用户开启开关、允许展示补全
    language,
    codeType: needDSLConvert ? 'dsl' : 'java',
    onError: (error) => {
      console.error('自动补全错误:', error)
      clogging.custom({
        type: 'error',
        title: '自动补全出错',
        message: error?.message || '自动补全请求失败',
      })
    },
    timeout: 120000, // 2分钟超时
    onLoadingChange: (loading) => {
      setIsCompletionLoading(loading)
    },
    // 传递配置信息
    configName,
    configDesc,
    configRemark,
    eventPoint,
    userSceneConfigType,
    configDataType,
    userId: currentUserId,
  })

  useEffect(() => {
    const unsubscribe = onAIAnalyzeOpen((prompt) => {
      if (!canUseAIChat) return
      if (!prompt) return
      // 打开右侧 AI 对话面板，并通过 props 触发自动发送（即使面板已打开也能触发）
      setAiAutoSend((prev) => ({ id: prev.id + 1, prompt }))
      setIsAIChatPanelOpen(true)
    })
    return unsubscribe
  }, [canUseAIChat])

  useEffect(() => {
    createEditor()
    if (value) originalScriptRef.current = value

    return () => {
      // editorRef.current = null
      referenceClickCleanupRef.current?.()
      referenceClickCleanupRef.current = null
      editor?.dispose()
      if (modelUriRef.current) {
        editorEventPointMap.delete(modelUriRef.current)
      }
      console.log('卸载')
    }
  }, [])

  // CP 点变化时同步给脚本跳转使用
  useEffect(() => {
    if (modelUriRef.current) {
      editorEventPointMap.set(modelUriRef.current, eventPoint || '')
    }
  }, [eventPoint])

  useAsyncEffect(async () => {
    try {
      // DSL功能仅对金融租户开放
      if (!isFinanceTenant) {
        setShowDSLCheckbox(false)
        return
      }
      const res = await allSceneNeedDSLConvert()
      if (res.code === '0' && res.body && Array.isArray(res.body)) {
        // 兼容大小写
        const supportedScenes = res.body.map((s) => s.toLowerCase())
        if (supportedScenes.includes(historyType?.toLowerCase())) {
          setShowDSLCheckbox(true)
        } else {
          setShowDSLCheckbox(false)
        }
      } else {
        setShowDSLCheckbox(false)
      }
    } catch (error) {
      console.error('Failed to check DSL convert support', error)
      setShowDSLCheckbox(false)
    }
  }, [historyType])

  useAsyncEffect(async () => {
    if (ruleNo) {
      const { body } = await request({
        url: `script/list`,
        method: 'GET',
        showMsg: true,
        param: {
          no: ruleNo,
          type: historyType,
          target: target,
        },
      })

      setDiffState({
        tableDataSouce: body || [],
      })
      console.log('脚本历史', body)
    }
    if (sceneNos && sceneNos.length > 0) {
      const { body: scenesList } = await request({
        url: `standardAttribute/sceneScriptList`,
        method: 'GET',
        showMsg: true,
        param: {
          ruleNo,
          sceneNos: sceneNos?.join(','),
        },
      })
      setDiffState({
        tableDataSouce: scenesList || [],
      })
      console.log('脚本历史场景码', scenesList)
    }
    // setHistoryList(data?.body || [])
  }, [ruleNo])
  useEffect(() => {
    if (originalScript) originalScriptRef.current = originalScript
    if (historyList.length != 0) {
      setDiffState({
        tableDataSouce: historyList || [],
      })
    }
  }, [originalScript])
  useUpdate(
    () => {
      console.log('useUpdate', value)

      if (value !== editor.getValue() && isEditorReady) {
        editor.executeEdits('', [
          {
            range: editor.getModel()?.getFullModelRange(),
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
        const textValue = model.getValue()
        var suggestions = []
        const wordUntilPosition = model.getWordUntilPosition(position)

        const textBeforePointer = model.getValueInRange({
          startLineNumber: lineNumber,
          startColumn: 0,
          endLineNumber: lineNumber,
          endColumn: column,
        })

        //
        const wordMatch = textValue.match(/(\w+)/gi) || []
        const snippets = flatData.map((id) => ({
          label: id.label,
          kind: id.kind,
          documentation: id.documentation,
          insertText: id.insertText,
          detail: id.detail,
        }))

        const words = [...uniqueArr(wordMatch.concat(languageKeywords))]
        suggestions = [
          ...words.map((w) => {
            return {
              kind: monaco.languages.CompletionItemKind.Text,
              label: w,
              insertText: w,
            }
          }),
          ...snippets,
        ]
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
    // let label = labelFormat(item.label)
    if (funcType != 4) {
      window.open(`${detailLinks[funcType]}${item.code}`)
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
                dataIndex: 'code',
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
  const handleCompile = async () => {
    try {
      setCompileLoading(true)
      syncFormValue(editor)
      props?.onCompile && (await props.onCompile(editor.getValue()))
    } finally {
      setCompileLoading(false)
    }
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
  const handleTest = async () => {
    try {
      setTestLoading(true)
      syncFormValue(editor)
      props?.onTest && (await props?.onTest(editor.getValue()))
    } finally {
      setTestLoading(false)
    }
  }

  // 一键转DSL
  const handleDSLReverseConvert = async () => {
    if (!onGetCompileParams) {
      message.warning('未配置编译参数，无法执行一键转DSL')
      return
    }

    try {
      setDslReverseLoading(true)
      const scriptBody = editor.getValue()
      const compileParams = await onGetCompileParams(scriptBody)
      if (!compileParams) {
        message.warning('获取编译参数失败')
        return
      }

      const res = await dslReverseConvert(compileParams)
      if (res.code === '0') {
        // 替换编辑器内容
        editor.setValue(res.body)
        // 自动格式化 - 延迟执行以确保内容已更新
        setTimeout(() => {
          handleFormat()
        }, 300)
        message.success('转换成功')
      } else {
        Modal.error({
          width: '50%',
          title: '转换失败',
          content: <pre className="code">{res.message || 'DSL转换失败'}</pre>,
        })
      }
    } catch (error) {
      console.error('DSL转换错误:', error)
      Modal.error({
        width: '50%',
        title: '转换失败',
        content: <pre className="code">{error?.message || 'DSL转换失败'}</pre>,
      })
    } finally {
      setDslReverseLoading(false)
    }
  }
  // 一键转Java
  const handleDSLParseConvert = async () => {
    if (!onGetCompileParams) {
      message.warning('未配置编译参数，无法执行一键转Java')
      return
    }

    try {
      setDslParseLoading(true)
      const scriptBody = editor.getValue()
      const compileParams = await onGetCompileParams(scriptBody)
      if (!compileParams) {
        message.warning('获取编译参数失败')
        return
      }

      const res = await dslParseConvert(compileParams)
      if (res.code === '0') {
        // 替换编辑器内容
        editor.setValue(res.body)
        // 自动格式化 - 延迟执行以确保内容已更新
        setTimeout(() => {
          handleFormat()
        }, 300)
        message.success('转换成功')
      } else {
        Modal.error({
          width: '50%',
          title: '转换失败',
          content: <pre className="code">{res.message || 'Java转换失败'}</pre>,
        })
      }
    } catch (error) {
      console.error('Java转换错误:', error)
      Modal.error({
        width: '50%',
        title: '转换失败',
        content: <pre className="code">{error?.message || 'Java转换失败'}</pre>,
      })
    } finally {
      setDslParseLoading(false)
    }
  }

  const handleFontSize = (fontSize) => {
    if (editor) {
      setEditorOpt({ ...editorOpt, fontSize })
      editor.updateOptions({
        fontSize,
      })
    }
  }

  const fullScreen = () => {
    setIsMaxScreen(!isMaxScreen)
  }
  const sideBarChange = (e) => {
    setFuncType(e.target.value)
    setCurDataSource(
      dataSource[e.target.value]?.filter(({ label }) => label.includes(searchVal?.toLowerCase()))
    )
  }

  const handleThemeChange = (theme) => {
    if (editor) {
      setEditorOpt({ ...editorOpt, theme })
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

    const toggleCircle = (
      <Tooltip title={sidePanelCollapsed ? '展开' : '收起'} placement="left">
        <div
          className="side_toggle_circle"
          onClick={() => setSidePanelCollapsed(!sidePanelCollapsed)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setSidePanelCollapsed(!sidePanelCollapsed)}>
          {sidePanelCollapsed ? <LeftOutlined /> : <RightOutlined />}
        </div>
      </Tooltip>
    )

    if (sidePanelCollapsed) {
      return (
        <div className="side_wrapper side_wrapper_collapsed" style={{ width: 0 }}>
          {toggleCircle}
        </div>
      )
    }

    if (typeof render == 'function') {
      return (
        <div className="side_wrapper" style={{ width: width + 'px' }}>
          <div className="side_container" style={{ width: '100%' }}>
            {render()}
          </div>
          {toggleCircle}
        </div>
      )
    }
    return (
      <div className="side_wrapper" style={{ width: width + 'px' }}>
        <div
          className={
            'side_container ' + search ? 'side_container  search' : 'side_container no_search'
          }
          style={{ width: '100%' }}>
          <div className="head_container ">
            <Radio.Group
              id="rdGroup"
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
                    {item.replaceConfigNo ? '插入替代配置' : '插入'}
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
        {toggleCircle}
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
  const copyClick = async () => {
    copy(editor.getValue() || '')
    message.success('复制成功')
  }

  const handleRowClick = (record, type = 'original') => {
    if (type == 'original') {
      setDiffState({
        original: record.scriptBody || record[0].scriptBody,
        originalSelectedKey: [record.version || record[0].version],
      })
    } else {
      setDiffState({
        modified: record.scriptBody || record[0].scriptBody,
        modifiedSelectedKey: [record.version || record[0].version],
      })
    }
  }
  const initColumns = [
    {
      title: '更新时间',
      dataIndex: 'updateAt',
    },

    {
      title: '变更描述',
      dataIndex: 'comment',
      ellipsis: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },

    {
      title: '操作',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => [
        <a
          key="back"
          id="rollback"
          type="link"
          onClick={() => {
            editor.setValue(record?.scriptBody)
            message.success('操作成功')
          }}>
          回滚内容
        </a>,
      ],
    },
  ]
  return (
    <>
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
                    <Button
                      id="undoBtn"
                      className="btn"
                      icon={<UndoOutlined />}
                      onClick={changeUndo}>
                      撤销
                    </Button>
                  </Tooltip>

                  <Tooltip title="重做">
                    <Button
                      id="redoBtn"
                      className="btn"
                      icon={<RedoOutlined />}
                      onClick={changeRedo}>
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
                    id="inputCodeSize"
                  />
                </div>

                <div className="btn-group ml8">
                  <Tooltip title="格式化">
                    <Button id="formatBtn" icon={<CodeOutlined />} onClick={handleFormat}>
                      格式化
                    </Button>
                  </Tooltip>
                </div>

                <div className="btn-group ml8">
                  <Select
                    id="themeValue"
                    defaultValue={theme || mergeOptions.theme}
                    style={{ width: 120 }}
                    onChange={handleThemeChange}>
                    <Option value="vs-light">vs-light</Option>
                    <Option value="myCoolTheme">vs-dark</Option>
                  </Select>
                </div>

                {/* AI 对话助手 - 仅有权限时显示（用于“编译失败 -> AI分析”等统一入口） */}
                {canUseAIChat && showAICompletionButton && (
                  <div className="btn-group ml8">
                    <Tooltip
                      title={isAIChatPanelOpen ? '关闭AI助手' : '打开AI助手'}
                      placement="bottom">
                      <Button
                        icon={<CommentOutlined />}
                        type={isAIChatPanelOpen ? 'primary' : 'default'}
                        onClick={() => setIsAIChatPanelOpen(!isAIChatPanelOpen)}>
                        AI助手
                      </Button>
                    </Tooltip>
                  </div>
                )}

                {/* AI 代码补全开关 - 仅在金融租户且支持的编辑场景显示 */}
                {isCodeCompletionEnabled && showAICompletionButton && (
                  <AuthWrapper auth={['B00000348']}>
                    <div className="btn-group ml8">
                      <Tooltip title="AI 代码补全（实验性功能）" placement="bottom">
                        <Switch
                          checked={isAICompletionEnabled}
                          onChange={setIsAICompletionEnabled}
                          checkedChildren="AI补全"
                          unCheckedChildren="AI补全"
                        />
                      </Tooltip>
                    </div>
                  </AuthWrapper>
                )}

                {/* 风控DSL开关 - showDSLCheckbox已包含金融租户判断 */}
                {showDSLCheckbox && (
                  <AuthWrapper auth={['B00000354']}>
                    <div className="btn-group ml8">
                      <Tooltip title="风控DSL（实验性功能）" placement="bottom">
                        <Switch
                          checked={needDSLConvert}
                          onChange={(checked) => onDSLConvertChange && onDSLConvertChange(checked)}
                          checkedChildren="风控DSL"
                          unCheckedChildren="风控DSL"
                        />
                      </Tooltip>
                    </div>
                    <div className="btn-group ml8" style={{ height: '22px' }}>
                      <Tooltip title="查看风控DSL说明文档">
                        <QuestionCircleOutlined
                          style={{ cursor: 'pointer', color: '#1890ff', fontSize: '22px' }}
                          onClick={() =>
                            window.open(
                              'https://trip.larkenterprise.com/wiki/CjQnwhXGeixsDKkM2jqcNlZJnOH'
                            )
                          }
                        />
                      </Tooltip>
                    </div>
                  </AuthWrapper>
                )}

                {/* <div className="btn-group ml8">
                <Button icon={<FullscreenOutlined />} onClick={fullScreen}></Button>
              </div> */}
              </div>
              <div>
                <div className="btn-group ml8">
                  {/* <Button icon={<QuestionOutlined />} onClick={handletriggerSuggest}></Button> */}

                  {showRight.compare && (
                    <Tooltip title="比较">
                      <Button
                        id="compareBtn"
                        icon={<ForkOutlined />}
                        onClick={() => {
                          setDiffState({
                            original: originalScriptRef.current,
                            modified: editor?.getValue(),
                            showTable: false,
                            openModal: true,
                          })
                        }}></Button>
                    </Tooltip>
                  )}
                  {showRight.commit && (
                    <Tooltip title="提交历史">
                      <Button
                        id="historyBtn"
                        icon={<HistoryOutlined />}
                        onClick={() => {
                          setDiffState({
                            original: '',
                            modified: '',
                            originalSelectedKey: [],
                            modifiedSelectedKey: [],
                            showTable: true,
                            openModal: true,
                          })
                        }}></Button>
                    </Tooltip>
                  )}
                  {showRight.help && (
                    <Tooltip title="帮助文档">
                      <Button id="tempDoc" icon={<QuestionOutlined />} onClick={helpDoc}></Button>
                    </Tooltip>
                  )}

                  {showRight.fullScreen && (
                    <Tooltip title="全屏">
                      <Button
                        id="fullScreen"
                        icon={<FullscreenOutlined />}
                        onClick={fullScreen}></Button>
                    </Tooltip>
                  )}

                  {showRight.copy && (
                    <Tooltip title="复制">
                      <Button id="copy" icon={<CopyOutlined />} onClick={copyClick}></Button>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div
          className={'monaco_editor_container border ' + className}
          style={{
            ...style,
            height: isMaxScreen ? 'calc(100vh - 100px)' : height + 'px',
            position: 'relative',
          }}>
          <div
            id="monaco_editor"
            style={{
              width: `calc(100% - ${side ? (sidePanelCollapsed ? 0 : side.width) : 0}px - ${isAIChatPanelOpen ? chatPanelWidth : 0}px)`,
              position: 'relative',
            }}
            ref={editorRef}>
            <CompletionLoading visible={isCompletionLoading} />
          </div>
          {side && renderSide()}

          {/* AI 对话面板 */}
          {canUseAIChat && isAIChatPanelOpen && (
            <>
              {/* 拖动分隔条 */}
              <div
                className={`chat-panel-resizer ${isDragging ? 'dragging' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                  const startX = e.clientX
                  const startWidth = chatPanelWidth

                  const handleMouseMove = (moveEvent) => {
                    const deltaX = startX - moveEvent.clientX
                    const newWidth = Math.max(420, Math.min(800, startWidth + deltaX))
                    setChatPanelWidth(newWidth)
                  }

                  const handleMouseUp = () => {
                    setIsDragging(false)
                    document.removeEventListener('mousemove', handleMouseMove)
                    document.removeEventListener('mouseup', handleMouseUp)
                  }

                  document.addEventListener('mousemove', handleMouseMove)
                  document.addEventListener('mouseup', handleMouseUp)
                }}
                style={{
                  right: chatPanelWidth,
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  width: chatPanelWidth + 'px',
                  height: '100%',
                }}>
                <AIChatPanel
                  visible={isAIChatPanelOpen}
                  onClose={() => setIsAIChatPanelOpen(false)}
                  editorInstance={editor}
                  autoSendId={aiAutoSend.id}
                  autoSendPrompt={aiAutoSend.prompt}
                  configName={configName}
                  configDesc={configDesc}
                  configRemark={configRemark}
                  eventPoint={eventPoint}
                  configDataType={configDataType}
                  userSceneConfigType={userSceneConfigType}
                  codeType={needDSLConvert ? 'dsl' : 'java'}
                />
              </div>
            </>
          )}
        </div>

        {showFooter && (
          <div
            className="text-right operate-container"
            style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            {/* 一键转DSL按钮 - 仅在showDSLCheckbox为true时显示 */}
            {showDSLCheckbox && (
              <AuthWrapper auth={['B00000355']}>
                <Button
                  loading={dslReverseLoading}
                  onClick={handleDSLReverseConvert}
                  id="btnDSLReverseConvert"
                  style={{ marginRight: '10px' }}>
                  一键转DSL
                </Button>
                <Button
                  loading={dslParseLoading}
                  onClick={handleDSLParseConvert}
                  id="btnDSLParseConvert"
                  style={{ marginRight: '10px' }}>
                  一键转Java
                </Button>
              </AuthWrapper>
            )}
            <Button
              loading={compileLoading}
              icon={<SettingOutlined />}
              onClick={handleCompile}
              id="btnCompile"
              style={{ marginRight: '10px' }}>
              编译
            </Button>
            {isTestBtnShow && (
              <Button
                loading={testLoading}
                id="testBtn"
                icon={<SafetyOutlined />}
                onClick={handleTest}>
                测试
              </Button>
            )}
          </div>
        )}
      </div>
      <Modal
        title={diffState.showTable ? '提交历史' : '比较'}
        width={'90vw'}
        open={diffState.openModal}
        wrapClassName="modal-wrap"
        onOk={() => {
          setDiffState({ openModal: false })
        }}
        onCancel={() => {
          setDiffState({ openModal: false })
        }}>
        {diffState.showTable && (
          <Row gutter={16}>
            <Col span={12}>
              <Table
                rowKey="version"
                columns={initColumns}
                rowSelection={{
                  selectedRowKeys: diffState.originalSelectedKey,
                  onChange: (selectedRowKeys, selectedRows) => {
                    handleRowClick(selectedRows, 'original')
                  },
                  type: 'radio',
                }}
                onRow={(record) => {
                  return {
                    onClick: (event) => {
                      event.stopPropagation()
                      if (event.target.id === 'rollback') {
                        return
                      }
                      handleRowClick(record, 'original')
                    },
                  }
                }}
                pagination={{
                  pageSize: 5,
                }}
                dataSource={diffState.tableDataSouce}
                size="small"
              />
            </Col>
            <Col span={12}>
              <Table
                rowKey="version"
                columns={initColumns}
                rowSelection={{
                  selectedRowKeys: diffState.modifiedSelectedKey,
                  onChange: (selectedRowKeys, selectedRows) => {
                    handleRowClick(selectedRows, 'modified')
                  },
                  type: 'radio',
                }}
                onRow={(record) => {
                  return {
                    onClick: (event) => {
                      event.stopPropagation()
                      if (event.target.id === 'rollback') {
                        return
                      }
                      handleRowClick(record, 'modified')
                    },
                  }
                }}
                pagination={{
                  pageSize: 5,
                }}
                dataSource={diffState.tableDataSouce}
                size="small"
              />
            </Col>
          </Row>
        )}

        <DiffEditor {...diffState}></DiffEditor>
      </Modal>
    </>
  )
}

export default forwardRef(CodeEditor)
