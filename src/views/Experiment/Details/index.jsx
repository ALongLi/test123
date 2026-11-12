import LoadingButton from '@/components/LoadingButton'
import NewAndOr from '@/components/NewAndOr'
import { queryEnableDeepRuleByDomain } from '@/services/strategy-manage/rule-depths'
import { saveExperiment, getExperimentDetail, getExperimentTypeList, getSceneList } from '@/services/experiment'
import { ExclamationCircleOutlined, QuestionCircleOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Radio,
  Row,
  Select,
  Spin,
  Table,
  Tooltip,
  Collapse,
} from 'antd'
import { ProForm, ProFormDependency, ProFormList, ProFormTextArea } from '@ant-design/pro-form'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import './index.scss'

// 防抖函数
const debounce = (fn, delay = 300) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

const { TextArea } = Input
const { warning } = Modal
const { Panel } = Collapse
const FormItem = Form.Item

const layout = {
  labelCol: { xs: { span: 8 }, sm: { span: 4 } },
  wrapperCol: { xs: { span: 16 }, sm: { span: 14 } },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    lg: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 24 },
    lg: { span: 21 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}

const EXEC_TYPE_LABEL = {
  INCREMENT: '增量执行',
  SKIP: '不执行',
}

/** 详情里 sceneCodes 可能是 string[] 或 { sceneCode, sceneDesc }[] */
function normalizeSceneCodesForForm(raw) {
  if (raw == null) return []
  const arr = Array.isArray(raw) ? raw : [raw]
  const out = []
  for (const x of arr) {
    if (x == null) continue
    if (typeof x === 'object') {
      const v = x.sceneCode ?? x.code ?? x.value
      if (v != null) out.push(v)
    } else {
      out.push(x)
    }
  }
  return out
}

function sceneCodeFromSubjectDetail(item, rowFromBuild) {
  if (item.subjectNo != null && String(item.subjectNo).trim() !== '') {
    return String(item.subjectNo).trim()
  }
  const fromConfig = normalizeSceneCodesForForm(rowFromBuild?.sceneCodes)
  return fromConfig[0] ?? undefined
}

function resolveSubjectNoForSceneRow(scene) {
  const sc = scene?.sceneCodes
  if (typeof sc === 'string' && String(sc).trim() !== '') return String(sc).trim()
  if (Array.isArray(sc) && sc.length) return String(sc[0]).trim()
  if (scene?.subjectNo != null && String(scene.subjectNo).trim() !== '') {
    return String(scene.subjectNo).trim()
  }
  return ''
}

function syncSceneRowSubjectNo(form, listIndex, sceneCode) {
  const list = form.getFieldValue('scenesGroupConfigures') || []
  if (!list[listIndex]) return
  const next = [...list]
  const code =
    sceneCode === undefined || sceneCode === null || sceneCode === ''
      ? undefined
      : String(sceneCode).trim()
  next[listIndex] = { ...next[listIndex], subjectNo: code }
  form.setFieldsValue({ scenesGroupConfigures: next })
}

function mergeSceneSelectOptions(selectedCodes, searchResults, labelByCode = {}) {
  const map = new Map()
  const searchList = searchResults || []
  searchList.forEach((item) => {
    if (item?.sceneCode == null) return
    const code = item.sceneCode
    const label = labelByCode[code] ?? item.sceneDesc ?? item.name ?? code
    map.set(code, { label, value: code })
  })
  normalizeSceneCodesForForm(selectedCodes).forEach((code) => {
    const hit = searchList.find((s) => s.sceneCode === code)
    const label =
      labelByCode[code] ??
      hit?.sceneDesc ??
      hit?.name ??
      map.get(code)?.label ??
      String(code)
    map.set(code, { label, value: code })
  })
  return Array.from(map.values())
}

/** 详情 configDetail：addRules/removeRules 为对象数组；保存结构：addRuleNos 为编号数组 */
function buildSceneFormRow(configBlock, isSync) {
  if (!configBlock) {
    return { sceneCodes: [], addRuleNos: [], removeRuleNos: [], deepRuleNos: [] }
  }
  const sceneCodes = Array.isArray(configBlock.sceneCodes) ? [...configBlock.sceneCodes] : []
  if (isSync) {
    if (Array.isArray(configBlock.addRules) || Array.isArray(configBlock.removeRules)) {
      return {
        sceneCodes,
        addRuleNos: (configBlock.addRules || []).map((r) => r.ruleNo).filter(Boolean),
        removeRuleNos: (configBlock.removeRules || []).map((r) => r.ruleNo).filter(Boolean),
        deepRuleNos: [],
      }
    }
    return {
      sceneCodes,
      addRuleNos: [...(configBlock.addRuleNos || [])],
      removeRuleNos: [...(configBlock.removeRuleNos || [])],
      deepRuleNos: [],
    }
  }
  if (Array.isArray(configBlock.deepRules)) {
    return {
      sceneCodes,
      addRuleNos: [],
      removeRuleNos: [],
      deepRuleNos: (configBlock.deepRules || []).map((r) => r.ruleNo).filter(Boolean),
    }
  }
  return {
    sceneCodes,
    addRuleNos: [],
    removeRuleNos: [],
    deepRuleNos: [...(configBlock.deepRuleNos || [])],
  }
}

