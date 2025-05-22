import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton,
  Box
} from '@mui/material';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import SettingsIcon from '@mui/icons-material/Settings';

const Header = ({ onSettingsClick, darkMode }) => {
  return (
    <AppBar 
      position="sticky" 
      color={darkMode ? "default" : "primary"}
      elevation={4}
      sx={{
        backgroundColor: darkMode ? 'rgba(30, 30, 30, 0.9)' : 'rgba(33, 150, 243, 0.9)',
        backdropFilter: 'blur(10px)'
      }}
    >
      <Toolbar>
        <WbSunnyIcon sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Weather App
        </Typography>
        
        <IconButton 
          color="inherit" 
          onClick={onSettingsClick}
          aria-label="settings"
        >
          <SettingsIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default Header;