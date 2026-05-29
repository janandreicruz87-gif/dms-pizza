-- Pizza Palace MySQL schema and seed data
-- Run with: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS `pizza_palace` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pizza_palace`;

DROP TABLE IF EXISTS `popular_items`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `menu_items`;
DROP TABLE IF EXISTS `settings`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user','admin') NOT NULL DEFAULT 'user',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `menu_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `category` VARCHAR(50) NOT NULL,
  `price` DECIMAL(8,2) NOT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `subtotal` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  `tax` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  `delivery_fee` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  `status` ENUM('pending','processing','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `delivery_address` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `payment_method` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `orders_user_id_idx` (`user_id`),
  CONSTRAINT `orders_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `menu_item_id` INT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `price` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_idx` (`order_id`),
  KEY `order_items_menu_item_id_idx` (`menu_item_id`),
  CONSTRAINT `order_items_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_menu_item_id_fk` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `popular_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `menu_item_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `total_quantity` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_revenue` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `popular_items_menu_item_id_idx` (`menu_item_id`),
  CONSTRAINT `popular_items_menu_item_id_fk` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed users (admin password is "password")
INSERT INTO `users` (`name`,`email`,`phone`,`password_hash`,`role`) VALUES
('Admin User','admin@pizzapalace.com','555-0100','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','admin'),
('Jane Doe','jane@example.com','555-0150','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','user');

-- Seed menu items
INSERT INTO `menu_items` (`name`,`description`,`category`,`price`,`image_url`) VALUES
('Margherita','Tomato sauce, fresh mozzarella, basil','Pizza',12.50,'images/margherita.jpg'),
('Pepperoni','Pepperoni, mozzarella, tomato sauce','Pizza',14.00,'images/pepperoni.jpg'),
('BBQ Chicken','Grilled chicken, BBQ sauce, red onion, cilantro','Pizza',15.50,'images/bbq-chicken.jpg'),
('Garden Salad','Mixed greens, cherry tomatoes, cucumbers, vinaigrette','Salad',8.00,'images/garden-salad.jpg'),
('Soft Drink','Choose cola, lemonade, or iced tea','Drink',2.50,'images/drink.jpg');

-- Seed sample order
INSERT INTO `orders` (`user_id`,`subtotal`,`tax`,`delivery_fee`,`total`,`status`,`delivery_address`,`phone`,`notes`,`payment_method`) VALUES
(2,26.50,2.12,4.00,32.62,'delivered','123 Main St, Springfield','555-0150','Leave at the door','credit_card');

INSERT INTO `order_items` (`order_id`,`menu_item_id`,`quantity`,`price`) VALUES
(1,1,1,12.50),
(1,2,1,14.00);

-- Seed default settings
INSERT INTO `settings` (`setting_key`,`setting_value`) VALUES
('store_name','Pizza Palace'),
('currency','PHP'),
('delivery_fee','4.00');

-- Seed popular items
INSERT INTO `popular_items` (`menu_item_id`,`name`,`category`,`total_quantity`,`total_revenue`) VALUES
(2,'Pepperoni','Pizza',37,518.00),
(1,'Margherita','Pizza',24,300.00);
