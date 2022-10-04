export const field_types = [
    { desc: '文本', key: 'STRING', value: 'STRING' },
    { desc: '数值', key: 'NUMBER', value: 'NUMBER' },
    { desc: '数组', key: 'ARRAY', value: 'ARRAY' },
    { desc: '对象', key: 'OBJECT', value: 'OBJECT' },
]

export const value_types = [
    { desc: '固定值', key: 'FIXED', value: 'FIXED' },
    { desc: '表达式', key: 'EXPR', value: 'EXPR' },
]

export const predicates = [
    { desc: '空', key: 'IS_NULL', value: 'IS_NULL' },
    { desc: '非空', key: 'IS_NOT_NULL', value: 'IS_NOT_NULL' },
    { desc: '等于', key: 'EQUAL', value: 'EQUAL' },
    { desc: '不等于', key: 'NOT_EQUAL', value: 'NOT_EQUAL' },
    { desc: '大于', key: 'GREATER_THAN', value: 'GREATER_THAN' },
    { desc: '大于等于', key: 'GREATER_THAN_OR_EQUAL', value: 'GREATER_THAN_OR_EQUAL' },
    { desc: '小于', key: 'LESS_THAN', value: 'LESS_THAN' },
    { desc: '小于等于', key: 'LESS_THAN_OR_EQUAL', value: 'LESS_THAN_OR_EQUAL' },
    { desc: '包含', key: 'CONTAINS', value: 'CONTAINS' },
    { desc: '在集合内', key: 'IN', value: 'IN' },
]

export const modifyValues = (value, field_types, value_types, predicates) => {
    if (!value) {
        value = {}
    }
    if (!value.field_type) {
        value.field_type = field_types[0].value
    }
    if (!value.predicate) {
        value.predicate = predicates[2].value
    }
    if (value.predicate == 'IS_NULL' || value.predicate == 'IS_NOT_NULL') {
        delete value.values_type
        delete value.values_value
    } else if (!value.values_type) {
        value.values_type = value_types[0].value
    }

    return value
}

export const isShow = (value) => {
    if (value && (value.predicate === 'IS_NULL' || value.predicate === 'IS_NOT_NULL')) {
        return false
    } else {
        return true
    }
}

export const onInputValueChange = (val, type, value, onChange, setShow) => {
    value[type] = val
    value = modifyValues(value, field_types, value_types, predicates)
    onChange(value)
    if (type === 'predicate') {
        setShow(isShow(value))
    }
}