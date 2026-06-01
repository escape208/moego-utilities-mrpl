import React from 'react';
import { styled, createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import { Tooltip } from '@mui/material';
import HomePage from './pages/HomePage';
import HomeIcon from '@mui/icons-material/Home';
import DatasetIcon from '@mui/icons-material/Dataset';
import EditIcon from '@mui/icons-material/Edit';
import ManageDataPage from './pages/ManageDataPage';
import BarChartIcon from '@mui/icons-material/BarChart';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import BoardingSummaryPage from './pages/BoardingSummaryPage';
import DayCareSummaryPage from './pages/DayCareSummaryPage';

function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © ' + new Date().getFullYear()} MEADOW RIDGE PET LODGE. All rights reserved.
    </Typography>
  );
}

const drawerWidth = "100%";

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    '& .MuiDrawer-paper': {
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!open && {
        overflowX: 'hidden',
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        width: theme.spacing(7),
        [theme.breakpoints.up('sm')]: {
          width: theme.spacing(9),
        },
      }),
    },
  }),
);

const defaultTheme = createTheme({
  palette: {
    primary: {
      main: '#8A4E1F',
    },
    secondary: {
      main: '#0B1215',
    }
  }
});

export default function Home() {

  const [open, setOpen] = React.useState(true);
  const [reportsOpen, setReportsOpen] = React.useState(true);

  return (
    <>
      <ThemeProvider theme={defaultTheme}>
        <Box sx={{ display: 'flex' }}>
          <CssBaseline />
          <AppBar position="absolute" open={open}>
            <Toolbar
              sx={{
                pr: '24px', // keep right padding when drawer closed
              }}>
              <Typography variant="h6" noWrap component="div">MOEGO UTILITIES</Typography>
            </Toolbar>
          </AppBar>
          <Drawer variant="permanent" open={open}>
            <Toolbar
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                px: [1],
              }}
            >
            </Toolbar>
            <List component="nav">
              <Tooltip title="Home" placement="right" followCursor>
                <ListItemButton href='/'>
                  <ListItemIcon>
                    <HomeIcon />
                  </ListItemIcon>
                  <ListItemText primary="Home" />
                </ListItemButton>
              </Tooltip>
              <Tooltip title="Manage Data" placement="right" followCursor>
                <ListItemButton href='/manage-data'>
                  <ListItemIcon>
                    <EditIcon />
                  </ListItemIcon>
                  <ListItemText primary="Manage Data" />
                </ListItemButton>
              </Tooltip>
              <Tooltip title="Reports" placement="right" followCursor>
                <ListItemButton onClick={() => setReportsOpen((prev) => !prev)}>
                  <ListItemIcon>
                    <BarChartIcon />
                  </ListItemIcon>
                  <ListItemText primary="Reports" />
                  {reportsOpen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
              </Tooltip>
              <Collapse in={reportsOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItemButton href="/boardingsummaryreport" sx={{ pl: 4, borderRadius: '8px', mb: 0.5, '&:hover': { bgcolor: 'action.hover' } }}>
                    <ListItemText primary="Boarding Summary" primaryTypographyProps={{ fontSize: '0.95rem' }} />
                  </ListItemButton>
                  <ListItemButton href="/daycaresummaryreport" sx={{ pl: 4, borderRadius: '8px', '&:hover': { bgcolor: 'action.hover' } }}>
                    <ListItemText primary="Daycare Summary" primaryTypographyProps={{ fontSize: '0.95rem' }} />
                  </ListItemButton>
                </List>
              </Collapse>
            </List>
          </Drawer>
          <Box
            component="main"
            sx={{
              backgroundColor: (theme) =>
                theme.palette.mode === 'light'
                  ? theme.palette.grey[100]
                  : theme.palette.grey[900],
              flexGrow: 1,
              height: '100vh',
              overflow: 'auto',
            }}
          >
            <Toolbar />
            <Container maxWidth="lg" sx={{ ml: 0, mt: 2, mb: 4 }}>
              <Router>
                <Routes>
                  <Route exact path="/" element={<HomePage />} />
                  <Route exact path="/manage-data" element={<ManageDataPage />} />
                  <Route exact path="/boardingsummaryreport" element={<BoardingSummaryPage />} />
                  <Route exact path="/daycaresummaryreport" element={<DayCareSummaryPage />} />
                </Routes>
              </Router>

              <Copyright sx={{ pt: 4 }} />
            </Container>
          </Box>
        </Box>
      </ThemeProvider>
    </>
  );
}
