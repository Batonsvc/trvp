-- Начальные данные для процедур
INSERT INTO procedures (procedure_name, complexity) VALUES
    ('Общий осмотр', 2),
    ('Консультация кардиолога', 4),
    ('ЭКГ', 3),
    ('УЗИ органов брюшной полости', 5),
    ('Анализ крови', 2),
    ('Флюорография', 3),
    ('Рентген', 4),
    ('МРТ головного мозга', 8),
    ('КТ грудной клетки', 7),
    ('Эндоскопия', 6)
ON CONFLICT DO NOTHING;

-- Начальные данные для смен
-- Вставляем смены на следующие 7 дней
DO $$
DECLARE
    shift_date_var DATE;
    shift_id_var UUID;
    proc_ids UUID[];
BEGIN
    -- Получаем массив ID первых 5 процедур
    SELECT ARRAY_AGG(procedure_id) INTO proc_ids
    FROM (SELECT procedure_id FROM procedures ORDER BY complexity LIMIT 5) sub;

    -- Создаем смены на следующие 7 дней
    FOR i IN 1..7 LOOP
        shift_date_var := CURRENT_DATE + i;
        
        -- Вставляем смену с максимальной сложностью 30
        INSERT INTO shifts (shift_date, max_complexity)
        VALUES (shift_date_var, 30)
        RETURNING shift_id INTO shift_id_var;
        
        -- Добавляем доступные процедуры для смены
        INSERT INTO shift_procedures (shift_id, procedure_id)
        SELECT shift_id_var, unnest(proc_ids);
    END LOOP;
END $$;

-- Добавляем несколько примеров записей
DO $$
DECLARE
    first_shift_id UUID;
    first_procedure_id UUID;
BEGIN
    -- Получаем ID первой смены
    SELECT shift_id INTO first_shift_id
    FROM shifts
    ORDER BY shift_date
    LIMIT 1;
    
    -- Получаем ID первой процедуры
    SELECT procedure_id INTO first_procedure_id
    FROM procedures
    ORDER BY complexity
    LIMIT 1;
    
    -- Добавляем примеры записей
    IF first_shift_id IS NOT NULL AND first_procedure_id IS NOT NULL THEN
        INSERT INTO appointments (patient_name, shift_id, procedure_id)
        VALUES 
            ('Иванов Иван Иванович', first_shift_id, first_procedure_id);
    END IF;
END $$;
