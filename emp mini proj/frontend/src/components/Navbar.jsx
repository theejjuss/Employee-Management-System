import React, { useState } from "react";
import { AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemIcon, ListItemText, IconButton, Box, CssBaseline } from "@mui/material";
import { Menu, Dashboard, People, Settings,Business, Logout } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const drawerWidth = 240;

const Sidebar = ({ role, open, toggleDrawer }) => {
  const navigate = useNavigate();
  const menuItems = {
    admin: [
      { text: "Dashboard", icon: <Dashboard />, path: "/admin/dashboard" },
      { text: "Manage Employees", icon: <People />, path: "/employee-work" },
      { text: "Manage Departments", icon: <Business />, path: "/department" },
      { text: "Manage Designations", icon: <Business />, path: "/designation" },
      { text: "Manage Projects", icon: <Business />, path: "/projects-management" },
      { text: "Assign Projects", icon: <Business />, path: "/projects" },
      { text: "Settings", icon: <Settings />, path: "/admin/settings" },
    ],
      
    manager: [
      { text: "Dashboard", icon: <Dashboard />, path: "/manager/dashboard" },
      { text: "Team", icon: <People />, path: "/manager/team" },
      { text: "Settings", icon: <Settings />, path: "/manager/settings" },
      { text: "Assign Projects", icon: <Business />, path: "/projects" },
    ],
    employee: [
      { text: "Dashboard", icon: <Dashboard />, path: "/employee/dashboard" },
      { text: "Profile", icon: <People />, path: "/employee/profile" },
      { text: "Settings", icon: <Settings />, path: "/employee/settings" },
    ],
  };

  return (
    <Drawer
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "#1e1e2d",
          color: "white",
        },
      }}
      variant="persistent"
      anchor="left"
      open={open}
    >
      <List>
        {menuItems[role].map((item, index) => (
          <ListItem button key={index} onClick={() => navigate(item.path)}>
            <ListItemIcon sx={{ color: "white" }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        <ListItem button onClick={() => { localStorage.clear(); navigate("/login"); }}>
          <ListItemIcon sx={{ color: "white" }}><Logout /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Drawer>
  );
};

const Navbar = ({ role }) => {
  const [open, setOpen] = useState(false);
  const toggleDrawer = () => setOpen(!open);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ width: `calc(100% - ${open ? drawerWidth : 0}px)`, ml: `${open ? drawerWidth : 0}px`, backgroundColor: "#1f4e78" }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="menu" onClick={toggleDrawer}>
            <Menu />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Employee Management System
          </Typography>
          <IconButton color="inherit" onClick={handleLogout}>
            <Logout />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Sidebar role={role} open={open} toggleDrawer={toggleDrawer} />
    </Box>
  );
};

export default Navbar;
