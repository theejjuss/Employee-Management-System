from flask import Flask, request, jsonify
import mysql.connector
import bcrypt
from flask_cors import CORS
import jwt  # For token generation (optional)
import datetime
import traceback
app = Flask(__name__)
from werkzeug.utils import secure_filename
import os

SECRET_KEY = os.getenv("SECRET_KEY", "1234")

UPLOAD_FOLDER = "profile_pics"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

CORS(app)  # Allows cross-origin requests from React

app.config["SECRET_KEY"] = "my_super_secret_key_123456"

db_config = {
    "host": "127.0.0.1",
    "user": "root",
    "password": "1234",
    "database": "Employee_data"
}

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)
        
        cur.execute("SELECT emp_id, first_name, last_name, role, password FROM employee_personal WHERE email = %s", (email,))
        user = cur.fetchone()
        
        if user and bcrypt.checkpw(password.encode('utf-8'), user["password"].encode('utf-8')):
            token = jwt.encode({"emp_id": user["emp_id"], "role": user["role"]}, SECRET_KEY, algorithm="HS256")
            
            return jsonify({
                "token": token,
                "role": user["role"],
                "employee_id": user["emp_id"],  # Ensure frontend receives correct key
                "name": f"{user['first_name']} {user['last_name']}"
            })
        else:
            return jsonify({"message": "Invalid credentials"}), 401
    
    except Exception as e:
        print("Error:", e)
        traceback.print_exc()
        return jsonify({"message": "Server error"}), 500
    
    finally:
        cur.close()
        cn.close()

@app.route("/employee/dashboard/<int:emp_id>", methods=["GET"])
def get_employee_dashboard(emp_id):
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)
        
        # Fetch employee details
        cur.execute("""
            SELECT ep.emp_id, ep.first_name, ep.last_name, ep.email, ew.department_id, ew.designation_id, 
                   d.name AS department_name, dg.name AS designation_name
            FROM employee_personal ep
            LEFT JOIN employee_work ew ON ep.emp_id = ew.employee_id
            LEFT JOIN departments d ON ew.department_id = d.id
            LEFT JOIN designations dg ON ew.designation_id = dg.id
            WHERE ep.emp_id = %s
        """, (emp_id,))
        
        employee = cur.fetchone()

        if not employee:
            return jsonify({"message": "Employee not found"}), 404

        # Fetch projects assigned to the employee
        cur.execute("""
            SELECT p.id, p.name, p.status
            FROM employee_project ep
            JOIN projects p ON ep.project_id = p.id
            WHERE ep.employee_id = %s
        """, (emp_id,))
        
        projects = cur.fetchall()

        employee["projects"] = projects  # Attach projects to employee data

        return jsonify(employee)
    
    except Exception as e:
        print("Error:", e)
        traceback.print_exc()
        return jsonify({"message": "Server error"}), 500
    
    finally:
        cur.close()
        cn.close()


@app.route("/employees", methods=["GET"])
def get_employees():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    cur.execute("SELECT emp_id, first_name, last_name, gender, email, emergency_no FROM employee_personal")
    employees = cur.fetchall()
    cn.close()
    return jsonify(employees)



