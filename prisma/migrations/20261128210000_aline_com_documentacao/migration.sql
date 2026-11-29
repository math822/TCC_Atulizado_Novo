ALTER TABLE "negocio" ADD COLUMN "chave_pix" TEXT;

ALTER TABLE "endereco" ADD COLUMN "latitude" DOUBLE PRECISION;
ALTER TABLE "endereco" ADD COLUMN "longitude" DOUBLE PRECISION;

ALTER TABLE "foto" ADD COLUMN "capa" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "foto" ADD COLUMN "ordem" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "mensagem" ADD COLUMN "imagem_url" TEXT;

DELETE FROM "avaliacao" a
USING "avaliacao" b
WHERE a."id_usuario" = b."id_usuario"
  AND a."id_negocio" = b."id_negocio"
  AND (
    a."data" < b."data"
    OR (a."data" = b."data" AND a."id_avaliacao" < b."id_avaliacao")
  );

CREATE UNIQUE INDEX "avaliacao_id_usuario_id_negocio_key"
ON "avaliacao"("id_usuario", "id_negocio");

UPDATE "negocio" n
SET "media_avaliacao" = COALESCE(m.media, 0)
FROM (
  SELECT "id_negocio", AVG("nota") AS media
  FROM "avaliacao"
  GROUP BY "id_negocio"
) m
WHERE n."id_negocio" = m."id_negocio";

UPDATE "foto" f
SET "capa" = true
WHERE f."id_foto" IN (
  SELECT DISTINCT ON ("id_negocio") "id_foto"
  FROM "foto"
  ORDER BY "id_negocio", "ordem", "id_foto"
);

CREATE INDEX "foto_id_negocio_ordem_idx" ON "foto"("id_negocio", "ordem");

CREATE TABLE "disponibilidade_agendamento" (
    "id_disponibilidade" TEXT NOT NULL,
    "id_negocio" TEXT NOT NULL,
    "dia_semana" INTEGER NOT NULL,
    "hora_inicio" TEXT NOT NULL,
    "hora_fim" TEXT NOT NULL,
    CONSTRAINT "disponibilidade_agendamento_pkey" PRIMARY KEY ("id_disponibilidade")
);

CREATE UNIQUE INDEX "disponibilidade_agendamento_id_negocio_dia_semana_hora_inicio_hora_fim_key"
ON "disponibilidade_agendamento"("id_negocio", "dia_semana", "hora_inicio", "hora_fim");

CREATE INDEX "disponibilidade_agendamento_id_negocio_dia_semana_idx"
ON "disponibilidade_agendamento"("id_negocio", "dia_semana");

ALTER TABLE "disponibilidade_agendamento"
ADD CONSTRAINT "disponibilidade_agendamento_id_negocio_fkey"
FOREIGN KEY ("id_negocio") REFERENCES "negocio"("id_negocio")
ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "notificacao" (
    "id_notificacao" TEXT NOT NULL,
    "id_usuario" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "link" TEXT,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notificacao_pkey" PRIMARY KEY ("id_notificacao")
);

CREATE INDEX "notificacao_id_usuario_lida_data_idx"
ON "notificacao"("id_usuario", "lida", "data");

ALTER TABLE "notificacao"
ADD CONSTRAINT "notificacao_id_usuario_fkey"
FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id_usuario")
ON DELETE CASCADE ON UPDATE CASCADE;
