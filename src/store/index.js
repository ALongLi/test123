import { configureStore, combineReducers, getDefaultMiddleware } from '@reduxjs/toolkit'
import commonSlice from './stateSlice/commonSlice'
import publishSlice from './stateSlice/publish'
// import {
//   persistStore,
//   persistReducer,
//   FLUSH,
//   REHYDRATE,
//   PAUSE,
//   PERSIST,
//   PURGE,
//   REGISTER,
// } from 'redux-persist'
// import storage from 'redux-persist/lib/storage'

// const persistConfig = {
//   key: 'root',
//   version: 1,
//   storage,
//   // whitelist: ['user'],
// }
const rootReducer = combineReducers({
  common: commonSlice,
  publishRedux: publishSlice,
})
// const persistedReducer = persistReducer(persistConfig, rootReducer)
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
