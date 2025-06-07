import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 接口响应类型
export interface ApiResponse {
  status: number;
  message: string;
  extra?: any;
}

// 航点类型
export interface Waypoint {
  name: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  orientation: {
    x: number;
    y: number;
    z: number;
    w: number;
  };
}

// API服务类
export const RobotService = {
  // 映射(Mapping)相关API
  startSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/start_simulation', { start: true });
    return response.data;
  },

  stopSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/stop_simulation', { quit: true });
    return response.data;
  },

  startMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/start_mapping', { start: true });
    return response.data;
  },

  saveMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/save_mapping', { save: true });
    return response.data;
  },

  loadMapping: async (mapName?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/load_mapping', { 
      load: true,
      map_name: mapName 
    });
    return response.data;
  },

  unloadMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/unload_mapping', { unload: true });
    return response.data;
  },

  stopAndSaveMapping: async (processId?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/stop_and_save_mapping', {
      stop: true,
      process_id: processId,
    });
    return response.data;
  },

  // 抓取(Grapping)相关API
  initGrapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/grapping/init_grapping', { init: true });
    return response.data;
  },

  startGrapping: async (targetPosition?: { x: number, y: number, z: number }): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/grapping/start_grapping', { 
      start: true,
      target_position: targetPosition 
    });
    return response.data;
  },

  // 导航(Navigate)相关API
  addWaypoint: async (name?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/add_waypoint', { 
      name: name 
    });
    return response.data;
  },

  saveWaypoints: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/save_waypoints', { 
      save: true 
    });
    return response.data;
  },

  getWaypoints: async (): Promise<ApiResponse> => {
    const response = await api.get<ApiResponse>('/navigate/get_waypoints');
    return response.data;
  },

  gotoWaypoint: async (name: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/goto_waypoint', { 
      name: name 
    });
    return response.data;
  },

  stopRobot: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/stop_robot', {});
    return response.data;
  },

  importWaypoints: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/import_waypoints', {});
    return response.data;
  }
};

export default RobotService;