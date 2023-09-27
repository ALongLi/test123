import React, { useState, useEffect,useRef,useMemo  } from 'react'
import { Button, Card, Layout, Menu,Timeline,Collapse,Spin,Tree } from 'antd'
import {
  PlusCircleTwoTone
} from '@ant-design/icons';
const { Sider,Content } = Layout;

import './index.scss'
import './index.ctc.css'
import { deepClone } from '@/utils'
import { queryTraceLog } from '@/services/event-query'
import Loading from '@ctrip/nfes-ui/lib/components/Loading'

export default function Index({  dataSource }) {
  // const { oldLink, dataSource, sync , roles} = props || {}
  const [loading , setLoading] = useState(true) // 页面loading
  const [logDetailDom , setLogDetailDom] = useState() // 日志dom结构
  const [traceLogTmLnNodes, setTraceLogTmLnNodes] = useState(null) // 日志数据
  const [leftTreeData,setLeftTreeData] = useState([]) //左侧树 数据
  const [expandKey, setExpandKey] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]); // 初始选择的菜单项，默认选中第一个
  const [pageEventId,setPageEventId] = useState(""); //存储当前页面事件详情的id
  const [btnSync,setBtnSync] = useState(true) // 按钮状态 同步 true 异步 false
  
  const targetElementRef = useRef(null);
  const marginElementRef = useRef(null);
  const { requestReceive  } = dataSource.riskFact || {} ;// 当前事件的接收时间

  // 加载一级树节点
  const renderTreeNode = (title) => {
    return <div className='titleCon'>
         <div 
            className="boldText"
          >{title?.logPrefix}</div>
         <div className='titleTimes' style={{background:getTimeBack(title?.logTime),color:getTimeColor(title?.logTime)}}>{title?.logTime}</div>
      </div>;
  };
  // 加载子级树节点
  const renderChildNode = (title) => {
    return <div className='titleCon'>
         <div
            className="titleText"
          >{title?.logPrefix}</div>
         <div className='titleTimes' style={{background:getTimeBack(title?.logTime),color:getTimeColor(title?.logTime)}}>{title?.logTime}</div>
      </div>;
  };
  
 // 进入当前tab 调用接口
  useEffect(() => {
    ; (async () => {
      const searchParams = new URL(location.href).searchParams
      const eventId = searchParams.get('eventId') || ''
      // 进入页面时 默认加载的是同步日志
      const {body : deepSnapshot } = await queryTraceLog({eventId,eventReceiveTime:requestReceive,isSync:true});
      setBtnSync(true);
      setPageEventId(eventId);
      setTraceLogTmLnNodes(deepSnapshot || {})
    })()
  }, [])
