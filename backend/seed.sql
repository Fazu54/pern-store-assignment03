CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 10,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE cart_items (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  UNIQUE(user_id, product_id)
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'PAID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO categories (name) VALUES ('Electronics'), ('Accessories'), ('Books');

INSERT INTO products (name, price, stock, category_id) VALUES
('USB-C Hub', 35.00, 20, 1),
('Mechanical Keyboard', 85.00, 15, 1),
('Wireless Mouse', 28.00, 30, 2),
('Laptop Stand', 40.00, 12, 2),
('Clean Code Book', 45.00, 25, 3),
('Web Eng Notes', 20.00, 40, 3),
('Webcam HD', 55.00, 18, 1),
('Desk Mat', 15.00, 50, 2),
('TypeScript Guide', 38.00, 22, 3),
('Monitor Arm', 70.00, 10, 1),
('Cable Ties Pack', 8.00, 100, 2),
('System Design Book', 50.00, 14, 3);
