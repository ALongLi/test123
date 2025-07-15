import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getCommonData } from '@/model/common'
import * as clogging from '@/utils/clogging'

// 获取枚举值
export const setPublishEnum = createAsyncThunk('publish/commEnum', async (type) => {
  try {
    const commEnum = await getCommonData(type)
    return { publishType: type, commEnum }
  } catch (e) {
    clogging.custom({
      type: "error",
      title: "获取枚举值失败",
      message: e.message
    })
    return { publishType: type, commEnum: {} }
  }
})

export const publishSlice = createSlice({
  name: 'publish',
  initialState: { commEnum: {}, publishType: '0', relatedTenants: [] }, //默认0，即发布类型为<<新决策引擎nse>>
  reducers: {
    setPublish: (state, action) => {
      state.commEnum = action.payload
    },
    setPublishType: (state, action) => {
      state.publishType = action.payload
    },
    setRelatedTenants: (state, action) => {
      state.relatedTenants = action.payload
    },
  },
  extraReducers: {
    [setPublishEnum.fulfilled]: (state, action) => {
      state.commEnum = action.payload.commEnum
      state.publishType = action.payload.publishType
    },
  },
})

// Action creators are generated for each case reducer function
export const { setPublish, setPublishType, setRelatedTenants } = publishSlice.actions

export default publishSlice.reducer
