import React, { useEffect, useRef } from 'react'
// import { applyEnable } from '@/services/feature-manage'
import { ModalForm, ProFormTextArea } from '@ant-design/pro-form'
import { Table } from 'antd'
import { isTeant } from '@/utils/index'
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}
function Apply(props) {
  const {
    batchType,
    batchVisible,
    setBatchVisible,
    // reload,
    // selectedRowKeys,
    // setSelectedRowKeys,
    handleBatchONOFF,
    bloodCheck,
    bloodTest,
  } = props
  const formRef = useRef()
  useEffect(() => {
    formRef?.current?.setFieldsValue({
      comment: '',
    })
  }, [])

  const handleChange = (visible) => {
    if (visible) {
      formRef?.current?.resetFields()
    }
    setBatchVisible(visible)
  }
  return (
    <ModalForm
      title={batchType === 'online' ? '确认提交上线?' : '确认提交下线?'}
      formRef={formRef}
      width="700px"
      visible={batchVisible}
      onFinish={async (val) => {
        await handleBatchONOFF(val)
      }}
      onVisibleChange={handleChange}
      {...layout}
      layout="horizontal"
      labelAlign="left">
      {batchType == 'offline' && bloodTest == true ? (
        <>
          <Table
            columns={[
              {
                title: '检验结果',
                dataIndex: 'msg',
              },
              // 管理平台没血缘关系页面，先隐藏
              isTeant
                ? null
                : {
                    title: '操作',
                    key: 'action',
                    render: (_, record) => (
                      <a
                        href={`/feature-manage/blood-line/list?ruleNo=${record.ruleNo}&nodeType=${record.nodeType}`}>
                        详情
                      </a>
                    ),
                  },
            ].filter(Boolean)}
            dataSource={bloodCheck}
            pagination={false}
          />
          <div style={{ margin: '20px 10px' }}>请仔细核查无误再操作下线!</div>
        </>
      ) : null}
      <ProFormTextArea
        width="xl"
        label="变更日志"
        name="comment"
        rules={[{ required: true, message: '请输入变更日志' }]}
      />
    </ModalForm>
  )
}
export default Apply
