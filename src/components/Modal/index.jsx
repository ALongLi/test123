import React, { Component } from 'react'
import { Modal } from 'antd'
// import ReactDOM from 'react-dom'
import ReactDOM from 'react-dom/client'
import './index.less'
// import './index.ctc.css'
class ModalView extends Component {
  constructor(props) {
    super(props)
    let _isShow = props.isShow || false
    this.state = { isShow: _isShow }
  }
  // componentDidMount() {
  // }
  show = () => {
    this.setState({ isShow: true })
  }

  hide = () => {
    this.setState({ isShow: false })
  }
  onClose = (event) => {
    event.stopPropagation()
    if (this.props.onCancel) {
      this.props.onCancel()
      this.hide()
      return
    }
    if (event.currentTarget.className.indexOf('ant-btn') > -1 && this.props.onClose) {
      //点了取消按钮才执行回调，点了关闭或蒙板不走此处
      this.props.onClose()
      return
    }
    if (event.currentTarget.className == 'ant-modal-close' && this.props.onModalClose) {
      this.props.onModalClose()
      return
    }
    this.hide()
  }
  onOk = (event) => {
    event.stopPropagation()
    if (this.props.onOkAndClose) {
      this.props.onOkAndClose()
      this.hide()
    } else if (this.props.onOk) {
      this.props.onOk()
    }
  }
  render() {
    const {
      title,
      width,
      isShow,
      okText,
      cancelText,
      isButtonShow,
      okButtonProps,
      cancelButtonProps,
    } = this.props
    const buttonshow = isButtonShow == undefined ? true : isButtonShow //未传默认显示
    return (
      <>
        <Modal
          title={title}
          width={width}
          wrapClassName="custome-modal"
          open={this.state.isShow}
          destroyOnHidden={true}
          destroyOnClose={true}
          onCancel={this.onClose}
          onOk={this.onOk}
          okButtonProps={{
            style: { display: buttonshow ? 'inline-block' : 'none' },
            ...okButtonProps,
          }}
          cancelButtonProps={{
            style: { display: buttonshow ? 'inline-block' : 'none' },
            ...cancelButtonProps,
          }}
          cancelText={cancelText || '取消'}
          okText={okText || '确定'}>
          {this.props.children}
        </Modal>
      </>
    )
  }
}

let component = null
const show = (props) => {
  const div = document.createElement('div')
  div.className = props.className || 'testtest'
  document.body.appendChild(div)
  const root = ReactDOM.createRoot(div)

  const onClose = () => {
    // ReactDOM.unmountComponentAtNode(div)
    root.unmount()
    document.body.removeChild(div)

    if (typeof props.onClose === 'function') {
      props.onClose()
    }
  }
  root.render(
    <ModalView
      {...props}
      onClose={onClose}
      onModalClose={onClose}
      onOk={() => {
        props.onOk && props.onOk()
      }}
      ref={(c) => (component = c)}
      isShow={true}>
      {props.content}
    </ModalView>
  )
  //return ()=>component.onClose()
}

const hide = () => {
  component && component.hide()
}

ModalView.show = show
ModalView.hide = hide
export default ModalView