function buildScenesGroupConfiguresFromDetail(data) {
  const isSync = data?.mode === 'SYNC'
  if (Array.isArray(data?.scenesGroupConfigures) && data.scenesGroupConfigures.length > 0) {
    return data.scenesGroupConfigures.map((row) => {
      const codes = normalizeSceneCodesForForm(row.sceneCodes ?? row.subjectNo)
      return {
        subjectNo: row.subjectNo,
        sceneCodes: codes[0],
        addRuleNos: [...(row.addRuleNos || [])],
        removeRuleNos: [...(row.removeRuleNos || [])],
        deepRuleNos: [...(row.deepRuleNos || [])],
      }
    })
  }
  if (data?.subjectDetails?.length) {
    return data.subjectDetails.map((item) => {
      const row = buildSceneFormRow(item.configDetail || {}, isSync)
      return {
        ...row,
        subjectNo: item.subjectNo,
        sceneCodes: sceneCodeFromSubjectDetail(item, row),
      }
    })
  }
  return []
}

function mergeDetailRulesIntoOptions(prevOptions, data) {
  const map = new Map((prevOptions || []).map((r) => [r.value, r]))
  const addRule = (rule) => {
    if (!rule?.ruleNo || map.has(rule.ruleNo)) return
    map.set(rule.ruleNo, {
      ...rule,
      value: rule.ruleNo,
      label: `${rule.ruleNo}--${rule.ruleDesc || ''}`,
    })
  }
  const configs = []
  if (data?.subjectDetails?.length) {
    data.subjectDetails.forEach((item) => item.configDetail && configs.push(item.configDetail))
  }
  configs.forEach((c) => {
    ;(c.addRules || []).forEach(addRule)
    ;(c.removeRules || []).forEach(addRule)
    ;(c.deepRules || []).forEach(addRule)
  })
  return Array.from(map.values())
}

/** 解析「规则编号.规则集编号」单行（与展示文案「规则名称.规则集名称」对应同一格式） */
function parseRuleNoRuleSetLine(line) {
  const t = String(line ?? '').trim()
  const dot = t.indexOf('.')
  if (dot <= 0 || dot === t.length - 1) return null
  const ruleNo = t.slice(0, dot).trim()
  const ruleSetNo = t.slice(dot + 1).trim()
  if (!ruleNo || !ruleSetNo) return null
  return { ruleNo, ruleSetNo }
}

/** 规则集编号 = 实验主体编号：用实验主体配置（fuzzySubject）接口校验是否存在 */
async function validateRuleSetAsExperimentSubject(experimentType, ruleSetNoInput) {
  const raw = String(ruleSetNoInput ?? '').trim()
  if (!experimentType) {
    return { ok: false, message: '请先选择实验主体类型' }
  }
  if (!raw) return { ok: false, message: '规则集编号为空' }
  const res = await getSceneList({ experimentType, text: raw })
  if (res.code !== '0') {
    return { ok: false, message: res.message || '实验主体配置校验失败' }
  }
  const list = Array.isArray(res.body) ? res.body : []
  const hit = list.find((item) => String(item.code ?? '').trim() === raw)
  if (!hit) {
    return {
      ok: false,
      message: `规则集不存在：${raw}`,
    }
  }
  const code = String(hit.code).trim()
  return { ok: true, code, name: hit.name != null ? String(hit.name) : code }
}

/** 按实验主体编号定位已有「实验配置」行；无则返回 -1 */
function findSceneIndexByExperimentSubjectCode(scenes, subjectCode) {
  const code = String(subjectCode ?? '').trim()
  if (!code) return -1
  const list = scenes || []
  for (let i = 0; i < list.length; i++) {
    const s = list[i]
    const subj =
      s?.subjectNo != null && String(s.subjectNo).trim() !== '' ? String(s.subjectNo).trim() : ''
    if (subj === code) return i
    const codes = normalizeSceneCodesForForm(s?.sceneCodes)
    if (codes.some((c) => String(c).trim() === code)) return i
  }
  return -1
}

function createSceneRowForExperimentSubject({ subjectCode }) {
  return {
    subjectNo: subjectCode,
    sceneCodes: subjectCode,
    addRuleNos: [],
    removeRuleNos: [],
    deepRuleNos: [],
  }
}

