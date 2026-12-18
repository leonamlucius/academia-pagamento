ALTER TABLE mensalidade ADD COLUMN user_id BIGINT;

UPDATE mensalidade
SET user_id = 1;

ALTER TABLE mensalidade
ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE mensalidade
ADD CONSTRAINT fk_mensalidade_user
FOREIGN KEY (user_id) REFERENCES users(id);