import mysql.connector as mycon

# Global variables for database connection
cn = None
cur = None

def connect_db():
    global cn, cur
    cn = mycon.connect(host='127.0.0.1', user='root', password="1234")
    cur = cn.cursor()
    cur.execute("CREATE DATABASE IF NOT EXISTS Employee_data")
    cn.database = "Employee_data"
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS employee_personal (
            emp_id INT PRIMARY KEY AUTO_INCREMENT,
            first_name VARCHAR(50) NOT NULL,
            last_name VARCHAR(50) NOT NULL,
            gender VARCHAR(10),
            emergency_no VARCHAR(15),
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS departments (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) UNIQUE NOT NULL,
            description TEXT,
            manager_id INT,
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS designations (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) UNIQUE NOT NULL,
            department_id INT,
            description TEXT,
            FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS employee_work (
            employee_id INT PRIMARY KEY,
            department_id INT,
            designation_id INT,
            date_of_joining DATE,
            salary DECIMAL(10,2),
            work_location VARCHAR(100),
            employment_status ENUM('active', 'on_leave', 'resigned') DEFAULT 'active',
            FOREIGN KEY (employee_id) REFERENCES employee_personal(emp_id) ON DELETE CASCADE,
            FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
            FOREIGN KEY (designation_id) REFERENCES designations(id) ON DELETE SET NULL
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS projects (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) UNIQUE NOT NULL,
            description TEXT,
            department_id INT,
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
            manager_id INT,
            FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
            FOREIGN KEY (manager_id) REFERENCES employee_personal(emp_id) ON DELETE SET NULL
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS employee_project (
            id INT PRIMARY KEY AUTO_INCREMENT,
            employee_id INT,
            project_id INT,
            designation_id INT,
            assigned_date DATE DEFAULT (CURRENT_DATE),
            FOREIGN KEY (employee_id) REFERENCES employee_personal(emp_id) ON DELETE CASCADE,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (designation_id) REFERENCES designations(id) ON DELETE SET NULL
        )
    """)
    
    cur.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INT PRIMARY KEY AUTO_INCREMENT,
            project_id INT,
            assigned_to INT,
            task_name VARCHAR(255) NOT NULL,
            description TEXT,
            deadline DATE,
            status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (assigned_to) REFERENCES employee_personal(emp_id) ON DELETE CASCADE
        )
    """)
    
    print("Database and tables setup complete.")
    return cn, cur

def show_table(table_name):
    try:
        cur.execute(f"SELECT * FROM {table_name}")
        results = cur.fetchall()
        if not results:
            print(f"No records found in {table_name}.")
        else:
            for row in results:
                print(row)
    except Exception as e:
        print("Error:", e)

def add_employee():
    try:
        first_name = input("Enter First Name: ")
        last_name = input("Enter Last Name: ")
        gender = input("Enter Gender: ")
        emergency_no = input("Enter Emergency Contact Number: ")
        email = input("Enter Email: ")
        password = input("Enter Password: ")
        
        cur.execute("""
            INSERT INTO employee_personal (first_name, last_name, gender, emergency_no, email, password)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (first_name, last_name, gender, emergency_no, email, password))
        cn.commit()
        
        # Get the ID of the newly inserted employee
        cur.execute("SELECT LAST_INSERT_ID()")
        emp_id = cur.fetchone()[0]
        print(f"Employee added successfully! Employee ID: {emp_id}")
    except Exception as e:
        print("Error:", e)

def add_department():
    try:
        id = int(input("Enter Department ID: "))
        name = input("Enter Department Name: ")
        description = input("Enter Department Description: ")
        manager_id = input("Enter Manager ID (press Enter if none): ")
        
        # Convert empty manager_id to None
        manager_id = int(manager_id) if manager_id.strip() else None
        
        cur.execute("""
            INSERT INTO departments (id,name, description, manager_id)
            VALUES (%s,%s, %s, %s)
        """, (id,name, description, manager_id))
        cn.commit()
        
        # Get the ID of the newly inserted department
        cur.execute("SELECT LAST_INSERT_ID()")
        dept_id = cur.fetchone()[0]
        print(f"Department added successfully! Department ID: {dept_id}")
    except Exception as e:
        print("Error:", e)

def add_project():
    try:
        name = input("Enter Project Name: ")
        description = input("Enter Project Description: ")
        department_id = int(input("Enter Department ID: "))
        start_date = input("Enter Start Date (YYYY-MM-DD): ")
        end_date = input("Enter End Date (YYYY-MM-DD): ")
        status = input("Enter Status (pending/in_progress/completed): ").lower()
        manager_id = input("Enter Project Manager ID (press Enter if none): ")
        
        # Convert empty manager_id to None
        manager_id = int(manager_id) if manager_id.strip() else None
        
        # Validate status
        if status not in ['pending', 'in_progress', 'completed']:
            status = 'pending'
        
        cur.execute("""
            INSERT INTO projects (name, description, department_id, start_date, 
                                end_date, status, manager_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (name, description, department_id, start_date, end_date, status, manager_id))
        cn.commit()
        
        # Get the ID of the newly inserted project
        cur.execute("SELECT LAST_INSERT_ID()")
        project_id = cur.fetchone()[0]
        print(f"Project added successfully! Project ID: {project_id}")
    except Exception as e:
        print("Error:", e)

def delete_employee():
    try:
        emp_id = int(input("Enter Employee ID to delete: "))
        
        # Deleting the employee from employee_personal table
        cur.execute("DELETE FROM employee_personal WHERE emp_id = %s", (emp_id,))
        cn.commit()

        print(f"Employee with ID {emp_id} deleted successfully.")
    except Exception as e:
        print("Error:", e)
def edit_employee():
    try:
        emp_id = int(input("Enter Employee ID to edit: "))

        # Fetch the current details of the employee
        cur.execute("SELECT * FROM employee_personal WHERE emp_id = %s", (emp_id,))
        employee = cur.fetchone()

        if not employee:
            print(f"No employee found with ID {emp_id}")
            return
        
        print(f"Current details of employee ID {emp_id}:")
        print(f"First Name: {employee[1]}, Last Name: {employee[2]}, Gender: {employee[3]}, "
              f"Emergency Contact: {employee[4]}, Email: {employee[5]}, Password: {employee[6]}")

        # Prompt the user for new values
        first_name = input(f"Enter new First Name (leave blank to keep '{employee[1]}'): ") or employee[1]
        last_name = input(f"Enter new Last Name (leave blank to keep '{employee[2]}'): ") or employee[2]
        gender = input(f"Enter new Gender (leave blank to keep '{employee[3]}'): ") or employee[3]
        emergency_no = input(f"Enter new Emergency Contact (leave blank to keep '{employee[4]}'): ") or employee[4]
        email = input(f"Enter new Email (leave blank to keep '{employee[5]}'): ") or employee[5]
        password = input(f"Enter new Password (leave blank to keep '{employee[6]}'): ") or employee[6]

        # Update the employee details in the database
        cur.execute("""
            UPDATE employee_personal
            SET first_name = %s, last_name = %s, gender = %s, emergency_no = %s, 
                email = %s, password = %s
            WHERE emp_id = %s
        """, (first_name, last_name, gender, emergency_no, email, password, emp_id))
        cn.commit()

        print(f"Employee with ID {emp_id} updated successfully!")
    except Exception as e:
        print("Error:", e)

# Add edit_employee option to the menu
def menu():
    while True:
        print("\n1. Show Employees")
        print("2. Add Employee")
        print("3. Show Departments")
        print("4. Add Department")
        print("5. Show Projects")
        print("6. Add Project")
        print("7. Edit Employee")  # New option
        print("0. Exit")
        
        choice = input("Enter your choice: ")
        
        if choice == '1':
            show_table("employee_personal")
        elif choice == '2':
            add_employee()
        elif choice == '3':
            show_table("departments")
        elif choice == '4':
            add_department()
        elif choice == '5':
            show_table("projects")
        elif choice == '6':
            add_project()
        elif choice == '7':
            edit_employee()  # Call edit_employee function
        elif choice == '0':
            print("Exiting...")
            cn.close()
            break
        else:
            print("Invalid choice. Please try again.")
# Initialize database connection and start the program
cn, cur = connect_db()
menu()