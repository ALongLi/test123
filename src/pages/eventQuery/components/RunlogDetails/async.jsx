// 异步日志详情

import React, { useState, useEffect  } from 'react'

import { deepClone } from '@/utils'
import { queryTraceLog } from '@/services/event-query'
import  LogDetail from './detailCon/index'
import { Spin } from 'antd'; // 
import * as clogging from '@/utils/clogging'
export default function Index({ attributeAndFeature, requestReceive, roles, collapseLimit, fullShow, logShow, changeLogShow }) {
  const [logDetailDom , setLogDetailDom] = useState() // 日志dom结构
  const [leftTreeData,setLeftTreeData] = useState([]) //左侧树 数据
  const [expandKey, setExpandKey] = useState([]);
  const [loading, setLoading] = useState(true); // 页面loading状态  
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
        clogging.custom({
          type: "error",
          title: "异步日志请求失败",
          message: error.message
        })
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
          roles={roles}
          logDetail={logDetailDom}
          collapseLimit={collapseLimit}
          attributeAndFeature={attributeAndFeature}
          fullShow={fullShow}
          logShow={logShow}
          changeLogShow={changeLogShow}
        />
      )}
    </div>

  )
}
