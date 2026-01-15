
SELECT 'PROCEDURES:' as table_name;
SELECT procedure_id, procedure_name, complexity, created_at
FROM procedures
ORDER BY complexity, procedure_name;

SELECT 'SHIFTS:' as table_name;
SELECT 
    s.shift_id,
    s.shift_date,
    s.max_complexity,
    COALESCE(SUM(p.complexity), 0) as current_complexity,
    COUNT(a.appointment_id) as appointments_count
FROM shifts s
LEFT JOIN appointments a ON s.shift_id = a.shift_id
LEFT JOIN procedures p ON a.procedure_id = p.procedure_id
GROUP BY s.shift_id, s.shift_date, s.max_complexity
ORDER BY s.shift_date;

SELECT 'SHIFT PROCEDURES:' as table_name;
SELECT 
    s.shift_date,
    s.shift_id,
    p.procedure_name,
    p.complexity
FROM shifts s
JOIN shift_procedures sp ON s.shift_id = sp.shift_id
JOIN procedures p ON sp.procedure_id = p.procedure_id
ORDER BY s.shift_date, p.procedure_name;

SELECT 'APPOINTMENTS:' as table_name;
SELECT 
    a.appointment_id,
    a.patient_name,
    s.shift_date,
    p.procedure_name,
    p.complexity,
    a.created_at
FROM appointments a
JOIN shifts s ON a.shift_id = s.shift_id
JOIN procedures p ON a.procedure_id = p.procedure_id
ORDER BY s.shift_date, a.created_at;
