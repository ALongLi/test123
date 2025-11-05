import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Space, Tag, Modal, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import ProTable from '@ant-design/pro-table';
import { getNewEnumMap } from '@/utils';
import useUrlState from '@/hooks/useUrlState';
import { withNavigation } from '@/components/BasePage';
import AuthWrapper from '@/components/AuthWrapper';
import Apply from '@/components/Apply';
import moment from 'moment';
import{
    getAppPlatforms,
    getAppList,
    updateApp,
    getAppDetail,
    onlineApp,
    offlineApp,
    batchOnline,
    batchOffline,
    createApp

}from'@/services/app-manage'; 
import clogging from '@/utils/clogging'
const AppManageList = ({ goto, roles }) => {
  const actionRef = useRef();
  const formRef = useRef();
  const [urlState, setUrlState] = useUrlState({});
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [batchVisible, setBatchVisible] = useState(false);
  const [batchType, setBatchType] = useState('');
  const [appStatus, setAppStatus] = useState([]);

//   // 从store获取接入点数据
//   const eventPointRiskSelect = useSelector(({ common }) => {
//     return common?.eventPointRisk
//   });
//   const eventPointRiskEnum = getNewEnumMap(eventPointRiskSelect?.riskList);



 useEffect(() => {
  loadPlatforms();
}, []);

const loadPlatforms = async () => {
  try {
    const response = await getAppPlatforms();
    
    // 根据实际数据结构处理
    if (response.code === 200 && response.data) {
      const platformEnum = {};
      response.data.forEach(item => {
        platformEnum[item.value] = { text: item.label };
      });
      setAppStatus(platformEnum);
    }
  } catch (error) {
    console.error("获取状态枚举失败", error);
    message.error("获取状态枚举失败");
  }
};

  const handleCreate = () => {
    goto('/basicconfig/app-manage/form'); 
  };
  
  const handleEdit = (record) => {
    goto(`/basicconfig/app-manage/form?id=${record.appId}`); 
  };
  
  const handleView = (record) => {
    goto(`/basicconfig/app-manage/view?id=${record.appId}`); 
  };



  const handlePublish = (record) => {
    Modal.confirm({
      title: '确认上线',
      content: `确定要上线应用: ${record.appId} 吗？`,
      onOk: async () => {
        try {
          const response = await onlineApp(record.appId);
          if (response.code === 200) {
           message.success(response.message || '上线成功');
            actionRef.current?.reload();
          } else {
            message.error(response.message || '上线失败');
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
      content: `确定要下线应用: ${record.appId} 吗？`,
      onOk: async () => {
        try {
          const response = await offlineApp(record.appId);
          if (response.code === 200) {
           message.success(response.message || '上线成功');
            actionRef.current?.reload();
          } else {
          message.error(response.message || '上线失败');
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
       const requestData = selectedRowKeys
    
       let res
       if(batchType==='online'){
        res = await batchOnline(requestData);
       }
       else{
         res = await batchOffline(requestData);
       }
       
 
       if (res.code === 200) {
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




  const initColumns = [
  {
      title: '应用id',
      dataIndex: 'appId',
      initialValue: urlState?.appId,
      hideInSearch: true,
      width: 120,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      search: {
    transform: (value) => ({ appId: value }),
  },
    },
      {
      title: '应用secret编号',
      dataIndex: 'appSecret',
      width: 120,
      hideInSearch: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
    },
         {
      title: '应用名称',
      dataIndex: 'appName',
      hideInSearch: true,
      width: 120,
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
  valueEnum: appStatus,
  render: (status, record) => {
  const statusValue = record?.status;
  const statusInfo = appStatus[statusValue] || { text: statusValue || '未知状态' };
  const colorMap = {
    draft: 'default',
    online: 'green',
    offline: 'red'
  };
  return (
    <Tag color={colorMap[statusValue] || 'default'}>
      {statusInfo.text}
    </Tag>
  );
},
},
{
  title: '应用功能帮助列表',
  dataIndex: 'appHelpList',
  hideInSearch: true,
  width: 200,
  render: (appHelpList) => {
    if (!appHelpList || !Array.isArray(appHelpList) || appHelpList.length === 0) {
      return '-';
    }
    
    return (
      <div>
        {appHelpList.map((url, index) => (
          <div key={index} style={{ marginBottom: 4 }}>
            {url}
          </div>
        ))}
      </div>
    );
  }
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
        console.log("record",record);
        arr.push(
          <AuthWrapper key="view" auth={['M00000120']}>
            <a onClick={() => handleView(record)}>查看</a>
          </AuthWrapper>
        );
    
        // 编辑权限 草稿和审核驳回状态可以编辑
        if (['draft'].includes(record.status)) {
          arr.push(
            <AuthWrapper key="edit" auth={['B00000322']}>
              <a onClick={() => handleEdit(record)}>编辑</a>
            </AuthWrapper>
          );
        }
    
        // 上线权限 -待审核状态可以上线
        if (record.status === 'offline') {
          arr.push(
            <AuthWrapper key="publish" auth={['B00000320']}>
              <a onClick={() => handlePublish(record)}>上线</a>
            </AuthWrapper>
          );
        }
        
        // 下线权限-已上线状态可以下线
        if (record.status === 'online') {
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
        rowKey="appId"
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
             if (cleanParams.appId !== undefined && cleanParams.appId !== '') {
      requestParams.appId = cleanParams.appId;
      console.log('搜索应用ID:', cleanParams.appId);
    }

            if (cleanParams.platform !== undefined) requestParams.platform = cleanParams.platform;
            if (cleanParams.status !== undefined) {
            requestParams.status = cleanParams.status;
            }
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
            
            const response = await getAppList(requestParams);
            console.log('API响应结构:', response);
            if (response.code === 200 && response.data) {
            const responseData = response.data;
            if (requestParams.status && responseData.data) {
                const statusMismatch = responseData.data.filter(item => item.status !== requestParams.status);
                if (statusMismatch.length > 0) {
                console.warn('状态筛选可能有问题，返回了不匹配的数据:', statusMismatch);
                }
            }
            
            const filteredData = responseData.data || [];
            const totalCount = responseData.totalCount || 0;
            
            return {
                data: filteredData,
                success: true,
                total: totalCount,
            };
            }
    
            if (response.success && response.body) {
            const filteredData = response.body.data || [];
            const totalCount = response.body.totalCount || 0;
            
            return {
                data: filteredData,
                success: true,
                total: totalCount,
            };
            }
            
            // 请求失败或数据格式异常
            console.warn('接口返回格式异常:', response);
            return {
            data: [],
            success: false,
            total: 0,
            };
            
        } catch (error) {
            console.error("获取应用列表失败:", error);
            message.error('获取应用列表失败');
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

export default withNavigation(AppManageList);

