import React, { useState, useEffect } from 'react'
import { Modal, message, notification, Table } from 'antd'
import { getUniformCacheList, getUniformParamTypes } from '@/services/model-platform'
import { async } from '@antv/x6/lib/registry/marker/async';



const UniformModal = (props) => {
  const { isUniformModalOpen, setUniformModalOpen, params } = props
  const [data, setData] = useState();
  const [uniformParamTypes, setUniformParamTypes] = useState();
  const [loading, setLoading] = useState(false);
  const [tableParams, setTableParams] = useState({
    pagination: {
      current: 1,
      pageSize: 10,
    },
  });
  const title = params.type == 'INPUT' ? `${params.name}-入参-归一化映射` : `${params.name}-出参-归一化映射`
  const fetchData = async () => {
    setLoading(true);
    const res = await getUniformCacheList({
      ...params,
      pageNo: tableParams.pagination?.current,
      pageSize: tableParams.pagination?.pageSize
    })
    setData(res?.body?.data);
    setLoading(false);
    setTableParams({
      ...tableParams,
      pagination: {
        ...tableParams.pagination,
        total: res?.body?.totalCount
      },
    });
  }
  const fetchUniformParamTypes = async () => {
    const res = await getUniformParamTypes()
    setUniformParamTypes(res?.body)
  }
  const handleTableChange = (pagination, filters, sorter) => {
    setTableParams({
      pagination,
    });
  };

  useEffect(() => {
    if (params.name) {
      fetchData()
    }
  }, [params, tableParams.pagination?.current, tableParams.pagination?.pageSize])

  useEffect(() => {
    fetchUniformParamTypes();
  }, [])

  const handleOk = () => {
    setUniformModalOpen(false);
  };
  const handleCancel = () => {
    setUniformModalOpen(false);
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
      render: (code) => {
        const item = uniformParamTypes?.find((item) => {
          return item?.code == code
        })
        return item ? item.desc : code;
      }
    },
    {
      title: '映射值',
      dataIndex: 'value',
      render: (text) => text.toString()
    },
  ];

  return (
    <Modal title={title} open={isUniformModalOpen} onOk={handleOk} onCancel={handleCancel} centered footer={null} width={1000}>
      <Table
        columns={columns}
        dataSource={data}
        pagination={tableParams.pagination}
        loading={loading}
        onChange={handleTableChange}
      />
    </Modal>
  )
}
export default UniformModal