const Details = (props) => {
  const { goto, eventPointWrite } = props

  const [searchParams] = useSearchParams()
  const experimentNo = searchParams.get('experimentNo') || searchParams.get('ruleNo') || ''
  const type = searchParams.get('type') || 'add'
  const ruleVersion = searchParams.get('ruleVersion') || ''

  const [form] = Form.useForm()
  const andOrRef = useRef()
  const debouncedSceneSearchRef = useRef()

  const [loading, setLoading] = useState(false)
  const [details, setDetails] = useState({})
  const [syncWithOnline, setSyncWithOnline] = useState('YES')
  const [epNo, setEpNo] = useState('')
  const [ruleOptions, setRuleOptions] = useState([])
  /** 已选列表逐行回填规则信息，数据量大时用 Map 避免每行都遍历全量规则 */
  const ruleOptionMap = useMemo(
    () => new Map((ruleOptions || []).map((r) => [r.value, r])),
    [ruleOptions]
  )
  const [experimentTypeList, setExperimentTypeList] = useState([])

  const [batchVisible, setBatchVisible] = useState(false)
  const [syncMode, setSyncMode] = useState('increment')
  const [syncText, setSyncText] = useState('')
  const [syncBatchError, setSyncBatchError] = useState('')
  const [asyncMode, setAsyncMode] = useState('add')
  const [asyncText, setAsyncText] = useState('')
  const [asyncBatchError, setAsyncBatchError] = useState('')
  /** true：配置信息卡片下批量（按 规则编号.规则集编号 写入下方对应实验配置）；false：某一维「实验配置信息」内批量 */
  const [batchFromCard, setBatchFromCard] = useState(false)
  const [scenes, setScenes] = useState([])
  const [sceneSearchResults, setSceneSearchResults] = useState([])
  /** 场景编码 -> 展示名，保证 Select 选中后显示名称而非仅编码 */
  const [sceneCodeLabels, setSceneCodeLabels] = useState({})
  const [currentSceneIndex, setCurrentSceneIndex] = useState(null)
  const [configSearch, setConfigSearch] = useState({})

  const resetBatchModalState = () => {
    setSyncMode('increment')
    setSyncText('')
    setSyncBatchError('')
    setAsyncMode('add')
    setAsyncText('')
    setAsyncBatchError('')
    setBatchFromCard(false)
    setCurrentSceneIndex(null)
  }

  const closeBatchModal = () => {
    setBatchVisible(false)
    resetBatchModalState()
  }

  useEffect(() => {
    queryEnableDeepRuleByDomain().then((res) => {
      if (res.code === '0') {
        const base = res.body.map((item) => ({
          ...item,
          label: item.ruleNo + '--' + item.ruleDesc,
          value: item.ruleNo,
        }))
        setRuleOptions((prev) => {
          const map = new Map(base.map((r) => [r.value, r]))
          ;(prev || []).forEach((r) => {
            if (r?.value != null && !map.has(r.value)) map.set(r.value, r)
          })
          return Array.from(map.values())
        })
      }
    })
    getExperimentTypeList().then((list) => {
      setExperimentTypeList(list)
    })
  }, [])

  useEffect(() => {
    if (!experimentNo) return
    setLoading(true)
    const param =
      ruleVersion && type !== 'copy'
        ? { experimentNo, ruleVersion }
        : { experimentNo }
    getExperimentDetail(param).then((res) => {
      if (res.code === '0') {
        const data =
          type === 'copy' ? { ...res.body, id: undefined, experimentNo: undefined } : res.body
        setDetails(data)
        setSyncWithOnline(data?.mode === 'SYNC' ? 'YES' : 'NO')
        setEpNo(data?.epNos?.[0] || '')
        setRuleOptions((prev) => mergeDetailRulesIntoOptions(prev, data))

        const scenesGroupConfigures = buildScenesGroupConfiguresFromDetail(data)
        form.setFieldsValue({
          ...data,
          experimentDesc: data?.experimentDesc || '',
          configMode: data?.mode === 'SYNC' ? 'YES' : 'NO',
          epNo: data?.epNos?.[0] ?? data?.epNo,
          scenesGroupConfigures:
            scenesGroupConfigures.length > 0
              ? scenesGroupConfigures
              : undefined,
        })
      }
      setLoading(false)
    })
  }, [experimentNo, type])

  const handleEpNoChange = (val) => {
    setEpNo(val)
  }

  const handleSceneSearch = async (val) => {
    const experimentType = form.getFieldValue('experimentType')
    if (!experimentType) {
      message.warning('请先选择实验类型')
      return
    }

    if (!val) {
      setSceneSearchResults([])
      return
    }

    const res = await getSceneList({
      experimentType,
      text: val,
    })
    if (res.code === '0') {
      setSceneSearchResults(
        res.body.map((item) => ({
          sceneCode: item.code,
          sceneDesc: item.name,
        }))
      )
    }
  }

  useEffect(() => {
    debouncedSceneSearchRef.current = debounce(handleSceneSearch, 300)
  }, [handleSceneSearch])

  useEffect(() => {
    setSceneCodeLabels((prev) => {
      const next = { ...prev }
      sceneSearchResults.forEach((item) => {
        if (item.sceneCode != null) {
          next[item.sceneCode] = item.sceneDesc ?? item.name ?? item.sceneCode
        }
      })
      return next
    })
  }, [sceneSearchResults])

  const handleSyncChange = (e) => {
    const val = e.target.value
    const scenes = form.getFieldValue('scenesGroupConfigures') || []
    const hasData = scenes.some(scene =>
      (scene.addRuleNos?.length > 0) ||
      (scene.removeRuleNos?.length > 0) ||
      (scene.deepRuleNos?.length > 0)
    )

    if (hasData) {
      Modal.confirm({
        title: '切换同步模式将清空配置信息列表，确认切换？',
        icon: <ExclamationCircleOutlined />,
        okText: '确认',
        cancelText: '取消',
        onOk: () => {
          setSyncWithOnline(val)
          form.setFieldsValue({ scenesGroupConfigures: [] })
        },
        onCancel: () => {
          form.setFieldsValue({ configMode: syncWithOnline })
        },
      })
    } else {
      setSyncWithOnline(val)
    }
  }

  const handleSyncBatch = async () => {
    setSyncBatchError('')
    const lines = syncText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!lines.length) {
      setSyncBatchError(batchFromCard ? '请输入规则及规则集' : '请输入规则编号')
      return Promise.reject()
    }

    if (batchFromCard) {
      const experimentType = form.getFieldValue('experimentType')
      const parsed = []
      const lineErrs = []
      for (const line of lines) {
        const p = parseRuleNoRuleSetLine(line)
        if (!p) {
          lineErrs.push(`「${line}」格式应为：规则名称.规则集名称`)
          continue
        }
        const opt = ruleOptions.find((r) => r.value === p.ruleNo)
        if (!opt) {
          lineErrs.push(`规则不存在: ${p.ruleNo}`)
          continue
        }
        parsed.push(p)
      }
      if (lineErrs.length) {
        setSyncBatchError(lineErrs.join('；'))
        return Promise.reject()
      }

      const uniqueSubjects = [...new Set(parsed.map((x) => String(x.ruleSetNo).trim()))]
      const subjectMap = new Map()
      for (const rs of uniqueSubjects) {
        const v = await validateRuleSetAsExperimentSubject(experimentType, rs)
        if (!v.ok) {
          setSyncBatchError(v.message)
          return Promise.reject()
        }
        subjectMap.set(rs, { code: v.code, name: v.name })
      }

      let working = (form.getFieldValue('scenesGroupConfigures') || []).map((s) => ({ ...s }))
      const lineOps = []
      for (const p of parsed) {
        const key = String(p.ruleSetNo).trim()
        const { code, name } = subjectMap.get(key)
        let sceneIdx = findSceneIndexByExperimentSubjectCode(working, code)
        if (sceneIdx < 0) {
          working.push(
            createSceneRowForExperimentSubject({ subjectCode: code, subjectName: name })
          )
          sceneIdx = working.length - 1
          setSceneCodeLabels((prev) => (prev[code] === name ? prev : { ...prev, [code]: name }))
        }
        lineOps.push({ ruleNo: p.ruleNo, sceneIdx })
      }

      for (const { ruleNo, sceneIdx } of lineOps) {
        const cur = working[sceneIdx]
        const existingAddRuleNos = cur.addRuleNos || []
        const existingRemoveRuleNos = cur.removeRuleNos || []
        if (syncMode === 'increment') {
          if (existingRemoveRuleNos.includes(ruleNo)) {
            setSyncBatchError(`规则 ${ruleNo} 已在第 ${sceneIdx + 1} 套配置的不执行列表中`)
            return Promise.reject()
          }
          working[sceneIdx] = {
            ...cur,
            addRuleNos: [...new Set([...existingAddRuleNos, ruleNo])],
          }
        } else {
          if (existingAddRuleNos.includes(ruleNo)) {
            setSyncBatchError(`规则 ${ruleNo} 已在第 ${sceneIdx + 1} 套配置的增量规则列表中`)
            return Promise.reject()
          }
          working[sceneIdx] = {
            ...cur,
            removeRuleNos: [...new Set([...existingRemoveRuleNos, ruleNo])],
          }
        }
      }
      form.setFieldsValue({ scenesGroupConfigures: working })
      closeBatchModal()
      return
    }

    const scenes = form.getFieldValue('scenesGroupConfigures') || []
    if (!scenes.length) {
      setSyncBatchError('请先添加实验配置')
      return Promise.reject()
    }

    const selectedRuleNos = lines.map((line) => {
      const parts = line.split('.')
      return parts[0].trim()
    })

    if (currentSceneIndex !== null && scenes[currentSceneIndex]) {
      const currentScene = scenes[currentSceneIndex]
      const existingAddRuleNos = currentScene.addRuleNos || []
      const existingRemoveRuleNos = currentScene.removeRuleNos || []

      const notFound = selectedRuleNos.filter((ruleNo) => !ruleOptions.find((r) => r.value === ruleNo))
      if (notFound.length > 0) {
        setSyncBatchError(`以下规则编号不存在: ${notFound.join(', ')}`)
        return Promise.reject()
      }

      if (syncMode === 'increment') {
        const conflict = selectedRuleNos.filter((ruleNo) => existingRemoveRuleNos.includes(ruleNo))
        if (conflict.length > 0) {
          setSyncBatchError(`以下规则已在不执行列表中，不能重复添加: ${conflict.join(', ')}`)
          return Promise.reject()
        }
      } else {
        const conflict = selectedRuleNos.filter((ruleNo) => existingAddRuleNos.includes(ruleNo))
        if (conflict.length > 0) {
          setSyncBatchError(`以下规则已在增量规则列表中，不能重复添加: ${conflict.join(', ')}`)
          return Promise.reject()
        }
      }

      const updatedScenes = [...scenes]
      if (syncMode === 'increment') {
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          addRuleNos: [...new Set([...existingAddRuleNos, ...selectedRuleNos])],
        }
      } else {
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          removeRuleNos: [...new Set([...existingRemoveRuleNos, ...selectedRuleNos])],
        }
      }
      form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
      closeBatchModal()
    } else {
      setSyncBatchError('未选择实验配置')
      return Promise.reject()
    }
  }

  const handleAsyncBatch = async () => {
    setAsyncBatchError('')
    const lines = asyncText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!lines.length) {
      setAsyncBatchError(batchFromCard ? '请输入规则及规则集' : '请输入规则编号')
      return Promise.reject()
    }

    if (batchFromCard) {
      const experimentType = form.getFieldValue('experimentType')
      const parsed = []
      const lineErrs = []
      for (const line of lines) {
        const p = parseRuleNoRuleSetLine(line)
        if (!p) {
          lineErrs.push(`「${line}」格式应为：规则名称.规则集名称`)
          continue
        }
        const opt = ruleOptions.find((r) => r.value === p.ruleNo)
        if (!opt) {
          lineErrs.push(`规则不存在: ${p.ruleNo}`)
          continue
        }
        parsed.push(p)
      }
      if (lineErrs.length) {
        setAsyncBatchError(lineErrs.join('；'))
        return Promise.reject()
      }

      const uniqueSubjects = [...new Set(parsed.map((x) => String(x.ruleSetNo).trim()))]
      const subjectMap = new Map()
      for (const rs of uniqueSubjects) {
        const v = await validateRuleSetAsExperimentSubject(experimentType, rs)
        if (!v.ok) {
          setAsyncBatchError(v.message)
          return Promise.reject()
        }
        subjectMap.set(rs, { code: v.code, name: v.name })
      }

      let working = (form.getFieldValue('scenesGroupConfigures') || []).map((s) => ({ ...s }))
      const lineOps = []
      for (const p of parsed) {
        const key = String(p.ruleSetNo).trim()
        const { code, name } = subjectMap.get(key)
        let sceneIdx = findSceneIndexByExperimentSubjectCode(working, code)
        if (sceneIdx < 0) {
          working.push(
            createSceneRowForExperimentSubject({ subjectCode: code, subjectName: name })
          )
          sceneIdx = working.length - 1
          setSceneCodeLabels((prev) => (prev[code] === name ? prev : { ...prev, [code]: name }))
        }
        lineOps.push({ ruleNo: p.ruleNo, sceneIdx })
      }

      for (const { ruleNo, sceneIdx } of lineOps) {
        const cur = working[sceneIdx]
        const currentDeepRuleNos = cur.deepRuleNos || []
        if (asyncMode === 'add') {
          if (currentDeepRuleNos.includes(ruleNo)) {
            setAsyncBatchError(`规则 ${ruleNo} 已在第 ${sceneIdx + 1} 套配置的已选列表中`)
            return Promise.reject()
          }
          working[sceneIdx] = {
            ...cur,
            deepRuleNos: [...new Set([...currentDeepRuleNos, ruleNo])],
          }
        } else {
          if (!currentDeepRuleNos.includes(ruleNo)) {
            setAsyncBatchError(`规则 ${ruleNo} 未在第 ${sceneIdx + 1} 套配置的已选列表中`)
            return Promise.reject()
          }
          working[sceneIdx] = {
            ...cur,
            deepRuleNos: currentDeepRuleNos.filter((r) => r !== ruleNo),
          }
        }
      }
      form.setFieldsValue({ scenesGroupConfigures: working })
      closeBatchModal()
      return
    }

    const scenes = form.getFieldValue('scenesGroupConfigures') || []
    if (!scenes.length) {
      setAsyncBatchError('请先添加实验配置')
      return Promise.reject()
    }

    const selectedRuleNos = lines.map((line) => {
      const parts = line.split('.')
      return parts[0].trim()
    })

    if (currentSceneIndex !== null && scenes[currentSceneIndex]) {
      const currentScene = scenes[currentSceneIndex]
      const currentDeepRuleNos = currentScene.deepRuleNos || []

      if (asyncMode === 'add') {
        const notFound = selectedRuleNos.filter((ruleNo) => !ruleOptions.find((r) => r.value === ruleNo))
        const alreadyExists = selectedRuleNos.filter((ruleNo) => currentDeepRuleNos.includes(ruleNo))

        if (notFound.length > 0 || alreadyExists.length > 0) {
          const parts = []
          if (notFound.length > 0) parts.push(`以下规则编号不存在: ${notFound.join(', ')}`)
          if (alreadyExists.length > 0) parts.push(`以下规则已存在: ${alreadyExists.join(', ')}`)
          setAsyncBatchError(parts.join('；'))
          return Promise.reject()
        }

        const updatedScenes = [...scenes]
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          deepRuleNos: [...new Set([...currentDeepRuleNos, ...selectedRuleNos])],
        }
        form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
      } else {
        const notFound = selectedRuleNos.filter((ruleNo) => !currentDeepRuleNos.includes(ruleNo))

        if (notFound.length > 0) {
          setAsyncBatchError(`以下规则未在已选列表中: ${notFound.join(', ')}`)
          return Promise.reject()
        }

        const updatedScenes = [...scenes]
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          deepRuleNos: currentDeepRuleNos.filter((ruleNo) => !selectedRuleNos.includes(ruleNo)),
        }
        form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
      }

      closeBatchModal()
    } else {
      setAsyncBatchError('未选择实验配置')
      return Promise.reject()
    }
  }

  const handleRemoveRow = (sceneIndex, ruleNo) => {
    Modal.confirm({
      title: '确认移除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        const scenes = form.getFieldValue('scenesGroupConfigures') || []
        if (sceneIndex >= 0 && sceneIndex < scenes.length) {
          const currentScene = scenes[sceneIndex]
          const updatedScenes = [...scenes]

          if (syncWithOnline === 'YES') {
            const addRuleNos = (currentScene.addRuleNos || []).filter(r => r !== ruleNo)
            const removeRuleNos = (currentScene.removeRuleNos || []).filter(r => r !== ruleNo)
            updatedScenes[sceneIndex] = {
              ...currentScene,
              addRuleNos,
              removeRuleNos,
            }
          } else {
            const deepRuleNos = (currentScene.deepRuleNos || []).filter(r => r !== ruleNo)
            updatedScenes[sceneIndex] = {
              ...currentScene,
              deepRuleNos,
            }
          }

          form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
        }
      },
    })
  }

  const buildConfigRows = (sceneIndex) => {
    const scenesGroupConfigures = form.getFieldValue('scenesGroupConfigures') || []
    const currentScene = scenesGroupConfigures[sceneIndex]
    const pick = (ruleNo, extra = {}) => {
      const rule = ruleOptionMap.get(ruleNo)
      return { ...(rule || { ruleNo, ruleDesc: '-', value: ruleNo }), ...extra }
    }
    if (syncWithOnline === 'YES') {
      return [
        ...(currentScene?.addRuleNos || []).map((ruleNo) =>
          pick(ruleNo, { execType: 'INCREMENT' })
        ),
        ...(currentScene?.removeRuleNos || []).map((ruleNo) =>
          pick(ruleNo, { execType: 'SKIP' })
        ),
      ]
    }
    return (currentScene?.deepRuleNos || []).map((ruleNo) => pick(ruleNo))
  }

  const getConfigColumns = (sceneIndex) => [
    { title: '深度规则名称', dataIndex: 'ruleNo', width: 160, ellipsis: true },
    { title: '深度规则描述', dataIndex: 'ruleDesc', width: 220, ellipsis: true },
    { title: '风险分', dataIndex: 'riskLevel', width: 80 },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      width: 160,
      ellipsis: true,
      render: (val, record) => {
        const paths = val ?? record.decisionCode
        return Array.isArray(paths)
          ? paths.map((v) => <div key={v}>{v}</div>)
          : paths || '-'
      },
    },
    ...(syncWithOnline === 'YES'
      ? [
          {
            title: '执行类型',
            dataIndex: 'execType',
            width: 100,
            render: (val) => EXEC_TYPE_LABEL[val] || '-',
          },
        ]
      : []),
    {
      title: '操作',
      key: 'option',
      width: 100,
      fixed: 'right',
      render: (_, record) => {
        const btns = [
          <a
            key="view"
            href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
            target="_blank"
            rel="noreferrer"
            style={{ marginRight: 8 }}>
            查看
          </a>,
        ]
        if (type !== 'see') {
          btns.push(
            <a key="remove" onClick={() => handleRemoveRow(sceneIndex, record.ruleNo)}>
              移除
            </a>
          )
        }
        return btns
      },
    },
  ]

  const submit = async () => {
    const values = await form.validateFields()
    const scenesGroupConfigures = values.scenesGroupConfigures || []

    if (!scenesGroupConfigures.length) {
      warning({ title: '配置信息不能为空', content: '请添加至少一个场景配置' })
      return
    }

    const hasRules = scenesGroupConfigures.some(scene =>
      (Array.isArray(scene.addRuleNos) && scene.addRuleNos.length > 0) ||
      (Array.isArray(scene.removeRuleNos) && scene.removeRuleNos.length > 0) ||
      (Array.isArray(scene.deepRuleNos) && scene.deepRuleNos.length > 0)
    )
    if (!hasRules) {
      warning({ title: '配置信息不能为空', content: '请添加至少一条深度规则' })
      return
    }

    const andOrData = await andOrRef.current.getData()
    if (andOrData?.code !== '0') {
      warning({ title: '实验条件错误', content: <div>{andOrData?.message?.join('\n')}</div> })
      return
    }
    const { configMode, ...restValues } = values

    // 新增和复制都不传 experimentNo，由后端生成新实验号
    if (type === 'add' || type === 'copy') {
      delete restValues.experimentNo
    }

    const configInfos = scenesGroupConfigures.map((scene) => {
      const subjectNo = resolveSubjectNoForSceneRow(scene)
      const configInfo = {}
      if (configMode === 'YES') {
        configInfo.addRuleNos = [...(scene.addRuleNos || [])]
        configInfo.removeRuleNos = [...(scene.removeRuleNos || [])]
      } else {
        configInfo.deepRuleNos = [...(scene.deepRuleNos || [])]
      }
      return { subjectNo, configInfo }
    })

    const missingSubject = configInfos.some((item) => !item.subjectNo)
    if (missingSubject) {
      warning({
        title: '主体缺失',
        content: '每一套配置需要关联实验主体：请填写「实验主体配置」或与详情一致的「subjectNo」。',
      })
      return
    }

    const requestData = {
      experimentNo: restValues.experimentNo,
      epNo: values.epNo,
      experimentType: restValues.experimentType,
      experimentDesc: restValues.experimentDesc,
      priority: restValues.priority || 0,
      mode: configMode === 'YES' ? 'SYNC' : 'NO_SYNC',
      conditionExpression: andOrData.graphJSON,
      configInfos,
      ...(type === 'edit' && (values.id != null || details?.id != null)
        ? { id: values.id ?? details.id }
        : {}),
      ...(type === 'edit' && values.comment != null ? { comment: values.comment } : {}),
    }
    const res = await saveExperiment(requestData)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/experiment')
    }
  }

  const isView = type === 'see'

  return (
    <Spin spinning={loading}>
      <ProForm
        form={form}
        submitter={false}
        layout="horizontal"
        labelAlign="right"
        key={experimentNo || 'create'}
        {...layout}
        initialValues={{ configMode: 'YES', ...details }}
      >
        <Card title="基础信息">
          <Row gutter={16}>
            {type !== 'add' && type !== 'copy' && (
              <Col span={24}>
                <Form.Item label="实验编号" name="experimentNo">
                  <Input
                    placeholder="自动生成"
                    disabled={isView || type === 'edit'}
                  />
                </Form.Item>
              </Col>
            )}
            <Col span={24}>
              <Form.Item label="CP点" name="epNo" rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="请选择CP点"
                  showSearch
                  allowClear
                  disabled={isView || type === 'edit'}
                  onChange={handleEpNoChange}
                  optionFilterProp="children">
                  {eventPointWrite?.writeList?.map((v) => (
                    <Select.Option key={v.code} value={v.code}>
                      {v.code} - {v.desc}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="实验主体类型"
                name="experimentType"
                rules={[{ required: true, message: '请选择实验主体类型' }]}>
                <Select
                  placeholder="请选择实验主体类型"
                  disabled={isView || type === 'edit'}>
                  {experimentTypeList.map((item) => (
                    <Select.Option key={item.name} value={item.name}>
                      {item.desc}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="是否需要与线上配置保持同步"
                name="configMode"
                rules={[{ required: true, message: '请选择' }]}
                tooltip="自动同步线上版本规则，在此基础上新增或下线一部分规则"
                labelCol={{ sm: { span: 6 } }}
                wrapperCol={{ sm: { span: 12 } }}>
                <Radio.Group disabled={isView || type === 'edit'} onChange={handleSyncChange}>
                  <Radio value="YES">是</Radio>
                  <Radio value="NO">否</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="优先级"
                name="priority"
                tooltip="数字越小，优先级越高"
                rules={[
                  { required: true, message: '请输入优先级' },
                  { type: 'number', min: 1, max: 100, message: '请输入1～100之间的数字' },
                ]}>
                <InputNumber
                  placeholder="请输入1～100的数字编号，数字越小，优先级越高"
                  min={1}
                  max={100}
                  precision={0}
                  style={{ width: '100%' }}
                  disabled={isView}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="实验描述"
                name="experimentDesc"
                rules={[{ required: true, message: '请输入实验描述' }]}>
                <Input
                  placeholder="请输入实验描述"
                  disabled={isView}
                  maxLength={256}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          title={
            <span>
              实验条件
              <Tooltip title="满足条件则执行实验版本">
                <QuestionCircleOutlined style={{ marginLeft: 6, color: 'rgba(0,0,0,.45)', fontSize: 14, cursor: 'help' }} />
              </Tooltip>
            </span>
          }>
          <NewAndOr
            andOrRef={andOrRef}
            data={details?.conditionExpression || ''}
            epNo={epNo}
            highlightID={[]}
            mode={isView ? 'view' : 'edit'}
          />
        </Card>

        <Card title="配置信息">
          {!isView && (
            <div style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                onClick={() => {
                  const experimentType = form.getFieldValue('experimentType')
                  if (!experimentType) {
                    message.warning('请先选择实验主体类型')
                    return
                  }
                  setBatchFromCard(true)
                  setCurrentSceneIndex(null)
                  setSyncBatchError('')
                  setAsyncBatchError('')
                  setBatchVisible(true)
                }}>
                批量操作
              </Button>
            </div>
          )}
          <FormItem label="" {...formItemLayout2}>
            <ProFormList
              className="propCodeList"
              name="scenesGroupConfigures"
              creatorRecord={{
                subjectNo: undefined,
                sceneCodes: undefined,
                addRuleNos: [],
                removeRuleNos: [],
                deepRuleNos: [],
              }}
              creatorButtonProps={{
                creatorButtonText: '添加实验配置',
                icon: <PlusOutlined />,
                type: 'Button',
                style: { background: '#1890FF', color: '#fff', width: '200px', marginTop: '20px' },
              }}
              // min={1}
              copyIconProps={false}
              deleteIconProps={false}
              alwaysShowItemLabel={true}
            >
              {(f, index, action) => {
                const listFieldName = f?.name ?? index
                const configAllRows = buildConfigRows(index)
                const configKeyword = (configSearch[index] || '').trim().toLowerCase()
                const configRows = configKeyword
                  ? configAllRows.filter((row) =>
                      `${row.ruleNo || ''} ${row.ruleDesc || ''}`
                        .toLowerCase()
                        .includes(configKeyword)
                    )
                  : configAllRows
                return (
                  <>
                    <Row
                      key={f.key}
                      style={{
                        alignItems: 'baseline',
                        width: '90%',
                        marginTop: '20px',
                        marginBottom: '10px',
                      }}>
                      <Col span={12}>
                        <ProFormDependency name={['sceneCodes']}>
                          {(dep) => {
                            const sceneSelectOptions = mergeSceneSelectOptions(
                              dep?.sceneCodes,
                              sceneSearchResults,
                              sceneCodeLabels
                            )
                            const sceneLabelForValue = (code) =>
                              sceneSelectOptions.find((o) => o.value === code)?.label ??
                              String(code ?? '')
                            return (
                              <Form.Item
                                label="实验主体配置"
                                name={[listFieldName, 'sceneCodes']}
                                className="select"
                                getValueProps={(val) => {
                                  let code = val
                                  if (code && typeof code === 'object' && code !== null && 'value' in code) {
                                    code = code.value
                                  }
                                  if (code === undefined || code === null || code === '') {
                                    return { value: undefined }
                                  }
                                  return {
                                    value: {
                                      value: code,
                                      label: sceneLabelForValue(code),
                                    },
                                  }
                                }}
                                normalize={(v) => {
                                  if (v === undefined || v === null || v === '') return undefined
                                  if (typeof v === 'object' && v !== null && 'value' in v) {
                                    return v.value
                                  }
                                  return v
                                }}>
                                <Select
                                  labelInValue
                                  showSearch
                                  allowClear
                                  options={sceneSelectOptions}
                                  filterOption={(input, option) => {
                                    const q = (input || '').toLowerCase()
                                    const lab = String(option?.label ?? '').toLowerCase()
                                    const val = String(option?.value ?? '').toLowerCase()
                                    return lab.includes(q) || val.includes(q)
                                  }}
                                  onSearch={(val) => debouncedSceneSearchRef.current?.(val)}
                                  onChange={(value) => {
                                    let code = value
                                    if (code && typeof code === 'object' && 'value' in code) {
                                      code = code.value
                                    }
                                    syncSceneRowSubjectNo(form, index, code)
                                  }}
                                  onSelect={(selected, option) => {
                                    const raw =
                                      selected && typeof selected === 'object' && 'value' in selected
                                        ? selected.value
                                        : selected
                                    const label =
                                      selected && typeof selected === 'object' && selected.label != null
                                        ? String(selected.label)
                                        : typeof option?.label === 'string'
                                          ? option.label
                                          : String(raw ?? '')
                                    if (raw != null && raw !== '') {
                                      setSceneCodeLabels((prev) =>
                                        prev[raw] === label ? prev : { ...prev, [raw]: label }
                                      )
                                    }
                                    syncSceneRowSubjectNo(form, index, raw)
                                  }}
                                />
                              </Form.Item>
                            )
                          }}
                        </ProFormDependency>
                      </Col>
                      <Col span={6}>
                        <Tooltip title="删除实验主体配置">
                          <DeleteOutlined
                            style={{
                              marginLeft: '10px',
                              marginTop: '8px',
                            }}
                            onClick={() => {
                              action.remove?.(index)
                            }}
                          />
                        </Tooltip>
                      </Col>
                    </Row>

                    <Collapse className="mb20">
                      <Panel
                        header={
                          <Row justify="space-between" align="middle">
                            <span>实验配置信息</span>
                            <span
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                              onClick={(e) => e.stopPropagation()}>
                              <span>深度规则:</span>
                              <Input
                                allowClear
                                size="small"
                                style={{ width: 200 }}
                                placeholder="搜索规则名称/描述"
                                value={configSearch[index] || ''}
                                onChange={(e) =>
                                  setConfigSearch((prev) => ({
                                    ...prev,
                                    [index]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  // 回车会冒泡到 Collapse 头部触发收起，这里拦掉
                                  e.stopPropagation()
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                  }
                                }}
                              />
                            </span>
                          </Row>
                        }
                        key="1">
                        <Col span={21} offset={3} style={{marginBottom: '10px'}}>
                            <Button type="primary" onClick={() => {
                              setBatchFromCard(false)
                              setCurrentSceneIndex(index)
                              setSyncBatchError('')
                              setAsyncBatchError('')
                              setBatchVisible(true)
                            }}>
                              批量操作
                            </Button>
                        </Col>
                        <Col span={24}>
                          <FormItem label="已选列表:" {...formItemLayout}>
                            <div>
                            <Table
                              dataSource={configRows}
                              columns={getConfigColumns(index)}
                              rowKey="ruleNo"
                              pagination={{
                                showSizeChanger: true,
                                pageSizeOptions: ['10', '20', '50', '100'],
                                showTotal: (total) =>
                                  configKeyword
                                    ? `共 ${total} 条（已选 ${configAllRows.length} 条）`
                                    : `共 ${total} 条`,
                              }}
                              size="small"
                            />
                            </div>
                          </FormItem>
                        </Col>
                      </Panel>
                    </Collapse>
                  </>
                )
              }}
            </ProFormList>
          </FormItem>
        </Card>

        {type === 'edit' && (
          <Card title="">
            <Row gutter={16}>
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  fieldProps={{ rows: 4, maxLength: 256 }}
                />
              </Col>
            </Row>
          </Card>
        )}

        {/* 实验配置批量操作：卡片「配置信息」下按规则集写入对应维度；各维度「实验配置信息」内仅写当前列表 */}
        <Modal
          title="批量操作"
          open={batchVisible}
          onOk={() => (syncWithOnline === 'YES' ? handleSyncBatch() : handleAsyncBatch())}
          onCancel={closeBatchModal}
          afterClose={resetBatchModalState}
          destroyOnClose
          okText="确定"
          cancelText="取消"
          width={560}>
          {syncWithOnline === 'YES' ? (
            <div>
              <Radio.Group
                value={syncMode}
                onChange={(e) => {
                  setSyncMode(e.target.value)
                  setSyncText('')
                  setSyncBatchError('')
                }}
                style={{ marginBottom: 12 }}>
                <Radio value="increment">增量规则</Radio>
                <Radio value="skip">不执行规则</Radio>
              </Radio.Group>
              <TextArea
                rows={8}
                value={syncText}
                onChange={(e) => setSyncText(e.target.value)}
                placeholder={
                  batchFromCard
                    ? syncMode === 'increment'
                      ? '每行「规则编号.规则集编号」（规则集编号=实验主体配置编号，与实验主体配置接口校验）；无需先添加实验配置，将自动创建对应维度'
                      : '每行「规则编号.规则集编号」（规则集编号=实验主体配置编号）；将写入对应实验配置的不执行列表'
                    : syncMode === 'increment'
                      ? '请输入要新增的规则编号，多个编号请换行'
                      : '请输入不执行的规则编号，多个编号请换行'
                }
              />
              {syncBatchError && <div style={{ color: '#ff4d4f', marginTop: 8 }}>{syncBatchError}</div>}
            </div>
          ) : (
            <div>
              <Radio.Group
                value={asyncMode}
                onChange={(e) => {
                  setAsyncMode(e.target.value)
                  setAsyncText('')
                  setAsyncBatchError('')
                }}
                style={{ marginBottom: 12 }}>
                <Radio value="add">导入</Radio>
                <Radio value="remove">移除</Radio>
              </Radio.Group>
              <TextArea
                rows={8}
                value={asyncText}
                onChange={(e) => setAsyncText(e.target.value)}
                placeholder={
                  batchFromCard
                    ? asyncMode === 'add'
                      ? '每行「规则编号.规则集编号」（规则集编号=实验主体配置编号）；无需先添加实验配置，将自动创建对应维度'
                      : '每行「规则编号.规则集编号」，从对应实验配置的已选列表移除'
                    : asyncMode === 'add'
                      ? '请输入要导入的规则编号，多个编号请换行'
                      : '请输入要移除的规则编号，多个编号请换行'
                }
              />
              {asyncBatchError && <div style={{ color: '#ff4d4f', marginTop: 8 }}>{asyncBatchError}</div>}
            </div>
          )}
        </Modal>

        <div className="details_footer">
          <div className="details_footer_left" />
          {!isView && (
            <LoadingButton type="primary" onClick={submit} style={{ marginRight: 12 }}>
              保存
            </LoadingButton>
          )}
          <Button onClick={() => goto('/experiment')}>返回列表页</Button>
        </div>
      </ProForm>
    </Spin>
  )
}

export default Details
