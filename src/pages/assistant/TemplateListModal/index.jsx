import { Modal, Card, Row, Col, Spin } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useState, useEffect, useRef } from 'react'
import { getCategoryTemplateList } from '@/services/assistant'

export default function TemplateListModal({ valueEnum, templateListModalVisible, setTemplateListModalVisible }) {
  const [dataList, setDataList] = useState([])
  const [loading, setLoading] = useState(false)
  const [pageNo, setPageNo] = useState(1)
  const [totalResults, setTotalResults] = useState(0)
  const scrollRef = useRef(null)
  const pageSize = 5

  // 统一使用蓝色主题
  const primaryColor = '#1890ff'

  // 获取模板列表
  const fetchTemplateList = async (page) => {
    setLoading(true)
    try {
      const { code, body } = await getCategoryTemplateList({
        pageNo: page,
        pageSize: pageSize
      })
      if (code === '0') {
        const { rows = [], totalResults: total = 0 } = body || {}
        if (page === 1) {
          setDataList(rows)
        } else {
          setDataList(prev => [...prev, ...rows])
        }
        setTotalResults(total)
      }
    } catch (error) {
      console.error('获取模板列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 监听Modal打开,初始化数据
  useEffect(() => {
    if (templateListModalVisible) {
      setPageNo(1)
      setDataList([])
      setTotalResults(0)
      fetchTemplateList(1)
    }
  }, [templateListModalVisible])

  // 监听滚动事件
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target
    // 判断是否滚动到底部(留50px的缓冲区)
    if (scrollHeight - scrollTop - clientHeight < 50) {
      // 检查是否还有更多数据
      if (!loading && dataList.length < totalResults) {
        const nextPage = pageNo + 1
        setPageNo(nextPage)
        fetchTemplateList(nextPage)
      }
    }
  }

  return (
    <Modal
      title="添加分类"
      width={800}
      open={templateListModalVisible}
      onCancel={() => setTemplateListModalVisible(false)}
      footer={null}
    >
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          maxHeight: '500px',
          overflowY: 'auto',
          padding: '16px 8px'
        }}
      >
        <Row gutter={[16, 16]}>
          {/* 固定的自定义分类Card */}
          <Col span={12}>
            <Card
              hoverable
              style={{
                cursor: 'pointer',
                height: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg,rgba(102, 126, 234, 0.34) 0%,rgb(135, 173, 221) 100%)',
                border: 'none',
                transition: 'all 0.3s ease'
              }}
              bodyStyle={{
                padding: '16px',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onClick={() => {
                window.open(`/assistant/type/details?type=add`)
              }}
            >
              <div 
                style={{ 
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <PlusOutlined style={{ fontSize: '36px', color: '#fff' }} />
              </div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff' }}>
                自定义分类
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', marginTop: '8px' }}>
                创建新的分类模板
              </div>
            </Card>
          </Col>

          {/* 动态加载的模板列表 */}
          {dataList.map((item, index) => (
            <Col span={12} key={item.id || index}>
              <Card
                hoverable
                style={{
                  cursor: 'pointer',
                  height: '200px',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                bodyStyle={{ 
                  padding: '20px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}
                onClick={() => {
                  window.open(`/assistant/type/details?type=add&templateId=${item.id}`)
                }}
              >
                {/* 背景装饰 */}
                <div 
                  style={{ 
                    position: 'absolute',
                    top: '-20px',
                    right: '-20px',
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: primaryColor,
                    opacity: 0.08
                  }}
                />
                
                {/* 分类名称 - 带颜色块 */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div 
                    style={{ 
                      width: '4px',
                      height: '18px',
                      backgroundColor: primaryColor,
                      marginRight: '10px',
                      borderRadius: '2px'
                    }}
                  />
                  <div 
                    style={{ 
                      fontSize: '16px', 
                      fontWeight: 600,
                      color: '#262626',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {item.categoryName}
                  </div>
                </div>
                
                {/* 描述信息 */}
                <div 
                  style={{ 
                    fontSize: '13px',
                    color: '#8c8c8c',
                    lineHeight: '1.6',
                    flex: 1,
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    marginBottom: '12px'
                  }}
                >
                  {item.description || '暂无描述'}
                </div>
                
                {/* 底部标签 */}
                <div 
                  style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    marginTop: 'auto'
                  }}
                >
                  <span 
                    style={{ 
                      fontSize: '12px',
                      color: primaryColor,
                      backgroundColor: `${primaryColor}15`,
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontWeight: 500
                    }}
                  >
                    {valueEnum.workflowPlatform?.[item?.workflowPlatform]?.text || item?.workflowPlatform || '未知平台'}
                  </span>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {loading && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin />
          </div>
        )}

        {!loading && dataList.length >= totalResults && totalResults > 0 && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
            已加载全部数据
          </div>
        )}

        {!loading && dataList.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            暂无数据
          </div>
        )}
      </div>
    </Modal>
  )
}