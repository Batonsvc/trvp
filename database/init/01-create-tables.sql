
CREATE TABLE IF NOT EXISTS procedures (
    procedure_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    procedure_name VARCHAR(200) NOT NULL,
    complexity INTEGER NOT NULL CHECK (complexity >= 1 AND complexity <= 10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shifts (
    shift_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_date DATE NOT NULL,
    max_complexity INTEGER NOT NULL CHECK (max_complexity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shift_procedures (
    shift_id UUID REFERENCES shifts(shift_id) ON DELETE CASCADE,
    procedure_id UUID REFERENCES procedures(procedure_id) ON DELETE CASCADE,
    PRIMARY KEY (shift_id, procedure_id)
);

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_name VARCHAR(200) NOT NULL,
    shift_id UUID NOT NULL REFERENCES shifts(shift_id) ON DELETE CASCADE,
    procedure_id UUID NOT NULL REFERENCES procedures(procedure_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_shifts_date ON shifts(shift_date);
CREATE INDEX IF NOT EXISTS idx_appointments_shift ON appointments(shift_id);
CREATE INDEX IF NOT EXISTS idx_appointments_procedure ON appointments(procedure_id);
CREATE INDEX IF NOT EXISTS idx_shift_procedures_shift ON shift_procedures(shift_id);
CREATE INDEX IF NOT EXISTS idx_shift_procedures_procedure ON shift_procedures(procedure_id);
