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
  Button,
  Modal,
} from "@mui/material";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import Navbar from "../Navbar"; // Import the Navbar component

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [employeeDistribution, setEmployeeDistribution] = useState([]);
  const [recentActivity, setRecentActivity] = useState({});
  const [infoModalOpen, setInfoModalOpen] = useState(false); // State for modal visibility

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsResponse = await axios.get("http://127.0.0.1:5000/admin/dashboard/stats");
      setStats(statsResponse.data);

      const distributionResponse = await axios.get("http://127.0.0.1:5000/admin/dashboard/employee-distribution");
      setEmployeeDistribution(distributionResponse.data);

      const activityResponse = await axios.get("http://127.0.0.1:5000/admin/dashboard/recent-activity");
      setRecentActivity(activityResponse.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  // Function to open the modal
  const handleOpenInfoModal = () => {
    setInfoModalOpen(true);
  };

  // Function to close the modal
  const handleCloseInfoModal = () => {
    setInfoModalOpen(false);
  };

  // Information to display in the modal
  const infoContent = (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        ID Formats and Restrictions
      </Typography>
      <Typography variant="body1">
        <strong>Admin ID</strong>: Starts with 001 (e.g., 001, 002, 003, etc.).
      </Typography>
      <Typography variant="body1">
        <strong>Manager ID</strong>: Starts with 101 (e.g., 101, 102, 103, etc.).
      </Typography>
      <Typography variant="body1">
        <strong>Employee ID</strong>: Starts with 1001 (e.g., 1001, 1002, 1003, etc.).
      </Typography>
      <Typography variant="body1">
        <strong>Department ID</strong>: Starts with 2001 (e.g., 2001, 2002, 2003, etc.).
      </Typography>
      <Typography variant="body1">
        <strong>Designation ID</strong>: Starts with 3001 (e.g., 3001, 3002, 3003, etc.).
      </Typography>
      <Typography variant="body1">
        <strong>Project ID</strong>: Starts with 4001 (e.g., 4001, 4002, 4003, etc.).
      </Typography>
      <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
        Restrictions
      </Typography>
      <Typography variant="body1">
        - Only admins can add admins, managers, departments, and designations.
      </Typography>
      <Typography variant="body1">
        - Managers and employees must be assigned to existing departments.
      </Typography>
      <Typography variant="body1">
        - Departments and designations cannot be deleted if they have assigned employees or managers.
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      {/* Include the Navbar */}
      <Navbar role="admin" /> {/* Pass the role as "admin" */}

      {/* Dashboard Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          marginLeft: `24px`, // Adjust margin to account for the sidebar width
          marginTop: "64px", // Adjust margin to account for the AppBar height
        }}
      >
        <Container>
          {/* Info for Admin Button */}
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpenInfoModal}
            sx={{ mb: 3 }}
          >
            Info for Admin
          </Button>

          {/* Modal for Info */}
          <Modal
            open={infoModalOpen}
            onClose={handleCloseInfoModal}
            aria-labelledby="info-modal-title"
            aria-describedby="info-modal-description"
          >
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: 600,
                bgcolor: "background.paper",
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
              }}
            >
              {infoContent}
              <Button
                variant="contained"
                color="primary"
                onClick={handleCloseInfoModal}
                sx={{ mt: 2 }}
              >
                Close
              </Button>
            </Box>
          </Modal>

          <Typography variant="h4" gutterBottom>
            Admin Dashboard
          </Typography>

          {/* Key Statistics */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Total Employees</Typography>
                  <Typography variant="h4">{stats.total_employees}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Total Departments</Typography>
                  <Typography variant="h4">{stats.total_departments}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Total Projects</Typography>
                  <Typography variant="h4">{stats.total_projects}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Active Employees</Typography>
                  <Typography variant="h4">{stats.active_employees}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Employee Distribution by Department */}
          <Typography variant="h5" gutterBottom>
            Employee Distribution by Department
          </Typography>
          <Paper elevation={3} sx={{ p: 2, mb: 4 }}>
            <BarChart width={800} height={300} data={employeeDistribution}>
              <XAxis dataKey="department" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="employee_count" fill="#8884d8" />
            </BarChart>
          </Paper>

          {/* Recent Activity */}
          <Typography variant="h5" gutterBottom>
            Recent Activity
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Recently Added Employees</Typography>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>ID</TableCell>
                          <TableCell>Name</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentActivity.recent_employees?.map((emp) => (
                          <TableRow key={emp.emp_id}>
                            <TableCell>{emp.emp_id}</TableCell>
                            <TableCell>{emp.first_name} {emp.last_name}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6">Recently Updated Projects</Typography>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>ID</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentActivity.recent_projects?.map((project) => (
                          <TableRow key={project.id}>
                            <TableCell>{project.id}</TableCell>
                            <TableCell>{project.name}</TableCell>
                            <TableCell>{project.status}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default AdminDashboard;