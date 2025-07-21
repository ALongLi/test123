import React, { useEffect, useState } from 'react';
import { Input, Row, Typography, TreeSelect, Card, Space, Divider } from 'antd';
import { queryFieldList } from '@/services/business-contract'
import './ParamsInput.scss'
const { Text, Title } = Typography;
const { TextArea } = Input;

const ParamsInput = ({ params, value = [], onChange, readOnly = false, epNo, validateType }) => {
  if (!params || params.length === 0) return null;
  const [treeData, setTreeData] = useState([])
  console.log("🚀 ~ treeData:", treeData)

  // 为每个参数配置添加唯一标识
  const paramsWithIds = params.map((config, index) => ({
    ...config,
    uniqueId: `${config.configNo}_${index}` // 为重复的配置号创建唯一标识
  }));

  // 合并初始化逻辑
  const [configValues, setConfigValues] = useState(() =>
    paramsWithIds.map(config => {
      const saved = value.find(v => v.configNo === config.configNo && v.uniqueId === config.uniqueId) ||
        value.find(v => v.configNo === config.configNo); // 兼容旧数据
      return {
        configNo: config.configNo,
        uniqueId: config.uniqueId,
        constantParams: padArray(
          saved?.constantParams || [],
          config.constantParams?.length || 0
        ),
        expressionParams: padArray(
          saved?.expressionParams || [],
          config.expressionParams?.length || 0
        )
      };
    })
  );

  // 单一同步effect (关键修复)
  useEffect(() => {
    const newValues = paramsWithIds.map(config => {
      const saved = value.find(v => v.configNo === config.configNo && v.uniqueId === config.uniqueId) ||
        value.find(v => v.configNo === config.configNo) || {}; // 兼容旧数据
      return {
        configNo: config.configNo,
        uniqueId: config.uniqueId,
        constantParams: padArray(
          saved.constantParams || [],
          config.constantParams?.length || 0
        ),
        expressionParams: padArray(
          saved.expressionParams || [],
          config.expressionParams?.length || 0
        )
      };
    });

    // 深度比较避免不必要的更新
    if (JSON.stringify(newValues) !== JSON.stringify(configValues)) {
      setConfigValues(newValues);
    }
  }, [params, value]); // 同时监听两个依赖

  // 输入变化处理
  const handleChange = (uniqueId, type, index, newValue) => {
    setConfigValues(prev => {
      const updated = prev.map(config => {
        if (config.uniqueId !== uniqueId) return config;

        const newParams = [...config[type]];
        newParams[index] = newValue;

        return {
          ...config,
          [type]: newParams
        };
      });
      // 通知父组件变化
      onChange?.(updated);
      return updated;
    });
  };
  const treeSelectSearch = async (value) => {

    const namelist = await queryFieldList({
      epNo,
      name: value,
      isOnline: true,
      validateType,
    })

    const loopTree = (data) => {
      return data.map((item) => ({
        ...item,
        label: item.name,
        value: item.path,
        required: item.required ? 'Y' : 'N',
        children: item.children ? loopTree(item.children) : undefined
      }))
    }

    if (namelist.code == '0') {
      setTreeData(loopTree(namelist.body))
    }
  }

  // 渲染参数组
  const renderParamGroup = (config, type, title, values) => {
    const params = config[type] || [];
    if (params.length === 0) return null;

    return (
      <div className="param-group">
        <div className="param-group-header">
          <div className={`param-group-indicator ${type === 'constantParams' ? 'constant' : 'expression'}`} />
          <Text strong className="param-group-title">
            {title}
          </Text>
        </div>
        <Space direction="vertical" size="small" className="param-space">
          {params.map((param, idx) => {
            console.log("🚀 ~ {params.map ~ param:", param)
            // 固定值参数使用TextArea
            if (type === 'constantParams') {
              return (
                <div key={`${type}-${config.uniqueId}-${idx}`} className="param-item">
                  <Text className="param-label">
                    {param.desc || `参数 ${idx + 1}`}
                  </Text>
                  <TextArea
                    rows={1}
                    className="param-input"
                    value={values[idx] || ''}
                    onChange={(e) =>
                      handleChange(config.uniqueId, type, idx, e.target.value)
                    }
                    placeholder={param.example || '请输入固定值参数'}
                    readOnly={readOnly}
                  />
                </div>
              );
            }
            // 表达式参数使用TreeSelect
            return (
              <div key={`${type}-${config.uniqueId}-${idx}`} className="param-item">
                <Text className="param-label">
                  {param.desc || `表达式 ${idx + 1}`}
                </Text>
                <TreeSelect
                  className="param-tree-select"
                  value={values[idx] || undefined}
                  onChange={(value) =>
                    handleChange(config.uniqueId, type, idx, value)
                  }
                  placeholder={param.example || '请选择字段'}
                  readOnly={readOnly}
                  showSearch
                  allowClear
                  treeData={treeData}
                  onFocus={() => treeSelectSearch('')}
                  onSearch={treeSelectSearch}
                  treeDefaultExpandAll={true}
                  fieldNames={{ label: 'label', value: 'value', children: 'children' }}
                  dropdownStyle={{
                    maxHeight: 300,
                    overflow: 'auto',
                    borderRadius: '6px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
                  }}
                />
              </div>
            );
          })}
        </Space>
      </div>
    );
  };

  return (
    <div className="params-input">
      <Space direction="vertical" size="small" className="param-space">
        {paramsWithIds.map((config, index) => {
          const configValue = configValues.find(v => v.uniqueId === config.uniqueId) || {};

          return (
            <Card
              key={config.uniqueId}
              className="config-card"
              bodyStyle={{ padding: '16px' }}
            >
              <div className="config-header">
                <Title level={5} className="config-title">
                  校验器: {config.originalConfigNo || config.configNo}
                </Title>
              </div>

              {renderParamGroup(
                config,
                'constantParams',
                '固定值参数',
                configValue.constantParams || []
              )}

              {renderParamGroup(
                config,
                'expressionParams',
                '表达式参数',
                configValue.expressionParams || []
              )}
            </Card>
          );
        })}
      </Space>
    </div>
  );
};

// 数组长度补齐工具
const padArray = (arr, targetLength, fillValue = '') => {
  return [
    ...arr.slice(0, targetLength),
    ...Array(Math.max(targetLength - arr.length, 0)).fill(fillValue)
  ];
};

export default ParamsInput;
