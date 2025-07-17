import React, { useEffect, useState } from 'react';
import { Input, Row, Typography, TreeSelect } from 'antd';
import { queryFieldList } from '@/services/business-contract'
const { Text } = Typography;
const { TextArea } = Input;

const ParamsInput = ({ params, value = [], onChange, readOnly = false, epNo, validateType }) => {
  if (!params || params.length === 0) return null;
  const [treeData, setTreeData] = useState([])
  console.log("🚀 ~ treeData:", treeData)
  // 合并初始化逻辑
  const [configValues, setConfigValues] = useState(() =>
    params.map(config => {
      const saved = value.find(v => v.configNo === config.configNo);
      return {
        configNo: config.configNo,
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
    const newValues = params.map(config => {
      const saved = value.find(v => v.configNo === config.configNo) || {};
      return {
        configNo: config.configNo,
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
  const handleChange = (configNo, type, index, newValue) => {
    setConfigValues(prev => {
      const updated = prev.map(config => {
        if (config.configNo !== configNo) return config;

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
      <div style={{ marginBottom: 16 }}>
        <Text strong>{title}</Text>
        <div style={{ marginTop: 8 }}>
          {params.map((param, idx) => {
            console.log("🚀 ~ {params.map ~ param:", param)
            // 固定值参数使用TextArea
            if (type === 'constantParams') {
              return (
                <div key={`${type}-${config.configNo}-${idx}`} style={{ marginBottom: 8 }}>
                  <TextArea
                    rows={1}
                    style={{ width: '100%' }}
                    value={values[idx] || ''}
                    onChange={(e) =>
                      handleChange(config.configNo, type, idx, e.target.value)
                    }
                    placeholder={param.desc || param.example || ''}
                    readOnly={readOnly}
                  />
                </div>
              );
            }
            // 表达式参数使用Input并单独一行
            return (
              <div key={`${type}-${config.configNo}-${idx}`} style={{ marginBottom: 8 }}>
                {/* <Input
                  style={{ width: '100%' }}
                  value={values[idx] || ''}
                  onChange={(e) =>
                    handleChange(config.configNo, type, idx, e.target.value)
                  }
                  placeholder={param.desc || param.example || ''}
                  readOnly={readOnly}
                /> */}
                <TreeSelect
                  style={{ width: '100%' }}
                  value={values[idx] || undefined}
                  onChange={(value) =>
                    handleChange(config.configNo, type, idx, value)
                  }
                  placeholder={param.desc || param.example || ''}
                  readOnly={readOnly}
                  showSearch
                  allowClear
                  treeData={treeData}
                  onFocus={() => treeSelectSearch('')}
                  onSearch={treeSelectSearch}
                  treeDefaultExpandAll={true}
                  fieldNames={{ label: 'label', value: 'value', children: 'children' }}
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                />

              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: 12 }}>
      {params.map((config) => {
        const configValue = configValues.find(v => v.configNo === config.configNo) || {};

        return (
          <div
            key={String(config.configNo)}
            style={{
              marginBottom: 12,
              paddingBottom: 8,
              borderBottom: params.length > 1 ? '1px dashed #e0e0e0' : 'none'
            }}
          >
            <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 16 }}>
              校验器: {config.configNo}
            </Text>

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
          </div>
        );
      })}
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
