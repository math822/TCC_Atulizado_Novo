BEGIN;

UPDATE "Usuario"
SET "tipo" = 'cliente', "sessao_versao" = "sessao_versao" + 1
WHERE "tipo" = 'admin';

ALTER TYPE "TipoUsuario" RENAME TO "TipoUsuario_com_admin";
CREATE TYPE "TipoUsuario" AS ENUM ('cliente', 'empreendedor');

ALTER TABLE "Usuario"
ALTER COLUMN "tipo" TYPE "TipoUsuario"
USING ("tipo"::text::"TipoUsuario");

DROP TYPE "TipoUsuario_com_admin";

ALTER TABLE "Usuario" DROP COLUMN "status_verificacao";
DROP TYPE "StatusVerificacao";

ALTER INDEX "disponibilidade_agendamento_id_negocio_dia_semana_hora_inicio_h"
RENAME TO "disponibilidade_agendamento_id_negocio_dia_semana_hora_inic_key";

COMMIT;
