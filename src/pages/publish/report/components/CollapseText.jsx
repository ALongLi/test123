import React, { useEffect, useState } from 'react'

export default function CollapseText({ content }) {
  const [isContentTooLong, setIsContentTooLong] = useState(content.length > 200)
  const [isExpanded, setIsExpanded] = useState(false)
  const [displayContent, setDisplayContent] = useState('')

  useEffect(() => {
    setIsContentTooLong(content.length > 200)
    if (isContentTooLong && !isExpanded) {
      setDisplayContent(`${content.substring(0, 200)}...`)
    }else{
      setDisplayContent(content)
    }
  }, [content])

  // 展开
  const expandContent = () => {
    setDisplayContent(content)
    setIsExpanded(true)
  }

  // 收起
  const retractContent = () => {
    setIsExpanded(false)
    setDisplayContent(`${content.substring(0, 200)}...`)
  }


  return (
    <div>
      {displayContent}
      {(isContentTooLong && !isExpanded) && <a key='expand' onClick={expandContent}> 展开 </a>}
      {(isContentTooLong && isExpanded) && <a key='collapse' onClick={retractContent}> 收起 </a>}
    </div>
  )
}