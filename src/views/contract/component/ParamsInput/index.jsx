import React, { useEffect, useState } from 'react';
import { Input, Row } from 'antd';

const ParmasInput = ({ params, value = [], onChange }) => {
  const paramsLength = params.length
  // 根据params初始化数组长度
  const [inputValues, setInputValues] = useState(() => {
    const initial = Array.isArray(value) ? [...value] : [];
    return padArray(initial, paramsLength);
  });

  console.log("🚀 ~ const[inputValues,setInputValues]=useState ~ inputValues:", inputValues)
  // 处理参数变化
  useEffect(() => {
    setInputValues(prev => {
      const newArray = padArray(prev, paramsLength);
      onChange?.(newArray.slice(0, paramsLength));
      return newArray;
    });
  }, [params]);

  // 处理父组件value变化
  useEffect(() => {
    setInputValues(padArray(value, paramsLength));
  }, [value]);

  // 输入变化处理
  const handleChange = (val, index) => {
    const newValues = [...inputValues];
    newValues[index] = val !== null ? val : undefined;
    setInputValues(newValues);
    onChange?.(newValues.slice(0, paramsLength));
  };

  return (
    <Row>
      {Array.from({ length: paramsLength }).map((_, index) => {
        return (
          <Input
            key={index}
            style={{ width: `${100 / paramsLength}%`, minWidth: '100px' }}
            value={inputValues[index] ?? null} // 处理undefined显示问题
            onChange={(e) => handleChange(e.target.value, index)} // 提取输入值
            placeholder={params[index]?.desc || ''}
          />
        )
      })}
    </Row>
  );
};

// 数组长度补齐工具函数
const padArray = (arr, targetLength, fillValue = '') => {
  return [
    ...arr.slice(0, targetLength),
    ...Array(Math.max(targetLength - arr.length, 0)).fill(fillValue)
  ];
};

export default ParmasInput;