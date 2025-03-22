import React, { useState, useEffect } from "react";
import {
  Container, Typography, Button, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Dialog, DialogActions, DialogContent, 
  DialogTitle, TextField, IconButton
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import axios from "axios";

const Department = () => {
  const [departments, setDepartments] = useState([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentDept, setCurrentDept] = useState({ id: "", name: "" });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const handleOpen = (dept = null) => {
    if (dept) {
      setEditMode(true);
      setCurrentDept(dept);
    } else {
      setEditMode(false);
      setCurrentDept({ id: "", name: "" });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentDept({ id: "", name: "" });
  };

  const handleSave = async () => {
    try {
      if (editMode) {
        await axios.put(`http://127.0.0.1:5000/departments/${currentDept.id}`, { name: currentDept.name });
      } else {
        await axios.post("http://127.0.0.1:5000/departments", { name: currentDept.name });
      }
      fetchDepartments();
      handleClose();
    } catch (error) {
      console.error("Error saving department:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this department?")) {
      try {
        await axios.delete(`http://127.0.0.1:5000/departments/${id}`);
        fetchDepartments();
      } catch (error) {
        console.error("Error deleting department:", error);
      }
    }
  };

  return (
    <Container sx={{ padding: "20px", marginTop: "20px", maxWidth: "800px" }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", color: "#333" }}>
        Manage Departments
      </Typography>
      <Button variant="contained" color="primary" onClick={() => handleOpen()} sx={{ marginBottom: 2 }}>
        + Add New Department
      </Button>

      <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ backgroundColor: "#1976D2" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", color: "white" }}>S No</TableCell>
              <TableCell sx={{ fontWeight: "bold", color: "white" }}>Department</TableCell>
              <TableCell sx={{ fontWeight: "bold", color: "white" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departments.map((dept, index) => (
              <TableRow key={dept.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{dept.name}</TableCell>
                <TableCell>
                  <IconButton color="success" onClick={() => handleOpen(dept)}>
                    <Edit />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(dept.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog for Add/Edit */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editMode ? "Edit Department" : "Add Department"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Department Name"
            variant="outlined"
            value={currentDept.name}
            onChange={(e) => setCurrentDept({ ...currentDept, name: e.target.value })}
            sx={{ marginTop: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="secondary">Cancel</Button>
          <Button onClick={handleSave} color="primary" variant="contained">
            {editMode ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Department;
