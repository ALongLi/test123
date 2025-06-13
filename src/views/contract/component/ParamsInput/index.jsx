import React, { useEffect, useState } from 'react';
import { Input, Row, Typography, Collapse } from 'antd';

const { Panel } = Collapse;
const { Text } = Typography;
const { TextArea } = Input;

const ParamsInput = ({ params, value = [], onChange, readOnly = false }) => {
  console.log("🚀 ~ ParamsInput ~ params:", params)
  console.log("🚀 ~ ParamsInput ~ value:", value)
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
      console.log("🚀 ~ handleChange ~ updated:", updated)
      // 通知父组件变化
      onChange?.(updated);
      return updated;
    });
  };

  // 渲染参数组
  const renderParamGroup = (config, type, title, values) => {
    const params = config[type] || [];
    if (params.length === 0) return null;

    return (
      <div style={{ marginBottom: 16 }}>
        <Text strong>{title}</Text>
        <div style={{ marginTop: 8 }}>
          {params.map((param, idx) => {
            // 固定值参数使用TextArea
            if (type === 'constantParams') {
              return (
                <div key={`${type}-${idx}`} style={{ marginBottom: 8 }}>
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
              <div key={`${type}-${idx}`} style={{ marginBottom: 8 }}>
                <Input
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
          })}
        </div>
      </div>
    );
  };

  return (
    <Collapse defaultActiveKey={params.map((_, i) => i.toString())}>
      {params.map((config, index) => {
        const configValue = configValues.find(v => v.configNo === config.configNo) || {};

        return (
          <Panel
            header={`校验器: ${config.configNo}`}
            key={index.toString()}
          >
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
          </Panel>
        );
      })}
    </Collapse>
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
