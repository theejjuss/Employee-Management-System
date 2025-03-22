import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Card,
  CardContent,
  Grid,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Edit, Delete, PersonAdd, People } from "@mui/icons-material"; // Added People icon
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import Navbar from "./Navbar"; // Import the Navbar component

const EmployeeWorkPanel = () => {
  const [employeeWork, setEmployeeWork] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [designationId, setDesignationId] = useState("");
  const [dateOfJoining, setDateOfJoining] = useState("");
  const [salary, setSalary] = useState("");
  const [workLocation, setWorkLocation] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("active");
  const [editId, setEditId] = useState(null);
  const [viewEmployees, setViewEmployees] = useState(false); // State to toggle employee list
  const [selectedEmployee, setSelectedEmployee] = useState(null); // State for selected employee
  const [editEmployeeDialogOpen, setEditEmployeeDialogOpen] = useState(false); // State for edit dialog

  const navigate = useNavigate(); // Initialize useNavigate

  useEffect(() => {
    fetchEmployeeWork();
    fetchEmployees();
    fetchDepartments();
    fetchDesignations();
  }, []);

  const fetchEmployeeWork = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/employee-work");
      setEmployeeWork(response.data);
    } catch (error) {
      console.error("Error fetching employee work details", error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/employees");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees", error);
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

  const fetchDesignations = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/designations");
      setDesignations(response.data);
    } catch (error) {
      console.error("Error fetching designations", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const workData = {
      employee_id: Number(employeeId),
      department_id: Number(departmentId),
      designation_id: Number(designationId),
      date_of_joining: dateOfJoining,
      salary: parseFloat(salary),
      work_location: workLocation,
      employment_status: employmentStatus,
    };

    try {
      if (editId) {
        // Update existing employee work details
        await axios.put(`http://127.0.0.1:5000/employee-work/${editId}`, workData);
      } else {
        // Add new employee work details
        await axios.post("http://127.0.0.1:5000/employee-work", workData);
      }
      resetForm();
      fetchEmployeeWork(); // Refresh the list
    } catch (error) {
      console.error("Error saving employee work details", error);
      alert("Failed to save employee work details.");
    }
  };

  const handleEdit = (work) => {
    setEditId(work.employee_id);
    setEmployeeId(work.employee_id);
    setDepartmentId(work.department_id);
    setDesignationId(work.designation_id);
    setDateOfJoining(work.date_of_joining);
    setSalary(work.salary);
    setWorkLocation(work.work_location);
    setEmploymentStatus(work.employment_status);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/employee-work/${id}`);
      fetchEmployeeWork(); // Refresh the list
    } catch (error) {
      console.error("Error deleting employee work details", error);
    }
  };

  const resetForm = () => {
    setEmployeeId("");
    setDepartmentId("");
    setDesignationId("");
    setDateOfJoining("");
    setSalary("");
    setWorkLocation("");
    setEmploymentStatus("active");
    setEditId(null);
  };

  const handleViewEmployees = () => {
    setViewEmployees(!viewEmployees); // Toggle employee list visibility
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setEditEmployeeDialogOpen(true);
  };

  const handleDeleteEmployee = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/employees/${id}`);
      fetchEmployees(); // Refresh the employee list
    } catch (error) {
      console.error("Error deleting employee:", error);
    }
  };

  const handleUpdateEmployee = async () => {
    try {
      await axios.put(`http://127.0.0.1:5000/employees/${selectedEmployee.emp_id}`, selectedEmployee);
      setEditEmployeeDialogOpen(false);
      fetchEmployees(); // Refresh the employee list
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      {/* Include the Navbar */}
      <Navbar role="admin" /> {/* Pass the role as "admin" */}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          marginTop: "64px", // Adjust margin to account for the AppBar height
        }}
      >
        <Container>
          <Typography variant="h4" gutterBottom>
            Manage Employee Work
          </Typography>

          {/* Add/Edit Employee Work Form */}
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h5" gutterBottom>
                  {editId ? "Edit Employee Work" : "Add Employee Work"}
                </Typography>
                <Box>
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<PersonAdd />}
                    onClick={() => navigate("/register")} // Navigate to /register
                    sx={{ mr: 2 }}
                  >
                    Register New Employee
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<People />}
                    onClick={handleViewEmployees} // Toggle employee list
                  >
                    {viewEmployees ? "Hide Employees" : "View Employees"}
                  </Button>
                </Box>
              </Box>
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Select
                      fullWidth
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      displayEmpty
                      required
                    >
                      <MenuItem value="">Select Employee</MenuItem>
                      {employees.map((emp) => (
                        <MenuItem key={emp.emp_id} value={emp.emp_id}>
                          {emp.first_name} {emp.last_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Select
                      fullWidth
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      displayEmpty
                      required
                    >
                      <MenuItem value="">Select Department</MenuItem>
                      {departments.map((dept) => (
                        <MenuItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Select
                      fullWidth
                      value={designationId}
                      onChange={(e) => setDesignationId(e.target.value)}
                      displayEmpty
                      required
                    >
                      <MenuItem value="">Select Designation</MenuItem>
                      {designations.map((des) => (
                        <MenuItem key={des.id} value={des.id}>
                          {des.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Date of Joining"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      value={dateOfJoining}
                      onChange={(e) => setDateOfJoining(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Salary"
                      type="number"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Work Location"
                      value={workLocation}
                      onChange={(e) => setWorkLocation(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Select
                      fullWidth
                      value={employmentStatus}
                      onChange={(e) => setEmploymentStatus(e.target.value)}
                      required
                    >
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="on_leave">On Leave</MenuItem>
                      <MenuItem value="resigned">Resigned</MenuItem>
                    </Select>
                  </Grid>
                </Grid>
                <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
                  {editId ? "Update" : "Add"} Work Details
                </Button>
                {editId && (
                  <Button variant="outlined" color="secondary" fullWidth onClick={resetForm} sx={{ mt: 2 }}>
                    Cancel Edit
                  </Button>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Employee Work List */}
          <Typography variant="h5" gutterBottom>
            Employee Work List
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Designation</TableCell>
                  <TableCell>Date of Joining</TableCell>
                  <TableCell>Salary</TableCell>
                  <TableCell>Work Location</TableCell>
                  <TableCell>Employment Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employeeWork.map((work) => (
                  <TableRow key={work.employee_id}>
                    <TableCell>
                      {employees.find((emp) => emp.emp_id === work.employee_id)?.first_name}{" "}
                      {employees.find((emp) => emp.emp_id === work.employee_id)?.last_name}
                    </TableCell>
                    <TableCell>
                      {departments.find((dept) => dept.id === work.department_id)?.name}
                    </TableCell>
                    <TableCell>
                      {designations.find((des) => des.id === work.designation_id)?.name}
                    </TableCell>
                    <TableCell>{work.date_of_joining}</TableCell>
                    <TableCell>{work.salary}</TableCell>
                    <TableCell>{work.work_location}</TableCell>
                    <TableCell>{work.employment_status}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(work)}>
                        <Edit />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(work.employee_id)}>
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Employee List */}
          {viewEmployees && (
            <>
              <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
                Employee List
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>First Name</TableCell>
                      <TableCell>Last Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Emergency Contact</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.emp_id}>
                        <TableCell>{employee.emp_id}</TableCell>
                        <TableCell>{employee.first_name}</TableCell>
                        <TableCell>{employee.last_name}</TableCell>
                        <TableCell>{employee.email}</TableCell>
                        <TableCell>{employee.emergency_no}</TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleEditEmployee(employee)}>
                            <Edit />
                          </IconButton>
                          <IconButton onClick={() => handleDeleteEmployee(employee.emp_id)}>
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* Edit Employee Dialog */}
          <Dialog open={editEmployeeDialogOpen} onClose={() => setEditEmployeeDialogOpen(false)}>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogContent>
              {selectedEmployee && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={selectedEmployee.first_name}
                      onChange={(e) =>
                        setSelectedEmployee({ ...selectedEmployee, first_name: e.target.value })
                      }
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={selectedEmployee.last_name}
                      onChange={(e) =>
                        setSelectedEmployee({ ...selectedEmployee, last_name: e.target.value })
                      }
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={selectedEmployee.email}
                      onChange={(e) =>
                        setSelectedEmployee({ ...selectedEmployee, email: e.target.value })
                      }
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Emergency Contact"
                      value={selectedEmployee.emergency_no}
                      onChange={(e) =>
                        setSelectedEmployee({ ...selectedEmployee, emergency_no: e.target.value })
                      }
                    />
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditEmployeeDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateEmployee} color="primary">
                Update
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </Box>
  );
};

export default EmployeeWorkPanel;