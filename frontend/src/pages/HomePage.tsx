import React from 'react';
import { Box, Container, Grid, Typography, Paper, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import NavCard from '../components/Home/NavCard';
import MapIcon from '@mui/icons-material/Map';
import ExploreIcon from '@mui/icons-material/Explore';
import MiscellaneousServicesIcon from '@mui/icons-material/MiscellaneousServices';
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

  // 容器动画
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ 
        backgroundImage: `radial-gradient(${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)'} 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
        borderRadius: 3,
        p: { xs: 2, md: 5 },
        mb: 6
      }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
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
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Grid container spacing={3}>
            {navItems.map((item, index) => (
              <Grid key={index} sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' } }}>
                <NavCard {...item} />
              </Grid>
            ))}
          </Grid>
        </motion.div>
      </Box>
      
      <Box component={Paper} sx={{ p: 3, borderRadius: 2, mt: 3 }}>
        <Typography variant="body2" color="text.secondary" align="center">
          本系统实现了机器人控制、地图生成和管理等功能，为仓储物流提供智能化解决方案。
          <br />
          使用现代化的前端技术和响应式设计，确保在各种设备上都能提供良好的用户体验。
        </Typography>
      </Box>
    </Container>
  );
};

export default HomePage; 