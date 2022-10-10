import React from 'react'
import LinkButton from '@/components/LinkButton'

export default function RenderTitle(props) {
  const { link, goto, title = '决策表配置', text = '查看数据' } = props

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <span>{title}</span>
        <div style={{ display: 'flex', justifyContent: 'flex-start', marginLeft: '20px' }}>
          <LinkButton
            goto={goto}
            href={link}>
            {text}
          </LinkButton>
        </div>
      </div>
    </>
  )
}
