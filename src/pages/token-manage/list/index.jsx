import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Space, Tag, Modal, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import ProTable from '@ant-design/pro-table';
import { getNewEnumMap } from '@/utils';
import useUrlState from '@/hooks/useUrlState';
import { withNavigation } from '@/components/BasePage';
import AuthWrapper from '@/components/AuthWrapper';
import {
  getTokenList,
  publishToken,
  offlineToken,
  getTokenPlatforms,
  batchEnable  
} from '@/services/token-manage';
import Apply from '@/components/Apply';
import moment from 'moment';


const TokenManageList = ({ goto, roles }) => {
  const actionRef = useRef();
  const formRef = useRef();
  const [urlState, setUrlState] = useUrlState({});
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [batchVisible, setBatchVisible] = useState(false);
  const [batchType, setBatchType] = useState('');
  const [platformOptions, setPlatformOptions] = useState([]);

  // 从store获取接入点数据
  const eventPointRiskSelect = useSelector(({ common }) => {
    return common?.eventPointRisk
  });
  const eventPointRiskEnum = getNewEnumMap(eventPointRiskSelect?.riskList);


  const statusEnum = {
    'DRAFT': { text: '草稿', status: 'Default' },
    'PENDING_REVIEW': { text: '待审核', status: 'Processing' },
    'ONLINE': { text: '已上线', status: 'Success' },
    'DISABLED': { text: '已下线', status: 'Error' },
    // 'APPROVED': { text: '审核通过', status: 'Success' }, 
    // 'REJECTED': { text: '审核驳回', status: 'Error' },   
  };

  useEffect(() => {
    loadPlatforms();
  }, []);

  const loadPlatforms = async () => {
    try {
      const { body, success } = await getTokenPlatforms();
      if (success && body) {
        const platformEnum = {};
        body.forEach(platform => {
          platformEnum[platform] = { text: platform };
        });
        setPlatformOptions(platformEnum);
      }
    } catch (error) {
      clogging.custom({
        type: "error",
        title: "获取平台枚举失败",
        message: error.message
      })
    }
  };

  const handleCreate = () => {
    goto('/basicconfig/token-manage/form'); 
  };
  
  const handleEdit = (record) => {
    goto(`/basicconfig/token-manage/form?id=${record.token}`); 
  };
  
  const handleView = (record) => {
    goto(`/basicconfig/token-manage/view?id=${record.token}`); 
  };



  const handlePublish = (record) => {
    Modal.confirm({
      title: '确认上线',
      content: `确定要上线Token: ${record.token} 吗？`,
      onOk: async () => {
        try {
          const { success, message: msg } = await publishToken({ tokenId: record.token });
          if (success) {
            message.success('上线成功');
            actionRef.current?.reload();
          } else {
            message.error(msg || '上线失败');
          }
        } catch (error) {
          message.error('上线失败');
        }
      },
    });
  };

  const handleOffline = (record) => {
    Modal.confirm({
      title: '确认下线',
      content: `确定要下线Token: ${record.token} 吗？`,
      onOk: async () => {
        try {
          const { success, message: msg } = await offlineToken({ tokenId: record.token });
          if (success) {
            message.success('下线成功');
            actionRef.current?.reload();
          } else {
            message.error(msg || '下线失败');
          }
        } catch (error) {
          message.error('下线失败');
        }
      },
    });
  };

  // 批量申请上线/下线处理函数
  const handleBatchONOFF = async (val) => {
    try {
      const requestData = {
        ...val,
        enable: batchType === 'online',
        nos: selectedRowKeys,
      };
      
      const res = await batchEnable(requestData);

      if (res.code === '0') {
        message.success(res.message);
        setSelectedRowKeys([]);
        setBatchVisible(false);
        reload();
      } else if (res.code === '1') {
        message.warning(res?.message);
        setSelectedRowKeys([]);
        setBatchVisible(false);
        reload();
      } else {
        message.error(res.message || `批量${batchType === 'online' ? '上线' : '下线'}失败，请重试`);
      }
    } catch (error) {
      clogging.custom({
        type: "error",
        title: "批量操作失败",
        message: error.message
      })
      message.error(`批量${batchType === 'online' ? '上线' : '下线'}失败`);
    }
  };

  const handleBatchOnline = useCallback(() => {
    setBatchType('online');
    setBatchVisible(true);
  }, []);

  const handleBatchOffline = useCallback(() => {
    setBatchType('offline');
    setBatchVisible(true);
  }, []);

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys);
  };


  const reload = useCallback(() => {
    actionRef.current?.reload();
  }, []);

  // 根据epNo获取接入点显示名称
  const getAccessPointLabel = (epNo) => {
    const foundOption = eventPointRiskEnum?.[epNo];
    return foundOption ? foundOption.text : epNo;
  };

  const initColumns = [

    {
      title: '接入点',
      dataIndex: 'epNo',
      width: 120,
      initialValue: urlState?.epNo,
      valueEnum: eventPointRiskEnum,
      render: (_, record) => getAccessPointLabel(record.epNo),
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
    },
    
    {
      title: 'Token',
      dataIndex: 'token',
      width: 100,
      ellipsis: true,
      initialValue: urlState?.token,
    },
    {
      title: '平台',
      dataIndex: 'platform',
      width: 50,
      initialValue: urlState?.platform,
      valueEnum: platformOptions,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
    },

    {
      title: '状态',
      dataIndex: 'status',
      width: 70,
      initialValue: urlState?.status,
      valueEnum: statusEnum,

      render: (status) => {
        const statusInfo = statusEnum[status] || { text: status || '未知状态', status: 'Default' };
        return (
          <Tag color={statusInfo.status === 'Success' ? 'green' :
                     statusInfo.status === 'Processing' ? 'blue' :
                     statusInfo.status === 'Warning' ? 'orange' :
                     statusInfo.status === 'Error' ? 'red' : 'default'}>
            {statusInfo.text}
          </Tag>
        );
      },
    },
    {
      title: '联系人',
      dataIndex: 'tokenContact',
      hideInTable: true,
      initialValue: urlState?.tokenContact,
    },
    {
      title: '是否有效',
      dataIndex: 'isValid',
      width: 60,
      hideInSearch: true,
      render: (valid) => (
        <Tag color={valid ? 'green' : 'red'}>
          {valid ? '有效' : '无效'}
        </Tag>
      ),
    },


    {
      title: '已推送 / 限额',
      dataIndex: 'usage',
      width: 100,
      hideInSearch: true,
      render: (_, record) => {
        // pushed 为 null 或 undefined，显示"无推送/${amount}"
        if (record.pushed === null || record.pushed === undefined) {
          return `无推送/${record.amount || 0}`;
        }
        // 否则正常
        return `${record.pushed}/${record.amount || 0}`;
      },
    },
    
    {
      title: 'QPS',
      dataIndex: 'qps',
      width: 50,
      hideInSearch: true,
    },
    {
      title: '过期时间',
      dataIndex: 'expireAt',
      width: 100,
      hideInSearch: true,
      render: (time) => time ? moment(time).format('YYYY-MM-DD HH:mm:ss') : '-', // 精确到秒
    },

    {
        title: '创建日期',
        dataIndex: 'createAt',
        width: 90,
        hideInSearch: true,
        render: (time) => time ? moment(time).format('YYYY-MM-DD HH:mm:ss') : '-', // 精确到秒
      },


    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 80,
      initialValue: urlState?.updateUserName,
    },

    {
      title: '操作',
      dataIndex: 'option',
      width: 100,
      hideInSearch: true,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [];
        arr.push(
          <AuthWrapper key="view" auth={['M00000111']}>
            <a onClick={() => handleView(record)}>查看</a>
          </AuthWrapper>
        );
    
        // 编辑权限 草稿和审核驳回状态可以编辑
        if (['DRAFT', 'REJECTED'].includes(record.status)) {
          arr.push(
            <AuthWrapper key="edit" auth={['B00000322']}>
              <a onClick={() => handleEdit(record)}>编辑</a>
            </AuthWrapper>
          );
        }
    
        // 上线权限 -待审核状态可以上线
        if (record.status === 'PENDING_REVIEW') {
          arr.push(
            <AuthWrapper key="publish" auth={['B00000320']}>
              <a onClick={() => handlePublish(record)}>上线</a>
            </AuthWrapper>
          );
        }
        
        // 下线权限-已上线状态可以下线
        if (record.status === 'ONLINE') {
          arr.push(
            <AuthWrapper key="offline" auth={['B00000321']}>
              <a onClick={() => handleOffline(record)}>下线</a>
            </AuthWrapper>
          );
        }
        return arr;
      },
    },
  ];

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="token"
        actionRef={actionRef}
        formRef={formRef}

        form={{
            ignoreRules: false,
            syncToUrl: true, 
            syncToInitialValues: true, 
            onFinish: async (values) => {
              actionRef.current?.reload();
            },
            onReset: () => {
              setUrlState({});
              actionRef.current?.reload();

            },
          }}

        request={async (params) => {
          const cleanParams = {};
          for (const [key, value] of Object.entries(params)) {
            if (value !== undefined && value !== null) {
              if (typeof value === 'string') {
                cleanParams[key] = value.trim();
              } else {
                cleanParams[key] = value;
              }
            } else {
              cleanParams[key] = value;
            }
          }
          setUrlState(cleanParams);
          try {
            const requestParams = {
              pageNo: cleanParams.current || 1,  
              pageSize: cleanParams.pageSize || 10,
            };
            
            // 添加搜索参数时增加日志
            if (cleanParams.token !== undefined) requestParams.token = cleanParams.token;
            if (cleanParams.epNo !== undefined) requestParams.epNo = cleanParams.epNo;
            if (cleanParams.platform !== undefined) requestParams.platform = cleanParams.platform;
            if (cleanParams.status !== undefined) {
              requestParams.status = cleanParams.status;
            }
            if (cleanParams.tokenContact !== undefined) requestParams.tokenContact = cleanParams.tokenContact;
            if (cleanParams.updateUserName !== undefined) requestParams.updateUserName = cleanParams.updateUserName;
            
            // 处理排序参数

            if (cleanParams.sorter) {
              Object.entries(cleanParams.sorter).forEach(([sortField, sortOrder]) => {
                if (sortOrder === 'ascend') {
                  requestParams.ascendBy = sortField;
                } else if (sortOrder === 'descend') {
                  requestParams.descendBy = sortField;
                }
              });
            }
            // if (cleanParams.sorter && Object.keys(cleanParams.sorter).length > 0) {
            //   const sortField = Object.keys(cleanParams.sorter)[0];
            //   const sortOrder = cleanParams.sorter[sortField];
            //   if (sortOrder === 'ascend') {
            //     requestParams.ascendBy = sortField;
            //   } else if (sortOrder === 'descend') {
            //     requestParams.descendBy = sortField;
            //   }
            // }
            const { body, success } = await getTokenList(requestParams);
            if (success && body && body.data) {
              if (requestParams.status) {
                const statusMismatch = body.data.filter(item => item.status !== requestParams.status);
                if (statusMismatch.length > 0) {
                  console.warn('状态筛选可能有问题，返回了不匹配的数据:', statusMismatch);
                }
              }
            }       
            if (success && body) {
              let filteredData = body.data || [];
              let totalCount = body.totalCount || 0;
              
              // 前端补充筛选
              if (requestParams.status && body.data) {
                const originalLength = body.data.length;
                filteredData = body.data.filter(item => item.status === requestParams.status);
                if (originalLength !== filteredData.length) {
                  totalCount = filteredData.length;
                }
              }
              
              return {
                data: filteredData,
                success: true,
                total: totalCount,
              };
            }
        
            return {
              data: [],
              success: false,
              total: 0,
            };
          } catch (error) {
            clogging.custom({
              type: "error",
              title: "获取Token列表失败",
              message: error.message
            })
            message.error('获取Token列表失败');
            return {
              data: [],
              success: false,
              total: 0,
            };
          }
        }}
          
        columns={initColumns}

        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['B00000322']}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}

        pagination={{
          pageSizeOptions: [10, 20, 50, 100, 500, 1000],
        }}
        manualRequest={false}
        scroll={{ x: 1200 }}
        tableAlertRender={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}


        toolBarRender={() => {
          let arr = [];
          arr.push(
            <AuthWrapper key="batchOnline" auth={['B00000320']}>
              <Button
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchOnline}
              >
                批量申请上线
              </Button>
            </AuthWrapper>
          );
          arr.push(
            <AuthWrapper key="batchOffline" auth={['B00000320']}>
              <Button
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchOffline}
              >
                批量申请下线
              </Button>
            </AuthWrapper>
          );
          return arr;
        }}

        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}
      />
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  );
};

export default withNavigation(TokenManageList);

