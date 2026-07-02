-- Seed: waiter user for waiter dashboard
INSERT INTO "usuarios" ("nombre", "corrreo", "passwordHash", "rol", "esta_activo", "create_date", "update_date")
VALUES ('Mesero', 'mesero@lasdelicias.com', '$2b$10$Iboh6ue5TVvysRELSPIDIeLBJknINRqJNmrbr4x00Thbe1OSg9VVW', 'Mesero', true, now(), now())
ON CONFLICT ("corrreo") DO NOTHING;
