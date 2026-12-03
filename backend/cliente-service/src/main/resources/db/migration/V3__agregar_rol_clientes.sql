-- Agrega el rol de cada usuario. Las cuentas que ya existían quedan como CLIENTE.
ALTER TABLE clientes ADD COLUMN rol VARCHAR(20) DEFAULT 'CLIENTE' NOT NULL;
