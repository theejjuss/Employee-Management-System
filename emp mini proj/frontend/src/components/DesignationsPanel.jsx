import React, { useState, useEffect } from "react";
import { Container, Typography, TextField, Button, List, ListItem, ListItemText, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Select } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import axios from "axios";

const DesignationsPanel = () => {
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchDesignations();
    fetchDepartments();
  }, []);

  const fetchDesignations = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/designations");
      setDesignations(response.data);
    } catch (error) {
      console.error("Error fetching designations", error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const designationData = { name, description, department_id: departmentId };

    try {
      if (editId) {
        await axios.put(`http://127.0.0.1:5000/designations/${editId}`, designationData);
      } else {
        await axios.post("http://127.0.0.1:5000/designations", designationData);
      }
      setName("");
      setDescription("");
      setDepartmentId("");
      setEditId(null);
      fetchDesignations();
    } catch (error) {
      console.error("Error saving designation", error);
    }
  };

  const handleEdit = (designation) => {
    setEditId(designation.id);
    setName(designation.name);
    setDescription(designation.description);
    setDepartmentId(designation.department_id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/designations/${id}`);
      fetchDesignations();
    } catch (error) {
      console.error("Error deleting designation", error);
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Manage Designations
      </Typography>
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px", padding: "10px", background: "#f9f9f9", borderRadius: "8px" }}>
        <TextField fullWidth size="small" label="Designation Name" value={name} onChange={(e) => setName(e.target.value)} required margin="dense" />
        <TextField fullWidth size="small" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} margin="dense" />
        <Select fullWidth size="small" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} displayEmpty>
          <MenuItem value="">Select Department</MenuItem>
          {departments.map((dept) => (
            <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
          ))}
        </Select>
        <Button type="submit" variant="contained" color="primary" fullWidth size="small" style={{ marginTop: "10px" }}>
          {editId ? "Update" : "Add"} Designation
        </Button>
      </form>
      <List>
        {designations.map((designation) => (
          <ListItem key={designation.id} secondaryAction={
            <>
              <IconButton edge="end" onClick={() => handleEdit(designation)}>
                <Edit />
              </IconButton>
              <IconButton edge="end" onClick={() => handleDelete(designation.id)}>
                <Delete />
              </IconButton>
            </>
          }>
            <ListItemText primary={designation.name} secondary={designation.description} />
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export default DesignationsPanel;