import React, { useState, useEffect } from 'react';
import { Form, Input, Select, DatePicker, InputNumber, Button, Card, message, Space } from 'antd';
import ProDescriptions from '@ant-design/pro-descriptions'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { getNewEnumMap } from '@/utils';
// import { getEmpInfo } from '@/services/userGroup';
import { getUserByAccount } from '@/services/userGroup';  
import AuthWrapper from '@/components/AuthWrapper';
import {
  getTokenPlatforms,
  getTokenDetail,
  saveToken,
  submitToken,
  publishToken,
  offlineToken 
} from '@/services/token-manage';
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

  const loadTokenData = async (id) => {
    setLoading(true);
    try {
      const { body, success } = await getTokenDetail({ tokenId: id });
  
      console.log('详情接口返回数据：', body);
      console.log('body-name',body.updateUserName);
      console.log('body-status',body.status);
      console.log('isValid值:', body?.isValid, '类型:', typeof body?.isValid);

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
  // const fetchContact = (value, callback) => {
  //   if (timeout) {
  //     clearTimeout(timeout);
  //     timeout = null;
  //   }

  //   const getContactInfo = async () => {
  //     try {
  //       const { body: accountInfo } = await getEmpInfo({ account: value });


  //       console.log('accountInfo', accountInfo);

  //       const { name, account, empCode } = accountInfo;
  //       if (name && account && empCode) {
  //         const data = [
  //           {
  //             value: `${empCode}-${account}(${name})`,
  //             text: `${empCode}-${account}(${name})`
  //           }
  //         ];
  //         callback(data);
  //       } else {
  //         callback([]);
  //       }
  //     } catch (error) {
  //       console.error('搜索联系人失败:', error);
  //       callback([]);
  //     }
  //   };

  //   if (value) {
  //     timeout = setTimeout(getContactInfo, 300);
  //   } else {
  //     callback([]);
  //   }
  // };


  const fetchContact = (value, callback) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  
    const getContactInfo = async () => {
      try {
        const { body: accountInfo } = await getUserByAccount(value);
  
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

    console.log('newValue', newValue)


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
          expireAt: tokenData.expireAt ? dayjs(tokenData.expireAt).format('YYYY-MM-DD HH:mm:ss') : null,
          desc: tokenData.desc,
          tokenContacts: tokenData.tokenContacts || []
        };
  
        if (isEdit) {
          submitData.tokenId = tokenId;
        }
  
        setLoading(true);
        const { success, message: msg } = await submitToken(submitData);
        if (success) {
          message.success('提交审核成功');
          navigate('/basicconfig/token-manage');
        } else {
          message.error(msg || '提交审核失败');
        }
      } else {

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

  const renderViewPage = () => {

    const descriptionColumns = [
      {
        title: 'Token',
        dataIndex: 'token',
        span: 2, 
        copyable: true, 
      },
      {
        title: '平台',
        dataIndex: 'platform',
      },
      {
        title: '接入点',
        dataIndex: 'epNo',
        render: (_, record) => getAccessPointLabel(record.epNo),
      },
      {
        title: '总量',
        dataIndex: 'amount',
        render: (amount) => `${amount || 0}`,
      },
      {
        title: 'QPS',
        dataIndex: 'qps',
        render: (qps) => `${qps || 0}`,
      },
      {
        title: '过期时间',
        dataIndex: 'expireAt',
        render: (expireAt) => expireAt ? dayjs(expireAt).format('YYYY-MM-DD HH:mm:ss') : '-',
      },
      {
        title: 'Token联系人',
        dataIndex: 'tokenContacts',
        span: 2,
        render: (tokenContacts) => {
          if (tokenContacts && tokenContacts.length > 0) {
            return tokenContacts.join(', ');
          }
          return '-';
        },
      },
      {
        title: '描述',
        dataIndex: 'desc',
        span: 2,
        render: (desc) => desc || '-',
      },

      // {
      //   title: '是否有效',
      //   dataIndex: 'isValid',
      //   render: (isValid) => (
      //     <span style={{ color: isValid ? '#52c41a' : '#ff4d4f' }}>
      //       {isValid ? '有效' : '无效'}
      //     </span>
      //   ),
      // },

      {
        title: '是否有效',
        dataIndex: 'isValid',
        render: (_, record) => {
          console.log('渲染是否有效字段:', record.isValid, '数据类型:', typeof record.isValid);
          const isValid = record.isValid;
          return (
            <span style={{ color: isValid ? '#52c41a' : '#ff4d4f' }}>
              {isValid ? '有效' : '无效'}
            </span>
          );
        },
      },

      {
        title: '已推送/限额',
        dataIndex: 'pushed',
        render: (_, record) => {
          // pushed 为 null 或 undefined，显示"无推送/${amount}"
          if (record.pushed === null || record.pushed === undefined) {
            return `无推送/${record.amount || 0}`;
          }
          // 否则正常显示 
          return `${record.pushed}/${record.amount || 0}`;
        },
      },
    ];
  
    return (
      <div style={{ minHeight: '100vh', position: 'relative', paddingBottom: '100px' }}>
        <div className="p-1">
          <Card>
            <ProDescriptions
              title="Token详情"
              dataSource={tokenData}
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
              <AuthWrapper auth={['token_manage:edit', 'administrator', 'P00000030']}>
                <Button
                  type="primary"
                  size="middle"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  提交审核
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
              rules={[{ required: true, message: '请选择Token联系人' }]}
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
              rules={[{ required: true, message: '请输入描述' }]}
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
                <AuthWrapper auth={['token_manage:edit', 'administrator', 'P00000030']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存草稿
                  </Button>
                </AuthWrapper>
                <AuthWrapper auth={['token_manage:edit', 'administrator', 'P00000030']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSubmit}
                    loading={loading}
                  >
                    提交审核
                  </Button>
                </AuthWrapper>
                <Button
                  size="middle"
                  onClick={handleBack}
                >
                  取消
                </Button>
              </>
            ) : (
              <>
                <AuthWrapper auth={['token_manage:edit', 'administrator', 'P00000030']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存
                  </Button>
                </AuthWrapper>
                <AuthWrapper auth={['token_manage:edit', 'administrator', 'P00000030']}>
                  <Button
                    type="primary"
                    size="middle"
                    onClick={handleSubmit}
                    loading={loading}
                  >
                    提交审核
                  </Button>
                </AuthWrapper>
                <Button
                  size="middle"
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