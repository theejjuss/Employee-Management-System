import React, { useState, useEffect } from "react";
import { Container, Typography, Button, Select, MenuItem, Checkbox, ListItemText, TextField } from "@mui/material";
import axios from "axios";

const AssignProjectPanel = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [projectId, setProjectId] = useState(""); // Initially set to empty string
  const [designationId, setDesignationId] = useState("");
  const [departmentId, setDepartmentId] = useState("");

  useEffect(() => {
    fetchDepartments();
    fetchProjects(); // Fetch the list of projects when the component mounts
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/projects/search");
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects", error);
    }
  };

  const fetchEmployeesByDepartment = async (departmentId) => {
    try {
      const response = await axios.get(`http://localhost:5000/employee-work/department/${departmentId}`);
      setEmployees(response.data);
      setSelectedEmployees([]);  // Reset selected employees when department changes
      setDesignationId("");  // Reset designation ID
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("Error fetching employees");
    }
  };

  const handleDepartmentChange = (e) => {
    setDepartmentId(e.target.value);
    fetchEmployeesByDepartment(e.target.value);
  };

  const handleEmployeeChange = (event) => {
    const { value } = event.target;
    setSelectedEmployees(value);

    if (value.length > 0) {
      const employee = employees.find(emp => emp.emp_id === value[0]);
      setDesignationId(employee ? employee.designation_id : "");
    }
  };

  const handleProjectChange = (e) => {
    setProjectId(e.target.value); // This will update the selected project ID
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Log values for debugging
    console.log('Project ID:', projectId);
    console.log('Selected Employees:', selectedEmployees);
    console.log('Designation ID:', designationId);
  
    if (!projectId || selectedEmployees.length === 0 || !designationId) {
      alert("Please fill all fields.");
      return;
    }
  
    const data = {
      project_id: projectId,
      employee_ids: selectedEmployees,
      designation_id: designationId,
    };
  
    try {
      await axios.post("http://127.0.0.1:5000/assign_project", data);
      alert("Project assigned successfully!");
    } catch (error) {
      console.error("Error assigning project", error);
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>Assign Project to Employees</Typography>
      <form onSubmit={handleSubmit}>
        <Select
          fullWidth
          value={departmentId}
          onChange={handleDepartmentChange}
          displayEmpty
        >
          <MenuItem value="">Select Department</MenuItem>
          {departments.map((dept) => (
            <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
          ))}
        </Select>

        <Select
          fullWidth
          multiple
          value={selectedEmployees}
          onChange={handleEmployeeChange}
          renderValue={(selected) => selected.join(", ")}
          displayEmpty
        >
          {employees.map((employee) => (
            <MenuItem key={employee.emp_id} value={employee.emp_id}>
              <Checkbox checked={selectedEmployees.indexOf(employee.emp_id) > -1} />
              <ListItemText primary={`${employee.first_name} ${employee.last_name}`} />
            </MenuItem>
          ))}
        </Select>

        {/* Project selection dropdown */}
        <Select
          fullWidth
          value={projectId} // Controlled value
          onChange={handleProjectChange}
          displayEmpty
        >
          <MenuItem value="">Select Project</MenuItem>
          {projects.map((project) => (
            <MenuItem key={project.id} value={project.id}>
              {project.name}
            </MenuItem>
          ))}
        </Select>

        <TextField
          fullWidth
          label="Designation ID"
          value={designationId || ""}
          disabled
          required
        />

        <Button type="submit" variant="contained" color="primary" fullWidth>
          Assign Project
        </Button>
      </form>
    </Container>
  );
};

export default AssignProjectPanel;
