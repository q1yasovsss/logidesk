-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "broker_role" AS ENUM ('BROKER', 'ADMIN');

-- CreateEnum
CREATE TYPE "account_status" AS ENUM ('PENDING_APPROVAL', 'ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "otp_purpose" AS ENUM ('PASSWORD_RESET', 'PHONE_VERIFY');

-- CreateEnum
CREATE TYPE "driver_type" AS ENUM ('OWN', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "currency_code" AS ENUM ('USD', 'AZN');

-- CreateEnum
CREATE TYPE "trip_status" AS ENUM ('LOADING', 'CUSTOMS', 'IN_TRANSIT', 'UNLOADING', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "cmr_status" AS ENUM ('PENDING', 'RECEIVED');

-- CreateEnum
CREATE TYPE "track_schedule" AS ENUM ('NONE', 'ONCE_DAILY', 'TWICE_DAILY');

-- CreateEnum
CREATE TYPE "location_source" AS ENUM ('GPS', 'FALLBACK_BUTTON', 'MANUAL_BROKER');

-- CreateEnum
CREATE TYPE "payment_dir" AS ENUM ('INCOMING_CLIENT', 'OUTGOING_DRIVER');

-- CreateEnum
CREATE TYPE "payment_method" AS ENUM ('CASH', 'TRANSFER');

-- CreateTable
CREATE TABLE "brokers" (
    "id" UUID NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "company_name" VARCHAR(200),
    "phone" VARCHAR(32) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" "broker_role" NOT NULL DEFAULT 'BROKER',
    "status" "account_status" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "approved_at" TIMESTAMPTZ(6),
    "stamp_image_url" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "brokers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "token_hash" VARCHAR(128) NOT NULL,
    "device_info" VARCHAR(255),
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "otp_codes" (
    "id" UUID NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "code_hash" VARCHAR(128) NOT NULL,
    "purpose" "otp_purpose" NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "is_used" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "otp_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "display_name" VARCHAR(200) NOT NULL,
    "phone" VARCHAR(32),
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drivers" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "driver_type" "driver_type" NOT NULL,
    "truck_plate" VARCHAR(32) NOT NULL,
    "trailer_plate" VARCHAR(32) NOT NULL,
    "truck_type" VARCHAR(100) NOT NULL,
    "passport_no" VARCHAR(64),
    "license_no" VARCHAR(64),
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drivers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "driver_documents" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "driver_id" UUID NOT NULL,
    "file_key" VARCHAR(512) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(128) NOT NULL,
    "file_size_kb" INTEGER NOT NULL,
    "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "driver_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "trip_code" VARCHAR(64) NOT NULL,
    "client_id" UUID NOT NULL,
    "driver_id" UUID NOT NULL,
    "origin" VARCHAR(200) NOT NULL,
    "destination" VARCHAR(200) NOT NULL,
    "cargo_desc" VARCHAR(500) NOT NULL,
    "weight_tons" DECIMAL(10,2) NOT NULL,
    "client_price" DECIMAL(12,2) NOT NULL,
    "client_currency" "currency_code" NOT NULL,
    "driver_price" DECIMAL(12,2) NOT NULL,
    "driver_currency" "currency_code" NOT NULL,
    "status" "trip_status" NOT NULL DEFAULT 'LOADING',
    "cmr_status" "cmr_status" NOT NULL DEFAULT 'PENDING',
    "cmr_file_key" VARCHAR(512),
    "track_schedule" "track_schedule" NOT NULL DEFAULT 'NONE',
    "payment_due_date" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "location_tokens" (
    "id" UUID NOT NULL,
    "trip_id" UUID NOT NULL,
    "token" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "is_used" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "location_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_locations" (
    "id" UUID NOT NULL,
    "trip_id" UUID NOT NULL,
    "source" "location_source" NOT NULL,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "location_label" VARCHAR(255) NOT NULL,
    "fallback_status" VARCHAR(32),
    "is_problem" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "broker_id" UUID NOT NULL,
    "trip_id" UUID NOT NULL,
    "direction" "payment_dir" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" "currency_code" NOT NULL,
    "method" "payment_method" NOT NULL,
    "is_advance" BOOLEAN NOT NULL DEFAULT false,
    "paid_at" DATE NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "brokers_phone_key" ON "brokers"("phone");

-- CreateIndex
CREATE INDEX "brokers_status_idx" ON "brokers"("status");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_broker_id_idx" ON "refresh_tokens"("broker_id");

-- CreateIndex
CREATE INDEX "otp_codes_phone_created_at_idx" ON "otp_codes"("phone", "created_at");

-- CreateIndex
CREATE INDEX "clients_broker_id_created_at_idx" ON "clients"("broker_id", "created_at");

-- CreateIndex
CREATE INDEX "drivers_broker_id_driver_type_idx" ON "drivers"("broker_id", "driver_type");

-- CreateIndex
CREATE INDEX "driver_documents_broker_id_driver_id_idx" ON "driver_documents"("broker_id", "driver_id");

-- CreateIndex
CREATE INDEX "trips_broker_id_status_idx" ON "trips"("broker_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "trips_broker_id_trip_code_key" ON "trips"("broker_id", "trip_code");

-- CreateIndex
CREATE UNIQUE INDEX "location_tokens_token_key" ON "location_tokens"("token");

-- CreateIndex
CREATE INDEX "location_tokens_trip_id_idx" ON "location_tokens"("trip_id");

-- CreateIndex
CREATE INDEX "trip_locations_trip_id_created_at_idx" ON "trip_locations"("trip_id", "created_at");

-- CreateIndex
CREATE INDEX "payments_broker_id_paid_at_idx" ON "payments"("broker_id", "paid_at");

-- CreateIndex
CREATE INDEX "payments_trip_id_idx" ON "payments"("trip_id");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drivers" ADD CONSTRAINT "drivers_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "driver_documents" ADD CONSTRAINT "driver_documents_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "driver_documents" ADD CONSTRAINT "driver_documents_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "drivers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "drivers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "location_tokens" ADD CONSTRAINT "location_tokens_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_locations" ADD CONSTRAINT "trip_locations_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "brokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
