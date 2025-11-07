import { Modal, Card, Row, Col, Spin } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useState, useEffect, useRef } from 'react'
import { getCategoryTemplateList } from '@/services/assistant'

export default function TemplateListModal({ templateListModalVisible, setTemplateListModalVisible }) {
  const [dataList, setDataList] = useState([])
  const [loading, setLoading] = useState(false)
  const [pageNo, setPageNo] = useState(1)
  const [totalResults, setTotalResults] = useState(0)
  const scrollRef = useRef(null)
  const pageSize = 5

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
      title="选择模板"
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
                height: '250px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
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
              <PlusOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <div style={{ fontSize: '16px', fontWeight: 500, color: '#333' }}>
                自定义分类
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
                  height: '250px'
                }}
                bodyStyle={{ padding: '16px' }}
                onClick={() => {
                  window.open(`/assistant/type/details?type=add&templateId=${item.id}`)
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  {item.categoryName}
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