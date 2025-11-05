import React, { useState, useEffect } from 'react';
import { Form, Input, Select, DatePicker, InputNumber, Button, Card, message, Space,List,Switch,Tag } from 'antd';
import ProDescriptions from '@ant-design/pro-descriptions'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { getNewEnumMap } from '@/utils';
import { getUserByAccount } from '@/services/userGroup';  
import AuthWrapper from '@/components/AuthWrapper';
import { PlusOutlined, MinusOutlined, QuestionCircleOutlined, LinkOutlined } from '@ant-design/icons';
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
import moment from 'moment';

import { getAllRoleGroup,getAllAccessGroup} from '@/services/userGroup'
import * as clogging from '@/utils/clogging'

const { Option } = Select;
const { TextArea } = Input;

const AppManageDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [contactList, setContactList] = useState([]);
  const [contactValue, setContactValue] = useState([]);
  const [platformOptions, setPlatformOptions] = useState([]);
  const [appData, setAppData] = useState(null);
  let timeout;

  // 判断页面模式
  const isView = location.pathname.includes('/view');
  const appId = searchParams.get('id');
  const isEdit = appId && !isView; // 有id且不是view就是编辑
  const isAdd = !appId; // 没有id就是新建


  useEffect(() => {
    if (appId) {
      loadAppData(appId);
    }
  }, [appId]);



 const loadAppData = async (id) => {
  setLoading(true);
  try {
    const response = await getAppDetail(id);
    
    if (response.code === 200&& response.data) {
      const appData = response.data;
      setAppData(appData);
      form.setFieldsValue({
        appId: appData.appId,
        appSecret: appData.appSecret,
        appName: appData.appName,
        appHelpList: appData.appHelpList || [],
        needSocket: appData.needSocket !== undefined ? appData.needSocket : true,
        messageReceiveUrl: appData.messageReceiveUrl || '',
        customEventUrl: appData.customEventUrl || '',
        cardActionTriggerUrl: appData.cardActionTriggerUrl || '',
        urlPreviewUrl: appData.urlPreviewUrl || '',
        ...(typeof appData.appHelpList === 'string' && {
          appHelpList: appData.appHelpList.split('\n').filter(item => item.trim())
        })
      });
      console.log('加载的应用数据:', appData);
    } else {
      message.error(response.message || '获取应用信息失败');
    }
  } catch (error) {
    message.error('获取应用信息失败');
    console.error('获取应用详情错误:', error);
  } finally {
    setLoading(false);
  }
};

 

  const handleContactChange = (newValue) => {
    setContactValue(newValue);
  };

  // 处理保存
  const handleSave = async () => {
    try {
        const values = await form.validateFields();
    setLoading(true);
   const { appId, ...restValues } = values;

const submitData = {
  appSecret: restValues.appSecret,
  appName: restValues.appName,
  appHelpList: restValues.appHelpList || [],
  needSocket: restValues.needSocket !== undefined ? restValues.needSocket : true,
  messageReceiveUrl: restValues.messageReceiveUrl || '',
  customEventUrl: restValues.customEventUrl || '',
  cardActionTriggerUrl: restValues.cardActionTriggerUrl || '',
  urlPreviewUrl: restValues.urlPreviewUrl || '',
  ...(typeof restValues.appHelpList === 'string' && {
    appHelpList: restValues.appHelpList.split('\n').filter(item => item.trim())
  })
};


      // 如果是编辑模式，需要使用更新
      if (isEdit) {
        const response = await  updateApp(appId,submitData);
        const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message ||  '更新成功';
        const errorMessage = response.message || '更新失败';
        if (isSuccess) {
            message.success(successMessage);
            navigate('/basicconfig/app-manage');
        } else {
            message.error(errorMessage);
        }
      }
      else{
        const response = await createApp(submitData);
        const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message ||  '保存成功';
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
            message.error('请检查表单信息');
        } else {
            message.error(isEdit ? '更新失败' : '保存失败');
        }
        } finally {
        setLoading(false);
        }

  };

  // 处理提交上线
  const handleSubmit = async () => {
    try {
      if (isView && appData) {
        // 查看页面直接提交已有数据
        const submitData = {
    appId: appData.appId,
    appSecret: appData.appSecret,
    appName: appData.appName,
    appHelpList: Array.isArray(appData.appHelpList) ? appData.appHelpList : [],
    needSocket: Boolean(appData.needSocket),
    messageReceiveUrl: appData.messageReceiveUrl || '',
    customEventUrl: appData.customEventUrl || '',
    cardActionTriggerUrl: appData.cardActionTriggerUrl || '',
    urlPreviewUrl:appData.urlPreviewUrl || ''
        };
  
        if (isEdit) {
          submitData.appId = appId;
        }
  
        setLoading(true);
          await createApp(submitData);
         const response = await onlineApp(submitData.appId);
         const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message ||  '上线成功';
        const errorMessage = response.message || '上线失败';
        if (isSuccess) {
          message.success(successMessage||'提交上线成功');
          navigate('/basicconfig/app-manage');
        } else {
          message.error(errorMessage || '提交上线失败');
        }
      } else {

        const values = await form.validateFields();
        setLoading(true);
         const submitData = {
    appId: values.appId,
    appSecret: values.appSecret,
    appName: values.appName,
    appHelpList: Array.isArray(values.appHelpList) ? values.appHelpList : [],
    needSocket: Boolean(values.needSocket),
    messageReceiveUrl: values.messageReceiveUrl || '',
    customEventUrl: values.customEventUrl || '',
    cardActionTriggerUrl: values.cardActionTriggerUrl || '',
    urlPreviewUrl: values.urlPreviewUrl || ''
    };
  
        if (isEdit) {
          submitData.appId = appId;
        }
         const response = await onlineApp(submitData.appId);
         const isSuccess = response.code === 200 || response.success === true;
        const successMessage = response.message ||  '上线成功';
        const errorMessage = response.message || '上线失败';
        if (isSuccess) {
          message.success(successMessage||'提交上线成功');
          navigate('/basicconfig/app-manage');
        } else {
          message.error(errorMessage || '提交上线失败');
        }
      }
    } catch (error) {
      if (error.errorFields) {
        message.error('请检查表单信息');
      } else {
        message.error('提交审核失败');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleBack = () => {
    navigate('/basicconfig/app-manage'); 
  };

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
        title: '卡片消息事件回调url',
        dataIndex: 'cardActionTriggerUrl',
      },
        {
        title: 'url预览回调url',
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
              <AuthWrapper auth={['B00000319']}>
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
  


  // 表单页面渲染
  const renderFormPage = () => (
    <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
      <div className="p-1">
        <Card>
          {!isAdd && (
            <div className="mb-4 flex items-center">

            </div>
          )}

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
              <Input
                placeholder="请输入"
              />
            </Form.Item>

            <Form.Item
              name="appSecret"
              label="应用secret编号："
              rules={[{ required: true, message: '请输入应用secret编号' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
            <Form.Item
              name="appName"
              label="应用名称："
              rules={[{ required: true, message: '请输入应用名称' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
                <Form.Item
                name="appHelpList"
                label="应用功能帮助列表："
                tooltip="每行一个功能帮助文档链接，用于用户查看应用使用说明"
                rules={[{ required: true, message: '请输入应用功能帮助列表' }]}
                getValueFromEvent={(e) => {
                    return e.target.value;
                }}
                >
                <Input.TextArea
                    placeholder="请输入功能帮助文档链接，每行一个URL"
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
                {
                    value: true,
                    label: '是'
                },
                {
                    value: false,
                    label: '否'
                }
                ]}
            />
            </Form.Item>
            <Form.Item
              name="messageReceiveUrl"
              label="消息接收回调url："
              rules={[{ required: true, message: '请输入消息接收回调url' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
            <Form.Item
              name="customEventUrl"
              label="自定义事件回调url："
              rules={[{ required: true, message: '请输入自定义事件回调url' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
            <Form.Item
              name="cardActionTriggerUrl"
              label="卡片消息事件回调url："
              rules={[{ required: true, message: '请输入卡片消息事件回调url' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
            <Form.Item
              name="urlPreviewUrl"
              label="url预览回调url："
              rules={[{ required: true, message: '请输入url预览回调url' }]}
            >
              <Input
                placeholder="请输入"
              />
            </Form.Item>
          </Form>
        </Card>
      </div>

      {/* 表单页面底部按钮 */}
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
                <AuthWrapper auth={['B00000322']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存草稿
                  </Button>
                </AuthWrapper>
                <AuthWrapper auth={['B00000319']}>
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
                <AuthWrapper auth={['B00000322']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存
                  </Button>
                </AuthWrapper>

                <AuthWrapper auth={['B00000319']}>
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