import React, { useEffect, useState } from 'react'

export default function CollapseText({ content }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const switchExpand=()=>{
    setIsExpanded(!isExpanded)
  }
  const renderLog = () => {
    if (content.length < 200) {
      //小于200的直接显示
      return <span>{content}</span>
    }
    if (!isExpanded) {
      //大于200且当前是false，显示如下
      return (
        <>
          <span>{`${content.substring(0, 200)}...`}</span>
          <a onClick={switchExpand}>展开</a>
        </>
      )
    } else {
      return (
        <>
          <span>{content}</span>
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
