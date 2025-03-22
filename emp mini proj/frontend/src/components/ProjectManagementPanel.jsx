import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import axios from "axios";

const ProjectManagementPanel = () => {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("pending");
  const [managerId, setManagerId] = useState("");
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [editMode, setEditMode] = useState(false); // Track edit mode

  useEffect(() => {
    fetchProjects();
    fetchDepartments();
    fetchManagers();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/projects");
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects", error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments", error);
    }
  };

  const fetchManagers = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/managers");
      setManagers(response.data);
    } catch (error) {
      console.error("Error fetching managers", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const projectData = {
      id: projectId,
      name,
      description,
      department_id: departmentId,
      start_date: startDate,
      end_date: endDate,
      status,
      manager_id: managerId,
    };

    try {
      if (editMode) {
        // Update existing project
        await axios.put(`http://127.0.0.1:5000/projects/${projectId}`, projectData);
        setSuccessMessage("Project updated successfully!");
      } else {
        // Add new project
        await axios.post("http://127.0.0.1:5000/projects", projectData);
        setSuccessMessage("Project added successfully!");
      }
      setOpenSnackbar(true);
      resetForm();
      fetchProjects(); // Refresh the project list
    } catch (error) {
      console.error("Error saving project:", error);
      setErrorMessage("Failed to save project. Please try again.");
      setOpenSnackbar(true);
    }
  };

  const handleEdit = (project) => {
    setEditMode(true);
    setProjectId(project.id);
    setName(project.name);
    setDescription(project.description);
    setDepartmentId(project.department_id);
    setStartDate(project.start_date);
    setEndDate(project.end_date);
    setStatus(project.status);
    setManagerId(project.manager_id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/projects/${id}`);
      setSuccessMessage("Project deleted successfully!");
      setOpenSnackbar(true);
      fetchProjects(); // Refresh the project list
    } catch (error) {
      console.error("Error deleting project:", error);
      setErrorMessage("Failed to delete project. Please try again.");
      setOpenSnackbar(true);
    }
  };

  const resetForm = () => {
    setProjectId("");
    setName("");
    setDescription("");
    setDepartmentId("");
    setStartDate("");
    setEndDate("");
    setStatus("pending");
    setManagerId("");
    setEditMode(false);
  };

  const handleSnackbarClose = () => {
    setOpenSnackbar(false);
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>Manage Projects</Typography>

      {/* Add/Edit Project Form */}
      <Typography variant="h5" gutterBottom>{editMode ? "Edit Project" : "Add New Project"}</Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Project ID"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          required
          disabled={editMode} // Disable ID field in edit mode
        />
        <TextField
          fullWidth
          label="Project Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <TextField
          fullWidth
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          multiline
        />
        <Select
          fullWidth
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          displayEmpty
        >
          <MenuItem value="">Select Department</MenuItem>
          {departments.map((dept) => (
            <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
          ))}
        </Select>
        <TextField
          fullWidth
          label="Start Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
        <TextField
          fullWidth
          label="End Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
        <Select
          fullWidth
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="in_progress">In Progress</MenuItem>
          <MenuItem value="completed">Completed</MenuItem>
        </Select>
        <Select
          fullWidth
          value={managerId}
          onChange={(e) => setManagerId(e.target.value)}
          displayEmpty
        >
          <MenuItem value="">Select Manager</MenuItem>
          {managers.map((manager) => (
            <MenuItem key={manager.id} value={manager.id}>
              {manager.name}
            </MenuItem>
          ))}
        </Select>
        <Button type="submit" variant="contained" color="primary" fullWidth>
          {editMode ? "Update Project" : "Add Project"}
        </Button>
        {editMode && (
          <Button variant="outlined" color="secondary" fullWidth onClick={resetForm} sx={{ mt: 2 }}>
            Cancel Edit
          </Button>
        )}
      </form>

      {/* Projects List */}
      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>Projects List</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Manager</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.id}</TableCell>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.description}</TableCell>
                <TableCell>{departments.find((dept) => dept.id === project.department_id)?.name || "N/A"}</TableCell>
                <TableCell>{project.start_date}</TableCell>
                <TableCell>{project.end_date}</TableCell>
                <TableCell>{project.status}</TableCell>
                <TableCell>{managers.find((manager) => manager.id === project.manager_id)?.name || "N/A"}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(project)}>
                    <Edit />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(project.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Snackbar for Success or Error Message */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        message={successMessage || errorMessage}
      />
    </Container>
  );
};

export default ProjectManagementPanel;