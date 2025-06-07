import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import RobotService, { Waypoint } from '../utils/api';
import axios from 'axios';

// 定义状态接口
interface RobotState {
  isSimulationRunning: boolean;
  isMappingRunning: boolean;
  isGrappingInitialized: boolean;
  isGrappingRunning: boolean;
  waypoints: Waypoint[];
  isNavigating: boolean;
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
  waypoints: [],
  isNavigating: false,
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

// 异步action - 导航相关
export const addWaypoint = createAsyncThunk(
  'robot/addWaypoint',
  async (name: string | undefined, { rejectWithValue }) => {
    try {
      const response = await RobotService.addWaypoint(name);
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '添加航点失败');
    }
  }
);

export const saveWaypoints = createAsyncThunk(
  'robot/saveWaypoints',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.saveWaypoints();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '保存航点失败');
    }
  }
);

export const getWaypoints = createAsyncThunk(
  'robot/getWaypoints',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.getWaypoints();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '获取航点失败');
    }
  }
);

export const gotoWaypoint = createAsyncThunk(
  'robot/gotoWaypoint',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await RobotService.gotoWaypoint(name);
      return { ...response, waypointName: name };
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '导航到航点失败');
    }
  }
);

export const stopRobot = createAsyncThunk(
  'robot/stopRobot',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.stopRobot();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '停止机器人失败');
    }
  }
);

export const importWaypoints = createAsyncThunk(
  'robot/importWaypoints',
  async (_, { rejectWithValue }) => {
    try {
      const response = await RobotService.importWaypoints();
      return response;
    } catch (error) {
      const err = error as any;
      return rejectWithValue(err.response?.data?.message || '导入航点失败');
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
      })
      // 添加航点
      .addCase(addWaypoint.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '添加航点';
      })
      .addCase(addWaypoint.fulfilled, (state, action) => {
        state.status = 'success';
        if (action.payload.extra?.waypoint) {
          state.waypoints = [...state.waypoints, action.payload.extra.waypoint];
        }
        state.error = null;
      })
      .addCase(addWaypoint.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 保存航点
      .addCase(saveWaypoints.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '保存航点';
      })
      .addCase(saveWaypoints.fulfilled, (state) => {
        state.status = 'success';
        state.error = null;
      })
      .addCase(saveWaypoints.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 获取航点
      .addCase(getWaypoints.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '获取航点';
      })
      .addCase(getWaypoints.fulfilled, (state, action) => {
        state.status = 'success';
        if (action.payload.extra?.waypoints) {
          state.waypoints = action.payload.extra.waypoints;
        }
        state.error = null;
      })
      .addCase(getWaypoints.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 前往航点
      .addCase(gotoWaypoint.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '导航到航点';
        state.isNavigating = true;
      })
      .addCase(gotoWaypoint.fulfilled, (state) => {
        state.status = 'success';
        state.error = null;
      })
      .addCase(gotoWaypoint.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
        state.isNavigating = false;
      })
      // 停止机器人
      .addCase(stopRobot.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '停止机器人';
      })
      .addCase(stopRobot.fulfilled, (state) => {
        state.status = 'success';
        state.isNavigating = false;
        state.error = null;
      })
      .addCase(stopRobot.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      // 导入航点
      .addCase(importWaypoints.pending, (state) => {
        state.status = 'loading';
        state.lastAction = '导入航点';
      })
      .addCase(importWaypoints.fulfilled, (state, action) => {
        state.status = 'success';
        if (action.payload.extra?.waypoints) {
          state.waypoints = action.payload.extra.waypoints;
        }
        state.error = null;
      })
      .addCase(importWaypoints.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { resetState } = robotSlice.actions;
export default robotSlice.reducer; 