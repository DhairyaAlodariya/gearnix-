-- ==============================================================================
-- Gearnix E-Commerce: Database Schema & Stored Procedures (SP)
-- Complete MySQL Script with Tables, Stored Procedures, and Initial Seed Data
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS gearnix_db;
USE gearnix_db;

-- ------------------------------------------------------------------------------
-- 1. DROP EXISTING STORED PROCEDURES (FOR CLEAN INITIALIZATION)
-- ------------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_GetCategories;
DROP PROCEDURE IF EXISTS sp_AddCategory;
DROP PROCEDURE IF EXISTS sp_UpdateCategory;
DROP PROCEDURE IF EXISTS sp_DeleteCategory;

DROP PROCEDURE IF EXISTS sp_GetProducts;
DROP PROCEDURE IF EXISTS sp_GetProductById;
DROP PROCEDURE IF EXISTS sp_AddProduct;
DROP PROCEDURE IF EXISTS sp_UpdateProduct;
DROP PROCEDURE IF EXISTS sp_DeleteProduct;
DROP PROCEDURE IF EXISTS sp_GetProductReviews;
DROP PROCEDURE IF EXISTS sp_AddProductReview;

DROP PROCEDURE IF EXISTS sp_RegisterUser;
DROP PROCEDURE IF EXISTS sp_LoginUser;
DROP PROCEDURE IF EXISTS sp_GetUsers;
DROP PROCEDURE IF EXISTS sp_UpdateUserStatus;
DROP PROCEDURE IF EXISTS sp_DeleteUser;
DROP PROCEDURE IF EXISTS sp_CreatePasswordReset;
DROP PROCEDURE IF EXISTS sp_VerifyAndResetPassword;

DROP PROCEDURE IF EXISTS sp_CreateOrder;
DROP PROCEDURE IF EXISTS sp_GetUserOrders;
DROP PROCEDURE IF EXISTS sp_GetOrdersList;
DROP PROCEDURE IF EXISTS sp_GetOrderDetails;
DROP PROCEDURE IF EXISTS sp_UpdateOrderStatus;
DROP PROCEDURE IF EXISTS sp_GetPaymentsList;

DROP PROCEDURE IF EXISTS sp_GetBlogs;
DROP PROCEDURE IF EXISTS sp_GetBlogBySlug;
DROP PROCEDURE IF EXISTS sp_AddBlog;
DROP PROCEDURE IF EXISTS sp_UpdateBlog;
DROP PROCEDURE IF EXISTS sp_DeleteBlog;

DROP PROCEDURE IF EXISTS sp_GetSubAdmins;
DROP PROCEDURE IF EXISTS sp_AddSubAdmin;
DROP PROCEDURE IF EXISTS sp_UpdateSubAdmin;
DROP PROCEDURE IF EXISTS sp_SetModulePermission;
DROP PROCEDURE IF EXISTS sp_DeleteSubAdmin;
DROP PROCEDURE IF EXISTS sp_GetSubAdminPermissions;

-- ------------------------------------------------------------------------------
-- 2. CREATE DATABASE TABLES
-- ------------------------------------------------------------------------------

-- Users Table (Storefront Customers)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(50) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'Customer',
    status ENUM('Active', 'Blocked') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    image VARCHAR(255) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    handle VARCHAR(255) NOT NULL,
    category_id VARCHAR(50),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    compare_price DECIMAL(10, 2) DEFAULT NULL,
    image VARCHAR(255) NOT NULL,
    stock INT NOT NULL DEFAULT 10,
    status ENUM('Active', 'Draft') DEFAULT 'Active',
    rating DECIMAL(2, 1) DEFAULT 5.0,
    reviews_count INT DEFAULT 1,
    description TEXT,
    specs JSON DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Orders Table (Tracks payments, user, and Razorpay details)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50),
    shipping_address TEXT NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'Razorpay',
    payment_status ENUM('Paid', 'Pending', 'Failed') DEFAULT 'Paid',
    razorpay_order_id VARCHAR(100) DEFAULT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    shipping DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    order_status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Processing',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    product_id VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    image VARCHAR(255),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Blogs Table
