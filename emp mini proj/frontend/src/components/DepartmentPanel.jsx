import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
} from "@mui/material";
import { Edit, Delete, Visibility } from "@mui/icons-material";
import axios from "axios";

const DepartmentsPanel = () => {
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [deptId, setDeptId] = useState(""); // New Department ID field
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [managerId, setManagerId] = useState(""); // Manager ID state
  const [editId, setEditId] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewDept, setViewDept] = useState(null);

  useEffect(() => {
    fetchDepartments();
    fetchManagers();
  }, []);

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments", error);
    }
  };

  // Fetch managers
  const fetchManagers = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/managers");
      setManagers(response.data);
    } catch (error) {
      console.error("Error fetching managers", error);
    }
  };

  // Handle form submission (Add/Update department)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const departmentData = { id: deptId, name, description, manager_id: managerId };

    try {
      if (editId) {
        await axios.put(`http://127.0.0.1:5000/departments/${editId}`, departmentData);
      } else {
        await axios.post("http://127.0.0.1:5000/departments", departmentData);
      }

      // Reset form fields
      resetForm();
      fetchDepartments(); // Refresh the list
    } catch (error) {
      console.error("Error saving department", error);
    }
  };

  // Handle edit
  const handleEdit = (department) => {
    setEditId(department.id);
    setDeptId(department.id); // Populate ID for editing
    setName(department.name);
    setDescription(department.description);
    setManagerId(department.manager_id || ""); // Reset manager ID if not assigned
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/departments/${id}`);
      fetchDepartments();
    } catch (error) {
      console.error("Error deleting department", error);
    }
  };

  // Handle view
  const handleView = (department) => {
    setViewDept(department);
    setViewOpen(true);
  };

  // Reset form fields
  const resetForm = () => {
    setDeptId("");
    setName("");
    setDescription("");
    setManagerId(""); // Reset manager ID to empty
    setEditId(null);
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Manage Departments
      </Typography>

      <form
        onSubmit={handleSubmit}
        style={{
          marginBottom: "20px",
          padding: "10px",
          background: "#f9f9f9",
          borderRadius: "8px",
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Department ID"
          value={deptId}
          onChange={(e) => setDeptId(e.target.value)}
          required
          margin="dense"
        />
        <TextField
          fullWidth
          size="small"
          label="Department Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          margin="dense"
        />
        <TextField
          fullWidth
          size="small"
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          margin="dense"
        />

        {/* Manager Selection */}
        <Select
          fullWidth
          size="small"
          value={managerId}
          onChange={(e) => setManagerId(e.target.value)}
          displayEmpty
          required
          margin="dense"
        >
          <MenuItem value="">Select Manager</MenuItem>
          {managers.map((manager) => (
            <MenuItem key={manager.id} value={manager.id}>
              {manager.name}
            </MenuItem>
          ))}
        </Select>

        <Button type="submit" variant="contained" color="primary" fullWidth size="small" style={{ marginTop: "10px" }}>
          {editId ? "Update" : "Add"} Department
        </Button>

        {/* Cancel Edit Button */}
        {editId && (
          <Button
            variant="outlined"
            color="secondary"
            fullWidth
            onClick={resetForm}
            style={{ marginTop: "10px" }}
          >
            Cancel Edit
          </Button>
        )}
      </form>

      <List>
        {departments.map((dept) => (
          <ListItem
            key={dept.id}
            secondaryAction={
              <>
                <IconButton edge="end" onClick={() => handleView(dept)}>
                  <Visibility />
                </IconButton>
                <IconButton edge="end" onClick={() => handleEdit(dept)}>
                  <Edit />
                </IconButton>
                <IconButton edge="end" onClick={() => handleDelete(dept.id)}>
                  <Delete />
                </IconButton>
              </>
            }
          >
            <ListItemText primary={`${dept.id}: ${dept.name}`} secondary={dept.description} />
          </ListItem>
        ))}
      </List>

      {/* View Dialog */}
      <Dialog open={viewOpen} onClose={() => setViewOpen(false)}>
        <DialogTitle>Department Details</DialogTitle>
        <DialogContent>
          {viewDept && (
            <>
              <Typography>ID: {viewDept.id}</Typography>
              <Typography>Name: {viewDept.name}</Typography>
              <Typography>Description: {viewDept.description}</Typography>
              <Typography>Manager ID: {viewDept.manager_id || "Not assigned"}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DepartmentsPanel;