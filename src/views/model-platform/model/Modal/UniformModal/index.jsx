import React, { useState, useEffect, useRef } from 'react'
import { Modal, message, notification, Table } from 'antd'
import { getUniformCacheList, getUniformParamTypes } from '@/services/model-platform'
import { async } from '@antv/x6/lib/registry/marker/async';
import ProTable from '@ant-design/pro-table'


const UniformModal = (props) => {
  const { isUniformModalOpen, setUniformModalOpen, params } = props
  const [data, setData] = useState();
  const [uniformParamTypes, setUniformParamTypes] = useState();
  const [loading, setLoading] = useState(false);
  const title = params.type == 'INPUT' ? `${params.name}-入参-归一化映射` : `${params.name}-出参-归一化映射`
  const formRef = useRef()

  const fetchUniformParamTypes = async () => {
    const res = await getUniformParamTypes()
    if (res && res.body) {
      // 使用 reduce 方法将枚举数组转换成一个对象
      const uniformParamTypes = res.body.reduce((acc, curr) => {
        // 使用枚举的 name 作为键，{ text: desc } 作为值
        acc[curr.name] = { text: curr.desc };
        return acc;
      }, {});
      setUniformParamTypes(uniformParamTypes);
    }
  }
  useEffect(() => {
    fetchUniformParamTypes();
  }, [])

  const handleOk = () => {
    setUniformModalOpen(false);
  };
  const handleCancel = () => {
    console.log("🚀 ~ handleCancel ~ formRef?.current?:", formRef?.current)
    setUniformModalOpen(false);
    formRef?.current?.resetFields();
  };


  const columns = [
    {
      title: '参数范围',
      dataIndex: 'range',
      render: (text) => text.toString()
    },
    {
      title: '参数类型',
      dataIndex: 'paramType',
      valueEnum: uniformParamTypes,
      // render: (code) => {
      //   const item = uniformParamTypes?.find((item) => {
      //     return item?.name == code
      //   })
      //   return item ? item.desc : code;
      // }
    },
    {
      title: '映射值',
      dataIndex: 'value',
      render: (text) => text.toString()
    },
  ];

  return (
    <Modal title={title} open={isUniformModalOpen} onOk={handleOk} onCancel={handleCancel} centered footer={null} width={1000}>
      <ProTable
        columns={columns}
        loading={loading}
        params={params}
        formRef={formRef}
        request={async (requestParams, sort, filter) => {
          setLoading(true);
          const { current, ...restParams } = requestParams || {};
          const res = await getUniformCacheList({
            ...params,
            ...restParams,
            pageNo: requestParams?.current,
          })
          setLoading(false);
          return {
            data: res?.body?.data,
            total: res?.body?.totalCount,
          }
        }}
        search={{
          collapseRender: false,
          collapsed: false,
        }}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
        }}
        toolBarRender={false}
      />
    </Modal>
  )
}
export default UniformModal