CREATE TABLE IF NOT EXISTS blogs (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    excerpt TEXT,
    content LONGTEXT NOT NULL,
    author VARCHAR(100) DEFAULT 'Gearnix Team',
    category VARCHAR(100) DEFAULT 'Gaming Gear',
    image VARCHAR(255) NOT NULL,
    date VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Sub-Admins Table (RBAC)
CREATE TABLE IF NOT EXISTS sub_admins (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    avatar VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
    last_login TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Migrate databases initialized by earlier versions of this schema. Dynamic SQL
-- keeps this compatible with MySQL and MariaDB versions without ADD COLUMN IF NOT EXISTS.
SET @has_sub_admin_status := (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'sub_admins' AND column_name = 'status'
);
SET @add_sub_admin_status := IF(@has_sub_admin_status = 0,
    'ALTER TABLE sub_admins ADD COLUMN status ENUM(''Active'', ''Inactive'') NOT NULL DEFAULT ''Active''',
    'SELECT 1'
);
PREPARE add_sub_admin_status FROM @add_sub_admin_status;
EXECUTE add_sub_admin_status;
DEALLOCATE PREPARE add_sub_admin_status;

SET @has_sub_admin_last_login := (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'sub_admins' AND column_name = 'last_login'
);
SET @add_sub_admin_last_login := IF(@has_sub_admin_last_login = 0,
    'ALTER TABLE sub_admins ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL',
    'SELECT 1'
);
PREPARE add_sub_admin_last_login FROM @add_sub_admin_last_login;
EXECUTE add_sub_admin_last_login;
DEALLOCATE PREPARE add_sub_admin_last_login;

-- Admin Permissions Table (Granular module-level rights)
CREATE TABLE IF NOT EXISTS admin_permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sub_admin_id VARCHAR(50) NOT NULL,
    module VARCHAR(50) NOT NULL,
    can_view BOOLEAN DEFAULT FALSE,
    can_create BOOLEAN DEFAULT FALSE,
    can_edit BOOLEAN DEFAULT FALSE,
    can_delete BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (sub_admin_id) REFERENCES sub_admins(id) ON DELETE CASCADE,
    UNIQUE KEY uq_subadmin_module (sub_admin_id, module)
) ENGINE=InnoDB;

-- Product Reviews Table
CREATE TABLE IF NOT EXISTS product_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    user_email VARCHAR(150) DEFAULT NULL,
    rating TINYINT NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_reviews_product (product_id)
) ENGINE=InnoDB;

-- Password Resets Table
CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_resets_token (token),
    INDEX idx_resets_email (email)
) ENGINE=InnoDB;

