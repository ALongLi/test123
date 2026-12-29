import { CopyOutlined, ExportOutlined } from '@ant-design/icons'
import { Button, Tag, message } from 'antd'
import copy from 'copy-to-clipboard'
import { parseFeishuLink } from '@/utils/feishuLink'

/**
 * 上线申请报告 · 飞书文档链接卡片
 * 展示文档类型、完整链接，提供打开/复制入口
 */
export default function FeishuReportLink({ url, showApproveTip = false }) {
  const parsed = parseFeishuLink(url)

  const handleCopy = () => {
    if (copy(url)) {
      message.success('链接已复制')
    } else {
      message.warning('复制失败，请手动复制链接')
    }
  }

  return (
    <div
      style={{
        border: '1px solid #e8e8e8',
        borderRadius: 8,
        padding: '12px 14px',
        maxWidth: 720,
        marginTop: 8,
        background: '#fff',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <Tag color="blue">{parsed.valid ? parsed.kind : '飞书文档'}</Tag>
        {showApproveTip && (
          <span style={{ color: '#8c8c8c', fontSize: 12 }}>
            提交后不可修改，如需更新报告请联系提交人撤回重提
          </span>
        )}
      </div>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        style={{ wordBreak: 'break-all', fontSize: 13 }}>
        {url}
      </a>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 10,
        }}>
        {showApproveTip && (
          <span style={{ color: '#8c8c8c', fontSize: 12, flex: 1 }}>
            文档打不开时，请驳回并说明原因，或直接联系提交人。
          </span>
        )}
        <span style={{ flex: showApproveTip ? 0 : 1 }} />
        <Button size="small" icon={<ExportOutlined />} href={url} target="_blank">
          打开链接
        </Button>
        <Button size="small" icon={<CopyOutlined />} onClick={handleCopy}>
          复制链接
        </Button>
      </div>
    </div>
  )
}
