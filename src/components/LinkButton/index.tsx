import React from 'react'

type LinkButtonProps = {
  href?: string
  onClick?: () => void
  addonBefore?: string
  actionButton?: false
  children?: React.ReactNode
  goto?: (href: string) => void
  disabled?: boolean;
}
// import { useNavigate } from 'react-router-dom'

const LinkButton: React.FC<LinkButtonProps> = ({
  href = '',
  onClick,
  addonBefore = '',
  goto,
  children,
  disabled=false
}) => {
  // const navigate = useNavigate()
  return (
    <>
      <a
        disabled={disabled}
        key="edit"
        href={addonBefore + href}
        onClick={(event) => {
          if (event.button !== 0) return
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()

          if (onClick) {
            return onClick()
          }
          if (goto) {
            goto(href)
          }
        }}>
        {children}
      </a>
    </>
  )
}

export default LinkButton
