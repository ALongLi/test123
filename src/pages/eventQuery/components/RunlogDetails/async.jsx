// 异步日志详情

import React, { useState, useEffect  } from 'react'

import { deepClone } from '@/utils'
import { queryTraceLog } from '@/services/event-query'
import  LogDetail from './detailCon/index'
import { Spin } from 'antd'; // 
export default function Index({  dataSource,roles ,collapseLimit}) {
  const [logDetailDom , setLogDetailDom] = useState() // 日志dom结构
  const [leftTreeData,setLeftTreeData] = useState([]) //左侧树 数据
  const [expandKey, setExpandKey] = useState([]);
  const [loading, setLoading] = useState(true); // 页面loading状态  
  const { requestReceive  } = dataSource.riskFact || {} ;// 当前事件的接收时间
  const searchParams = new URL(location.href).searchParams
  const eventId = searchParams.get('eventId') || ''
  useEffect(() => {
        setLoading(true);  
    ; (async () => {
  
      try {  
        const { body: asyncLog } = await queryTraceLog({  
          eventId,  
          eventReceiveTime: requestReceive,  
          isSync: false,  
        });
        setLogDetailDom(asyncLog)
        setLoading(false);  
      } catch (error) {  
        console.error('请求失败:', error);  
        setLoading(false);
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
            collapseLimit={collapseLimit} 
          />  
        )}  
    </div>  
  
  )
}
