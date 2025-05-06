import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import RobotService from '../utils/api';
import axios from 'axios';

// 定义状态接口
interface RobotState {
  isSimulationRunning: boolean;
  isMappingRunning: boolean;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  lastAction: string | null;
}

// 初始状态
const initialState: RobotState = {
  isSimulationRunning: false,
  isMappingRunning: false,
  status: 'idle',
  error: null,
  lastAction: null,
};

// 异步action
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
      });
  },
});

export const { resetState } = robotSlice.actions;
export default robotSlice.reducer; 