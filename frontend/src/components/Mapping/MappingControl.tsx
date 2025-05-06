import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Stack,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import {
  startSimulation,
  startMapping,
  saveMapping,
  stopSimulation,
  stopAndSaveMapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';

const MappingControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    isSimulationRunning,
    isMappingRunning,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  const [processId, setProcessId] = useState<string>('');

  const handleStartSimulation = async () => {
    try {
      await dispatch(startSimulation()).unwrap();
    } catch (err) {
      console.error('启动仿真失败:', err);
    }
  };

  const handleStartMapping = async () => {
    try {
      await dispatch(startMapping()).unwrap();
    } catch (err) {
      console.error('启动建图失败:', err);
    }
  };

  const handleSaveMapping = async () => {
    try {
      await dispatch(saveMapping()).unwrap();
    } catch (err) {
      console.error('保存地图失败:', err);
    }
  };

  const handleStopSimulation = async () => {
    try {
      await dispatch(stopSimulation()).unwrap();
    } catch (err) {
      console.error('停止仿真失败:', err);
    }
  };

  const handleStopAndSaveMapping = async () => {
    try {
      await dispatch(stopAndSaveMapping(processId)).unwrap();
    } catch (err) {
      console.error('停止建图并保存失败:', err);
    }
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          建图控制面板
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              仿真控制
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<StartIcon />}
              onClick={handleStartSimulation}
              disabled={isSimulationRunning || status === 'loading'}
              sx={{ mr: 1 }}
            >
              启动仿真
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<StopIcon />}
              onClick={handleStopSimulation}
              disabled={!isSimulationRunning || status === 'loading'}
            >
              停止仿真
            </Button>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              建图控制
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<StartIcon />}
              onClick={handleStartMapping}
              disabled={!isSimulationRunning || isMappingRunning || status === 'loading'}
              sx={{ mr: 1 }}
            >
              开始建图
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<SaveIcon />}
              onClick={handleSaveMapping}
              disabled={!isMappingRunning || status === 'loading'}
              sx={{ mr: 1 }}
            >
              保存地图
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<StopIcon />}
              onClick={handleStopAndSaveMapping}
              disabled={!isMappingRunning || status === 'loading'}
            >
              停止并保存
            </Button>
          </Box>
        </Stack>

        {status === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ ml: 2 }}>
              {lastAction}中...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default MappingControl; 