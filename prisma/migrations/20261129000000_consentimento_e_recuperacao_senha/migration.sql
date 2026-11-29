CREATE TABLE "consentimento" (
    "id_consentimento" TEXT NOT NULL,
    "id_usuario" TEXT NOT NULL,
    "politica_privacidade" TEXT NOT NULL,
    "termos_uso" TEXT NOT NULL,
    "aceito" BOOLEAN NOT NULL DEFAULT true,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consentimento_pkey" PRIMARY KEY ("id_consentimento")
);

CREATE INDEX "consentimento_id_usuario_data_idx" ON "consentimento"("id_usuario", "data");

ALTER TABLE "consentimento" ADD CONSTRAINT "consentimento_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "token_redefinicao_senha" (
    "id_token" TEXT NOT NULL,
    "id_usuario" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_em" TIMESTAMP(3) NOT NULL,
    "usado_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_redefinicao_senha_pkey" PRIMARY KEY ("id_token")
);

CREATE UNIQUE INDEX "token_redefinicao_senha_token_hash_key" ON "token_redefinicao_senha"("token_hash");
CREATE INDEX "token_redefinicao_senha_id_usuario_expira_em_idx" ON "token_redefinicao_senha"("id_usuario", "expira_em");

ALTER TABLE "token_redefinicao_senha" ADD CONSTRAINT "token_redefinicao_senha_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;
