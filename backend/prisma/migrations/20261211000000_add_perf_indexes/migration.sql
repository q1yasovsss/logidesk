-- CreateIndex
CREATE INDEX "otp_codes_phone_purpose_created_at_idx" ON "otp_codes"("phone", "purpose", "created_at");

-- CreateIndex
CREATE INDEX "drivers_broker_id_created_at_idx" ON "drivers"("broker_id", "created_at");

-- CreateIndex
CREATE INDEX "driver_documents_broker_id_driver_id_uploaded_at_idx" ON "driver_documents"("broker_id", "driver_id", "uploaded_at");

-- CreateIndex
CREATE INDEX "trips_broker_id_created_at_idx" ON "trips"("broker_id", "created_at");

-- CreateIndex
CREATE INDEX "trips_broker_id_cmr_status_idx" ON "trips"("broker_id", "cmr_status");

-- CreateIndex
CREATE INDEX "location_tokens_trip_id_expires_at_created_at_idx" ON "location_tokens"("trip_id", "expires_at", "created_at");

-- CreateIndex
CREATE INDEX "payments_broker_id_paid_at_created_at_idx" ON "payments"("broker_id", "paid_at", "created_at");
