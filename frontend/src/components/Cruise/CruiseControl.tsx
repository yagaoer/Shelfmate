import React, { useState, useEffect } from 'react';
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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Paper,
  ListItemButton,
  Grid,
  Tab,
  Tabs,
  Chip,
} from '@mui/material';
import {
  AddLocationAlt as AddIcon,
  Save as SaveIcon,
  Navigation as GoToIcon,
  Stop as StopIcon,
  Refresh as ImportIcon,
  SettingsBackupRestore as InitIcon,
  PlayArrow as StartIcon,
  Mic as VoiceIcon,
} from '@mui/icons-material';
import {
  addWaypoint,
  saveWaypoints,
  getWaypoints,
  gotoWaypoint,
  stopRobot,
  importWaypoints,
  initGrapping,
  startGrapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';
import { Waypoint } from '../../utils/api';

// Tab面板通用接口
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Tab面板组件
const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`cruise-tabpanel-${index}`}
      aria-labelledby={`cruise-tab-${index}`}
      {...other}
      style={{ paddingTop: '1rem' }}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const CruiseControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    waypoints,
    isNavigating,
    isGrappingInitialized,
    isGrappingRunning,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  // 当前选择的Tab
  const [tabValue, setTabValue] = useState(0);
  // 航点名称
  const [waypointName, setWaypointName] = useState('');
  // 选中的航点
  const [selectedWaypoint, setSelectedWaypoint] = useState<string | null>(null);
  // 抓取目标位置
  const [targetPosition, setTargetPosition] = useState({
    x: 0,
    y: 0,
    z: 0,
  });
  // 语音指令
  const [voiceCommand, setVoiceCommand] = useState('');
  // 状态消息
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  // Tab变化处理
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // 加载航点
  useEffect(() => {
    handleGetWaypoints();
  }, []);

  // 处理状态码和消息
  useEffect(() => {
    if (error) {
      const errorMsg = error.toString();
      let statusCode = 500; // 默认为服务器错误
      
      if (errorMsg.includes('400')) statusCode = 400;
      else if (errorMsg.includes('404')) statusCode = 404;
      else if (errorMsg.includes('410')) statusCode = 410;
      else if (errorMsg.includes('402')) statusCode = 402;
      else if (errorMsg.includes('403')) statusCode = 403;
      
      let message = '';
      switch(statusCode) {
        case 400: message = '请求参数错误'; break;
        case 404: message = '无效的操作类型/航点不存在'; break;
        case 410: message = '控制指令参数缺失'; break;
        case 402: message = '地图保存失败'; break;
        case 403: message = '地图保存成功但关闭RViz失败'; break;
        default: message = '服务器错误或命令执行失败';
      }
      
      setStatusMessage(`错误 ${statusCode}: ${message}`);
    } else {
      setStatusMessage('');
    }
  }, [error]);

  // 航点相关处理函数
  const handleAddWaypoint = async () => {
    try {
      await dispatch(addWaypoint(waypointName)).unwrap();
      setWaypointName('');
      // 添加成功后刷新航点列表
      handleGetWaypoints();
    } catch (err) {
      console.error('添加航点失败:', err);
    }
  };

  const handleSaveWaypoints = async () => {
    try {
      await dispatch(saveWaypoints()).unwrap();
    } catch (err) {
      console.error('保存航点失败:', err);
    }
  };

  const handleGetWaypoints = async () => {
    try {
      await dispatch(getWaypoints()).unwrap();
    } catch (err) {
      console.error('获取航点失败:', err);
    }
  };

  const handleGotoWaypoint = async (name: string) => {
    try {
      setSelectedWaypoint(name);
      await dispatch(gotoWaypoint(name)).unwrap();
    } catch (err) {
      console.error('导航到航点失败:', err);
    }
  };

  const handleStopRobot = async () => {
    try {
      await dispatch(stopRobot()).unwrap();
    } catch (err) {
      console.error('停止机器人失败:', err);
    }
  };

  const handleImportWaypoints = async () => {
    try {
      await dispatch(importWaypoints()).unwrap();
    } catch (err) {
      console.error('导入航点失败:', err);
    }
  };

  // 抓取相关处理函数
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
  
  // 语音指令处理
  const handleVoiceCommand = async () => {
    if (!voiceCommand.trim()) return;
    
    try {
      // 这里可以添加语音指令处理逻辑
      console.log("语音指令:", voiceCommand);
      setVoiceCommand('');
    } catch (err) {
      console.error('处理语音指令失败:', err);
    }
  };

  return (
    <Box sx={{ width: '100%', mt: 2 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
          aria-label="巡航系统功能标签"
        >
          <Tab label="航点导航" />
          <Tab label="抓取控制" />
          <Tab label="语音控制" />
        </Tabs>
      </Box>
      
      {/* 状态信息显示区 */}
      {error && (
        <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
          {statusMessage || error}
        </Alert>
      )}
      
      {status === 'loading' && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2, p: 2, bgcolor: 'rgba(0, 0, 0, 0.05)', borderRadius: 2 }}>
          <CircularProgress size={24} />
          <Typography variant="body1" sx={{ ml: 2, fontWeight: 'medium' }}>
            {lastAction}中...
          </Typography>
        </Box>
      )}
      
      {isNavigating && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <Chip 
            color="primary" 
            label={`正在导航至: ${selectedWaypoint}`} 
            variant="outlined" 
            sx={{ fontSize: '1rem', py: 1 }}
          />
        </Box>
      )}
      
      {/* 航点导航面板 */}
      <TabPanel value={tabValue} index={0}>
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                航点管理
              </Typography>

              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <TextField
                    label="航点名称"
                    variant="outlined"
                    size="small"
                    value={waypointName}
                    onChange={(e) => setWaypointName(e.target.value)}
                    placeholder="输入航点名称或留空自动命名"
                    sx={{ flexGrow: 1 }}
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddWaypoint}
                    disabled={status === 'loading'}
                  >
                    添加航点
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveWaypoints}
                    disabled={status === 'loading' || (waypoints?.length === 0)}
                  >
                    保存航点
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ImportIcon />}
                    onClick={handleImportWaypoints}
                    disabled={status === 'loading'}
                  >
                    导入航点
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<StopIcon />}
                    onClick={handleStopRobot}
                    disabled={status === 'loading' || !isNavigating}
                  >
                    停止移动
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                航点列表
              </Typography>

              <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto', mb: 2 }}>
                <List>
                  {waypoints?.length > 0 ? (
                    waypoints.map((waypoint: Waypoint, index: number) => (
                      <React.Fragment key={waypoint.name}>
                        <ListItemButton
                          selected={selectedWaypoint === waypoint.name}
                          onClick={() => setSelectedWaypoint(waypoint.name)}
                        >
                          <ListItemText
                            primary={waypoint.name}
                            secondary={`位置: x=${waypoint.position.x.toFixed(2)}, y=${waypoint.position.y.toFixed(2)}`}
                          />
                          <ListItemSecondaryAction>
                            <IconButton
                              edge="end"
                              color="primary"
                              onClick={() => handleGotoWaypoint(waypoint.name)}
                              disabled={status === 'loading'}
                            >
                              <GoToIcon />
                            </IconButton>
                          </ListItemSecondaryAction>
                        </ListItemButton>
                        {index < waypoints.length - 1 && <Divider />}
                      </React.Fragment>
                    ))
                  ) : (
                    <ListItem>
                      <ListItemText primary="暂无航点" secondary="请添加或导入航点" />
                    </ListItem>
                  )}
                </List>
              </Paper>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* 抓取控制面板 */}
      <TabPanel value={tabValue} index={1}>
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              抓取控制
            </Typography>

            <Stack spacing={3}>
              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'medium' }}>
                  1. 系统初始化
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
                {isGrappingInitialized && (
                  <Chip 
                    color="success" 
                    label="抓取系统已初始化" 
                    variant="outlined" 
                    size="small"
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>

              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'medium' }}>
                  2. 目标位置设置
                </Typography>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 4' } }}>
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
                  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 4' } }}>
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
                  <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 4' } }}>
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
                {isGrappingRunning && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    抓取任务正在执行，请等待...
                  </Alert>
                )}
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </TabPanel>
      
      {/* 语音控制面板 */}
      <TabPanel value={tabValue} index={2}>
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              语音控制
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" paragraph>
                通过语音指令控制机器人。支持的指令类型：
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText primary="开始建图 - 启动仿真建图流程" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="导入地图 - 加载已保存的地图" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="抓取物品 - 初始化并执行抓取流程" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="标注航点 - 在当前位置标记航点" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="去[地点名称] - 导航到指定航点，如 '去客厅'" />
                </ListItem>
              </List>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                label="输入语音指令"
                variant="outlined"
                fullWidth
                value={voiceCommand}
                onChange={(e) => setVoiceCommand(e.target.value)}
                placeholder="例如：开始建图、去客厅、标注航点等"
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<VoiceIcon />}
                onClick={handleVoiceCommand}
              >
                发送指令
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>
    </Box>
  );
};

export default CruiseControl; 