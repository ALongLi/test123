import { getRequest } from '@/config/request'

export const isShow = (val) => {
    if (val === 'FIX' || val === 'fix') {
        return true
    } else {
        return false
    }
}

export const onInputValueChange = (val, type, value, onChange, setShow, setParamName) => {
    if (!value) {
        value = {}
    }
    // change compontent value
    if (type === 'paramName') {
        value[type] = val.toLowerCase()
    } else {
        value[type] = val
    }
    onChange(value)

    // set new values
    if (type === 'dataType') {
        setShow(isShow(val))
    }
    if (type === 'paramName') {
        setParamName(val.toLowerCase())
    }
}
