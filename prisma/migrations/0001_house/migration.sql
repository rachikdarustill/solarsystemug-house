CREATE EXTENSION IF NOT EXISTS citext;
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Movement" AS ENUM ('receipt', 'issue', 'return', 'install', 'loss', 'stockloss', 'adjustin', 'adjustout', 'reverse');

-- CreateTable
CREATE TABLE "Admin" (
    "id" INTEGER NOT NULL,
    "login" TEXT NOT NULL,
    "passwordHash" TEXT,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "sku" CITEXT,
    "barcode" TEXT,
    "unit" TEXT NOT NULL,
    "min" BIGINT NOT NULL DEFAULT 0,
    "serial" BOOLEAN NOT NULL DEFAULT false,
    "photo" TEXT,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "teamId" TEXT NOT NULL,
    "closed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Operation" (
    "id" TEXT NOT NULL,
    "sequence" BIGSERIAL NOT NULL,
    "date" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "Movement" NOT NULL,
    "projectId" TEXT,
    "authorId" INTEGER NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "reversalOf" TEXT,

    CONSTRAINT "Operation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Line" (
    "operationId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "itemId" TEXT NOT NULL,
    "q" BIGINT NOT NULL,
    "serials" TEXT[],

    CONSTRAINT "Line_pkey" PRIMARY KEY ("operationId","itemId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_login_key" ON "Admin"("login");

-- CreateIndex
CREATE UNIQUE INDEX "Item_position_key" ON "Item"("position");

-- CreateIndex
CREATE UNIQUE INDEX "Item_sku_key" ON "Item"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "Item_barcode_key" ON "Item"("barcode");

-- CreateIndex
CREATE UNIQUE INDEX "Operation_sequence_key" ON "Operation"("sequence");

-- CreateIndex
CREATE UNIQUE INDEX "Operation_reversalOf_key" ON "Operation"("reversalOf");

-- CreateIndex
CREATE UNIQUE INDEX "Line_operationId_position_key" ON "Line"("operationId", "position");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Operation" ADD CONSTRAINT "Operation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Operation" ADD CONSTRAINT "Operation_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Operation" ADD CONSTRAINT "Operation_reversalOf_fkey" FOREIGN KEY ("reversalOf") REFERENCES "Operation"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Line" ADD CONSTRAINT "Line_operationId_fkey" FOREIGN KEY ("operationId") REFERENCES "Operation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Line" ADD CONSTRAINT "Line_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Admin" ADD CHECK (id = 1);
ALTER TABLE "Item" ADD CHECK (min BETWEEN 0 AND 1000000000000),
  ADD CHECK (NOT serial OR unit = 'шт.'),
  ADD CHECK (unit IN ('шт.', 'м', 'кг', 'компл.', 'упак.')),
  ADD CHECK (unit IN ('м','кг') OR min % 1000 = 0);
ALTER TABLE "Line" ADD CHECK (q BETWEEN 1 AND 1000000000000),
  ADD CHECK (position BETWEEN 1 AND 300),
  ALTER COLUMN serials SET NOT NULL;
ALTER TABLE "Operation" ADD CHECK ((type = 'reverse') = ("reversalOf" IS NOT NULL)),
  ADD CHECK (type NOT IN ('loss','stockloss','adjustin','adjustout','reverse') OR btrim(note) <> ''),
  ADD CHECK (type = 'reverse' OR ((type IN ('issue','return','install','loss')) = ("projectId" IS NOT NULL)));
