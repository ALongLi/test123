import { createSlice } from '@reduxjs/toolkit'

export const publishSlice = createSlice({
  name: 'publish',
  initialState: {},
  reducers: {
    setPublish: (state, action) => {
      state.publishType="0"  //此处写死0 即发布类型为<<新决策引擎nse>>
      state.commEnum = action.payload
    },
  },
})

// Action creators are generated for each case reducer function
export const { setPublish } = publishSlice.actions

export default publishSlice.reducer
