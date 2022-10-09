import React, { useState }  from 'react'
import './index.ctc.css'
export const ActionContent = (props) => {
    return   <div>
    <p>支持取值：常量、属性、特征、函数以及对其进行四则运算。</p>
    <p>
      <div>写法格式</div>
      <div className='pl20'>基本格式：直接填写 常量(无需加引号)、$属性、**特征、##函数</div>
      <div className='pl20'>高级格式：开头输入"="，后面填写 常量(需加双引号)、$属性、**特征、</div>
      <div>##函数或者使用加减乘除对其运算，或者传值拼接。</div>
    </p>
    <p>
      <div>写法举例</div>
      <div className='pl20'>基本格式：赋值常量字符：test</div>
      <div className='pl20'>赋值函数结果：##calculate1(**mobile,$uid)</div>
      <div className='pl20'>高级格式：赋值常量字符：="test"</div>
    </p>
    <p>赋值函数结果：=##calculate2(**price*0.1,"Hotel"+$productName)</p>
  </div>
}
export const AssignmentContent = (props) => {
    return   <div>
    <p>支持取值：常量、属性、特征、函数、决策指标以及对其进行四则运算。</p>
    <p>
      <div>写法格式</div>
      <div className='pl20'>基本格式：直接填写 常量(无需加引号)、$属性、**特征、##函数、~~决策指标。</div>
      <div className='pl20'>高级格式：开头输入"="，后面填写 常量(需加双引号)、$属性、**特征、</div>
      <div>##函数、~~决策指标，或者使用加减乘除对其运算，或者传值拼接。</div>
    </p>
    <p>
      <div>写法举例</div>
      <div className='pl20'>基本格式：赋值常量字符：test</div>
      <div className='pl20'>赋值函数结果：##calculate1(**mobile,$uid)</div>
      <div className='pl20'>高级格式：赋值常量字符：="test"</div>
    </p>
    <p>赋值函数结果：=##calculate2(**price*0.1,"Hotel"+$productName)</p>
  </div>
}