-- Create Database
CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

-- Users Table
CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Staff', 'Customer') DEFAULT 'Customer'
);

-- Menu Table
CREATE TABLE IF NOT EXISTS Menu (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL
);

-- Orders Table
CREATE TABLE IF NOT EXISTS Orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_no INT NOT NULL,
    customer_name VARCHAR(100),
    total_amount DECIMAL(10, 2) DEFAULT 0.00,
    status ENUM('Pending', 'Preparing', 'Served', 'Paid') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS Order_Items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    item_id INT NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES Menu(id) ON DELETE CASCADE
);

-- Reservations Table
CREATE TABLE IF NOT EXISTS Reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    table_no INT NOT NULL,
    status ENUM('Confirmed', 'Cancelled', 'Completed') DEFAULT 'Confirmed'
);

-- Insert Sample Data
INSERT INTO Users (name, email, password, role) VALUES 
('Admin User', 'admin@restro.com', 'admin123', 'Admin'),
('Staff User', 'staff@restro.com', 'staff123', 'Staff');

INSERT INTO Menu (item_name, price, category) VALUES 
('Margherita Pizza', 12.99, 'Main Course'),
('Caesar Salad', 8.50, 'Starter'),
('Garlic Bread', 4.99, 'Starter'),
('Chocolate Lava Cake', 6.99, 'Dessert'),
('Coca Cola', 2.50, 'Beverage');

INSERT INTO Reservations (customer_name, date, time, table_no) VALUES
('John Doe', '2026-05-01', '19:00:00', 5);
