import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Button, Timeline, Tree } from 'antd'
import { LeftCircleOutlined, LeftOutlined, DownOutlined, RightCircleOutlined } from '@ant-design/icons'
import './index.scss'
import { useAsyncEffect, useSetState } from 'ahooks';
import { isCanOption } from '@/utils/member'

export default function logDetail(props) {
  const { dataSource, roles, logDetail = [],collapseLimit } = props || {}
  const [loading, setLoading] = useState(true) // 页面loading
  const [leftTreeData, setLeftTreeData] = useState([]) //左侧树 数据
  const [expandKey, setExpandKey] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]); // 初始选择的菜单项，默认选中第一个
  const [allLayerToOneLayerMap, setAllLayerToOneLayerMap] = useState({}) //所有层级元素平铺一层，记录每个元素的父元素 {'10接入请求':{parentKey:'1正式引擎'}}
  const [expandedKeys, setExpandedKeys] = useState([])
  const targetElementRef = useRef(null);
  const marginElementRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const calculateDelayTime = (createdAt, committedAt) => {
    return (new Date(committedAt).getTime() - new Date(createdAt).getTime()) || 0;
  };
  const { TreeNode } = Tree;
  const calculateAnChorStr = (logPrefix) => {
    const pos1 = logPrefix.lastIndexOf('[');
    const pos2 = logPrefix.lastIndexOf(']');
    return logPrefix.substring(pos1 + 1, pos2);
  };
  const generateTreeData = (traceLogTmLnNodes) => {
    let newOneLayerMap = {}
    const treeDataList = traceLogTmLnNodes?.map((item, index) => {
      const Str = item.data.logPrefix;
      const anChorStr = calculateAnChorStr(Str);
      const delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt);
      const currentKey = item.dataIndex + item.data.logPrefix
      // 第一层，无父元素
      newOneLayerMap[currentKey] = {
        parentKey: null,
        expanded: true, //初始最外层默认展开
      }
      return {
        title: renderTreeNode({ logPrefix: item.data.logPrefix, logTime: delayTime + "ms", dataIndex: item.dataIndex + item.data.logPrefix }),
        key: currentKey,
        contentId: item.dataIndex + item.data.logPrefix,
        children: item.nodes ? renderChildTree(item.nodes, anChorStr, 'sync', newOneLayerMap, currentKey) : null,
      };
    });
    setAllLayerToOneLayerMap(newOneLayerMap)
    return treeDataList
  };

  /**
   * 检测字符串大小
   */
  const checkSize = (inputText) => {
    const bytes = getStringSizeInBytes(inputText);
    const maxBytes = collapseLimit*1024*1024; // 0.03MB=0.03*1024*1024
    return bytes < maxBytes
  };

  const getStringSizeInBytes = (str) => {
    // 使用 TextEncoder API 直接获取 UTF-8 字节长度（现代浏览器支持）
    if (window.TextEncoder) {
      return new TextEncoder().encode(str).length;
    }
    
    // 兼容旧浏览器的计算方式
    let bytes = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code <= 0x7f) {
        bytes += 1;
      } else if (code <= 0x7ff) {
        bytes += 2;
      } else if (code <= 0xffff) {
        bytes += 3;
      } else {
        bytes += 4;
      }
    }
    return bytes;
  }

  const LogDetailItem = React.memo(({ item }) => {
    const currentKey = item.dataIndex + item.data.logPrefix
    let isExpanded = currentKey in allLayerToOneLayerMap ? //为啥加这个判断--因为左侧的导航栏中对：推送流量统计、补齐特征、补齐属性特殊处理，这三种不设置不设置children
      allLayerToOneLayerMap[currentKey].expanded : true

    const renderedItems = () => {
      const delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt);
      const anChorStr = calculateAnChorStr(item.data.logPrefix);
      const [isContentExpand, setIsContentExpand] = useState(checkSize(item.data.traceLoggerData.join(',')))

      return (
        <div
          key={currentKey}
          id={currentKey}
          className='timeLineCon'
        >
          <div
            className='timeTop'
            onClick={() => {
              let newOneLayerMap = { ...allLayerToOneLayerMap }
              newOneLayerMap[currentKey] = { ...newOneLayerMap[currentKey], expanded: !isExpanded }
              setAllLayerToOneLayerMap(newOneLayerMap)
              // 控制左边tree的展开项 --如果当前tree是折叠的，递归向上，将父也展开，否则看不见高亮的这项
              if (isCollapsed == false) { //左侧树展开时，才会联动左侧高亮
                const parentKey = newOneLayerMap[currentKey].parentKey
                const upDealExpand = (targetKey, newExpandedKeys, newOneLayerMap) => {
                  newExpandedKeys = [...newExpandedKeys, targetKey]
                  let parentKey = newOneLayerMap[targetKey]?.parentKey || null
                  if (parentKey) {
                    newExpandedKeys = upDealExpand(parentKey, newExpandedKeys, newOneLayerMap)
                  }
                  return newExpandedKeys

                }

                if (parentKey) {
                  const newExpandedKeys = upDealExpand(parentKey, expandedKeys, newOneLayerMap)
                  setExpandedKeys(newExpandedKeys)
                }
                // 设置tree选中高亮项
                setSelectedKeys([currentKey])

              }
            }}>
            <span className='logPre'>{item.data.logPrefix}</span>
            <span className='logPre'>{'[' + item.data.ip + ']'}</span>
            <span className='delayTime' style={{ background: getTimeBack(delayTime), color: getTimeColor(delayTime) }}>{"耗时：" + delayTime + "ms"}</span>
            <span className='logPre'>{item.data.createdAt + ' - ' + item.data.committedAt}</span>
            <div
              className='contentCollapse'
              onClick={(e) => {
                setIsContentExpand(!isContentExpand)
                e.stopPropagation();
              }}>{isContentExpand ? '[收缩]' : '[展开]'}</div>

            <span>{isExpanded ? <DownOutlined className='collapseIcon' /> : <LeftOutlined className='collapseIcon' />}</span>
          </div>
          {isExpanded && <div className='logDetail'>
            <div className='detailContent'>
              {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix, isContentExpand)}
              {item.nodes && <LogDetailList nodes={item.nodes} domain={anChorStr} />}
            </div>
          </div>}
        </div>
      );
    }


    return (<div>{renderedItems()}</div>)
  });

  const LogDetailList = ({ nodes, domain }) => {
    return nodes.map((item, index) => <LogDetailItem item={item} key={index} />);
  };
  const getClassName = (key) => {
    return key === selectedKeys ? 'my-tree-node-selected' : 'titleCon'; // 根据状态返回类名  
  };
  //  加载一级树节点
  const renderTreeNode = (title) => {
    return <div className='titleCon' >
      <div
        className="boldText"
      >{title?.logPrefix}</div>
      <div className='titleTimes' style={{ background: getTimeBack(title?.logTime), color: getTimeColor(title?.logTime) }}>{title?.logTime}</div>
    </div>;
  };
  // 加载子级树节点
  const renderChildNode = (title) => {
    return <div className='titleCon'>
      <div
        className="titleText"
      >{title?.logPrefix}</div>
      <div className='titleTimes' style={{ background: getTimeBack(title?.logTime), color: getTimeColor(title?.logTime) }}>{title?.logTime}</div>
    </div>;
  };
  // 导航树子节点设置
  const renderChildTree = (nodes, domain, execEngine, newOneLayerMap, parentKey) => {
    const treeChildNode = nodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt)
      let currentKey = item.dataIndex + item.data.logPrefix
      // 记录每层元素的状态
      newOneLayerMap[currentKey] = {
        parentKey,
        expanded: true,
      }
      let childrenData = []
      if (pos1 > 1 && Str[pos1 - 1] == '[') { // 决策子流中存在节点描述为‘[200,300)’ 这种情况会导致原来的超链接方式失效
        pos1 = pos1 - 1
      }
      var anChorStr = Str.substring(pos1 + 1, pos2)
      if (Str.match('风险域')) {
        domain = anChorStr
      }
      if (Str.match('补齐特征') || Str.match('补齐属性') || Str.match('推送流量统计')) {
        childrenData = []
      } else {
        childrenData = item.nodes ? renderChildTree(item.nodes, anChorStr, 'sync', newOneLayerMap, currentKey) : null
      }
      return {
        title: renderChildNode({ logPrefix: item.data.logPrefix, logTime: delayTime + "ms", dataIndex: item.dataIndex + item.data.logPrefix }),
        key: item.dataIndex + item.data.logPrefix,
        contentId: currentKey,
        children: childrenData,

      }
    })
    return treeChildNode
  }
  // 耗时的背景色设置
  const getTimeBack = (itemVal) => {
    const item = parseFloat(itemVal)
    if (item < 100) {
      return '#369090'
    }
    else if (item > 300) {
      return '#FA5C14'
    }
    else {
      return '#f6ff00'
    }
  }
  // 耗时的字体颜色设置
  const getTimeColor = (itemVal) => {
    const item = parseFloat(itemVal)
    if (item < 100) {
      return '#fff'
    }
    else if (item > 300) {
      return '#fff'
    }
    else {
      return '#000'
    }
  }
  // DEBUG 数据展示
  const renderTraceLoggerDataList = (items, logPrefix, isshow) => {
    const dom = items.map((item, index) => {
      return <div key={index + logPrefix} style={{ wordBreak: 'break-all', padding: '0px 4px' }}>{item}</div>
    })

    // const isshow=isCanOption(roles, ['risk_event_feature:view'])
    return <div className='traceLoggerBorder' style={{ display: isshow ? 'block' : null }}>{dom}</div>
  }
  // 树节点点击锚点
  const onSelect = (selectedKeys, { node }) => {
    const selectedKey = node.key
    setSelectedKeys([selectedKey])
    //向上递归展开父节点
    const upDealExpand = (targetKey, newOneLayerMap) => {
      newOneLayerMap[targetKey] = {
        ...newOneLayerMap[targetKey],
        expanded: true
      }
      let parentKey = newOneLayerMap[targetKey]?.parentKey || null
      if (parentKey) {
        upDealExpand(parentKey, newOneLayerMap)
      }
    }

    if (document.getElementById(selectedKey) == null) {
      console.log(allLayerToOneLayerMap)
      let newOneLayerMap = { ...allLayerToOneLayerMap }
      upDealExpand(selectedKey, newOneLayerMap)
      setAllLayerToOneLayerMap(newOneLayerMap)

      requestAnimationFrame(() => {// 使用 requestAnimationFrame 确保 DOM 更新完成
        const element = document.getElementById(selectedKey);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      })
    } else {
      document.getElementById(selectedKey)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  const expandToNode = (treeData, targetKey) => {

    const keys = [];
    const findExpandedKeys = (data, key) => {
      for (const node of data) {
        keys.push(node.key);
        if (node.key === key) {
          setExpandKey(keys);
          return;
        }
        if (node.children) {
          findExpandedKeys(node.children, key);
        }
      }
    };

    findExpandedKeys(treeData, targetKey);
  };
  // 日志详情页 属性点击时  反向查找树节点的
  const logDetailClick = (id, event) => {

    setSelectedKeys([id])
    expandToNode(leftTreeData, id);

  };



  const treeData = useMemo(() => {
    const generatedTreeData = generateTreeData(logDetail)
    setExpandedKeys(generatedTreeData?.map(item => item.key)) //初始只有第一层是展开的，
    // 遍历生成的树形数据，确保所有一级节点都有 children 属性  
    function ensureChildren(nodes) {
      return nodes.map(node => {
        // 对于没有 children 的节点，为其分配一个空数组  
        if (!node.children) {
          node.children = [];
        }
        // 如果节点有子节点，递归地确保这些子节点也有 children 属性  
        if (node.children) {
          node.children = ensureChildren(node.children);
        }
        return node;
      });
    }

    // 对顶级节点调用 ensureChildren 函数  
    return ensureChildren(generatedTreeData);
  }, []); // 依赖项数组只包含logDetail，确保只在logDetail变化时重新计算 （可能有白屏问题。待优化）

  useEffect(() => {

    const targetElement = targetElementRef.current;
    const marginElement = marginElementRef.current;
    if (!targetElement || !marginElement) {
      return; // 如果引用无效，则不执行任何操作  
    }
    if (targetElement && marginElement) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === targetElement) {
            const targetWidth = entry.contentRect.width;
            marginElement.style.marginLeft = `${targetWidth + 20}px`;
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
  }, [targetElementRef, marginElementRef]);

  const leftSiderStyle = {
    width: isCollapsed ? '30px' : 'auto',
    transition: 'width 0.3s ease', // 添加过渡效果  
  };
  const rightConStyle = {
    marginLeft: isCollapsed ? '30px' : 'auto', // 与 leftSider 的宽度相匹配  
    transition: 'margin-left 0.3s ease', // 添加过渡效果  
  };
  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };
  // 渲染树的子节点
  const renderTreeNodes = (data) =>
    data.map((item) => {
      if (item.children) {
        return (
          <TreeNode title={item.title} key={item.key}>
            {renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
      return <TreeNode {...item} />;
    });
  return (
    <div className="runlog-detail" >
      <div className='detailCon'>
        <div className='leftSider' style={leftSiderStyle} ref={targetElementRef}>
          <div className='leftTreeCon'>
            <div className='headCon'>
              {!isCollapsed && (<div>快捷导航</div>)}
              <div onClick={handleCollapse}>{isCollapsed ? (<RightCircleOutlined title='展开' />) : (<LeftCircleOutlined title='收起' />)}</div>
            </div>

            {!isCollapsed && (
              <div className='treeBox'>
                <Tree
                  // defaultExpandedKeys={treeData.map(item => item.key)} //逻辑:初始只有最外层是展开
                  onSelect={onSelect}
                  expandedKeys={expandedKeys}
                  selectedKeys={selectedKeys}
                  onExpand={(expandedKeys) => {
                    setExpandedKeys(expandedKeys)
                  }}
                >
                  {renderTreeNodes(treeData)}
                </Tree>
              </div>
            )}
          </div>
        </div>
        {/* 右侧内容区 */}
        <div className='rightCon' style={rightConStyle} ref={marginElementRef}>
          <div className='headCon'>
            跟踪日志
          </div>
          <div
            className="site-layout-background"
            style={{
              padding: 0,
              margin: 0,
              minHeight: 280,
            }}
          >
            <div>
              {logDetail?.map((item, index) => <LogDetailItem item={item} key={index} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
