// 异步日志详情

import React, { useState, useEffect  } from 'react'

import { deepClone } from '@/utils'
import { queryTraceLog } from '@/services/event-query'
import  LogDetail from './detailCon/index'
import { Spin } from 'antd'; // 引入Ant Design的Spin组件  
export default function Index({  dataSource,roles }) {
  const [logDetailDom , setLogDetailDom] = useState() // 日志dom结构
  const [leftTreeData,setLeftTreeData] = useState([]) //左侧树 数据
  const [expandKey, setExpandKey] = useState([]);
  const [loading, setLoading] = useState(true); // 页面loading状态  
  const { requestReceive  } = dataSource.riskFact || {} ;// 当前事件的接收时间
  const searchParams = new URL(location.href).searchParams
  const eventId = searchParams.get('eventId') || ''

 // 进入当前tab 调用接口
  useEffect(() => {
        // 设置初始状态为加载中  
        setLoading(true);  
    ; (async () => {
  
      try {  
        const { body: asyncLog } = await queryTraceLog({  
          eventId,  
          eventReceiveTime: requestReceive,  
          isSync: false,  
        });  
  
        // 请求成功后，设置logDetailDom和结束加载状态  
        setLogDetailDom(asyncLog)
        setLoading(false);  
      } catch (error) {  
        // 请求失败时，可以处理错误或保持loading状态，根据具体需求来定  
        console.error('请求失败:', error);  
        setLoading(false); // 或者你可以选择保持loading状态，提示用户出错  
      }  
    })()
  }, [])

  return (
    
    <div>  
        {loading ? (  
          <Spin tip="Loading...">  
             {'日志数据加载中，请稍等...'}
          </Spin>  
        ) : (  
          <LogDetail  
            dataSource={dataSource}  
            roles={roles}  
            logDetail={logDetailDom}  
          />  
        )}  
    </div>  
  
  )
}
