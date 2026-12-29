/*
 * 基于 ProForm + ProFormList 的 DataProxy 表达式编辑区（expr + conditions），
 * 校验逻辑与 Expression/check 一致。
 */
import { field_types, predicates, value_types } from '@/components/Condition/service'
import { checkExpr, checkOneCondition } from '@/components/DataProxyExpr/check'
import { getDefaultLayout, testModalShow } from '@/components/DataProxyExpr/service'
import { PlusOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import ProForm, {
  FormListContext,
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { Button, Divider, Form, Typography } from 'antd'
import { useCallback, useContext, useMemo } from 'react'

import '@/components/DataProxyExpr/index.scss'

const { Title } = Typography

/** 与后端 { expr, conditions } 字段名一致 */
export const DATA_PROXY_EXPR_FIELD = 'expr'
export const DATA_PROXY_CONDITIONS_FIELD = 'conditions'

const DEFAULT_CREATOR_RECORD = {
  id: '',
  field_type: field_types[0].value,
  field_value: '',
  predicate: predicates[2].value,
  values_type: value_types[0].value,
  values_value: '',
}

/** 从行对象上按 name / namePath 取值（与 ProForm 字段名一致） */
function getFieldFromRow(row, name) {
  if (row == null || name == null) return undefined
  if (Array.isArray(name)) {
    let cur = row
    for (const key of name) {
      cur = cur?.[key]
    }
    return cur
  }
  return row[name]
}

/**
 * 对齐 ProFormList 的 getCurrentRowData：在外层列表行内取整行；否则取根上 expr + conditions。
 */
/** 与 listAction.getCurrentRowData 一致：有外层 List 时取当前行对象；否则取表单全量树（供 getFieldFromRow 按 namePath 取 conditions） */
function useCurrentListRowGetter() {
  const ctx = useContext(FormListContext)
  const form = Form.useFormInstance()
  const listName = ctx?.listName

  return useCallback(() => {
    if (Array.isArray(listName) && listName.length > 0) {
      return form.getFieldValue(listName) || {}
    }
    return form.getFieldsValue(true)
  }, [listName, form])
}

/**
 * 解析 expr / 整段 conditions 的 namePath：
 * - 无 FormList 包裹：expr / conditions
 * - 在外层列表行内（如 timeoutConfigItems.0）：timeoutConfigItems.0.expr
 * - 在 conditions 子列表的某一格内：先回到父级再拼 expr / conditions
 */
/**
 * 当前条件行内「标识 id」的完整 namePath；其它字段变更时用它 validateFields 以触发挂在 id 上的行校验。
 */
function useConditionRowIdPath() {
  const ctx = useContext(FormListContext)
  const listName = ctx?.listName
  return useMemo(() => {
    if (Array.isArray(listName) && listName.length > 0) {
      return [...listName, 'id']
    }
    return ['id']
  }, [listName])
}

function useRevalidateConditionRowId() {
  const form = Form.useFormInstance()
  const idPath = useConditionRowIdPath()
  return useCallback(() => {
    window.setTimeout(() => {
      form.validateFields([idPath]).catch(() => undefined)
    }, 0)
  }, [form, idPath])
}

/** 合并 fieldProps，在变更/失焦后触发本行 id 校验（弥补 ProFormList 下 dependencies 不联动兄弟字段的问题） */
function withRevalidateRowId(fieldProps, revalidate, readOnly) {
  const fp = fieldProps || {}
  return {
    ...fp,
    disabled: readOnly || fp.disabled,
    onChange: (...args) => {
      fp.onChange?.(...args)
      revalidate()
    },
    onBlur: (...args) => {
      fp.onBlur?.(...args)
      revalidate()
    },
  }
}

function useResolveExprPaths(exprName, conditionsFieldName) {
  const ctx = useContext(FormListContext)
  const listName = ctx?.listName
  return useMemo(() => {
    // exprName / conditionsName 可能是 'expr'，也可能是 ['scope','expr']，统一摊平成 namePath
    const exprSegments = Array.isArray(exprName) ? exprName : [exprName]
    const conditionSegments = Array.isArray(conditionsFieldName)
      ? conditionsFieldName
      : [conditionsFieldName]

    if (!Array.isArray(listName) || listName.length === 0) {
      return {
        exprPath: exprName,
        conditionsPath: conditionsFieldName,
      }
    }

    /**
     * 在某个条件行内时，listName 形如 [...父路径, ...conditions 路径, 行号]，
     * 去掉尾部的「conditions 路径 + 行号」才是父级。
     */
    const tailLength = conditionSegments.length + 1
    const tail = listName.slice(-tailLength, -1)
    const insideConditionRow =
      listName.length >= tailLength &&
      tail.length === conditionSegments.length &&
      tail.every((seg, i) => seg === conditionSegments[i])

    const parentPath = insideConditionRow ? listName.slice(0, -tailLength) : listName
    return {
      exprPath: [...parentPath, ...exprSegments],
      conditionsPath: [...parentPath, ...conditionSegments],
    }
  }, [listName, exprName, conditionsFieldName])
}

function ExprTestButton({ exprName, conditionsName, testFn }) {
  const form = Form.useFormInstance()
  const { exprPath, conditionsPath } = useResolveExprPaths(exprName, conditionsName)
  return (
    <Button
      type="default"
      size="small"
      icon={<SafetyCertificateOutlined />}
      className="operation-test-button"
      onClick={() => {
        const expr = form.getFieldValue(exprPath)
        const conditions = form.getFieldValue(conditionsPath) || []
        testModalShow({ expr, conditions }, testFn)
      }}>
      测试
    </Button>
  )
}

function ConditionProFormRow({
  field,
  index,
  listAction,
  readOnly,
  exprName,
  conditionsName,
  fieldTypeOptions,
  predicateOptions,
}) {
  const form = Form.useFormInstance()
  const { exprPath, conditionsPath } = useResolveExprPaths(exprName, conditionsName)

  const rowCompositeRule = useMemo(
    () => ({
      validator: async () => {
        const row = listAction.getCurrentRowData?.() || {}
        const expr = form.getFieldValue(exprPath)
        const conditions = form.getFieldValue(conditionsPath) || []
        await checkOneCondition(null, row, undefined, { expr, conditions }, index)
      },
    }),
    [listAction, form, exprPath, conditionsPath, index]
  )

  const rowFieldDeps = [
    'id',
    'field_type',
    'field_value',
    'predicate',
    'values_type',
    'values_value',
  ]

  const revalidateRowId = useRevalidateConditionRowId()
  return (
    <div className="condition-row">
      <div className="condition-row-fields">
        <ProFormText
          name="id"
          width={100}
          fieldProps={{ className: 'serialNum', disabled: readOnly }}
          dependencies={rowFieldDeps}
          validateTrigger={['onChange', 'onBlur']}
          rules={[rowCompositeRule]}
        />
        <ProFormSelect
          name="field_type"
          allowClear={false}
          width={100}
          options={fieldTypeOptions}
          fieldProps={withRevalidateRowId({ className: 'pathType' }, revalidateRowId, readOnly)}
        />
        <div className="condition-field-grow">
          <ProFormText
            name="field_value"
            placeholder="请输入表达式"
            fieldProps={withRevalidateRowId(
              { className: 'path', style: { width: '100%' } },
              revalidateRowId,
              readOnly
            )}
          />
        </div>
        <ProFormSelect
          name="predicate"
          allowClear={false}
          width={120}
          options={predicateOptions}
          fieldProps={withRevalidateRowId({ className: 'operation' }, revalidateRowId, readOnly)}
        />
        <ProFormDependency name={['predicate']}>
          {({ predicate }) => {
            const show = predicate !== 'IS_NULL' && predicate !== 'IS_NOT_NULL'
            if (!show) return null
            return (
              <ProFormSelect
                name="values_type"
                allowClear={false}
                width={120}
                options={value_types.map((o) => ({ label: o.desc, value: o.value }))}
                fieldProps={withRevalidateRowId(
                  { className: 'expectValueType' },
                  revalidateRowId,
                  readOnly
                )}
              />
            )
          }}
        </ProFormDependency>

        <ProFormDependency name={['predicate']}>
          {({ predicate }) => {
            const show = predicate !== 'IS_NULL' && predicate !== 'IS_NOT_NULL'
            if (!show) return null
            return (
              <div className="condition-field-grow">
                <ProFormText
                  name="values_value"
                  placeholder="请输入匹配的值"
                  fieldProps={withRevalidateRowId(
                    { className: 'expectValue', style: { width: '100%' } },
                    revalidateRowId,
                    readOnly
                  )}
                />
              </div>
            )
          }}
        </ProFormDependency>
      </div>
    </div>
  )
}

/** 「运算」校验需与 listAction.getCurrentRowData 同源读数，不能仅用 rule 里的 getFieldValue(conditionsName)（嵌套 List 时前缀易错） */
function DataProxyExprOperationRow({
  exprName,
  conditionsName,
  required,
  readOnly,
  formItemLayout,
  testFn,
}) {
  const getCurrentRowData = useCurrentListRowGetter()

  return (
    <ProForm.Item label="运算" required={required} {...formItemLayout}>
      <div className="operation-row" style={{ position: 'relative', width: '100%' }}>
        <ProFormText
          name={exprName}
          noStyle
          dependencies={[conditionsName]}
          validateTrigger={['onChange', 'onBlur']}
          rules={[
            {
              required,
              message: '请输入运算表达式',
            },
            () => ({
              validator(_, val) {
                const row = getCurrentRowData()
                const conditions = getFieldFromRow(row, conditionsName) || []
                return checkExpr(_, val, undefined, { expr: val, conditions })
              },
            }),
          ]}
          fieldProps={{
            style: { width: '90%' },
            disabled: readOnly,
          }}
        />
        {!readOnly && (
          <ExprTestButton
            exprName={exprName}
            conditionsName={conditionsName}
            testFn={testFn}
          />
        )}
      </div>
    </ProForm.Item>
  )
}

const scriptLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 15,
  },
}

