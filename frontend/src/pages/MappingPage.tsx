import React from 'react';
import { Container, Grid, Typography, Box, Paper, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { RootState } from '../store';
import ControlPanel from '../components/Mapping/ControlPanel';
import ProgressIndicator from '../components/Mapping/ProgressIndicator';
import MapPreview from '../components/Mapping/MapPreview';
import MapHistoryList from '../components/Mapping/MapHistoryList';

const MappingPage: React.FC = () => {
  const theme = useTheme();
  const { status, progress, mapHistory } = useSelector((state: RootState) => state.mapping);
  
  // 页面标题动画
  const titleVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };
  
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
  
  // 子项动画
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };
  
  return (
    <Container maxWidth="lg">
      <motion.div 
        variants={titleVariants}
        initial="hidden"
        animate="visible"
      >
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ 
            mb: 3, 
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            '&::before': {
              content: '""',
              display: 'block',
              width: 5,
              height: 24,
              bgcolor: 'primary.main',
              mr: 1.5,
              borderRadius: 1
            }
          }}
        >
          建图界面
        </Typography>
      </motion.div>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Grid container spacing={3}>
          {/* 左侧控制区域 */}
          <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 5' } }}>
            <Grid container spacing={3}>
              <Grid sx={{ gridColumn: 'span 12' }}>
                <motion.div variants={itemVariants}>
                  <ControlPanel status={status} />
                </motion.div>
              </Grid>
              
              {status !== 'idle' && (
                <Grid sx={{ gridColumn: 'span 12' }}>
                  <motion.div variants={itemVariants}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 2,
                        border: `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 500, mb: 2 }}>
                        建图进度
                      </Typography>
                      <ProgressIndicator progress={progress} />
                    </Paper>
                  </motion.div>
                </Grid>
              )}
            </Grid>
          </Grid>
          
          {/* 右侧预览区域 */}
          <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 7' } }}>
            <motion.div variants={itemVariants}>
              <Box sx={{ height: '100%', minHeight: 400 }}>
                <MapPreview status={status} />
              </Box>
            </motion.div>
          </Grid>
          
          {/* 历史记录区域 */}
          <Grid sx={{ gridColumn: 'span 12' }}>
            <motion.div variants={itemVariants}>
              <MapHistoryList items={mapHistory} />
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default MappingPage; 