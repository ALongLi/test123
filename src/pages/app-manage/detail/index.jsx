import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, message, Space, Tag, Table } from 'antd';
import ProDescriptions from '@ant-design/pro-descriptions';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import AuthWrapper from '@/components/AuthWrapper';
import { updateApp, getAppDetail, onlineApp, createApp } from '@/services/app-manage'; 
import * as clogging from '@/utils/clogging';

const { TextArea } = Input;

const AppManageDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [appData, setAppData] = useState(null);
  const [cardActionUrls, setCardActionUrls] = useState([]);

  const isView = location.pathname.includes('/view');
  const appId = searchParams.get('id');
  const isEdit = appId && !isView;
  const isAdd = !appId;

  useEffect(() => {
    if (appId) {
      loadAppData(appId);
    }
  }, [appId]);


  const tableDataToMap = (tableData) => {
    if (!Array.isArray(tableData)) return {};
    
    return tableData.reduce((acc, item) => {
      if (item.cardId && item.url) {
        acc[item.cardId] = item.url;
      }
      return acc;
    }, {});
  };

 const loadAppData = async (id) => {
  setLoading(true);
  try {
    const response = await getAppDetail(id);
    if (response.code === 200 && response.data) {
      const appData = response.data;
      setAppData(appData);
      const cardConfigs = appData.cardActionTriggerConfig || [];
      const tableData = cardConfigs.map((config, index) => ({
        key: index,
        id: config.id,
        url: config.url
      }));
      setCardActionUrls(tableData);
      form.setFieldsValue({
        appId: appData.appId,
        appSecret: appData.appSecret,
        appName: appData.appName,
        appHelpList: appData.appHelpList || [],
        needSocket: appData.needSocket !== undefined ? appData.needSocket : true,
        messageReceiveUrl: appData.messageReceiveUrl || '',
        customEventUrl: appData.customEventUrl || '',
        urlPreviewUrl: appData.urlPreviewUrl || '',
        cardActionTriggerConfig: cardConfigs, 
        ...(typeof appData.appHelpList === 'string' && {
          appHelpList: appData.appHelpList.split('\n').filter(item => item.trim())
        })
      });
    } else {
      message.error(response.message || '获取应用信息失败');
    }
  } catch (error) {
    clogging.custom({
      type: "error",
      title: "获取应用信息失败",
      message: error.message
    });
  } finally {
    setLoading(false);
  }
};