@app.route("/register", methods=["POST"])
def register():
    data = request.json
    first_name = data.get("first_name")
    last_name = data.get("last_name")
    gender = data.get("gender")
    emergency_no = data.get("emergency_no")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "employee")  # Default role is employee
    emp_id = data.get("emp_id")  # Allow user to provide an ID

    hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()

    # Define role-based starting IDs
    role_start_ids = {"admin": 101, "manager": 201, "employee": 301}

    if not emp_id:  # Auto-generate ID if not provided
        cur.execute("SELECT MAX(emp_id) FROM employee_personal WHERE role = %s", (role,))
        last_id = cur.fetchone()[0]
        emp_id = role_start_ids[role] if last_id is None else last_id + 1

    try:
        cur.execute("""
            INSERT INTO employee_personal (emp_id, first_name, last_name, gender, emergency_no, email, password, role)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (emp_id, first_name, last_name, gender, emergency_no, email, hashed_password, role))

        cn.commit()
        return jsonify({"message": "Registration successful!", "emp_id": emp_id}), 201
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cur.close()
        cn.close()

# Add a department
@app.route("/departments", methods=["POST"])
def add_department():
    data = request.json
    name = data.get("name")
    description = data.get("description")
    manager_id = data.get("manager_id")
    dept_id = data.get("id")  # Allow user to provide an ID (can be empty)

    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()

    # If dept_id is provided, check if it already exists
    if dept_id:
        cur.execute("SELECT id FROM departments WHERE id = %s", (dept_id,))
        if cur.fetchone():
            return jsonify({"error": "Department ID already exists"}), 400

    # If dept_id is empty, auto-generate one
    if not dept_id:
        cur.execute("SELECT MAX(id) FROM departments")
        last_id = cur.fetchone()[0]
        dept_id = 1 if last_id is None else last_id + 1

    try:
        cur.execute("""
            INSERT INTO departments (id, name, description, manager_id)
            VALUES (%s, %s, %s, %s)
        """, (dept_id, name, description, manager_id))

        cn.commit()
        return jsonify({"message": "Department added successfully!", "id": dept_id}), 201
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cur.close()
        cn.close()
        
# Get all departments
@app.route("/departments", methods=["GET"])
def get_departments():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    cur.execute("SELECT * FROM departments")
    departments = cur.fetchall()
    cn.close()
    return jsonify(departments)

# Update a department
@app.route("/departments/<int:dept_id>", methods=["PUT"])
def update_department(dept_id):
    data = request.json
    name = data.get("name")
    description = data.get("description")

    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()

    cur.execute("UPDATE departments SET name = %s, description = %s WHERE id = %s", (name, description, dept_id))
    cn.commit()
    cn.close()
    
    return jsonify({"message": "Department updated successfully!"})

# Delete a department
@app.route("/departments/<int:dept_id>", methods=["DELETE"])
def delete_department(dept_id):
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    cur.execute("DELETE FROM departments WHERE id = %s", (dept_id,))
    cn.commit()
    cn.close()

    return jsonify({"message": "Department deleted successfully!"})

@app.route('/managers', methods=['GET'])
def get_managers():
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)

        # Fetch full name by concatenating first_name and last_name
        cur.execute("SELECT emp_id AS id, CONCAT(first_name, ' ', last_name) AS name FROM employee_personal WHERE role = 'manager'")
        managers = cur.fetchall()

        cur.close()
        cn.close()

        return jsonify(managers)
    except Exception as e:
        print("Error fetching managers:", str(e))
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

# Add a new designation
@app.route("/designations", methods=["POST"])
def add_designation():
    data = request.json
    name = data.get("name")
    department_id = data.get("department_id")
    description = data.get("description")

    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()

    try:
        cur.execute(
            "INSERT INTO designations (name, department_id, description) VALUES (%s, %s, %s)",
            (name, department_id, description),
        )
        cn.commit()
        return jsonify({"message": "Designation added successfully!"}), 201
    except mysql.connector.IntegrityError:
        return jsonify({"error": "Designation name must be unique"}), 400
    finally:
        cn.close()


# Get all designations
@app.route("/designations", methods=["GET"])
def get_designations():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    try:
        cur.execute(
            """SELECT d.id, d.name, d.description, dep.name AS department 
               FROM designations d 
               LEFT JOIN departments dep ON d.department_id = dep.id"""
        )
        designations = cur.fetchall()
        return jsonify(designations)
    except Exception as e:
        print("Error fetching designations:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()


# Update a designation
@app.route("/designations/<int:desig_id>", methods=["PUT"])
def update_designation(desig_id):
    data = request.json
    name = data.get("name")
    department_id = data.get("department_id")
    description = data.get("description")

    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()

    try:
        cur.execute(
            "UPDATE designations SET name = %s, department_id = %s, description = %s WHERE id = %s",
            (name, department_id, description, desig_id),
        )
        cn.commit()
        return jsonify({"message": "Designation updated successfully!"})
    except Exception as e:
        print("Error updating designation:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()


# Delete a designation
@app.route("/designations/<int:desig_id>", methods=["DELETE"])
def delete_designation(desig_id):
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    try:
        cur.execute("DELETE FROM designations WHERE id = %s", (desig_id,))
        cn.commit()
        return jsonify({"message": "Designation deleted successfully!"})
    except Exception as e:
        print("Error deleting designation:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

@app.route("/employee-work", methods=["GET"])
def get_employee_work():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    try:
        cur.execute("SELECT * FROM employee_work")
        data = cur.fetchall()
        return jsonify(data)
    except Exception as e:
        print("Error fetching employee work details:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

@app.route("/employee-work", methods=["POST"])
def add_employee_work():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    data = request.json
    try:
        cur.execute("""
            INSERT INTO employee_work (employee_id, department_id, designation_id, date_of_joining, salary, work_location, employment_status)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (data["employee_id"], data["department_id"], data["designation_id"], data["date_of_joining"], data["salary"], data["work_location"], data["employment_status"]))
        cn.commit()
        return jsonify({"message": "Employee work details added successfully!"})
    except Exception as e:
        print("Error adding employee work details:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

@app.route("/employee-work/<int:employee_id>", methods=["PUT"])
def update_employee_work(employee_id):
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    data = request.json
    try:
        cur.execute("""
            UPDATE employee_work
            SET department_id = %s, designation_id = %s, date_of_joining = %s, salary = %s, work_location = %s, employment_status = %s
            WHERE employee_id = %s
        """, (data["department_id"], data["designation_id"], data["date_of_joining"], data["salary"], data["work_location"], data["employment_status"], employee_id))
        cn.commit()
        return jsonify({"message": "Employee work details updated successfully!"})
    except Exception as e:
        print("Error updating employee work details:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

@app.route("/employee-work/<int:employee_id>", methods=["DELETE"])
def delete_employee_work(employee_id):
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    try:
        cur.execute("DELETE FROM employee_work WHERE employee_id = %s", (employee_id,))
        cn.commit()
        return jsonify({"message": "Employee work details deleted successfully!"})
    except Exception as e:
        print("Error deleting employee work details:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

# ✅ Get all projects
@app.route("/projects", methods=["GET"])
def get_projects():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    try:
        cur.execute("SELECT * FROM projects")
        projects = cur.fetchall()
        return jsonify(projects)
    except Exception as e:
        print("Error fetching projects:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

# ✅ Add a new project
@app.route("/projects", methods=["POST"])
def add_project():
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor(dictionary=True)
    
    data = request.get_json()
    
    # Debug log to verify received data
    print(f"Received data: {data}")
    
    try:
        # Query to insert project data
        query = """
            INSERT INTO projects (name, description, department_id, start_date, end_date, status, manager_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        # Execute the query with data from request
        cur.execute(query, (
            data['name'],
            data['description'],
            data['department_id'],
            data['start_date'],
            data['end_date'],
            data['status'],
            data['manager_id']
        ))
        
        # Commit the changes to the database
        cn.commit()
        
        return jsonify({"message": "Project added successfully!"}), 201
    
    except mysql.connector.Error as e:
        print("MySQL Error:", e)
        traceback.print_exc()
        return jsonify({"error": "MySQL Error: " + str(e)}), 500
    
    except Exception as e:
        print("Error:", str(e))
        traceback.print_exc()
        return jsonify({"error": "An unexpected error occurred: " + str(e)}), 500
    
    finally:
        cur.close()
        cn.close()

# ✅ Update an existing project
@app.route("/projects/<int:project_id>", methods=["PUT"])
def update_project(project_id):
    data = request.json
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    try:
        cur.execute("""
            UPDATE projects 
            SET name=%s, description=%s, department_id=%s, start_date=%s, end_date=%s, status=%s, manager_id=%s
            WHERE id=%s
        """, (data["name"], data["description"], data["department_id"], data["start_date"], data["end_date"], data["status"], data["manager_id"], project_id))
        cn.commit()
        return jsonify({"message": "Project updated successfully!"})
    except Exception as e:
        print("Error updating project:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

# ✅ Delete a project
@app.route("/projects/<int:project_id>", methods=["DELETE"])
def delete_project(project_id):
    cn = mysql.connector.connect(**db_config)
    cur = cn.cursor()
    try:
        cur.execute("DELETE FROM projects WHERE id = %s", (project_id,))
        cn.commit()
        return jsonify({"message": "Project deleted successfully!"})
    except Exception as e:
        print("Error deleting project:", str(e))
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        cn.close()

@app.route('/employee-work/department/<int:department_id>', methods=['GET'])
def get_employees_by_department(department_id):
    try:
        # Establish connection to database
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)

        # Fetch employees by department_id, including the designation_id from employee_work
        cur.execute("""
            SELECT e.emp_id, e.first_name, e.last_name, w.designation_id
            FROM employee_personal e
            JOIN employee_work w ON e.emp_id = w.employee_id
            WHERE w.department_id = %s
        """, (department_id,))
        employees = cur.fetchall()

        cur.close()
        cn.close()

        return jsonify(employees), 200
    except Exception as e:
        print("Error:", e)
        return jsonify({"message": "Error fetching employees"}), 500


# Assign a project to employees
@app.route('/assign_project', methods=['POST'])
def assign_project():
    try:
        # Get data from the request
        data = request.get_json()
        project_id = data.get('project_id')  # This should be an integer
        employee_ids = data.get('employee_ids')
        designation_id = data.get('designation_id')

        # Validate the incoming data
        if not project_id or not employee_ids or not designation_id:
            return jsonify({"message": "Missing required fields"}), 400

        # Ensure project_id is an integer
        try:
            project_id = int(project_id)
        except ValueError:
            return jsonify({"message": "Invalid project_id"}), 400

        # Establish connection to the database
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor()

        # Loop through each employee and assign the project
        for emp_id in employee_ids:
            cur.execute("""
                INSERT INTO employee_project (employee_id, project_id, designation_id)
                VALUES (%s, %s, %s)
            """, (emp_id, project_id, designation_id))

        # Commit changes to the database
        cn.commit()

        cur.close()
        cn.close()

        return jsonify({"message": "Project assigned successfully!"}), 200

    except Exception as e:
        print("Error:", e)  # Log the full error message
        return jsonify({"message": "Error assigning project", "error": str(e)}), 500



@app.route('/projects/search', methods=['GET'])
def search_projects():
    try:
        # Establish connection to the database
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)

        # Get the project name and id from the 'projects' table
        cur.execute("SELECT id,name FROM projects")
        projects = cur.fetchall()

        cur.close()
        cn.close()

        if not projects:
            return jsonify({"message": "No projects found"}), 404

        return jsonify(projects), 200
    except Exception as e:
        print("Error:", e)
        return jsonify({"message": "Error fetching projects"}), 500

@app.route('/employee/profile/<int:emp_id>', methods=['GET'])
def get_employee_profile(emp_id):
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)
        
        cur.execute("SELECT first_name, last_name, email, emergency_no FROM employee_personal WHERE emp_id = %s", (emp_id,))
        employee = cur.fetchone()
        
        if not employee:
            return jsonify({"error": "Employee not found"}), 404
        
        return jsonify(employee)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        if cn:
            cur.close()
            cn.close()

@app.route('/employee/profile/update/<int:emp_id>', methods=['PUT'])
def update_employee_profile(emp_id):
    data = request.json
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor()
        
        cur.execute("UPDATE employee_personal SET last_name = %s, emergency_no = %s WHERE emp_id = %s", 
                    (data.get("last_name"), data.get("emergency_no"), emp_id))
        cn.commit()
        
        return jsonify({"message": "Profile updated successfully"})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        if cn:
            cur.close()
            cn.close()

@app.route('/employee/profile/change-password/<int:emp_id>', methods=['PUT'])
def change_employee_password(emp_id):
    data = request.json
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor()
        
        cur.execute("SELECT password FROM employee_personal WHERE emp_id = %s", (emp_id,))
        result = cur.fetchone()
        
        if not result:
            return jsonify({"error": "Employee not found"}), 404
        
        hashed_password = result[0].encode('utf-8')
        if not bcrypt.checkpw(data.get("old_password").encode('utf-8'), hashed_password):
            return jsonify({"error": "Incorrect old password"}), 400
        
        new_hashed_password = bcrypt.hashpw(data.get("new_password").encode('utf-8'), bcrypt.gensalt())
        cur.execute("UPDATE employee_personal SET password = %s WHERE emp_id = %s", (new_hashed_password, emp_id))
        cn.commit()
        
        return jsonify({"message": "Password changed successfully"})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        if cn:
            cur.close()
            cn.close()
        
# Admin Dashboard - Get Statistics
@app.route("/admin/dashboard/stats", methods=["GET"])
def get_dashboard_stats():
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor()

        # Fetch total employees
        cur.execute("SELECT COUNT(*) FROM employee_personal")
        total_employees = cur.fetchone()[0]

        # Fetch total departments
        cur.execute("SELECT COUNT(*) FROM departments")
        total_departments = cur.fetchone()[0]

        # Fetch total projects
        cur.execute("SELECT COUNT(*) FROM projects")
        total_projects = cur.fetchone()[0]

        # Fetch active employees
        cur.execute("SELECT COUNT(*) FROM employee_work WHERE employment_status = 'active'")
        active_employees = cur.fetchone()[0]

        stats = {
            "total_employees": total_employees,
            "total_departments": total_departments,
            "total_projects": total_projects,
            "active_employees": active_employees,
        }

        return jsonify(stats)

    except Exception as e:
        print("Error fetching dashboard stats:", e)
        return jsonify({"error": "Internal Server Error"}), 500

    finally:
        if 'cur' in locals():
            cur.close()
        if 'cn' in locals():
            cn.close()

# Admin Dashboard - Employee Distribution by Department
@app.route("/admin/dashboard/employee-distribution", methods=["GET"])
def get_employee_distribution():
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)

        cur.execute("""
            SELECT d.name AS department, COUNT(e.emp_id) AS employee_count
            FROM departments d
            LEFT JOIN employee_work ew ON d.id = ew.department_id
            LEFT JOIN employee_personal e ON ew.employee_id = e.emp_id
            GROUP BY d.name
        """)
        distribution = cur.fetchall()

        return jsonify(distribution)

    except Exception as e:
        print("Error fetching employee distribution:", e)
        return jsonify({"error": "Internal Server Error"}), 500

    finally:
        if 'cur' in locals():
            cur.close()
        if 'cn' in locals():
            cn.close()

# Admin Dashboard - Recent Activity
@app.route("/admin/dashboard/recent-activity", methods=["GET"])
def get_recent_activity():
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)

        # Fetch recently added employees
        cur.execute("SELECT emp_id, first_name, last_name FROM employee_personal ORDER BY emp_id DESC LIMIT 5")
        recent_employees = cur.fetchall()

        # Fetch recently updated projects
        cur.execute("SELECT id, name, status FROM projects ORDER BY id DESC LIMIT 5")
        recent_projects = cur.fetchall()

        activity = {
            "recent_employees": recent_employees,
            "recent_projects": recent_projects,
        }

        return jsonify(activity)

    except Exception as e:
        print("Error fetching recent activity:", e)
        return jsonify({"error": "Internal Server Error"}), 500

    finally:
        if 'cur' in locals():
            cur.close()
        if 'cn' in locals():
            cn.close()

@app.route("/employees/<int:emp_id>", methods=["DELETE"])
def delete_employee(emp_id):
    try:
        cn = mysql.connector.connect(**db_config)
        cur = cn.cursor(dictionary=True)
        
        # Check if employee exists
        cur.execute("SELECT * FROM employee_personal WHERE emp_id = %s", (emp_id,))
        employee = cur.fetchone()
        
        if not employee:
            return jsonify({"error": "Employee not found"}), 404
        
        # Delete the employee
        cur.execute("DELETE FROM employee_personal WHERE emp_id = %s", (emp_id,))
        cn.commit()
        return jsonify({"message": "Employee deleted successfully!"})
    except Exception as e:
        print("Error deleting employee:", str(e))
        return jsonify({"error": str(e)}), 500
    finally:
        if 'cur' in locals():
            cur.close()
        if 'cn' in locals():
            cn.close()

# Route to fetch manager stats
@app.route('/manager/stats/<int:manager_id>', methods=['GET'])
def get_manager_stats(manager_id):
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)

        # Count employees under the manager
        cursor.execute("""
            SELECT COUNT(*) AS total_employees
            FROM employee_work
            WHERE department_id IN (SELECT id FROM departments WHERE manager_id = %s)
        """, (manager_id,))
        total_employees = cursor.fetchone()['total_employees']

        # Count active projects under the manager
        cursor.execute("""
            SELECT COUNT(*) AS active_projects
            FROM projects
            WHERE manager_id = %s AND status != 'completed'
        """, (manager_id,))
        active_projects = cursor.fetchone()['active_projects']

        # Count pending tasks for the manager
        cursor.execute("""
            SELECT COUNT(*) AS pending_tasks
            FROM tasks
            WHERE assigned_to IN (SELECT emp_id FROM employee_personal WHERE emp_id IN 
                                 (SELECT employee_id FROM employee_work WHERE department_id 
                                  IN (SELECT id FROM departments WHERE manager_id = %s)))
            AND status = 'pending'
        """, (manager_id,))
        pending_tasks = cursor.fetchone()['pending_tasks']

        conn.close()

        return jsonify({
            "total_employees": total_employees,
            "active_projects": active_projects,
            "pending_tasks": pending_tasks
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to fetch team members
@app.route('/manager/team/<int:manager_id>', methods=['GET'])
def get_team_members(manager_id):
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT emp.emp_id, emp.first_name, emp.last_name, d.name AS designation
            FROM employee_personal emp
            JOIN employee_work ew ON emp.emp_id = ew.employee_id
            JOIN designations d ON ew.designation_id = d.id
            WHERE ew.department_id IN (SELECT id FROM departments WHERE manager_id = %s)
        """, (manager_id,))
        team = cursor.fetchall()
        conn.close()
        return jsonify(team)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to fetch projects assigned to the manager
@app.route('/manager/projects/<int:manager_id>', methods=['GET'])
def get_manager_projects(manager_id):
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT id, name, status, start_date, end_date, 
                   (DATEDIFF(end_date, start_date) - DATEDIFF(NOW(), start_date)) / DATEDIFF(end_date, start_date) * 100 AS progress
            FROM projects
            WHERE manager_id = %s
        """, (manager_id,))
        projects = cursor.fetchall()
        conn.close()
        return jsonify(projects)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)


