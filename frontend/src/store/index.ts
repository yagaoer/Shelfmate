import { configureStore } from '@reduxjs/toolkit';
import themeReducer from './themeSlice';
import mappingReducer from './mappingSlice';

// 配置全局状态存储
export const store = configureStore({
  reducer: {
    theme: themeReducer,
    mapping: mappingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 