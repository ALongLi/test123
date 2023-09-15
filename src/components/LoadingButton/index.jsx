import React, { useState } from 'react'
import { Button, Modal } from 'antd'
/**
 * @author yunli5
 * @since 2023/08/30
 */
const LoadingButton = ({ text = '保存', onClick, type = 'primary', ...restProps }) => {
  const [saveLoading, setSaveLoading] = useState(false)

  const stateChange = async (...args) => {
    try {
      setSaveLoading(true)
      const res =await onClick(...args)
      setSaveLoading(false)
    } catch (e) {
      setSaveLoading(false)
      throw e
    }
  }

  return (
    <Button loading={saveLoading} type={type} onClick={stateChange}  {...restProps}>
      {text}
    </Button>
  )
}

export default LoadingButton
