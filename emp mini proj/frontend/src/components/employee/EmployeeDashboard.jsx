import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Divider,
  Grid,
  CircularProgress,
  Box,
  LinearProgress,
  Tooltip,
} from "@mui/material";
import axios from "axios";
import Navbar from "../Navbar";
import { Work, Email, Business, Assignment, Warning } from "@mui/icons-material";

const EmployeeDashboard = () => {
  const [employeeData, setEmployeeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployeeData = async () => {
      const empId = localStorage.getItem("employee_id");

      if (!empId) {
        console.error("No Employee ID found in localStorage");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`http://127.0.0.1:5000/employee/dashboard/${empId}`);
        console.log("API Response:", response.data);

        if (response.data && response.data.emp_id) {
          setEmployeeData(response.data);
        } else {
          console.error("Invalid response format or no employee data found");
        }
      } catch (error) {
        console.error("Error fetching employee data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeData();
  }, []);

  // Function to calculate deadline proximity and progress
  const getDeadlineProgress = (startDate, endDate, status) => {
    const today = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Total duration of the project in milliseconds
    const totalDuration = end - start;

    // Time elapsed so far in milliseconds
    const elapsedTime = today - start;

    // Calculate progress percentage
    const progress = Math.min((elapsedTime / totalDuration) * 100, 100);

    // Calculate days left
    const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

    // Determine if the deadline is near
    const isNearDeadline = daysLeft <= 7 && status !== "completed";

    return { progress, daysLeft, isNearDeadline };
  };

  return (
    <div>
      <Navbar role="employee" />
      <Container style={{ padding: "20px", marginTop: "80px" }}>
        {/* Welcome Banner */}
        <Box
          sx={{
            background: "linear-gradient(45deg, #3f51b5, #2196f3)",
            color: "white",
            padding: "20px",
            borderRadius: "10px",
            textAlign: "center",
            mb: 4,
          }}
        >
          <Typography variant="h4" gutterBottom>
            Welcome, {employeeData ? `${employeeData.first_name} ${employeeData.last_name}` : "Employee"}
          </Typography>
          <Typography variant="subtitle1">
            Here’s your dashboard with all the important details.
          </Typography>
        </Box>

        {loading ? (
          // Loading Spinner
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : employeeData ? (
          <Grid container spacing={3}>
            {/* Employee Details Card */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  boxShadow: 3,
                  borderRadius: 3,
                  transition: "transform 0.3s",
                  "&:hover": { transform: "scale(1.02)" },
                }}
              >
                <CardContent>
                  <Typography variant="h5" gutterBottom>
                    <Business sx={{ verticalAlign: "middle", mr: 1 }} />
                    Employee Details
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    <Email sx={{ verticalAlign: "middle", mr: 1 }} />
                    <strong>Email:</strong> {employeeData.email}
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    <Business sx={{ verticalAlign: "middle", mr: 1 }} />
                    <strong>Department:</strong> {employeeData.department_name || "Not Assigned"}
                  </Typography>
                  <Typography variant="body1">
                    <Work sx={{ verticalAlign: "middle", mr: 1 }} />
                    <strong>Designation:</strong> {employeeData.designation_name || "Not Assigned"}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Assigned Projects Card */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  boxShadow: 3,
                  borderRadius: 3,
                  transition: "transform 0.3s",
                  "&:hover": { transform: "scale(1.02)" },
                }}
              >
                <CardContent>
                  <Typography variant="h5">
                    <Assignment sx={{ verticalAlign: "middle", mr: 1 }} />
                    Assigned Projects
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <List>
                    {employeeData.projects && employeeData.projects.length > 0 ? (
                      employeeData.projects.map((project) => {
                        const { progress, daysLeft, isNearDeadline } = getDeadlineProgress(
                          project.start_date,
                          project.end_date,
                          project.status
                        );

                        // Determine progress bar color based on status and deadline proximity
                        let progressColor = "#bdbdbd"; // Default gray
                        if (project.status === "completed") {
                          progressColor = "#4caf50"; // Green for completed projects
                        } else if (isNearDeadline) {
                          progressColor = "#ff4444"; // Red for near deadline
                        } else if (project.status === "in_progress") {
                          progressColor = "#ffc107"; // Yellow for in progress
                        }

                        return (
                          <ListItem key={project.id} sx={{ py: 1, flexDirection: "column", alignItems: "start" }}>
                            <ListItemText
                              primary={project.name}
                              secondary={`Status: ${project.status}`}
                            />
                            {/* Pending Projects Bar */}
                            <Box sx={{ width: "100%", mt: 1 }}>
                              <Tooltip title={`${Math.round(progress)}% completed`} arrow>
                                <LinearProgress
                                  variant="determinate"
                                  value={progress} // Progress percentage
                                  sx={{
                                    height: "10px",
                                    borderRadius: "5px",
                                    backgroundColor: "#e0e0e0", // Background color
                                    "& .MuiLinearProgress-bar": {
                                      backgroundColor: progressColor, // Dynamic progress bar color
                                    },
                                  }}
                                />
                              </Tooltip>
                              <Typography variant="caption" sx={{ mt: 1, color: isNearDeadline ? "error.main" : "text.secondary" }}>
                                <Warning sx={{ verticalAlign: "middle", fontSize: "1rem", mr: 1 }} />
                                {isNearDeadline
                                  ? `Deadline in ${daysLeft} days!`
                                  : `Deadline in ${daysLeft} days`}
                              </Typography>
                            </Box>
                          </ListItem>
                        );
                      })
                    ) : (
                      <Typography variant="body1" sx={{ textAlign: "center", color: "text.secondary" }}>
                        No projects assigned yet
                      </Typography>
                    )}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        ) : (
          <Typography variant="body1" sx={{ textAlign: "center", color: "text.secondary" }}>
            No employee data found.
          </Typography>
        )}
      </Container>
    </div>
  );
};

export default EmployeeDashboard;