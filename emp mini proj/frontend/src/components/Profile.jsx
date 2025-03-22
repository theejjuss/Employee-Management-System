import React, { useState, useEffect } from "react";
import { Container, Typography, Card, CardContent, TextField, Button, Divider } from "@mui/material";
import axios from "axios";

const Profile = () => {
  const [profile, setProfile] = useState({});
  const [updatedProfile, setUpdatedProfile] = useState({});
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    const empId = localStorage.getItem("employee_id");
    try {
      const response = await axios.get(`http://127.0.0.1:5000/employee/profile/${empId}`);
      setProfile(response.data);
      setUpdatedProfile(response.data);
    } catch (error) {
      console.error("Error fetching profile data:", error);
    }
  };

  const handleUpdateProfile = async () => {
    const empId = localStorage.getItem("employee_id");
    try {
      await axios.put(`http://127.0.0.1:5000/employee/profile/update/${empId}`, {
        last_name: updatedProfile.last_name,
        emergency_no: updatedProfile.emergency_no,
      });
      alert("Profile updated successfully!");
      fetchProfileData();
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleChangePassword = async () => {
    const empId = localStorage.getItem("employee_id");
    try {
      await axios.put(`http://127.0.0.1:5000/employee/profile/change-password/${empId}`, {
        old_password: oldPassword,
        new_password: newPassword,
      });
      alert("Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
    }
  };

  return (
    <Container style={{ padding: "20px", marginTop: "80px" }}>
      <Card sx={{ boxShadow: 3, borderRadius: 3, p: 3 }}>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Profile
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <TextField varient="contained" label="Email" value={profile.email} fullWidth disabled sx={{ mb: 2 }} />
          <TextField label="First Name" value={profile.first_name} fullWidth disabled sx={{ mb: 2 }} />
          <TextField
            label="Last Name"
            value={updatedProfile.last_name || ""}
            fullWidth
            onChange={(e) => setUpdatedProfile({ ...updatedProfile, last_name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Mobile Number"
            value={updatedProfile.emergency_no || ""}
            fullWidth
            onChange={(e) => setUpdatedProfile({ ...updatedProfile, emergency_no: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" color="primary" onClick={handleUpdateProfile} sx={{ mb: 3 }}>
            Update Profile
          </Button>
          
          <Typography variant="h6" gutterBottom>Change Password</Typography>
          <Divider sx={{ mb: 2 }} />
          <TextField
            label="Old Password"
            type="password"
            fullWidth
            onChange={(e) => setOldPassword(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            label="New Password"
            type="password"
            fullWidth
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" color="secondary" onClick={handleChangePassword}>
            Change Password
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Profile;