/**
 * 须放在 ProForm / ModalForm 等表单上下文中；数据形状 { [exprName], [conditionsName]: [...] }。
 *
 * @param {string} [props.title] 标题
 * @param {object} [props.layout] labelCol / wrapperCol
 * @param {'edit'|'view'} [props.type]
 * @param {boolean} [props.required]
 * @param {string|string[]} [props.exprName] 默认 expr
 * @param {string|string[]} [props.conditionsName] 默认 conditions
 * @param {(values: object, data: string) => Promise<object|null>} [props.testFn] 自定义测试请求，不传走通用表达式接口
 */
export function DataProxyExpr({
  title,
  layout,
  type = 'edit',
  required = false,
  exprName = DATA_PROXY_EXPR_FIELD,
  conditionsName = DATA_PROXY_CONDITIONS_FIELD,
  testFn,
}) {
  const formItemLayout = getDefaultLayout(layout)
  const readOnly = type === 'view'

  const fieldTypeOptions = field_types.map((o) => ({ label: o.desc, value: o.value }))
  const predicateOptions = predicates.map((o) => ({ label: o.desc, value: o.value }))

  return (
    <div className="expression-container">
      {title && (
        <>
          <Title level={5}>{title}</Title>
          <Divider />
        </>
      )}

      <ProFormList
        name={conditionsName}
        label={'条件'}
        min={required ? 1 : undefined}
        copyIconProps={false}
        deleteIconProps={readOnly ? false : undefined}
        labelCol={layout?.labelCol}
        wrapperCol={layout?.wrapperCol}
        creatorRecord={DEFAULT_CREATOR_RECORD}
        creatorButtonProps={
          readOnly
            ? false
            : {
                creatorButtonText: '新增',
                type: 'dashed',
                icon: <PlusOutlined />,
                block: true,
                style: { width: '200px' },
              }
        }
        rules={[
          {
            required,
            validator: async (_, value) => {
              if (required && (!value || value.length < 1)) {
                return Promise.reject(new Error('请至少添加一条条件'))
              }
            },
          },
        ]}>
        {(field, index, listAction) => (
          <ConditionProFormRow
            key={field.key}
            field={field}
            index={index}
            listAction={listAction}
            readOnly={readOnly}
            exprName={exprName}
            conditionsName={conditionsName}
            fieldTypeOptions={fieldTypeOptions}
            predicateOptions={predicateOptions}
          />
        )}
      </ProFormList>

      <DataProxyExprOperationRow
        exprName={exprName}
        conditionsName={conditionsName}
        required={required}
        readOnly={readOnly}
        formItemLayout={formItemLayout}
        testFn={testFn}
      />
    </div>
  )
}

export default DataProxyExpr
