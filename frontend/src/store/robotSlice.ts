import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import RobotService from '../utils/api';
import axios from 'axios';

// 定义状态接口
interface RobotState {
  isSimulationRunning: boolean;
  isMappingRunning: boolean;
  isGrappingInitialized: boolean;
  isGrappingRunning: boolean;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  lastAction: string | null;
}

// 初始状态
const initialState: RobotState = {
  isSimulationRunning: false,
  isMappingRunning: false,
  isGrappingInitialized: false,
  isGrappingRunning: false,
  status: 'idle',
  error: null,
  lastAction: null,
};

// 异步action - 建图相关
export const startSimulation = createAsyncThunk(
  'robot/startSimulation',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.startSimulation();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '启动仿真失败');
    }
  }
);

export const startMapping = createAsyncThunk(
  'robot/startMapping',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.startMapping();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '启动建图失败');
    }
  }
);

export const saveMapping = createAsyncThunk(
  'robot/saveMapping',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.saveMapping();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '保存地图失败');
    }
  }
);

export const loadMapping = createAsyncThunk(
  'robot/loadMapping',
  async (mapName: string, { rejectWithValue }) => {
    try {
      const response = await RobotService.loadMapping(mapName);
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '加载地图失败');
    }
  }
);

export const unloadMapping = createAsyncThunk(
  'robot/unloadMapping',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.unloadMapping();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '卸载地图失败');
    }
  }
);

export const stopSimulation = createAsyncThunk(
  'robot/stopSimulation',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.stopSimulation();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '停止仿真失败');
    }
  }
);

export const stopAndSaveMapping = createAsyncThunk(
  'robot/stopAndSaveMapping',
  async (processId: string, { rejectWithValue }) => {
    try {
      const response = await RobotService.stopAndSaveMapping(processId);
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '停止建图并保存失败');
    }
  }
);

// 异步action - 抓取相关
export const initGrapping = createAsyncThunk(
  'robot/initGrapping',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.initGrapping();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '初始化抓取系统失败');
    }
  }
);

export const startGrapping = createAsyncThunk(
  'robot/startGrapping',
  async (targetPosition: { x: number, y: number, z: number }, { rejectWithValue }) => {
    try {
      const response = await RobotService.startGrapping(targetPosition);
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data || '开始抓取失败');
    }
  }
);

// 创建slice
const robotSlice = createSlice({
  name: 'robot',
  initialState,
  reducers: {
    resetState: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      // 启动仿真
      .addCase(startSimulation.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '启动仿真';
      })
      .addCase(startSimulation.fulfilled, (state) => {
        state.status = 'success';
        state.isSimulationRunning = true;
        state.error = null;
      })
      .addCase(startSimulation.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 启动建图
      .addCase(startMapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '启动建图';
      })
      .addCase(startMapping.fulfilled, (state) => {
        state.status = 'success';
        state.isMappingRunning = true;
        state.error = null;
      })
      .addCase(startMapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 保存地图
      .addCase(saveMapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '保存地图';
      })
      .addCase(saveMapping.fulfilled, (state) => {
        state.status = 'success';
        state.error = null;
      })
      .addCase(saveMapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 加载地图
      .addCase(loadMapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '加载地图';
      })
      .addCase(loadMapping.fulfilled, (state) => {
        state.status = 'success';
        state.error = null;
      })
      .addCase(loadMapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 卸载地图
      .addCase(unloadMapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '卸载地图';
      })
      .addCase(unloadMapping.fulfilled, (state) => {
        state.status = 'success';
        state.error = null;
      })
      .addCase(unloadMapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 停止仿真
      .addCase(stopSimulation.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '停止仿真';
      })
      .addCase(stopSimulation.fulfilled, (state) => {
        state.status = 'success';
        state.isSimulationRunning = false;
        state.isMappingRunning = false;
        state.error = null;
      })
      .addCase(stopSimulation.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 停止建图并保存
      .addCase(stopAndSaveMapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '停止建图并保存';
      })
      .addCase(stopAndSaveMapping.fulfilled, (state) => {
        state.status = 'success';
        state.isMappingRunning = false;
        state.error = null;
      })
      .addCase(stopAndSaveMapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 初始化抓取系统
      .addCase(initGrapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '初始化抓取系统';
      })
      .addCase(initGrapping.fulfilled, (state) => {
        state.status = 'success';
        state.isGrappingInitialized = true;
        state.error = null;
      })
      .addCase(initGrapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 开始抓取任务
      .addCase(startGrapping.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '开始抓取任务';
      })
      .addCase(startGrapping.fulfilled, (state) => {
        state.status = 'success';
        state.isGrappingRunning = true;
        state.error = null;
      })
      .addCase(startGrapping.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { resetState } = robotSlice.actions;
export default robotSlice.reducer; 