const handleSave = async () => {
  try {
    const values = await form.validateFields();
    setLoading(true);
    const { appId, ...restValues } = values;
    const cardActionTriggerConfig = cardActionUrls
      .filter(item => item.id && item.url) 
      .map(item => ({
        id: item.id,
        url: item.url
      }));
    const submitData = {
      appId,
      appSecret: restValues.appSecret,
      appName: restValues.appName,
      appHelpList: restValues.appHelpList || [],
      needSocket: restValues.needSocket !== undefined ? restValues.needSocket : true,
      messageReceiveUrl: restValues.messageReceiveUrl || '',
      customEventUrl: restValues.customEventUrl || '',
      cardActionTriggerConfig: cardActionTriggerConfig, 
      urlPreviewUrl: restValues.urlPreviewUrl || '',
      ...(typeof restValues.appHelpList === 'string' && {
        appHelpList: restValues.appHelpList.split('\n').filter(item => item.trim())
      })
    };

    if (isEdit) {
      const response = await updateApp(appId, submitData);
      const isSuccess = response.code === 200 || response.success === true;
      const successMessage = response.message || '更新成功';
      const errorMessage = response.message || '更新失败';
      if (isSuccess) {
        message.success(successMessage);
        navigate('/basicconfig/app-manage');
      } else {
        message.error(errorMessage);
      }
    } else {
      const response = await createApp(submitData);
      const isSuccess = response.code === 200 || response.success === true;
      const successMessage = response.message || '保存成功';
      const errorMessage = response.message || '保存失败';
      if (isSuccess) {
        message.success(successMessage);
        navigate('/basicconfig/app-manage');
      } else {
        message.error(errorMessage);
      }
    }
  } catch (error) {
    if (error.errorFields) {
      clogging.custom({
        type: "warning",
        title: "表单验证失败",
        message: "请检查表单填写信息"
      });
    } else {
      clogging.custom({
        type: "error", 
        title: isEdit ? "更新失败" : "保存失败",
        message: error.message || "操作失败，请重试"
      });
    }
  } finally {
    setLoading(false);
  }
};

  const handleSubmit = async () => {
    try {
      if (isView && appData) {
        const submitData = {
          appId: appData.appId,
          appSecret: appData.appSecret,
          appName: appData.appName,
          appHelpList: Array.isArray(appData.appHelpList) ? appData.appHelpList : [],
          needSocket: Boolean(appData.needSocket),
          messageReceiveUrl: appData.messageReceiveUrl || '',
          customEventUrl: appData.customEventUrl || '',
          cardActionTriggerUrl: appData.cardActionTriggerUrl || {},
          urlPreviewUrl: appData.urlPreviewUrl || ''
        };

        if (isEdit) {
          submitData.appId = appId;
        }
        setLoading(true);
        const response = await onlineApp(submitData.appId);
        const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message || '上线成功';
        const errorMessage = response.message || '上线失败';
        if (isSuccess) {
          message.success(successMessage || '提交上线成功');
          navigate('/basicconfig/app-manage');
        } else {
          message.error(errorMessage || '提交上线失败');
        }
      } 
      else if (isAdd) {
        const values = await form.validateFields();
    setLoading(true);
    const { appId, ...restValues } = values;
    const cardActionTriggerConfig = cardActionUrls
      .filter(item => item.id && item.url) 
      .map(item => ({
        id: item.id,
        url: item.url
      }));
    const submitData = {
      appId,
      appSecret: restValues.appSecret,
      appName: restValues.appName,
      appHelpList: restValues.appHelpList || [],
      needSocket: restValues.needSocket !== undefined ? restValues.needSocket : true,
      messageReceiveUrl: restValues.messageReceiveUrl || '',
      customEventUrl: restValues.customEventUrl || '',
      cardActionTriggerConfig: cardActionTriggerConfig, 
      urlPreviewUrl: restValues.urlPreviewUrl || '',
      ...(typeof restValues.appHelpList === 'string' && {
        appHelpList: restValues.appHelpList.split('\n').filter(item => item.trim())
      })
    };

        if (isEdit) {
          submitData.appId = appId;
        }

        setLoading(true);
        await createApp(submitData);
        const response = await onlineApp(submitData.appId);
        const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message || '上线成功';
        const errorMessage = response.message || '上线失败';
        if (isSuccess) {
          message.success(successMessage || '提交上线成功');
          navigate('/basicconfig/app-manage');
        } else {
          message.error(errorMessage || '提交上线失败');
        }
      }
        else {
       const values = await form.validateFields();
    setLoading(true);
    const { appId, ...restValues } = values;
    const cardActionTriggerConfig = cardActionUrls
      .filter(item => item.id && item.url) 
      .map(item => ({
        id: item.id,
        url: item.url
      }));
    const submitData = {
      appId,
      appSecret: restValues.appSecret,
      appName: restValues.appName,
      appHelpList: restValues.appHelpList || [],
      needSocket: restValues.needSocket !== undefined ? restValues.needSocket : true,
      messageReceiveUrl: restValues.messageReceiveUrl || '',
      customEventUrl: restValues.customEventUrl || '',
      cardActionTriggerConfig: cardActionTriggerConfig, 
      urlPreviewUrl: restValues.urlPreviewUrl || '',
      ...(typeof restValues.appHelpList === 'string' && {
        appHelpList: restValues.appHelpList.split('\n').filter(item => item.trim())
      })
    };
        await updateApp(appId, submitData);
        const response = await onlineApp(submitData.appId);
        const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message || '上线成功';
        const errorMessage = response.message || '上线失败';
        if (isSuccess) {
          message.success(successMessage || '提交上线成功');
          navigate('/basicconfig/app-manage');
        } else {
          message.error(errorMessage || '提交上线失败');
        }
      }
    } catch (error) {
      if (error.errorFields) {
        clogging.custom({
          type: "warning",
          title: "表单验证失败", 
          message: "请检查表单填写信息"
        });
      } else {
        clogging.custom({
          type: "error",
          title: "提交审核失败",
          message: error.message || "审核提交过程中发生错误"
        });
      }
    } finally {
      setLoading(false);
    }
  };

 const addCardUrlRow = () => {
  const newRow = { 
    key: Date.now(), 
    id: '',  
    url: '' 
  };
  setCardActionUrls([...cardActionUrls, newRow]);
};

