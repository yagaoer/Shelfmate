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
  }
};

export default RobotService;