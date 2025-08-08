import React, { useState, useEffect } from 'react';
import { Form, Input, Select, DatePicker, InputNumber, Button, Card, message, Space, Descriptions } from 'antd';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { getNewEnumMap } from '@/utils';
import { getEmpInfo } from '@/services/userGroup';
import {
  getTokenPlatforms,
  getTokenDetail,
  saveToken,
  submitToken,
  publishToken,
  offlineToken 
} from '@/services/token-manage';
// import dayjs from 'dayjs';
import dayjs from '@/utils/dayjs';

import { getAllRoleGroup,getAllAccessGroup} from '@/services/userGroup'

const { Option } = Select;
const { TextArea } = Input;

const TokenManageDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [contactList, setContactList] = useState([]);
  const [contactValue, setContactValue] = useState([]);
  const [platformOptions, setPlatformOptions] = useState([]);
  const [tokenData, setTokenData] = useState(null);
  let timeout;

  // 从store获取接入点数据
  const eventPointRiskSelect = useSelector(({ common }) => {
    return common?.eventPointRisk
  });
  const eventPointRiskEnum = getNewEnumMap(eventPointRiskSelect?.riskList);
  const accessPointOptions = Object.keys(eventPointRiskEnum || {}).map(key => ({
    value: key,
    label: eventPointRiskEnum[key]?.text || key,
  }));

  // 判断页面模式
  const isView = location.pathname.includes('/view');
  const tokenId = searchParams.get('id');
  const isEdit = tokenId && !isView; // 有id且不是view就是编辑
  const isAdd = !tokenId; // 没有id就是新建


  useEffect(() => {
    loadPlatforms();
    if (tokenId) {
      loadTokenData(tokenId);
    }
  }, [tokenId]);

  const loadPlatforms = async () => {
    try {
      const { body, success } = await getTokenPlatforms();
      if (success && body) {
        const options = body.map(platform => ({
          value: platform,
          label: platform
        }));
        setPlatformOptions(options);
      }
    } catch (error) {
      console.error('获取平台枚举失败:', error);
    }
  };

//   const loadTokenData = async (id) => {
//     setLoading(true);
//     try {
//       const { body, success } = await getTokenDetail({ tokenId: id });

//       console.log('body', body);
//       console.log('tokenData',tokenData);

