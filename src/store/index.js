import { configureStore, combineReducers, getDefaultMiddleware } from '@reduxjs/toolkit'
import commonSlice from './stateSlice/commonSlice'
import publishSlice from './stateSlice/publish'

const rootReducer = combineReducers({
  common: commonSlice,
  publishRedux: publishSlice,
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
