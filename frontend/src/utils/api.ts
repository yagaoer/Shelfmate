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
  // 启动仿真
  startSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/start_simulation', { start: true });
    return response.data;
  },

  // 启动建图
  startMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/start_mapping', { start: true });
    return response.data;
  },

  // 保存地图
  saveMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/save_mapping', { save: true });
    return response.data;
  },

  // 停止仿真
  stopSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/stop_simulation', { quit: true });
    return response.data;
  },

  // 停止建图并保存
  stopAndSaveMapping: async (processId?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/stop_and_save_mapping', {
      stop: true,
      process_id: processId,
    });
    return response.data;
  },
};

export default RobotService;