-- Payments Table (Audit trail linking gateway transactions to orders)
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'Razorpay',
    transaction_id VARCHAR(100) NOT NULL UNIQUE,
    gateway_order_id VARCHAR(100) DEFAULT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status ENUM('Paid', 'Pending', 'Failed') NOT NULL DEFAULT 'Paid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_payments_order (order_id),
    INDEX idx_payments_transaction (transaction_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- 3. STORED PROCEDURES (SP) DEFINITIONS
-- ------------------------------------------------------------------------------

DELIMITER $$

-- ------------------------------------------------------------------------------
-- CATEGORY STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_GetCategories()
BEGIN
    SELECT 
        c.id,
        c.name,
        c.slug,
        c.image,
        c.status,
        c.created_at,
        COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id
    GROUP BY c.id, c.name, c.slug, c.image, c.status, c.created_at
    ORDER BY c.created_at ASC;
END$$

CREATE PROCEDURE sp_AddCategory(
    IN p_id VARCHAR(50),
    IN p_name VARCHAR(100),
    IN p_slug VARCHAR(100),
    IN p_image VARCHAR(255),
    IN p_status ENUM('Active', 'Inactive')
)
BEGIN
    INSERT INTO categories (id, name, slug, image, status)
    VALUES (p_id, p_name, p_slug, p_image, IFNULL(p_status, 'Active'));
    
    SELECT * FROM categories WHERE id = p_id;
END$$

CREATE PROCEDURE sp_UpdateCategory(
    IN p_id VARCHAR(50),
    IN p_name VARCHAR(100),
    IN p_slug VARCHAR(100),
    IN p_image VARCHAR(255),
    IN p_status ENUM('Active', 'Inactive')
)
BEGIN
    UPDATE categories
    SET 
        name = IFNULL(p_name, name),
        slug = IFNULL(p_slug, slug),
        image = IFNULL(p_image, image),
        status = IFNULL(p_status, status)
    WHERE id = p_id;

    SELECT * FROM categories WHERE id = p_id;
END$$

CREATE PROCEDURE sp_DeleteCategory(
    IN p_id VARCHAR(50)
)
BEGIN
    DELETE FROM categories WHERE id = p_id;
    SELECT ROW_COUNT() AS affected_rows;
END$$

-- ------------------------------------------------------------------------------
-- PRODUCT STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_GetProducts()
BEGIN
    SELECT 
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC;
END$$

CREATE PROCEDURE sp_GetProductById(
    IN p_id VARCHAR(50)
)
BEGIN
    SELECT 
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = p_id;
END$$

CREATE PROCEDURE sp_AddProduct(
    IN p_id VARCHAR(50),
    IN p_title VARCHAR(255),
    IN p_handle VARCHAR(255),
    IN p_category_id VARCHAR(50),
    IN p_price DECIMAL(10, 2),
    IN p_compare_price DECIMAL(10, 2),
    IN p_image VARCHAR(255),
    IN p_stock INT,
    IN p_status ENUM('Active', 'Draft'),
    IN p_description TEXT,
    IN p_specs JSON
)
BEGIN
    INSERT INTO products (
        id, title, handle, category_id, price, compare_price, image, 
        stock, status, description, specs
    )
    VALUES (
        p_id, p_title, p_handle, p_category_id, p_price, p_compare_price, p_image,
        IFNULL(p_stock, 10), IFNULL(p_status, 'Active'), p_description, p_specs
    );

    SELECT * FROM products WHERE id = p_id;
END$$

CREATE PROCEDURE sp_UpdateProduct(
    IN p_id VARCHAR(50),
    IN p_title VARCHAR(255),
    IN p_category_id VARCHAR(50),
    IN p_price DECIMAL(10, 2),
    IN p_compare_price DECIMAL(10, 2),
    IN p_image VARCHAR(255),
    IN p_stock INT,
    IN p_status ENUM('Active', 'Draft'),
    IN p_description TEXT
)
BEGIN
    UPDATE products
    SET 
        title = IFNULL(p_title, title),
        category_id = IFNULL(p_category_id, category_id),
        price = IFNULL(p_price, price),
        compare_price = IFNULL(p_compare_price, compare_price),
        image = IFNULL(p_image, image),
        stock = IFNULL(p_stock, stock),
        status = IFNULL(p_status, status),
        description = IFNULL(p_description, description)
    WHERE id = p_id;

    SELECT * FROM products WHERE id = p_id;
END$$

CREATE PROCEDURE sp_DeleteProduct(
    IN p_id VARCHAR(50)
)
BEGIN
    DELETE FROM products WHERE id = p_id;
    SELECT ROW_COUNT() AS affected_rows;
END$$

CREATE PROCEDURE sp_GetProductReviews(
    IN p_product_id VARCHAR(50)
)
BEGIN
    SELECT id, product_id, user_name, rating, comment, created_at
    FROM product_reviews
    WHERE product_id = p_product_id
    ORDER BY created_at DESC;
END$$

CREATE PROCEDURE sp_AddProductReview(
    IN p_product_id VARCHAR(50),
    IN p_user_name VARCHAR(100),
    IN p_user_email VARCHAR(150),
    IN p_rating TINYINT,
    IN p_comment TEXT
)
BEGIN
    INSERT INTO product_reviews (product_id, user_name, user_email, rating, comment)
    VALUES (p_product_id, p_user_name, p_user_email, p_rating, p_comment);

    -- Update average rating and reviews_count in products table
    UPDATE products
    SET 
        rating = ROUND((SELECT AVG(rating) FROM product_reviews WHERE product_id = p_product_id), 1),
        reviews_count = (SELECT COUNT(*) FROM product_reviews WHERE product_id = p_product_id)
    WHERE id = p_product_id;

    SELECT id, product_id, user_name, rating, comment, created_at
    FROM product_reviews
    WHERE id = LAST_INSERT_ID();
END$$

-- ------------------------------------------------------------------------------
-- USERS / AUTH STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_RegisterUser(
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(150),
    IN p_password_hash VARCHAR(255),
    IN p_phone VARCHAR(50)
)
BEGIN
    INSERT INTO users (name, email, password_hash, phone)
    VALUES (p_name, p_email, p_password_hash, p_phone);

    SELECT id, name, email, phone, role, status, created_at 
    FROM users 
    WHERE id = LAST_INSERT_ID();
END$$

CREATE PROCEDURE sp_LoginUser(
    IN p_email VARCHAR(150)
)
BEGIN
    SELECT id, name, email, password_hash, role, status, created_at 
    FROM users 
    WHERE email = p_email;
END$$

CREATE PROCEDURE sp_GetUsers()
BEGIN
    SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        u.status,
        u.created_at,
        COUNT(o.id) AS total_orders,
        IFNULL(SUM(CASE WHEN o.payment_status = 'Paid' THEN o.total ELSE 0 END), 0.00) AS total_spent
    FROM users u
    LEFT JOIN orders o ON u.id = o.user_id
    GROUP BY u.id, u.name, u.email, u.role, u.status, u.created_at
    ORDER BY u.created_at DESC;
END$$

CREATE PROCEDURE sp_UpdateUserStatus(
    IN p_user_id INT,
    IN p_status ENUM('Active', 'Blocked')
)
BEGIN
    UPDATE users SET status = p_status WHERE id = p_user_id;
    SELECT id, name, email, status FROM users WHERE id = p_user_id;
END$$

CREATE PROCEDURE sp_DeleteUser(
    IN p_user_id INT
)
BEGIN
    DELETE FROM users WHERE id = p_user_id;
    SELECT ROW_COUNT() AS affected_rows;
END$$

CREATE PROCEDURE sp_CreatePasswordReset(
    IN p_email VARCHAR(150),
    IN p_token VARCHAR(255),
    IN p_expires_at TIMESTAMP
)
BEGIN
    DELETE FROM password_resets WHERE email = p_email;
    INSERT INTO password_resets (email, token, expires_at)
    VALUES (p_email, p_token, p_expires_at);
    SELECT 1 AS success;
END$$

CREATE PROCEDURE sp_VerifyAndResetPassword(
    IN p_token VARCHAR(255),
    IN p_new_password_hash VARCHAR(255)
)
BEGIN
    DECLARE v_email VARCHAR(150);

    SELECT email INTO v_email
    FROM password_resets
    WHERE token = p_token AND expires_at > CURRENT_TIMESTAMP
    LIMIT 1;

    IF v_email IS NOT NULL THEN
        UPDATE users SET password_hash = p_new_password_hash WHERE email = v_email;
        DELETE FROM password_resets WHERE email = v_email;
        SELECT 1 AS success, v_email AS email;
    ELSE
        SELECT 0 AS success, NULL AS email;
    END IF;
END$$

-- ------------------------------------------------------------------------------
-- ORDERS & PAYMENT STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_CreateOrder(
    IN p_id VARCHAR(50),
    IN p_order_number VARCHAR(50),
    IN p_user_id INT,
    IN p_customer_name VARCHAR(150),
    IN p_customer_email VARCHAR(150),
    IN p_customer_phone VARCHAR(50),
    IN p_shipping_address TEXT,
    IN p_payment_method VARCHAR(50),
    IN p_payment_status ENUM('Paid', 'Pending', 'Failed'),
    IN p_razorpay_order_id VARCHAR(100),
    IN p_razorpay_payment_id VARCHAR(100),
    IN p_subtotal DECIMAL(10, 2),
    IN p_shipping DECIMAL(10, 2),
    IN p_total DECIMAL(10, 2),
    IN p_items_json JSON
)
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE items_count INT DEFAULT 0;

    -- Insert Order Header
    INSERT INTO orders (
        id, order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address, payment_method, payment_status, razorpay_order_id,
        razorpay_payment_id, subtotal, shipping, total, order_status
    )
    VALUES (
        p_id, p_order_number, p_user_id, p_customer_name, p_customer_email, p_customer_phone,
        p_shipping_address, p_payment_method, p_payment_status, p_razorpay_order_id,
        p_razorpay_payment_id, p_subtotal, p_shipping, p_total, 'Processing'
    );

    -- Insert Order Items from JSON Array
    IF p_items_json IS NOT NULL THEN
        SET items_count = JSON_LENGTH(p_items_json);
        WHILE i < items_count DO
            INSERT INTO order_items (order_id, product_id, title, price, quantity, image)
            VALUES (
                p_id,
                JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', i, '].id'))),
                JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', i, '].title'))),
                CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', i, '].price'))) AS DECIMAL(10,2)),
                CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', i, '].quantity'))) AS UNSIGNED),
                JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', i, '].image')))
            );
            SET i = i + 1;
        END WHILE;
    END IF;

    SELECT * FROM orders WHERE id = p_id;
