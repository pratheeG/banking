import { configureStore } from '@reduxjs/toolkit'
import { bankingApi } from '../features/api/bankingApi'

export const store = configureStore({
  reducer: {
    [bankingApi.reducerPath]: bankingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(bankingApi.middleware),
})