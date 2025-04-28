import React, { useEffect, useState } from 'react'

export default function CollapseText({ content, maxLength = 200, style = {} }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const switchExpand = () => {
    setIsExpanded(!isExpanded)
  }
  const renderLog = () => {
    if (content.length <= maxLength) {
      //小于200的直接显示
      return <span style={style}>{content}</span>
    }
    if (!isExpanded) {
      //大于200且当前是false，显示如下
      return (
        <>
          <span style={style}>{`${content.substring(0, maxLength)}...`}</span>
          <a onClick={switchExpand}>展开</a>
        </>
      )
    } else {
      return (
        <>
          <span style={style}>{content}</span>
          <a onClick={switchExpand}>收缩</a>
        </>
      )
    }
  }

  return (
    <div>
      {renderLog()}
    </div>
  )
}