// 更新数据
const updateCardUrlData = (key, field, value) => {
  setCardActionUrls(cardActionUrls.map(item => 
    item.key === key ? { ...item, [field]: value } : item
  ));
};

// 删除行
const removeCardUrlRow = (key) => {
  setCardActionUrls(cardActionUrls.filter(item => item.key !== key));
};



  const handleBack = () => {
    navigate('/basicconfig/app-manage'); 
  };

  // 查看页面渲染
 const renderViewPage = () => {
  const descriptionColumns = [
    {
      title: '应用Id',
      dataIndex: 'appId',
      span: 2,
      copyable: true,
    },
    {
      title: '应用secret编号',
      dataIndex: 'appSecret',
    },
    {
      title: '应用名称',
      dataIndex: 'appName',
    },
    {
      title: '应用功能帮助列表',
      dataIndex: 'appHelpList',
      render: (helpList) => {
        if (!helpList || helpList.length === 0) {
          return '-';
        }
        
        return (
          <div>
            {helpList.map((url, index) => (
              <div key={index} style={{ marginBottom: 4 }}>
                {url}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      title: '是否需要开通事件长连接',
      dataIndex: 'needSocket',
      render: (needSocket) => (
        <Tag color={needSocket ? 'green' : 'red'}>
          {needSocket ? '是' : '否'}
        </Tag>
      ),
    },
    {
      title: '消息接收回调url',
      dataIndex: 'messageReceiveUrl',
    },
    {
      title: '自定义事件回调url',
      dataIndex: 'customEventUrl',
    },
    {
      title: 'url预览回调url',
      span:2,
      dataIndex: 'urlPreviewUrl',
    },

  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
      <div className="p-1">
        <Card>
          <ProDescriptions
            title="应用详情"
            dataSource={appData}
            columns={descriptionColumns}
            column={2}
            bordered
            size="default"
            loading={loading}
          />
        </Card>
         <Card style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 16, fontWeight: 600, fontSize: '16px', color: '#000000d9' }}>
            卡片消息事件回调配置
          </div>
          {(!appData?.cardActionTriggerConfig || appData.cardActionTriggerConfig.length === 0) ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
              暂无卡片消息事件回调配置
            </div>
          ) : (
            <div>
              <Table
                size="small"
                dataSource={appData.cardActionTriggerConfig}
                pagination={false}
                showHeader={true}
                bordered
              >
                <Table.Column
                  title="卡片ID"
                  dataIndex="id"
                  key="id"
                  width="30%"
                  render={(id) => (
                    <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{id}</span>
                  )}
                />
                <Table.Column
                  title="回调URL"
                  dataIndex="url"
                  key="url"
                  width="70%"
                  render={(url) => (
                    <span style={{ wordBreak: 'break-all' }}>{url}</span>
                  )}
                />
              </Table>
            </div>
          )}
        </Card>
      </div>
      
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          right: 0,
          left: 0,
          backgroundColor: '#fff',
          borderTop: '1px solid #e8e8e8',
          padding: '7px 24px',
          zIndex: 1000,
          boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.09)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 0 0 auto',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <Space size={16}>
            <AuthWrapper auth={['M00000120']}>
              <Button
                type="primary"
                size="middle"
                onClick={handleSubmit}
                loading={loading}
              >
                提交上线
              </Button>
            </AuthWrapper>
            <Button
              size="middle"
              onClick={handleBack}
            >
              返回
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
};



  const renderFormPage = () => (
    <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
      <div className="p-1">
        <Card>
          <Form
            form={form}
            layout="horizontal"
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            className="max-w-4xl"
          >
            <Form.Item
              name="appId"
              label="应用id："
              rules={[{ required: true, message: '请输入应用id' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>

            <Form.Item
              name="appSecret"
              label="应用secret编号："
              rules={[{ required: true, message: '请输入应用secret编号' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            
            <Form.Item
              name="appName"
              label="应用名称："
              rules={[{ required: true, message: '请输入应用名称' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            
            <Form.Item
              name="appHelpList"
              label="应用功能帮助列表："
              tooltip="每行一个功能帮助文档说明，用于用户了解应用使用说明"
              rules={[{ required: false, message: '请输入应用功能帮助列表' }]}
              getValueFromEvent={(e) => {
                return e.target.value;
              }}
            >
              <TextArea
                placeholder="请输入功能帮助文档链接说明"
                rows={5}
                style={{ fontFamily: 'monospace' }}
              />
            </Form.Item>
            
            <Form.Item
              name="needSocket"
              label="是否开通事件长连接："
              rules={[{ required: true, message: '请选择是否开通事件长连接' }]}
            >
              <Select
                placeholder="请选择"
                allowClear 
                options={[
                  { value: true, label: '是' },
                  { value: false, label: '否' }
                ]}
              />
            </Form.Item>
            
            <Form.Item
              name="messageReceiveUrl"
              label="消息接收回调url："
              rules={[{ required: false, message: '请输入消息接收回调url' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            
            <Form.Item
              name="customEventUrl"
              label="自定义事件回调url："
              rules={[{ required: false, message: '请输入自定义事件回调url' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item
              name="urlPreviewUrl"
              label="url预览回调url："
              rules={[{ required: false, message: '请输入url预览回调url' }]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item
  label="卡片消息事件回调url："
  tooltip="配置卡片ID与回调URL的映射关系"
  name="cardActionTriggerConfig"
>
  <Card size="small" style={{ background: '#fafafa' }}>
    <div style={{ marginBottom: 16 }}>
      <Button 
        type="dashed" 
        onClick={addCardUrlRow}
        size="small"
      >
        添加卡片配置
      </Button>
    </div>
    
    <Table
      size="small"
      dataSource={cardActionUrls}
      pagination={false}
      scroll={{ x: 600 }}
    >
      <Table.Column
        title="卡片ID"
        dataIndex="id"  
        key="id"
        width="40%"
        render={(text, record) => (
          <Input
            value={text}
            placeholder="请输入卡片ID"
            onChange={(e) => updateCardUrlData(record.key, 'id', e.target.value)} 
          />
        )}
      />
      <Table.Column
        title="回调URL"
        dataIndex="url"
        key="url"
        width="50%"
        render={(text, record) => (
          <Input
            value={text}
            placeholder="请输入回调URL"
            onChange={(e) => updateCardUrlData(record.key, 'url', e.target.value)}
          />
        )}
      />
      <Table.Column
        title="操作"
        key="action"
        width="10%"
        render={(_, record) => (
          <Button
            type="link"
            danger
            size="small"
            onClick={() => removeCardUrlRow(record.key)}
          >
            删除
          </Button>
        )}
      />
    </Table>
    
    {cardActionUrls.length === 0 && (
      <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
        暂无卡片配置，点击"添加卡片配置"按钮添加
      </div>
    )}
  </Card>
</Form.Item>
          </Form>
        </Card>
      </div>

      <div
        style={{
          position: 'fixed',
          bottom: 0,
          right: 0,
          left: 0,
          backgroundColor: '#fff',
          borderTop: '1px solid #e8e8e8',
          padding: '7px 24px',
          zIndex: 1000,
          boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.09)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 0 0 auto',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <Space size={16}>
            {isAdd ? (
              <>
                <AuthWrapper auth={['M00000120']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存草稿
                  </Button>
                </AuthWrapper>
                <AuthWrapper auth={['M00000120']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSubmit}
                    loading={loading}
                  >
                    提交上线
                  </Button>
                </AuthWrapper>
                <Button
                  size="middle"
                  onClick={handleBack}
                >
                  返回
                </Button>
              </>
            ) : (
              <>
                <AuthWrapper auth={['M00000120']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存
                  </Button>
                </AuthWrapper>

                <AuthWrapper auth={['M00000120']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSubmit}
                    loading={loading}
                  >
                    提交上线
                  </Button>
                </AuthWrapper>
                <Button
                  size="middle"
                  onClick={handleBack}
                >
                  返回
                </Button>
              </>
            )}
          </Space>
        </div>
      </div>
    </div>
  );

  if (isView) {
    return renderViewPage();
  } else {
    return renderFormPage();
  }
};

export default AppManageDetail;