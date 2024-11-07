import React, { useState, useEffect } from 'react'
import { Modal, message, notification, Table } from 'antd'
import { getUniformCacheList } from '@/services/model-platform'
import { async } from '@antv/x6/lib/registry/marker/async';

const columns = [
  {
    title: '参数范围',
    dataIndex: 'range',
  },
  {
    title: '映射值',
    dataIndex: 'value',
  },
];




const UniformModal = (props) => {
  const { isUniformModalOpen, setUniformModalOpen, params } = props
  const [data, setData] = useState();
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

  const handleTableChange = (pagination, filters, sorter) => {
    setTableParams({
      pagination,
      filters,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
    });

    // `dataSource` is useless since `pageSize` changed
    if (pagination.pageSize !== tableParams.pagination?.pageSize) {
      setData([]);
    }
  };

  useEffect(() => {
    fetchData()
  }, [params, tableParams.pagination?.current, tableParams.pagination?.pageSize])

  const handleOk = () => {
    setUniformModalOpen(false);
  };
  const handleCancel = () => {
    setTableParams({
      pagination: {
        current: 1,
        pageSize: 10,
      },
    })
    setUniformModalOpen(false);
  };

  return (
    <Modal title={title} open={isUniformModalOpen} onOk={handleOk} onCancel={handleCancel} centered footer={null} width={1000}>
      <Table
        columns={columns}
        rowKey={(record) => `${record.range}-${record.value}`}
        dataSource={data}
        pagination={tableParams.pagination}
        loading={loading}
        onChange={handleTableChange}
      />
    </Modal>
  )
}
export default UniformModal
