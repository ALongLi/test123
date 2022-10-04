import { Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'

const { confirm, warning, info, error, success } = Modal
import './index.less'
export const ConfirmView = (props) => {
  confirm({
    title: props.title,
    icon: props.icon ? props.icon : <ExclamationCircleOutlined />,
    content: props.content,
    onOk() {
      console.log('OK')
      props.onOk && props.onOk()
    },
    onCancel() {
      console.log('Cancel')
      props.onCancel && props.onCancel()
    },
    cancelText: props.cancelText || '取消',
    okText: props.okText || '确认',
  })
}

export const WarningView = (props) => {
  warning({
    className: 'warining_detail',
    title: props.title,
    content: props.content,
    closable: true,
    afterClose: props.afterClose || null,
  })
}

export const InfoView = (msg, type = 'warning') => {
  if (type === 'warning') {
    warning({
      title: msg,
      okText: '确定',
    })
  } else if (type === 'error' || type === '-1') {
    error({
      title: msg,
      okText: '确定',
    })
  } else if (type === 'info') {
    info({
      title: msg,
      okText: '确定',
    })
  } else if (type === 'success' || type === '0') {
    success({
      title: msg,
      okText: '确定',
    })
  }
}
