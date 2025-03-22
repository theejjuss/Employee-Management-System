import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  CircularProgress,
  LinearProgress,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Drawer,
} from "@mui/material";
import axios from "axios";
import Navbar from "../Navbar";
import { Outlet, useNavigate } from "react-router-dom"; // Import Outlet and useNavigate

const ManagerDashboard = () => {
  const [stats, setStats] = useState({});
  const [team, setTeam] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const managerId = localStorage.getItem("employee_id");
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsResponse = await axios.get(`http://127.0.0.1:5000/manager/stats/${managerId}`);
        setStats(statsResponse.data);

        const teamResponse = await axios.get(`http://127.0.0.1:5000/manager/team/${managerId}`);
        setTeam(teamResponse.data);

        const projectsResponse = await axios.get(`http://127.0.0.1:5000/manager/projects/${managerId}`);
        setProjects(projectsResponse.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [managerId]);

  const handleView = (employee) => {
    setSelectedEmployee(employee);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedEmployee(null);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Navbar role="manager" />
      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, marginTop: "64px" }}>
        <Container>
          {/* Render the Outlet for nested routes */}
          <Outlet />
          {/* Default Dashboard Content */}
          {!window.location.pathname.includes("/projects") && (
            <>
              <Typography variant="h4" gutterBottom>Manager Dashboard</Typography>
              {loading ? (
                <CircularProgress />
              ) : (
                <>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6">Total Employees</Typography>
                          <Typography variant="h4">{stats.total_employees || 0}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6">Active Projects</Typography>
                          <Typography variant="h4">{stats.active_projects || 0}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6">Pending Tasks</Typography>
                          <Typography variant="h4">{stats.pending_tasks || 0}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                  <Typography variant="h5" sx={{ mt: 4 }}>Team Members</Typography>
                  <TableContainer component={Paper} sx={{ mb: 4 }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Designation</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {team.map((member) => (
                          <TableRow key={member.emp_id}>
                            <TableCell>{member.first_name} {member.last_name}</TableCell>
                            <TableCell>{member.designation}</TableCell>
                            <TableCell>
                              <Button variant="contained" size="small" onClick={() => handleView(member)}>View</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <Typography variant="h5">Project Progress</Typography>
                  {projects.map((project) => (
                    <Box key={project.id} sx={{ mb: 3 }}>
                      <Typography variant="h6">{project.name}</Typography>
                      <LinearProgress variant="determinate" value={project.progress} sx={{ height: 10, borderRadius: 5 }} />
                      <Typography variant="body2">{Math.round(project.progress)}% completed</Typography>
                    </Box>
                  ))}
                </>
              )}
            </>
          )}
        </Container>
        {/* Employee Details Dialog */}
        <Dialog open={open} onClose={handleClose}>
          <DialogTitle>Employee Details</DialogTitle>
          <DialogContent>
            {selectedEmployee && (
              <>
                <Typography><strong>Name:</strong> {selectedEmployee.first_name} {selectedEmployee.last_name}</Typography>
                <Typography><strong>Designation:</strong> {selectedEmployee.designation}</Typography>
                <Typography><strong>Email:</strong> {selectedEmployee.email || "N/A"}</Typography>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ManagerDashboard;