END$$

CREATE PROCEDURE sp_GetUserOrders(
    IN p_user_id INT
)
BEGIN
    SELECT 
        o.*,
        oi.product_id,
        oi.title AS item_title,
        oi.price AS item_price,
        oi.quantity,
        oi.image AS item_image
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = p_user_id
    ORDER BY o.created_at DESC;
END$$

CREATE PROCEDURE sp_GetOrdersList()
BEGIN
    SELECT 
        o.*,
        COUNT(oi.id) AS items_count
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    GROUP BY o.id
    ORDER BY o.created_at DESC;
END$$

CREATE PROCEDURE sp_GetOrderDetails(
    IN p_order_id VARCHAR(50)
)
BEGIN
    -- Query 1: Order Header
    SELECT * FROM orders WHERE id = p_order_id;

    -- Query 2: Order Items
    SELECT * FROM order_items WHERE order_id = p_order_id;
END$$

CREATE PROCEDURE sp_UpdateOrderStatus(
    IN p_order_id VARCHAR(50),
    IN p_order_status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')
)
BEGIN
    UPDATE orders SET order_status = p_order_status WHERE id = p_order_id;
    SELECT * FROM orders WHERE id = p_order_id;
END$$

CREATE PROCEDURE sp_GetPaymentsList()
BEGIN
    SELECT 
        p.id,
        p.order_id,
        p.payment_method,
        p.transaction_id,
        p.gateway_order_id,
        p.amount,
        p.currency,
        p.status,
        p.created_at,
        o.order_number,
        o.customer_name,
        o.customer_email
    FROM payments p
    LEFT JOIN orders o ON p.order_id = o.id
    ORDER BY p.created_at DESC;
