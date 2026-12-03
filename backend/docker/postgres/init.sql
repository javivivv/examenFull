-- Se ejecuta UNA sola vez, la primera vez que se crea el contenedor de PostgreSQL.
-- Patrón "una base de datos por microservicio": cada servicio es dueño de sus datos
-- y crea sus propias tablas con Flyway al arrancar.
CREATE DATABASE cliente_db;
CREATE DATABASE producto_db;
CREATE DATABASE pedido_db;
CREATE DATABASE pago_db;
CREATE DATABASE despacho_db;
