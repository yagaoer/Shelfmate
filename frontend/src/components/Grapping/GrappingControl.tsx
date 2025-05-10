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
  TextField,
  Grid,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  SettingsBackupRestore as InitIcon,
} from '@mui/icons-material';
import {
  initGrapping,
  startGrapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';

const GrappingControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    isGrappingInitialized,
    isGrappingRunning,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  const [targetPosition, setTargetPosition] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  const handleInitGrapping = async () => {
    try {
      await dispatch(initGrapping()).unwrap();
    } catch (err) {
      console.error('初始化抓取失败:', err);
    }
  };

  const handleStartGrapping = async () => {
    try {
      await dispatch(startGrapping(targetPosition)).unwrap();
    } catch (err) {
      console.error('开始抓取失败:', err);
    }
  };

  const handlePositionChange = (axis: 'x' | 'y' | 'z', value: string) => {
    const numValue = parseFloat(value) || 0;
    setTargetPosition((prev) => ({
      ...prev,
      [axis]: numValue,
    }));
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          抓取控制面板
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              系统初始化
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<InitIcon />}
              onClick={handleInitGrapping}
              disabled={isGrappingInitialized || status === 'loading'}
            >
              初始化抓取系统
            </Button>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              目标位置设置
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <TextField
                  label="X坐标"
                  type="number"
                  size="small"
                  value={targetPosition.x}
                  onChange={(e) => handlePositionChange('x', e.target.value)}
                  disabled={!isGrappingInitialized || isGrappingRunning}
                  fullWidth
                />
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <TextField
                  label="Y坐标"
                  type="number"
                  size="small"
                  value={targetPosition.y}
                  onChange={(e) => handlePositionChange('y', e.target.value)}
                  disabled={!isGrappingInitialized || isGrappingRunning}
                  fullWidth
                />
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <TextField
                  label="Z坐标"
                  type="number"
                  size="small"
                  value={targetPosition.z}
                  onChange={(e) => handlePositionChange('z', e.target.value)}
                  disabled={!isGrappingInitialized || isGrappingRunning}
                  fullWidth
                />
              </Grid>
            </Grid>
            <Button
              variant="contained"
              color="success"
              startIcon={<StartIcon />}
              onClick={handleStartGrapping}
              disabled={!isGrappingInitialized || isGrappingRunning || status === 'loading'}
              fullWidth
            >
              开始抓取任务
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

export default GrappingControl; 