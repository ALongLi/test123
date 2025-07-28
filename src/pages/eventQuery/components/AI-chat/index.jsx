import React, { useState } from "react"
import './index.scss'
import { CommentOutlined } from '@ant-design/icons';
import ChatContent from "./details"
const AIChat = () => {
    const [isShow, setIsShow] = useState(false)
    return (
        <div>
            <CommentOutlined
                className='chat-icon'
                onClick={() => { setIsShow(true) }}
            />
            {isShow && <ChatContent onClose={() => { setIsShow(false) }} />}
        </div >
    )
}
export default AIChat