import React, { useState } from "react"
import './index.scss'
import { RobotOutlined } from '@ant-design/icons'
import ChatContent from "./details"

const AIChat = ({ changeShow, logShow }) => {
    const [show, setShow] = useState(false)
    
    const handleTurn = (val) => {
        if (val && logShow) return
        else if (!logShow) {
            setShow(val)
            changeShow(val)
        }
    }

    return (
        <div>
            <RobotOutlined
                className='chat-icon'
                onClick={() => { handleTurn(true) }}
            />
            {show && <ChatContent onClose={() => { handleTurn(false) }} />}
        </div >
    )
}
export default AIChat