//       if (success && body) {
//         setTokenData(body);
//         form.setFieldsValue({
//           token: body.token,
//           platform: body.platform,
//           accessPoint: body.epNo,
//           totalLimit: body.amount,
//           qps: body.qps,
//           expireTime: body.expireAt ? dayjs(body.expireAt) : null,
//           desc: body.desc,
//         });
//         if (body.tokenContacts && Array.isArray(body.tokenContacts)) {
//           form.setFieldValue('contactsVal', body.tokenContacts);
//           setContactValue(body.tokenContacts);
//         }
//       }
//     } catch (error) {
//       message.error('获取Token信息失败');
//     } finally {
//       setLoading(false);
//     }
//   };

  const loadTokenData = async (id) => {
    setLoading(true);
    try {
      const { body, success } = await getTokenDetail({ tokenId: id });
  
      console.log('body', body);
      console.log('body-name',body.updateUserName);
      console.log('body-status',body.status);

      console.log('body-time',body.updateTime);
      console.log('body-expireAt',body.expireAt);
  
      if (success && body) {
        setTokenData(body);
        form.setFieldsValue({
          token: body.token,
          platform: body.platform,
          accessPoint: body.epNo,
          totalLimit: body.amount,
          qps: body.qps,
          expireTime: body.expireAt ? dayjs(body.expireAt) : null,
          desc: body.desc,
        });
        if (body.tokenContacts && Array.isArray(body.tokenContacts)) {
          form.setFieldValue('contactsVal', body.tokenContacts);
          setContactValue(body.tokenContacts);
        }
      }
    } catch (error) {
      message.error('获取Token信息失败');
      console.error('日期解析错误:', error);
    } finally {
      setLoading(false);
    }
  };

  // 搜索联系人
  const fetchContact = (value, callback) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }

    const getContactInfo = async () => {
      try {
        const { body: accountInfo } = await getEmpInfo({ account: value });


        console.log('accountInfo', accountInfo);

        const { name, account, empCode } = accountInfo;
        if (name && account && empCode) {
          const data = [
            {
              value: `${empCode}-${account}(${name})`,
              text: `${empCode}-${account}(${name})`
            }
          ];
          callback(data);
        } else {
          callback([]);
        }
      } catch (error) {
        console.error('搜索联系人失败:', error);
        callback([]);
      }
    };

    if (value) {
      timeout = setTimeout(getContactInfo, 300);
    } else {
      callback([]);
    }
  };

  const handleContactSearch = (newValue) => {
    if (newValue) {
      fetchContact(newValue, setContactList);
    } else {
      setContactList([]);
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
      const submitData = {
        token: values.token,
        platform: values.platform,
        epNo: values.accessPoint,
        amount: values.totalLimit,
        qps: values.qps,
        expireAt: values.expireTime?.format('YYYY-MM-DD HH:mm:ss'),
        desc: values.desc,
        tokenContacts: values.contactsVal || []
      };

      // 如果是编辑模式，需要传入tokenId
      if (isEdit) {
        submitData.tokenId = tokenId;
      }

      const { success, message: msg } = await saveToken(submitData);
      if (success) {
        message.success(isEdit ? '更新成功' : '保存成功');
        navigate('/basicconfig/token-manage');
      } else {
        message.error(msg || (isEdit ? '更新失败' : '保存失败'));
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

  // 处理提交审核
  const handleSubmit = async () => {
    try {
      if (isView && tokenData) {
        // 查看页面直接提交已有数据
        const submitData = {
          token: tokenData.token,
          platform: tokenData.platform,
          epNo: tokenData.epNo,
          amount: tokenData.amount,
          qps: tokenData.qps,
          expireAt: tokenData.expireTime?.format('YYYY-MM-DD HH:mm:ss'),
          desc: tokenData.desc,
          tokenContacts: tokenData.tokenContacts || []
        };
        
        setLoading(true);
        const { success, message: msg } = await submitToken(submitData);
        if (success) {
          message.success('提交审核成功');
          navigate('/basicconfig/token-manage');
        } else {
          message.error(msg || '提交审核失败');
        }
      } else {
        // 编辑或新建页面需要验证表单
        const values = await form.validateFields();
        setLoading(true);
        const submitData = {
          token: values.token,
          platform: values.platform,
          epNo: values.accessPoint,
          amount: values.totalLimit,
          qps: values.qps,
          expireAt: values.expireTime?.format('YYYY-MM-DD HH:mm:ss'),
          desc: values.desc,
          tokenContacts: values.contactsVal || []
        };

        if (isEdit) {
          submitData.tokenId = tokenId;
        }

        const { success, message: msg } = await submitToken(submitData);
        if (success) {
          message.success('提交审核成功');
          navigate('/basicconfig/token-manage');
        } else {
          message.error(msg || '提交审核失败');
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
    navigate('/basicconfig/token-manage'); 
  };

  // 获取接入点显示名称
  const getAccessPointLabel = (epNo) => {
    const accessPointMap = eventPointRiskEnum || {};
    const allOptions = Object.values(accessPointMap);
    const foundOption = allOptions.find(option => option.value === epNo);
    return foundOption ? foundOption.text : epNo;
  };
  // 添加状态转换函数
//   const getStatusText = (status) => {
//     const statusMap = {
//       'DRAFT': '草稿',
//       'REJECTED': '审核驳回', 
//       'APPROVED': '审核通过',
//       'ONLINE': '已发布',
//       'OFFLINE': '已下线',
//       'DISABLED': '已禁用',  
//       'ENABLED': '已启用',   
//       'EXPIRED': '已过期',  
//     //   'PENDING': '待审核'  
//       'PENDING_REVIEW': '待审核' 
//     };
//     return statusMap[status] || status || '未知状态';
//   };

  const getStatusText = (status) => {
    const statusMap = {
      'DRAFT': '草稿',
      'PENDING_REVIEW': '待审核',
      'APPROVED': '审核通过',    
      'REJECTED': '审核驳回', 
      'ONLINE': '已上线',
      'DISABLED': '已下线'
       
    };
    return statusMap[status] || status || '未知状态';
  };

  const renderViewPage = () => (
    <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
      <div className="p-1">
        <Card>
          {/* <div className="mb-4 flex items-center">
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              className="mr-2"
            >
              返回
            </Button>
            <span className="text-lg font-medium">Token详情</span>
          </div> */}
  
          {/* 使用Form布局但所有字段都disabled */}
          <Form
            layout="horizontal"
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            className="max-w-4xl"
          >
            <Form.Item label="Token：">
              <Input
                value={tokenData?.token || ''}
                disabled
                style={{
                  color: '#000000d9', // 保持文字清晰可读
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="平台：">
              <Input
                value={tokenData?.platform || ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="接入点：">
              <Input
                value={getAccessPointLabel(tokenData?.epNo) || ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="总量：">
              <InputNumber
                value={tokenData?.amount || 0}
                disabled
                style={{
                  width: '200px',
                  color: '#000000d9',
                  backgroundColor: '#fafafa'
                }}
              />
            </Form.Item>
  
            <Form.Item label="QPS：">
              <InputNumber
                value={tokenData?.qps || 0}
                disabled
                style={{
                  width: '200px',
                  color: '#000000d9',
                  backgroundColor: '#fafafa'
                }}
              />
            </Form.Item>
  
            <Form.Item label="过期时间：">
              <Input
                value={tokenData?.expireAt ? dayjs(tokenData.expireAt).format('YYYY-MM-DD HH:mm:ss') : ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="Token联系人：">
              <Input
                value={tokenData?.tokenContacts && tokenData.tokenContacts.length > 0
                  ? tokenData.tokenContacts.join(', ')
                  : ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="描述：">
              <TextArea
                value={tokenData?.desc || ''}
                disabled
                rows={4}
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            {/* <Form.Item label="状态：">
              <Input
                value={getStatusText(tokenData?.status)} // 需要添加状态转换函数
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                  cursor: 'text'
                }}
              />
            </Form.Item> */}
  
            <Form.Item label="是否有效：">
              <Input
                value={tokenData?.isValid ? '有效' : '无效'}
                disabled
                style={{
                  color: tokenData?.isValid ? '#52c41a' : '#ff4d4f',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            <Form.Item label="已推送/限额：">
              <Input
                value={`${tokenData?.pushed || 0}/${tokenData?.amount || 0}`}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                //   cursor: 'text'
                }}
              />
            </Form.Item>
  
            {/* <Form.Item label="创建时间：">
              <Input
                value={tokenData?.createAt ? dayjs(tokenData.createAt).format('YYYY-MM-DD HH:mm:ss') : ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                  cursor: 'text'
                }}
              />
            </Form.Item> */}
  
            {/* <Form.Item label="更新人：">
              <Input
                value={tokenData?.updateUserName || ''}
                disabled
                style={{
                  color: '#000000d9',
                  backgroundColor: '#fafafa',
                  cursor: 'text'
                }}
              />
            </Form.Item> */}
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
          padding: '16px 24px',
          zIndex: 1000,
          boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.09)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <Space size={16}>
            <Button
              type="primary"
              size="large"
              onClick={handleSubmit}
              loading={loading}
            >
              提交审核
            </Button>
            <Button
              size="large"
              onClick={handleBack}
            >
              返回
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
  


  // 表单页面渲染
  const renderFormPage = () => (
    <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
      <div className="p-1">
        <Card>
          {!isAdd && (
            <div className="mb-4 flex items-center">
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={handleBack}
                className="mr-2"
              >
                返回
              </Button>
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
              name="token"
              label="Token："
              rules={[{ required: !isAdd, message: '请输入Token' }]}
            >
              <Input
                placeholder="Token自动生成"
                disabled={isAdd}
                style={{
                  color: isAdd ? '#00000040' : undefined
                }}
              />
            </Form.Item>

            <Form.Item
              name="platform"
              label="平台："
              rules={[{ required: true, message: '请选择平台' }]}
            >

              <Select
                placeholder="请选择平台"
                showSearch
                filterOption={(input, option) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {platformOptions.map(platform => (
                  <Option key={platform.value} value={platform.value} label={platform.label}>
                    {platform.label}
                  </Option>
                ))}
              </Select>

              
            </Form.Item>

            <Form.Item
              name="accessPoint"
              label="接入点："
              rules={[{ required: true, message: '请选择接入点' }]}
            >
              <Select
                placeholder="请选择接入点"
                showSearch
                filterOption={(input, option) =>
                  option?.label?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {accessPointOptions.map(point => (
                  <Option key={point.value} value={point.value} label={point.label}>
                    {point.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="totalLimit"
              label="总量："
              rules={[
                { required: true, message: '请输入总量' },
                { type: 'number', min: 1, message: '总量必须大于0' }
              ]}
            >
              <InputNumber
                placeholder="请输入大于0的整数"
                style={{ width: '200px' }}
                min={1}
                precision={0}
              />
            </Form.Item>

            <Form.Item
              name="qps"
              label="QPS："
              rules={[
                { required: true, message: '请输入QPS' },
                { type: 'number', min: 1, message: 'QPS必须大于0' }
              ]}
            >
              <InputNumber
                placeholder="请输入QPS"
                style={{ width: '200px' }}
                min={1}
                precision={0}
              />
            </Form.Item>

            <Form.Item
              name="expireTime"
              label="过期时间："
              rules={[{ required: true, message: '请选择过期时间' }]}
            >
              <DatePicker
                showTime={{ format: 'HH:mm:ss' }}
                format="YYYY-MM-DD HH:mm:ss"
                placeholder="请选择过期时间"
                style={{ width: '100%' }}
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>

            <Form.Item
              name="contactsVal"
              label="Token联系人："
              rules={[{ required: false, message: '请选择Token联系人' }]}
            >
              <Select
                placeholder="请输入域账户名搜索"
                showSearch
                value={contactValue}
                style={{ width: '100%' }}
                allowClear
                defaultActiveFirstOption={false}
                showArrow={true}
                filterOption={false}
                notFoundContent={null}
                onSearch={handleContactSearch}
                onChange={handleContactChange}
                mode="multiple"
                options={(contactList || []).map((d) => ({
                  value: d.value,
                  label: d.text,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="desc"
              label="描述："
              rules={[{ required: false, message: '请输入描述' }]}
            >
              <TextArea
                placeholder="请输入Token描述信息"
                rows={4}
                maxLength={500}
                showCount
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
          padding: '16px 24px',
          zIndex: 1000,
          boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.09)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <Space size={16}>
            {isAdd ? (
              <>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSave}
                  loading={loading}
                >
                  保存草稿
                </Button>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  提交审核
                </Button>
                <Button
                  size="large"
                  onClick={handleBack}
                >
                  取消
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSave}
                  loading={loading}
                >
                  保存
                </Button>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  提交审核
                </Button>
                <Button
                  size="large"
                  onClick={handleBack}
                >
                  取消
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

export default TokenManageDetail;