// loading
  useEffect(()=>{
      setTimeout(() => {
        setLoading(false)
      }, 1000);
  })
  // 页面数据和结构渲染
  useEffect(() => {
    requestIdleCallback(
      () => {
        const keyArr = [];
        // 左侧树节点 渲染
        const treeDataList = traceLogTmLnNodes?.map((item, index) => {
            keyArr.push(item.dataIndex + item.data.logPrefix)
            var Str = item.data.logPrefix
            var pos1 = Str.lastIndexOf('[')
            var pos2 = Str.lastIndexOf(']')
            var anChorStr = Str.substring(pos1+1,pos2)
           // const  charactersToRemove = /[\[\ \]]/g;
            var delayTime = new Date(item.data.committedAt).getTime() - new Date(item.data.createdAt).getTime() || 0
            return {
              title: renderTreeNode({logPrefix:item.data.logPrefix,logTime:delayTime+"ms",dataIndex:item.dataIndex+ item.data.logPrefix}),
              key: item.dataIndex+ item.data.logPrefix,
              contentId: item.dataIndex+ item.data.logPrefix,
              children:item.nodes ? renderChildTree(item.nodes,anChorStr,'sync') : null,
        
            }
        })
         //右侧 内容区域渲染
        const dom = traceLogTmLnNodes?.map((item, index) => {
            var Str = item.data.logPrefix
            var pos1 = Str.lastIndexOf('[')
            var pos2 = Str.lastIndexOf(']')
            var anChorStr = Str.substring(pos1+1,pos2)
            var delayTime = new Date(item.data.committedAt).getTime() - new Date(item.data.createdAt).getTime()
            return <Timeline.Item 
                key={item.dataIndex+ item.data.logPrefix} 
                id={item.dataIndex+ item.data.logPrefix}
              // id={anChorStr}
                className='timeLineCon'
                // ref={contentRefs[item.dataIndex+ item.data.logPrefix]}
              >
              <div className='timeTop'>
                <span className='logPre'>{item.data.logPrefix}</span>
                <span  className='logPre'>{'['+item.data.ip+']'}</span>
                <span className='delayTime' style={{background:getTimeBack(delayTime),color:getTimeColor(delayTime)}}>{"耗时："+delayTime+"ms"}</span>
                <span  className='logPre'>{item.data.createdAt+' - '+item.data.committedAt}</span>
              </div>
              {/* debug记录 */}
              {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData , item.data.logPrefix)}
              {/* 子日志详情 */}
              {item.nodes && renderTimeLine(item.nodes,anChorStr,'sync')}
            </Timeline.Item>
        })
        setLogDetailDom(<Timeline>{dom}</Timeline>)
        setLeftTreeData(treeDataList)
        setExpandKey(keyArr)
       
      }
    )
  }, [traceLogTmLnNodes])

  // 子日志详情
  const renderTimeLine = (nodes , domain , execEngine) => {
    const dom = nodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var delayTime = (new Date(item.data.committedAt).getTime() - new Date(item.data.createdAt).getTime()) || 0
      if(pos1 > 1 && Str[pos1-1] == '[') { // 决策子流中存在节点描述为‘[200,300)’ 这种情况会导致原来的超链接方式失效
        pos1 = pos1 - 1
      }
      var anChorStr = Str.substring(pos1+1,pos2)
      if (Str.match('风险域')) {
        domain = anChorStr
      }
      if (index == 0) {
        return <Timeline.Item 
          key={item.dataIndex + item.data.logPrefix} 
         // id={anChorStr+domain+execEngine} 
         id={item.dataIndex+ item.data.logPrefix}
          className='timeLineChild'
        style={{ marginTop:'10px'}}
        >
          <div className='timeChild'>
                 <span className='logPre'>{item.data.logPrefix}</span>
                <span  className='logPre'>{'['+item.data.ip+']'}</span>
                <span className='delayTime' style={{background:getTimeBack(delayTime),color:getTimeColor(delayTime)}}>{"耗时："+delayTime+"ms"}</span>
                <span  className='logPre'>{item.data.createdAt+' - '+item.data.committedAt}</span>
            </div>
          {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData , item.data.logPrefix)}
          {item.nodes && renderTimeLine(item.nodes , domain , execEngine)}
        </Timeline.Item>
      }
      else {
        return <Timeline.Item key={item.dataIndex + item.data.logPrefix} 
                  // id={anChorStr+domain+execEngine} 
                  id={item.dataIndex+ item.data.logPrefix}
                  className='timeLineChild'>
              <div className='timeChild'>
                  <span className='logPre'>{item.data.logPrefix}</span>
                  <span  className='logPre'>{'['+item.data.ip+']'}</span>
                  <span className='delayTime'style={{background:getTimeBack(delayTime),color:getTimeColor(delayTime)}}>{"耗时："+delayTime+"ms"}</span>
                  <span  className='logPre'>{item.data.createdAt+' - '+item.data.committedAt}</span>
                 
            </div>
          {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData , item.data.logPrefix)}
          {item.nodes && renderTimeLine(item.nodes , domain , execEngine)}
      </Timeline.Item>
      }
    })
    return <div>{dom}</div>
  }
  // 导航树子节点设置
  const renderChildTree= (nodes , domain , execEngine) => {
    const treeChildNode = nodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var delayTime = (new Date(item.data.committedAt).getTime() - new Date(item.data.createdAt).getTime()) || 0
      // const  charactersToRemove = /[\[\ \]]/g;
      if(pos1 > 1 && Str[pos1-1] == '[') { // 决策子流中存在节点描述为‘[200,300)’ 这种情况会导致原来的超链接方式失效
        pos1 = pos1 - 1
      }
      var anChorStr = Str.substring(pos1+1,pos2)
      if (Str.match('风险域')) {
        domain = anChorStr
      }
      return {
        title: renderChildNode({logPrefix:item.data.logPrefix,logTime:delayTime+"ms",dataIndex:item.dataIndex+ item.data.logPrefix}),
        key: item.dataIndex+ item.data.logPrefix,
        contentId: item.dataIndex+ item.data.logPrefix,
        children:item.nodes ? renderChildTree(item.nodes,anChorStr,'sync') : null,
  
      }
    })
    return treeChildNode
  }
  //节点颜色设置
  const getPanelColor = (item) => {
    if(item.match("选择器")) {
      return '#108ee9'
    }
    else if (item.match("识别树")) {
      return '#935BE7'
    }
    else if (item.match("决策树")) {
      return '#08979C'
    }
    else if (item.match("规则集节点")) {
      return '#FA5C14'
    }
    else if (item.match("路由节点")) {
      return '#46D024'
    }
    else  {
      return 'black'
    }
  }
  // 耗时的背景色设置
  const getTimeBack = (itemVal) => {
    const item = parseFloat(itemVal)
    if(item < 100) {
      return '#369090'
    }
    else if (item > 300) {
      return '#FA5C14'
    }
    else  {
      return '#f6ff00'
    }
  }
   // 耗时的背景色设置
   const getTimeColor = (itemVal) => {
    const item = parseFloat(itemVal)
    if(item < 100) {
       return '#fff'
    }
    else if (item > 300) {
      return '#fff'
    }
    else  {
      return '#000'
    }
  }
  
  // DEBUG 数据展示
  const renderTraceLoggerDataList = (items , logPrefix) => {
    const dom = items.map((item,index) => {
      return <div key={index+logPrefix} style={{wordBreak:'break-all'}}>{item}</div>
    })
    return <div className='traceLoggerBorder'>{dom}</div>
  }
  // 树节点点击锚点
  const onSelect = (selectedKeys, info) => {
    setSelectedKeys(selectedKeys); // 更新选中的菜单项
    const selectedKey = selectedKeys[0];
    if (selectedKey) {
      // 使用 scrollIntoView 方法滚动到目标元素
      document.getElementById(selectedKey).scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 点击同步日志按钮
  const  getSyncLog = async () => {
    const {body : deepSnapshot } = await queryTraceLog({eventId:pageEventId,eventReceiveTime:requestReceive,isSync:true})
    setBtnSync(true);
    setTraceLogTmLnNodes(deepSnapshot || {})
  };

  // 点击异步步日志按钮
  const  getAsyncLog = async () => {
    const {body : deepSnapshot } = await queryTraceLog({eventId:pageEventId,eventReceiveTime:requestReceive,isSync:false})
    setBtnSync(false);
    setTraceLogTmLnNodes(deepSnapshot || {})
  }
  // 处理节点展开事件
  const handleExpand = async (expandedKeys, { expanded, node }) => {
    if (expanded) {
      const treeNode = node;
      if (!treeNode.props.children) {
        // 加载数据
        setExpandKey([...expandedKeys, treeNode.props.eventKey]);
      
      }
    } else {
      // 如果节点收起，更新展开的节点
      setExpandKey(expandedKeys.filter((key) => key !== node.props.eventKey));
    }
  };

//   // 使用 useMemo 计算宽度值，并将宽度值设置为 margin
  useEffect(() => {
    const targetElement = targetElementRef.current;
    const marginElement = marginElementRef.current;

    if (targetElement && marginElement) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === targetElement) {
            const targetWidth = entry.contentRect.width;
            marginElement.style.marginLeft = `${targetWidth+20}px`;
          }
        }
      });

      // 开始监听目标元素的大小变化
      resizeObserver.observe(targetElement);

      // 返回一个清除函数，在组件卸载时停止监听
      return () => {
        resizeObserver.unobserve(targetElement);
        resizeObserver.disconnect();
      };
    }
  }, []);

  return (
      <div className="runlog-detail" >
        <div className='btnCon'>
          <Button 
            onClick={getSyncLog}
            className={btnSync?'checked' : "noChecked"}
          >
            同步日志</Button>
          <Button 
              onClick={getAsyncLog} 
              className={!btnSync?'checked' : "noChecked"}
              style={{marginLeft:'10px',marginRight:'20px'}}>
            异步日志</Button>
        </div>
        <div className='detailCon'>
            <div className='leftSider'  ref={targetElementRef}>
              <div className='leftTreeCon'>
                  <div className='headCon'>
                      快捷导航
                  </div>
                  <div className='treeBox'>
                      <Tree
                        showIcon={false}
                      // defaultExpandAll={expandAll} // 异步加载数据的情况下defalut都不生效
                        expandedKeys={expandKey}
                        treeData={leftTreeData}
                        selectedKeys={selectedKeys}
                        onSelect={onSelect}
                        onExpand={handleExpand}
                      />
                  </div>
                 
              </div>    
            </div>
            {/* 右侧内容区 */}
            <div className='rightCon'   ref={marginElementRef}>
              <div className='headCon'>
                  跟踪日志
              </div>
              <Content
                className="site-layout-background"
                style={{
                  padding: 24,
                  margin: 0,
                  minHeight: 280,
                }}
              >
                {logDetailDom}
              </Content>
            </div>
        </div>
      </div>
  )
}
