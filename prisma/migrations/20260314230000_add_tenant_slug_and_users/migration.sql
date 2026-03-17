ALTER TABLE "tenants"
ADD COLUMN "slug" TEXT;

UPDATE "tenants"
SET "slug" = LOWER(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g'))
WHERE "slug" IS NULL;

ALTER TABLE "tenants"
ALTER COLUMN "slug" SET NOT NULL;

CREATE UNIQUE INDEX "tenants_slug_key" ON "tenants"("slug");
CREATE INDEX "idx_tenants_slug" ON "tenants"("slug");

CREATE TABLE "tenant_users" (
  "id" TEXT NOT NULL,
  "tenant_id" TEXT NOT NULL,
  "full_name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'staff',
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tenant_users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uq_tenant_users_tenant_email" ON "tenant_users"("tenant_id", "email");
CREATE INDEX "idx_tenant_users_tenant_id" ON "tenant_users"("tenant_id");

ALTER TABLE "tenant_users"
ADD CONSTRAINT "tenant_users_tenant_id_fkey"
FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
