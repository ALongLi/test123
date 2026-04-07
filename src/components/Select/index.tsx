import { Select } from 'antd'
const { Option } = Select

type SelectOptionItem = {
  key: string
  value?: string | number
  code?: string | number
  desc?: string
  disabled?: boolean
}

type SelectViewProps = {
  style?: Record<string, unknown>
  option?: SelectOptionItem[]
  loading?: boolean
  allowClear?: boolean
  mode?: 'multiple' | 'tags'
  onChange?: (value: unknown, option: unknown) => void
  disabled?: boolean
  defaultValue?: string | number
  value?: string | number
  onFocus?: () => void
  onBlur?: () => void
  onSearch?: (value: string) => void
}

export const SelectView = (props: SelectViewProps) => {
  let style = !!props.style ? props.style : { width: '100%' }
  let optionList: JSX.Element[] = []

  if (!!props.option) {
    optionList = props.option.map((item: SelectOptionItem) => {
      return (
        <Option
          key={item.key}
          value={item.value != undefined ? item.value : item.code}
          disabled={item.disabled || false}>
          {item.desc || item.value}
        </Option>
      )
    })
  }

  return (
    <Select
      loading={props.loading ? props.loading : false}
      showArrow
      allowClear={props.allowClear ? props.allowClear : true}
      mode={props.mode}
      showSearch
      style={style}
      placeholder=""
      optionFilterProp="children"
      onChange={(value, option) => {
        props.onChange?.(value, option)
      }}
      disabled={props.disabled || false}
      defaultValue={props.defaultValue}
      value={props.value || props.defaultValue}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onSearch={props.onSearch}
      filterOption={(input: string, option) => {
        const optionLabel = String(option?.children ?? '')
        return optionLabel.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }}>
      {optionList}
    </Select>
  )
}
