import React from 'react';
import { Box, Container, Grid, Typography, Paper, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import MapIcon from '@mui/icons-material/Map';
import ExploreIcon from '@mui/icons-material/Explore';
import MiscellaneousServicesIcon from '@mui/icons-material/MiscellaneousServices';
import PanToolIcon from '@mui/icons-material/PanTool';
import BookmarkIcon from '@mui/icons-material/Bookmark';

const HomePage: React.FC = () => {
  const theme = useTheme();

  // 导航项配置
  const navItems = [
    {
      title: '建图界面',
      icon: <MapIcon />,
      description: '启动机器人并生成新地图，实时预览建图进度',
      to: '/mapping',
      color: theme.palette.primary.main,
    },
    {
      title: '抓取界面',
      icon: <PanToolIcon />,
      description: '控制机器人执行抓取操作和物品处理',
      to: '/grapping',
      color: '#4caf50',
    },
    {
      title: '地图界面',
      icon: <ExploreIcon />,
      description: '管理和查看已保存的地图，进行路径规划',
      to: '/maps',
      color: theme.palette.secondary.main,
    },
    {
      title: '服务界面',
      icon: <MiscellaneousServicesIcon />,
      description: '配置机器人服务参数和执行任务',
      to: '/services',
      color: '#ff9800',
    },
    {
      title: '标注页面',
      icon: <BookmarkIcon />,
      description: '在地图上添加标记点和路径规划点',
      to: '/markers',
      color: '#9c27b0',
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ 
        backgroundImage: `radial-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
        borderRadius: 3,
        p: { xs: 2, md: 5 },
        mb: 6
      }}>
        <Typography 
          variant="h3" 
          component="h1" 
          align="center"
          gutterBottom
          sx={{ 
            fontWeight: 700,
            background: `linear-gradient(120deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}
        >
          仓储机器人管理系统
        </Typography>
        <Typography 
          variant="h6" 
          component="h2" 
          align="center" 
          color="text.secondary"
          gutterBottom
          sx={{ mb: 4 }}
        >
          高效、智能的仓储自动化管理平台
        </Typography>

        <Grid container spacing={3}>
          {navItems.map((item, index) => (
            <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 4' } }} key={index}>
              <Paper
                component={Link}
                to={item.to}
                sx={{
                  p: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderRadius: 2,
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 3,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    bgcolor: `${item.color}15`,
                    color: item.color,
                    mb: 2,
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
      
      <Box component={Paper} sx={{ p: 3, borderRadius: 2, mt: 3 }}>
        <Typography variant="body2" color="text.secondary" align="center">
          本系统实现了机器人控制、地图生成和管理、物品抓取等功能，为仓储物流提供智能化解决方案。
          <br />
          使用现代化的前端技术和响应式设计，确保在各种设备上都能提供良好的用户体验。
        </Typography>
      </Box>
    </Container>
  );
};

export default HomePage; 