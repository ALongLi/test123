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
import { useEffect, useRef, useState } from 'react'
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

/** 合并接口可能分散在不同字段的场景编码（与后端字段对齐） */
function resolveSceneCodesForRow(item, configDetail, rowFromBuild) {
  const cd = configDetail || {}
  const merged = []
  const seen = new Set()
  const tryAdd = (raw) => {
    normalizeSceneCodesForForm(raw).forEach((c) => {
      if (c != null && !seen.has(c)) {
        seen.add(c)
        merged.push(c)
      }
    })
  }
  tryAdd(item.sceneCodes)
  tryAdd(item.sceneCodeList)
  tryAdd(item.experimentSceneCodes)
  tryAdd(cd.sceneCodes)
  tryAdd(cd.sceneCodeList)
  tryAdd(cd.experimentSceneCodes)
  tryAdd(cd.scenes)
  tryAdd(rowFromBuild.sceneCodes)
  // 详情接口常在 subjectDetails 行上给 subjectNo，configDetail 内无 sceneCodes，实验主体配置需回退用主体编号展示
  if (!merged.length && item.subjectNo != null && item.subjectNo !== '') {
    tryAdd(item.subjectNo)
  }
  return merged
}

/** labelByCode：编码 -> 展示名称（选择后、搜索结果同步而来），避免选中后只显示 code */
/** 提交时每一套配置必须有 subjectNo；详情回填在行上，新建行可用实验主体配置(sceneCodes) 作为主体编号 */
function resolveSubjectNoForSceneRow(scene) {
  if (scene?.subjectNo != null && String(scene.subjectNo).trim() !== '') {
    return String(scene.subjectNo).trim()
  }
  const sc = scene?.sceneCodes
  if (typeof sc === 'string' && String(sc).trim() !== '') return String(sc).trim()
  if (Array.isArray(sc) && sc.length) return String(sc[0]).trim()
  return ''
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

/** 与 DetailsView 一致：configInfos / subjectDetails / 顶层 configDetail */
function buildScenesGroupConfiguresFromDetail(data) {
  const isSync = data?.mode === 'SYNC'
  if (Array.isArray(data?.scenesGroupConfigures) && data.scenesGroupConfigures.length > 0) {
    return data.scenesGroupConfigures.map((row) => ({
      subjectNo: row.subjectNo,
      sceneCodes: normalizeSceneCodesForForm(row.sceneCodes),
      addRuleNos: [...(row.addRuleNos || [])],
      removeRuleNos: [...(row.removeRuleNos || [])],
      deepRuleNos: [...(row.deepRuleNos || [])],
    }))
  }
  if (data?.configInfos?.length) {
    return data.configInfos.map((item) => {
      const row = buildSceneFormRow(item.configInfo, isSync)
      return {
        ...row,
        subjectNo: item.subjectNo,
        sceneCodes: resolveSceneCodesForRow(
          {
            sceneCodes: item.sceneCodes ?? item.configInfo?.sceneCodes,
            sceneCodeList: item.sceneCodeList ?? item.configInfo?.sceneCodeList,
            experimentSceneCodes:
              item.experimentSceneCodes ?? item.configInfo?.experimentSceneCodes,
          },
          item.configInfo,
          row
        ),
      }
    })
  }
  if (data?.subjectDetails?.length) {
    return data.subjectDetails.map((item) => {
      const row = buildSceneFormRow(item.configDetail || {}, isSync)
      return {
        ...row,
        subjectNo: item.subjectNo,
        sceneCodes: resolveSceneCodesForRow(item, item.configDetail, row),
      }
    })
  }
  if (data?.configDetail) {
    const row = buildSceneFormRow(data.configDetail, isSync)
    const fallbackSubject =
      (Array.isArray(data.subjectNos) && data.subjectNos[0]) ||
      data.subjectDetails?.[0]?.subjectNo
    return [
      {
        ...row,
        subjectNo: fallbackSubject,
        sceneCodes: resolveSceneCodesForRow(
          {
            sceneCodes: data.sceneCodes,
            sceneCodeList: data.sceneCodeList,
            experimentSceneCodes: data.experimentSceneCodes,
          },
          data.configDetail,
          row
        ),
      },
    ]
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
  if (data?.configInfos?.length) {
    data.configInfos.forEach((item) => item.configInfo && configs.push(item.configInfo))
  }
  if (data?.subjectDetails?.length) {
    data.subjectDetails.forEach((item) => item.configDetail && configs.push(item.configDetail))
  }
  if (data?.configDetail && !data?.subjectDetails?.length && !data?.configInfos?.length) {
    configs.push(data.configDetail)
  }
  configs.forEach((c) => {
    ;(c.addRules || []).forEach(addRule)
    ;(c.removeRules || []).forEach(addRule)
    ;(c.deepRules || []).forEach(addRule)
  })
  return Array.from(map.values())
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
  const [experimentTypeList, setExperimentTypeList] = useState([])

  const [batchVisible, setBatchVisible] = useState(false)
  const [syncMode, setSyncMode] = useState('increment')
  const [syncText, setSyncText] = useState('')
  const [syncBatchError, setSyncBatchError] = useState('')
  const [asyncMode, setAsyncMode] = useState('add')
  const [asyncText, setAsyncText] = useState('')
  const [asyncBatchError, setAsyncBatchError] = useState('')
  const [scenes, setScenes] = useState([])
  const [sceneSearchResults, setSceneSearchResults] = useState([])
  /** 场景编码 -> 展示名，保证 Select 选中后显示名称而非仅编码 */
  const [sceneCodeLabels, setSceneCodeLabels] = useState({})
  const [currentSceneIndex, setCurrentSceneIndex] = useState(null)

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
    const param = ruleVersion ? { experimentNo, ruleVersion } : { experimentNo }
    getExperimentDetail(param).then((res) => {
      if (res.code === '0') {
        const data = res.body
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
  }, [experimentNo])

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

  const handleSyncBatch = () => {
    setSyncBatchError('')
    const lines = syncText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!lines.length) {
      setSyncBatchError('请输入规则编号')
      return
    }

    const selectedRuleNos = lines.map(line => {
      const parts = line.split('.')
      return parts[0].trim()
    })

    const scenes = form.getFieldValue('scenesGroupConfigures') || []
    if (currentSceneIndex !== null && scenes[currentSceneIndex]) {
      const currentScene = scenes[currentSceneIndex]
      const existingAddRuleNos = currentScene.addRuleNos || []
      const existingRemoveRuleNos = currentScene.removeRuleNos || []

      const notFound = selectedRuleNos.filter(ruleNo => !ruleOptions.find(r => r.value === ruleNo))
      if (notFound.length > 0) {
        setSyncBatchError(`以下规则编号不存在: ${notFound.join(', ')}`)
        return
      }

      // 检查冲突：同一规则是否同时在增量和不执行中
      if (syncMode === 'increment') {
        const conflict = selectedRuleNos.filter(ruleNo => existingRemoveRuleNos.includes(ruleNo))
        if (conflict.length > 0) {
          setSyncBatchError(`以下规则已在不执行列表中，不能重复添加: ${conflict.join(', ')}`)
          return
        }
      } else {
        const conflict = selectedRuleNos.filter(ruleNo => existingAddRuleNos.includes(ruleNo))
        if (conflict.length > 0) {
          setSyncBatchError(`以下规则已在增量规则列表中，不能重复添加: ${conflict.join(', ')}`)
          return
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
      setSyncText('')
      setBatchVisible(false)
    }
  }

  const handleAsyncBatch = () => {
    setAsyncBatchError('')
    const lines = asyncText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (!lines.length) {
      setAsyncBatchError('请输入规则编号')
      return
    }

    const selectedRuleNos = lines.map(line => {
      const parts = line.split('.')
      return parts[0].trim()
    })

    const scenes = form.getFieldValue('scenesGroupConfigures') || []
    if (currentSceneIndex !== null && scenes[currentSceneIndex]) {
      const currentScene = scenes[currentSceneIndex]
      const currentDeepRuleNos = currentScene.deepRuleNos || []

      if (asyncMode === 'add') {
        const notFound = selectedRuleNos.filter(ruleNo => !ruleOptions.find(r => r.value === ruleNo))
        const alreadyExists = selectedRuleNos.filter(ruleNo => currentDeepRuleNos.includes(ruleNo))

        if (notFound.length > 0 || alreadyExists.length > 0) {
          const parts = []
          if (notFound.length > 0) parts.push(`以下规则编号不存在: ${notFound.join(', ')}`)
          if (alreadyExists.length > 0) parts.push(`以下规则已存在: ${alreadyExists.join(', ')}`)
          setAsyncBatchError(parts.join('；'))
          return
        }

        const updatedScenes = [...scenes]
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          deepRuleNos: [...new Set([...currentDeepRuleNos, ...selectedRuleNos])],
        }
        form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
      } else {
        const notFound = selectedRuleNos.filter(ruleNo => !currentDeepRuleNos.includes(ruleNo))

        if (notFound.length > 0) {
          setAsyncBatchError(`以下规则未在已选列表中: ${notFound.join(', ')}`)
          return
        }

        const updatedScenes = [...scenes]
        updatedScenes[currentSceneIndex] = {
          ...currentScene,
          deepRuleNos: currentDeepRuleNos.filter(ruleNo => !selectedRuleNos.includes(ruleNo)),
        }
        form.setFieldsValue({ scenesGroupConfigures: updatedScenes })
      }

      setAsyncText('')
      setBatchVisible(false)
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

  const getConfigColumns = (sceneIndex) => [
    { title: '深度规则名称', dataIndex: 'ruleNo' },
    { title: '深度规则描述', dataIndex: 'ruleDesc' },
    { title: '风险分', dataIndex: 'riskLevel' },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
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
            render: (val) => EXEC_TYPE_LABEL[val] || '-',
          },
        ]
      : []),
    {
      title: '操作',
      key: 'option',
      width: 100,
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

    // 新增时不传experimentNo
    if (type === 'add') {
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
            {type !== 'add' && (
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
                      <Panel header="实验配置信息" key="1">
                        <Col span={21} offset={3} style={{marginBottom: '10px'}}>
                            <Button type="primary" onClick={() => {
                              setCurrentSceneIndex(index)
                              setBatchVisible(true)
                            }}>
                              批量操作
                            </Button>
                        </Col>
                        <Col span={24}>
                          <FormItem label="已选列表:" {...formItemLayout}>
                            <Table
                              dataSource={
                                (() => {
                                  const scenesGroupConfigures = form.getFieldValue('scenesGroupConfigures') || []
                                  const currentScene = scenesGroupConfigures[index]
                                  if (syncWithOnline === 'YES') {
                                    const addRuleNos = currentScene?.addRuleNos || []
                                    const removeRuleNos = currentScene?.removeRuleNos || []
                                    const pick = (ruleNo) => {
                                      const rule = ruleOptions.find((r) => r.value === ruleNo)
                                      return rule || { ruleNo, ruleDesc: '-', value: ruleNo }
                                    }
                                    const addRules = addRuleNos.map((ruleNo) => ({
                                      ...pick(ruleNo),
                                      execType: 'INCREMENT',
                                    }))
                                    const removeRules = removeRuleNos.map((ruleNo) => ({
                                      ...pick(ruleNo),
                                      execType: 'SKIP',
                                    }))
                                    return [...addRules, ...removeRules]
                                  } else {
                                    const deepRuleNos = currentScene?.deepRuleNos || []
                                    const pick = (ruleNo) => {
                                      const rule = ruleOptions.find((r) => r.value === ruleNo)
                                      return rule || { ruleNo, ruleDesc: '-', value: ruleNo }
                                    }
                                    return deepRuleNos.map((ruleNo) => pick(ruleNo))
                                  }
                                })()
                              }
                              columns={getConfigColumns(index)}
                              rowKey="ruleNo"
                              pagination={{ pageSize: 10 }}
                              size="small"
                            />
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

        <Modal
          title="批量操作"
          open={batchVisible}
          onOk={() => syncWithOnline === 'YES' ? handleSyncBatch() : handleAsyncBatch()}
          onCancel={() => {
            setBatchVisible(false)
            setSyncMode('increment')
            setSyncText('')
            setSyncBatchError('')
            setAsyncBatchError('')
            setCurrentSceneIndex(null)
          }}
          okText="确定"
          cancelText="取消"
          width={560}>
          {syncWithOnline === 'YES' ? (
            <div>
              <Radio.Group
                value={syncMode}
                onChange={(e) => { setSyncMode(e.target.value); setSyncText(''); setSyncBatchError('') }}
                style={{ marginBottom: 12 }}>
                <Radio value="increment">增量规则</Radio>
                <Radio value="skip">不执行规则</Radio>
              </Radio.Group>
              <TextArea
                rows={8}
                value={syncText}
                onChange={(e) => setSyncText(e.target.value)}
                placeholder="请输入要新增的规则编号，多个编号请换行"
              />
              {syncBatchError && <div style={{ color: '#ff4d4f', marginTop: 8 }}>{syncBatchError}</div>}
            </div>
          ) : (
            <div>
              <Radio.Group
                value={asyncMode}
                onChange={(e) => { setAsyncMode(e.target.value); setAsyncText(''); setAsyncBatchError('') }}
                style={{ marginBottom: 12 }}>
                <Radio value="add">导入</Radio>
                <Radio value="remove">移除</Radio>
              </Radio.Group>
              <TextArea
                rows={8}
                value={asyncText}
                onChange={(e) => setAsyncText(e.target.value)}
                placeholder={
                  asyncMode === 'add'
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
