export const onInputValueChange = (val, type, value, onChange) => {
  if (!value) {
    value = {}
  }
  value[type] = val
  onChange(value)
}
