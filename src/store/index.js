import { configureStore, combineReducers, getDefaultMiddleware } from '@reduxjs/toolkit'
import commonSlice from './stateSlice/commonSlice'
import publishSlice from './stateSlice/publish'
import AIChat from './stateSlice/AIChat'

const rootReducer = combineReducers({
  common: commonSlice,
  publishRedux: publishSlice,
  aiChat: AIChat
})
export default configureStore({
  // reducer: {
  //   user: userSlice,
  // },
  reducer: rootReducer,
  middleware: getDefaultMiddleware({
    serializableCheck: {
      // ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
    },
  }),
})