END$$

-- ------------------------------------------------------------------------------
-- BLOGS STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_GetBlogs()
BEGIN
    SELECT * FROM blogs ORDER BY created_at DESC;
END$$

CREATE PROCEDURE sp_GetBlogBySlug(
    IN p_slug VARCHAR(255)
)
BEGIN
    SELECT * FROM blogs WHERE slug = p_slug;
END$$

CREATE PROCEDURE sp_AddBlog(
    IN p_id VARCHAR(50),
    IN p_title VARCHAR(255),
    IN p_slug VARCHAR(255),
    IN p_excerpt TEXT,
    IN p_content LONGTEXT,
    IN p_author VARCHAR(100),
    IN p_category VARCHAR(100),
    IN p_image VARCHAR(255),
    IN p_date VARCHAR(50)
)
BEGIN
    INSERT INTO blogs (id, title, slug, excerpt, content, author, category, image, date)
    VALUES (p_id, p_title, p_slug, p_excerpt, p_content, p_author, p_category, p_image, p_date);

    SELECT * FROM blogs WHERE id = p_id;
END$$

CREATE PROCEDURE sp_UpdateBlog(
    IN p_id VARCHAR(50),
    IN p_title VARCHAR(255),
    IN p_slug VARCHAR(255),
    IN p_excerpt TEXT,
    IN p_content LONGTEXT,
    IN p_author VARCHAR(100),
    IN p_category VARCHAR(100),
    IN p_image VARCHAR(255)
)
BEGIN
    UPDATE blogs
    SET 
        title = IFNULL(p_title, title),
        slug = IFNULL(p_slug, slug),
        excerpt = IFNULL(p_excerpt, excerpt),
        content = IFNULL(p_content, content),
        author = IFNULL(p_author, author),
        category = IFNULL(p_category, category),
        image = IFNULL(p_image, image)
    WHERE id = p_id;

    SELECT * FROM blogs WHERE id = p_id;
