-- CreateEnum
CREATE TYPE "StatusAgendamento" AS ENUM ('pendente', 'confirmado', 'recusado', 'cancelado', 'concluido');

-- AlterTable
ALTER TABLE "negocio" ADD COLUMN "agendamento_ativo" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "agendamento" (
    "id_agendamento" TEXT NOT NULL,
    "id_negocio" TEXT NOT NULL,
    "id_cliente" TEXT NOT NULL,
    "data_hora" TIMESTAMP(3) NOT NULL,
    "duracao_minutos" INTEGER NOT NULL DEFAULT 60,
    "servico" TEXT NOT NULL,
    "observacoes" TEXT,
    "status" "StatusAgendamento" NOT NULL DEFAULT 'pendente',
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "agendamento_pkey" PRIMARY KEY ("id_agendamento")
);

-- CreateIndexes
CREATE INDEX "agendamento_id_negocio_data_hora_idx" ON "agendamento"("id_negocio", "data_hora");
CREATE INDEX "agendamento_id_cliente_data_hora_idx" ON "agendamento"("id_cliente", "data_hora");

-- AddForeignKey
ALTER TABLE "agendamento" ADD CONSTRAINT "agendamento_id_negocio_fkey" FOREIGN KEY ("id_negocio") REFERENCES "negocio"("id_negocio") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "agendamento" ADD CONSTRAINT "agendamento_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "Usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- Enable scheduling for existing service and appointment-based categories.
UPDATE "negocio"
SET "agendamento_ativo" = true
WHERE "id_categoria" IN (
    SELECT "id_categoria"
    FROM "categoria"
    WHERE "nome" IN ('Beleza', 'Informática', 'Moda', 'Serviços', 'Artesanato')
);
