import React, { useState } from "react"
import './index.scss'
import { RobotOutlined } from '@ant-design/icons'
import ChatContent from "./details"
import { useSelector, useDispatch } from "react-redux"
import { turnFullShow, closeFullShow } from "@/store/stateSlice/AIChat"

const AIChat = () => {
    const [show, setShow] = useState(false)
    const { fullShow, logShow } = useSelector((state) => state.aiChat)
    const dispatch = useDispatch()
    const handleTurnOn = () => {
        if (logShow) return
        else if (!fullShow && !logShow) {
            setShow(true)
            dispatch(turnFullShow())
        }
    }
    const handleTurnOff = () => {
        setShow(false)
        dispatch(closeFullShow())
    }
    return (
        <div>
            <RobotOutlined
                className='chat-icon'
                onClick={handleTurnOn}
            />
            {show && <ChatContent onClose={handleTurnOff} />}
        </div >
    )
}
export default AIChat