import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Space, Tag, Modal, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import ProTable from '@ant-design/pro-table';
import { getNewEnumMap } from '@/utils';
import useUrlState from '@/hooks/useUrlState';
import { withNavigation } from '@/components/BasePage';
import {
  getTokenList,
  publishToken,
  offlineToken,
  getTokenPlatforms,
  batchEnable  
} from '@/services/token-manage';
import Apply from '@/components/Apply';
// import dayjs from 'dayjs';
import dayjs from '@/utils/dayjs'; 

// 添加权限检查函数
const isCanOption = (roles, permissions) => {
  if (!roles || !permissions) return false;
  return permissions.some(permission => roles.includes(permission));
};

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


//   const statusEnum = {
//     'DRAFT': { text: '草稿', status: 'Default' },
//     'PENDING_REVIEW': { text: '待审核', status: 'Processing' },
//     'APPROVED': { text: '审核通过', status: 'Success' },
//     'REJECTED': { text: '审核驳回', status: 'Warning' },
//     'ONLINE': { text: '已发布', status: 'Success' },
//     'OFFLINE': { text: '已下线', status: 'Error' },
//     'DISABLED': { text: '已禁用', status: 'Error' },
//     'EXPIRED': { text: '已过期', status: 'Error' },
//   };

  const statusEnum = {
    'DRAFT': { text: '草稿', status: 'Default' },
    'PENDING_REVIEW': { text: '待审核', status: 'Processing' },
    'ONLINE': { text: '已上线', status: 'Success' },
    'DISABLED': { text: '已下线', status: 'Error' },
    'APPROVED': { text: '审核通过', status: 'Success' }, 
    'REJECTED': { text: '审核驳回', status: 'Error' },   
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
      console.error('获取平台枚举失败:', error);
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
      title: '确认发布',
      content: `确定要发布Token: ${record.token} 吗？`,
      onOk: async () => {
        try {
          const { success, message: msg } = await publishToken({ tokenId: record.token });
          if (success) {
            message.success('发布成功');
            actionRef.current?.reload();
          } else {
            message.error(msg || '发布失败');
          }
        } catch (error) {
          message.error('发布失败');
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
      console.error('批量操作失败:', error);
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
    const accessPointMap = eventPointRiskEnum || {};
    const allOptions = Object.values(accessPointMap);
    const foundOption = allOptions.find(option => option.value === epNo);
    return foundOption ? foundOption.text : epNo;
  };

  const initColumns = [
    {
      title: 'Token',
      dataIndex: 'token',
      width: 140,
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
      title: '接入点',
      dataIndex: 'epNo',
      width: 80,
      initialValue: urlState?.epNo,
      valueEnum: eventPointRiskEnum,
      render: (_, record) => getAccessPointLabel(record.epNo),
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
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
      width: 90,
      hideInSearch: true,
      render: (_, record) => `${record.pushed || 0}/${record.amount || 0}`,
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
      render: (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-', // 精确到秒
    },


    
    {
      title: '创建日期',
      dataIndex: 'createAt',
      width: 80,
      hideInSearch: true,
      render: (time) => time ? new Date(time).toLocaleDateString() : '-',
    },

    // {
    //     title: '创建日期',
    //     dataIndex: 'createAt',
    //     width: 90,
    //     hideInSearch: true,
    //     render: (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-', // 精确到秒
    //   },


    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 80,
      initialValue: urlState?.updateUserName,
    },
    {
      title: '操作',
      dataIndex: 'option',
      width: 120,
      hideInSearch: true,
      valueType: 'option',
      fixed: 'right',
      align: 'left',

      render: (_, record) => {
        let arr = [];
        const hasViewPermission = roles.includes('token_manage:view') || roles.includes('administrator') || roles.includes('P00000030');
        const hasEditPermission = roles.includes('token_manage:edit') || roles.includes('administrator') || roles.includes('P00000030');
      
        if (hasViewPermission) {
          arr.push(
            <a key="view" onClick={() => handleView(record)}>
              查看
            </a>
          );
        }
        
        if (hasEditPermission) {
          // 草稿和审核驳回状态可以编辑
          if (['DRAFT', 'REJECTED'].includes(record.status)) {
            arr.push(
              <a key="edit" onClick={() => handleEdit(record)}>
                编辑
              </a>
            );
          }
          
          // 审核通过状态可以发布
          if (record.status === 'APPROVED') {
            arr.push(
              <a key="publish" onClick={() => handlePublish(record)}>
                发布
              </a>
            );
          }
          
          // 已上线状态可以下线
          if (record.status === 'ONLINE') {
            arr.push(
              <a key="offline" onClick={() => handleOffline(record)}>
                下线
              </a>
            );
          }
          
          // 已下线状态可以重新发布
          if (record.status === 'DISABLED') {
            arr.push(
              <a key="republish" onClick={() => handlePublish(record)}>
                重新发布
              </a>
            );
          }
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
            syncToUrl: true, // 同步到URL
            syncToInitialValues: true, // 同步到初始值
            // 表单提交和重置的处理
            onFinish: async (values) => {
              // 查询按钮点击时的处理
              console.log('查询参数:', values);
              actionRef.current?.reload();
            },
            onReset: () => {
              // 重置按钮点击时的处理
              console.log('表单重置');
              console.log('urlState:', urlState);
              setUrlState({});
              actionRef.current?.reload();

            },
            onValuesChange: (changedValues, allValues) => {
              console.log('表单值改变:', changedValues, allValues);
            },
          }}
        // request={async (params) => {
        // // 统一去除空格但保留空值参数
        // const cleanParams = {};
        // for (const [key, value] of Object.entries(params)) {
        //     if (value !== undefined && value !== null) {
        //     if (typeof value === 'string') {
        //         // 对字符串进行trim处理，但保留空字符串
        //         cleanParams[key] = value.trim();
        //     } else {
        //         cleanParams[key] = value;
        //     }
        //     } else {
        //     // 保留 undefined 或 null 值
        //     cleanParams[key] = value;
        //     }
        // }
        
        // // 更新URL状态
        // setUrlState(cleanParams);
        
        // try {
        //     // 构建查询参数
        //     const requestParams = {
        //     pageNo: (cleanParams.current || 1) - 1, // 后端页码从0开始
        //     pageSize: cleanParams.pageSize || 10,
        //     };
            
        //     // 添加搜索参数
        //     if (cleanParams.token !== undefined) requestParams.token = cleanParams.token;
        //     if (cleanParams.epNo !== undefined) requestParams.epNo = cleanParams.epNo;
        //     if (cleanParams.platform !== undefined) requestParams.platform = cleanParams.platform;
        //     if (cleanParams.status !== undefined) requestParams.status = cleanParams.status;
        //     if (cleanParams.tokenContact !== undefined) requestParams.tokenContact = cleanParams.tokenContact;
        //     if (cleanParams.updateUserName !== undefined) requestParams.updateUserName = cleanParams.updateUserName;
            
        //     // 处理排序参数
        //     if (cleanParams.sorter && Object.keys(cleanParams.sorter).length > 0) {
        //     const sortField = Object.keys(cleanParams.sorter)[0];
        //     const sortOrder = cleanParams.sorter[sortField];
        //     if (sortOrder === 'ascend') {
        //         requestParams.ascendBy = sortField;
        //     } else if (sortOrder === 'descend') {
        //         requestParams.descendBy = sortField;
        //     }
        //     }
            
        //     console.log('发送查询参数:', requestParams);
        //     const { body, success } = await getTokenList(requestParams);

        //     // 打印所有记录的状态

        
        //     if (success && body && body.data) {
        //         console.log('=== 所有记录的状态 ===');
        //         body.data.forEach((record, index) => {
        //           console.log(`记录 ${index + 1}: Token=${record.token}, Status=${record.status}`);
        //         });
                
        //         // 统计各状态的数量
        //         const statusCount = {};
        //         body.data.forEach(record => {
        //           statusCount[record.status] = (statusCount[record.status] || 0) + 1;
        //         });
        //         console.log('状态统计:', statusCount);
        //       }

        //     console.log('查询结果:', body);
            
        //     if (success && body) {
        //     return {
        //         data: body.data || [],
        //         success: true,
        //         total: body.totalCount || 0,
        //     };
        //     }
        //     return {
        //     data: [],
        //     success: false,
        //     total: 0,
        //     };
        // } catch (error) {
        //     console.error('获取Token列表失败:', error);
        //     message.error('获取Token列表失败');
        //     return {
        //     data: [],
        //     success: false,
        //     total: 0,
        //     };
        // }
        // }}

        request={async (params) => {
            // 统一去除空格但保留空值参数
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
                pageNo: (cleanParams.current || 1) - 1,
                pageSize: cleanParams.pageSize || 10,
              };
              
              // 添加搜索参数时增加日志
              if (cleanParams.token !== undefined) requestParams.token = cleanParams.token;
              if (cleanParams.epNo !== undefined) requestParams.epNo = cleanParams.epNo;
              if (cleanParams.platform !== undefined) requestParams.platform = cleanParams.platform;
              if (cleanParams.status !== undefined) {
                requestParams.status = cleanParams.status;
                console.log('状态筛选参数:', cleanParams.status); // 添加日志
              }
              if (cleanParams.tokenContact !== undefined) requestParams.tokenContact = cleanParams.tokenContact;
              if (cleanParams.updateUserName !== undefined) requestParams.updateUserName = cleanParams.updateUserName;
              
              // 处理排序参数
              if (cleanParams.sorter && Object.keys(cleanParams.sorter).length > 0) {
                const sortField = Object.keys(cleanParams.sorter)[0];
                const sortOrder = cleanParams.sorter[sortField];
                if (sortOrder === 'ascend') {
                  requestParams.ascendBy = sortField;
                } else if (sortOrder === 'descend') {
                  requestParams.descendBy = sortField;
                }
              }
              
              console.log('发送查询参数:', requestParams);
              const { body, success } = await getTokenList(requestParams);
              
              if (success && body && body.data) {
                console.log('=== 查询结果 ===');
                console.log('总数:', body.totalCount);
                console.log('返回数据条数:', body.data.length);
                
                // 如果有状态筛选，验证返回的数据
                if (requestParams.status) {
                  const statusMismatch = body.data.filter(item => item.status !== requestParams.status);
                  if (statusMismatch.length > 0) {
                    console.warn('状态筛选可能有问题，返回了不匹配的数据:', statusMismatch);
                  }
                }
              }
              
              if (success && body) {
                return {
                  data: body.data || [],
                  success: true,
                  total: body.totalCount || 0,
                };
              }
              return {
                data: [],
                success: false,
                total: 0,
              };
            } catch (error) {
              console.error('获取Token列表失败:', error);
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
            <Button
              key="add"
              type="primary"
              icon={<PlusOutlined />}
              disabled={!(roles.includes('token_manage:edit') || roles.includes('administrator') || roles.includes('P00000030'))}
              onClick={handleCreate}
            >
              新建
            </Button>,
          ],
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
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
            if (isCanOption(roles, ['nse_flow_selector:edit', 'B00000184'])) {
              arr.push(
                <Button
                  key="batchOnline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchOnline}
                >
                  批量申请上线
                </Button>,
                <Button
                  key="batchOffline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchOffline}
                >
                  批量申请下线
                </Button>
              );
            }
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

