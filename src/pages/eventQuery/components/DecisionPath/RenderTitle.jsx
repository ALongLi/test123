import React from 'react'

import NodeType from './NodeType'
import { platformEnum, platform } from '@/utils'

export default function RenderTitle(props) {
  const { typeCode, oldLink } = props
  if (['SELECT', 'DF', 'RS', 'DT'].includes(typeCode)) {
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
  }

  return (
    <>
      <span>执行路径</span>
    </>
  )
}