END$$

CREATE PROCEDURE sp_DeleteBlog(
    IN p_id VARCHAR(50)
)
BEGIN
    DELETE FROM blogs WHERE id = p_id;
    SELECT ROW_COUNT() AS affected_rows;
END$$

-- ------------------------------------------------------------------------------
-- SUB-ADMIN & RBAC STORED PROCEDURES
-- ------------------------------------------------------------------------------

CREATE PROCEDURE sp_GetSubAdmins()
BEGIN
    SELECT 
        s.id,
        s.name,
        s.email,
        s.role,
        s.avatar,
        s.status,
        s.last_login,
        s.created_at,
        JSON_OBJECTAGG(
            ap.module,
            JSON_OBJECT(
                'view', ap.can_view = 1,
                'create', ap.can_create = 1,
                'edit', ap.can_edit = 1,
                'delete', ap.can_delete = 1
            )
        ) AS permissions
    FROM sub_admins s
    LEFT JOIN admin_permissions ap ON s.id = ap.sub_admin_id
    GROUP BY s.id, s.name, s.email, s.role, s.avatar, s.status, s.last_login, s.created_at
    ORDER BY s.created_at ASC;
END$$

CREATE PROCEDURE sp_AddSubAdmin(
    IN p_id VARCHAR(50),
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(150),
    IN p_password_hash VARCHAR(255),
    IN p_role VARCHAR(50),
    IN p_avatar VARCHAR(255)
)
BEGIN
    INSERT INTO sub_admins (id, name, email, password_hash, role, avatar)
    VALUES (
        p_id, p_name, p_email, p_password_hash, p_role, 
        IFNULL(p_avatar, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80')
    );

    SELECT * FROM sub_admins WHERE id = p_id;
END$$

CREATE PROCEDURE sp_UpdateSubAdmin(
    IN p_id VARCHAR(50),
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(150),
    IN p_role VARCHAR(50),
    IN p_avatar VARCHAR(255),
    IN p_password_hash VARCHAR(255)
)
BEGIN
    UPDATE sub_admins
    SET
        name = IFNULL(p_name, name),
        email = IFNULL(p_email, email),
        role = IFNULL(p_role, role),
        avatar = IFNULL(p_avatar, avatar),
        password_hash = IFNULL(p_password_hash, password_hash)
    WHERE id = p_id;

    SELECT * FROM sub_admins WHERE id = p_id;
END$$

CREATE PROCEDURE sp_SetModulePermission(
    IN p_sub_admin_id VARCHAR(50),
    IN p_module VARCHAR(50),
    IN p_can_view BOOLEAN,
    IN p_can_create BOOLEAN,
    IN p_can_edit BOOLEAN,
    IN p_can_delete BOOLEAN
)
BEGIN
    INSERT INTO admin_permissions (sub_admin_id, module, can_view, can_create, can_edit, can_delete)
    VALUES (p_sub_admin_id, p_module, p_can_view, p_can_create, p_can_edit, p_can_delete)
    ON DUPLICATE KEY UPDATE
        can_view = VALUES(can_view),
        can_create = VALUES(can_create),
        can_edit = VALUES(can_edit),
        can_delete = VALUES(can_delete);
END$$

CREATE PROCEDURE sp_DeleteSubAdmin(
    IN p_id VARCHAR(50)
)
BEGIN
    DELETE FROM sub_admins WHERE id = p_id;
    SELECT ROW_COUNT() AS affected_rows;
END$$

CREATE PROCEDURE sp_GetSubAdminPermissions(
    IN p_sub_admin_id VARCHAR(50)
)
BEGIN
    SELECT 
        module AS module_name,
        can_view,
        can_create,
        can_edit,
        can_delete
    FROM admin_permissions
    WHERE sub_admin_id = p_sub_admin_id;
END$$

DELIMITER ;

-- ------------------------------------------------------------------------------
-- 4. SEED INITIAL DATA (DEFAULT STOREFRONT & ADMIN DATA)
-- ------------------------------------------------------------------------------

-- Seed Categories
INSERT INTO categories (id, name, slug, image, status) VALUES
('cat-1', 'Keyboards', 'keyboards', '/images/img-1-3_580x.webp', 'Active'),
('cat-2', 'Gaming Mouse', 'mouse', '/images/img-1-4_580x.webp', 'Active'),
('cat-3', 'Headphones', 'headphones', '/images/img-1-5_580x.webp', 'Active'),
('cat-4', 'Gaming Controllers', 'controllers', '/images/img-1-6_580x.webp', 'Active')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed Products
INSERT INTO products (id, title, handle, category_id, price, compare_price, image, stock, status, rating, reviews_count, description) VALUES
('prod-1', 'Aether Strike Pro Wireless Keyboard', 'aether-strike-pro', 'cat-1', 129.99, 159.99, '/images/img-1-3_580x.webp', 15, 'Active', 4.9, 24, 'Ultra-responsive mechanical switches with dynamic RGB backlighting and wireless connectivity.'),
('prod-2', 'Vortex Glide X1 Gaming Mouse', 'vortex-glide-x1', 'cat-2', 59.99, 79.99, '/images/img-1-4_580x.webp', 25, 'Active', 4.8, 18, '26,000 DPI optical sensor with ultra-lightweight ergonomic chassis.'),
('prod-3', 'Pulse Sonic 7.1 Surround Headset', 'pulse-sonic-71', 'cat-3', 89.99, 119.99, '/images/img-1-5_580x.webp', 12, 'Active', 4.9, 32, 'Spatial 7.1 surround sound with noise-cancelling broadcast microphone.'),
('prod-4', 'Apex Trigger Elite Controller', 'apex-trigger-elite', 'cat-4', 74.99, 99.99, '/images/img-1-6_580x.webp', 8, 'Active', 4.7, 14, 'Hall-effect precision triggers and swappable magnetic thumbsticks.'),
('prod-5', 'CyberShift RGB Mechanical Keyboard', 'cybershift-rgb', 'cat-1', 99.99, 129.99, '/images/img-1-3_580x.webp', 18, 'Active', 4.8, 20, 'Hot-swappable PBT keycaps with custom sound dampening layers.'),
('prod-6', 'Phantom Edge Wireless Mouse', 'phantom-edge-wireless', 'cat-2', 49.99, 69.99, '/images/img-1-4_580x.webp', 30, 'Active', 4.6, 12, 'Sub-millisecond 2.4Ghz wireless connection with 80 hours battery life.'),
('prod-7', 'AeroFlow Pro Headset Stand & Audio Hub', 'aeroflow-pro-hub', 'cat-3', 39.99, 49.99, '/images/img-1-5_580x.webp', 15, 'Active', 4.7, 9, 'RGB headset cradle with integrated USB 3.0 audio DAC.'),
('prod-8', 'Chronos Grip Tactical Controller', 'chronos-grip-tactical', 'cat-4', 69.99, 89.99, '/images/img-1-6_580x.webp', 10, 'Active', 4.8, 16, 'Textured rubberized comfort grip with rear programmable paddle buttons.')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Blogs
INSERT INTO blogs (id, title, slug, excerpt, content, author, category, image, date) VALUES
('blog-1', 'The Ultimate Guide to Optical Switches in 2026', 'guide-optical-switches-2026', 'Optical switches utilize light beams to register keypresses with zero debounce delay.', 'Full deep-dive article into optical mechanical keyboard switches, linear response curves, and tournament advantages.', 'Elena Rostov', 'Gaming Gear', '/images/img-1-3_580x.webp', '2026-10-18'),
('blog-2', 'Wireless vs Wired: The Latency Myth Busted', 'wireless-vs-wired-latency', 'Modern 2.4GHz wireless esports mice now achieve sub-millisecond report rates.', 'Full competitive benchmark comparison of wireless versus wired gaming mice across top esports titles.', 'Elena Rostov', 'Hardware', '/images/img-1-4_580x.webp', '2026-10-19'),
('blog-3', 'Ergonomics & Precision in Competitive Esports', 'ergonomics-precision-controllers', 'Hall-effect precision magnetic triggers provide uncompromised durability.', 'Guide to hall-effect sticks, trigger stops, and paddle ergonomics for tournament champions.', 'Elena Rostov', 'Controllers', '/images/img-1-6_580x.webp', '2026-10-20')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Initial Users (Landing Storefront Customers)
INSERT INTO users (id, name, email, password_hash, role, status) VALUES
(1, 'Rahul Sharma', 'rahul@example.com', '$2a$10$wB5M6L...fakehashForDemo', 'Customer', 'Active'),
(2, 'Priya Patel', 'priya@example.com', '$2a$10$wB5M6L...fakehashForDemo', 'Customer', 'Active'),
(3, 'Aman Verma', 'aman@example.com', '$2a$10$wB5M6L...fakehashForDemo', 'Customer', 'Active')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed Initial Orders with Razorpay Simulation
INSERT INTO orders (id, order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, payment_method, payment_status, razorpay_order_id, razorpay_payment_id, subtotal, shipping, total, order_status) VALUES
('ord-6499', 'ORD-6499', 1, 'Rahul Sharma', 'rahul@example.com', '+91 98765 43210', 'Flat 402, Skyline Towers, Ahmedabad, Gujarat - 380015', 'Razorpay', 'Paid', 'order_Rzp_6499', 'pay_Rzp_Success_6499', 129.99, 0.00, 129.99, 'Processing'),
('ord-6498', 'ORD-6498', 2, 'Priya Patel', 'priya@example.com', '+91 98234 56789', 'B-12, Green Park, Surat, Gujarat - 395007', 'Razorpay', 'Paid', 'order_Rzp_6498', 'pay_Rzp_Success_6498', 149.98, 0.00, 149.98, 'Shipped')
ON DUPLICATE KEY UPDATE customer_name=VALUES(customer_name);

INSERT INTO order_items (order_id, product_id, title, price, quantity, image) VALUES
('ord-6499', 'prod-1', 'Aether Strike Pro Wireless Keyboard', 129.99, 1, '/images/img-1-3_580x.webp'),
('ord-6498', 'prod-2', 'Vortex Glide X1 Gaming Mouse', 59.99, 1, '/images/img-1-4_580x.webp'),
('ord-6498', 'prod-3', 'Pulse Sonic 7.1 Surround Headset', 89.99, 1, '/images/img-1-5_580x.webp')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Initial Payments (Linked to Orders)
INSERT INTO payments (order_id, payment_method, transaction_id, gateway_order_id, amount, currency, status) VALUES
('ord-6499', 'Razorpay', 'pay_Rzp_Success_6499', 'order_Rzp_6499', 129.99, 'INR', 'Paid'),
('ord-6498', 'Razorpay', 'pay_Rzp_Success_6498', 'order_Rzp_6498', 149.98, 'INR', 'Paid')
ON DUPLICATE KEY UPDATE transaction_id=VALUES(transaction_id);

-- Seed Sub-Admins as per Task Instructions (RBAC demonstration)
-- 1. Super Admin: Alexander Vance (All permissions)
-- 2. Blog Manager: Elena Rostov (Only Blogs CRUD)
-- 3. Product Manager: Marcus Brody (Products View, Create, Edit, but NO Delete)
INSERT INTO sub_admins (id, name, email, password_hash, role, avatar) VALUES
('sub-admin-1', 'Elena Rostov', 'elena@gearnix.com', '$2a$10$wB5M6L...hash', 'Content & Blog Manager', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'),
('sub-admin-2', 'Marcus Brody', 'marcus@gearnix.com', '$2a$10$wB5M6L...hash', 'Catalog & Product Specialist', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Permissions for Elena (Only Blogs CRUD)
CALL sp_SetModulePermission('sub-admin-1', 'dashboard', 1, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-1', 'categories', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-1', 'products', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-1', 'orders', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-1', 'users', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-1', 'blogs', 1, 1, 1, 1);
CALL sp_SetModulePermission('sub-admin-1', 'subadmins', 0, 0, 0, 0);

-- Permissions for Marcus (Products: View, Create, Edit, NO Delete)
CALL sp_SetModulePermission('sub-admin-2', 'dashboard', 1, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-2', 'categories', 1, 1, 1, 0);
CALL sp_SetModulePermission('sub-admin-2', 'products', 1, 1, 1, 0);
CALL sp_SetModulePermission('sub-admin-2', 'orders', 1, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-2', 'users', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-2', 'blogs', 0, 0, 0, 0);
CALL sp_SetModulePermission('sub-admin-2', 'subadmins', 0, 0, 0, 0);
