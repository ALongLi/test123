import React from 'react'

import NodeType from './NodeType'
import { platformEnum, platform } from '@/utils'
import { Segmented } from 'antd'

const segmentedOpt = [
  { label: '全部', value: 'all' },
  { label: '命中', value: 'hit' },
]

export default function RenderTitle(props) {
  const { typeCode, oldLink, callback, ruleHit } = props
  if (['SELECT', 'DF', 'RS', 'DT', 'SF'].includes(typeCode)) {
    if (typeCode == 'DT') {
      return (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>执行路径</span>
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <NodeType typeCode={typeCode} />

              {platformEnum.NSE == platform && (
                <a
                  href={oldLink}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: '14px', lineHeight: '30px' }}>
                  查看执行日志
                </a>
              )}
            </div>
          </div>
        </>
      )
    }
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>执行路径</span>
          <NodeType typeCode={typeCode} />
        </div>
      </>
    )
  } else if (typeCode == 'RL') {
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>执行路径</span>
          <Segmented
            value={ruleHit}
            options={segmentedOpt}
            className="segmented_content"
            onChange={(value) => {
              callback({ value })
            }}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <span>执行路径</span>
    </>
  )
}
