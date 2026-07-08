-- Seed: waiter user with provided credentials
INSERT INTO "usuarios" ("nombre", "corrreo", "passwordHash", "rol", "esta_activo", "create_date", "update_date")
VALUES ('Mesero', 'mesero1@gmail.com', '$2b$10$wzMG527Nd/vtfT1xE/sLce2DDsG2I/qhnv4CVJT.JLv84Qp92eig.', 'Mesero', true, now(), now())
ON CONFLICT ("corrreo") DO NOTHING;
