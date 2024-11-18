/*
 * @Author: binbinyu
 * @Date: 2024-11-11 16:55:09
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-18 15:44:53
 * @FilePath: \cloudweb\src\views\wide-table\component\RenderTitle.jsx
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
import React from 'react'
import LinkButton from '@/components/LinkButton'

export default function RenderTitle(props) {
  const { link, goto, title = '实时宽表配置', text = '查看数据' } = props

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
