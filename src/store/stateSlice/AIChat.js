import { createSlice } from '@reduxjs/toolkit'

const aiChatSlice = createSlice({
    name: 'AIChat',
    initialState: { fullShow: false, logShow: false },
    reducers: {
        closeFullShow: (state) => {
            return { ...state, fullShow: false }
        },
        turnFullShow: (state) => {
            return { ...state, fullShow: true }
        },
        turnLogShow: (state) => {
            return { ...state, logShow: true }
        },
        closeLogShow: (state) => {
            return { ...state, logShow: false }
        }
    }
})

export const {
    closeFullShow,
    turnFullShow,
    turnLogShow,
    closeLogShow
} = aiChatSlice.actions

export default aiChatSlice.reducer
