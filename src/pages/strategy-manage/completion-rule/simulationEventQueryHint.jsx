import { Typography } from 'antd'
import { useAsyncEffect } from 'ahooks'
import { useState } from 'react'
import { getQConfig } from '@/services/common'

/**
 * QConfig 文件名：completionRule.json（与部署侧约定一致）
 * 字段：simulationEventQueryExpireDays —— 数字，事件查询中仿真补齐数据可查天数
 */
export function useSimulationEventQueryExpireDaysFromQConfig() {
  const [days, setDays] = useState(undefined)
  useAsyncEffect(async () => {
    try {
      const res = await getQConfig('completionRule')
      const ok = String(res?.code) === '0' || res?.code === 0
      if (ok && res?.data != null) {
        const n = Number(res.data.simulationEventQueryExpireDays)
        if (Number.isFinite(n) && n > 0) {
          setDays(n)
        }
      }
    } catch {
      /* ignore */
    }
  }, [])
  return days
}

export function SimulationEventQueryExpireTip({ days, marginTop = 8 }) {
  const n =
    days != null && Number.isFinite(Number(days)) && Number(days) > 0 ? Number(days) : '—'
  return (
    <Typography.Text style={{ display: 'block', marginTop, color: '#ff4d4f' }}>
      注：仿真补齐数据在事件查询板块的查询有效期为 {n} 天，过期后请至离线表进行数据获取。
    </Typography.Text>
  )
}
