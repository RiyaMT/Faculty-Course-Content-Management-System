-- Demonstration SQL: tables, sample rows and basic queries.
-- Illustrative data only; no real people or records.

CREATE TABLE department (
    dept_id   INT PRIMARY KEY,
    dept_name VARCHAR(50) NOT NULL
);

CREATE TABLE employee (
    emp_id   INT PRIMARY KEY,
    emp_name VARCHAR(60) NOT NULL,
    salary   DECIMAL(10, 2),
    dept_id  INT,
    FOREIGN KEY (dept_id) REFERENCES department (dept_id)
);

INSERT INTO department VALUES (1, 'Accounts'), (2, 'Development');
INSERT INTO employee VALUES
    (101, 'Employee A', 42000.00, 1),
    (102, 'Employee B', 55000.00, 2),
    (103, 'Employee C', 61000.00, 2);

-- Selection and projection
SELECT emp_name, salary FROM employee WHERE salary > 50000;

-- Join
SELECT e.emp_name, d.dept_name
FROM employee e
JOIN department d ON e.dept_id = d.dept_id;

-- Aggregation with grouping
SELECT d.dept_name, COUNT(*) AS staff, AVG(e.salary) AS average_salary
FROM employee e
JOIN department d ON e.dept_id = d.dept_id
GROUP BY d.dept_name
HAVING COUNT(*) >= 1
ORDER BY average_salary DESC;
