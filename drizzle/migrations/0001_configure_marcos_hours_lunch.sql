ALTER TABLE public.barbers ADD COLUMN lunch_start integer NOT NULL DEFAULT 12, ADD COLUMN lunch_end integer NOT NULL DEFAULT 13;
UPDATE public.barbers SET start_hour = 9, end_hour = 18, lunch_start = 12, lunch_end = 13 WHERE id = 'marcos';
CREATE OR REPLACE FUNCTION public.validate_appointment() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE b public.barbers; local_now timestamp := now() AT TIME ZONE 'America/Sao_Paulo';
BEGIN
SELECT * INTO b FROM public.barbers WHERE id = NEW.barber_id;
IF NEW.booking_date <> local_now::date THEN RAISE EXCEPTION 'Somente reservas para hoje'; END IF;
IF b.start_hour IS NULL OR b.end_hour IS NULL THEN RAISE EXCEPTION 'Atendimento ainda não configurado'; END IF;
IF NEW.hour < b.start_hour OR NEW.hour >= b.end_hour THEN RAISE EXCEPTION 'Fora do horário de atendimento'; END IF;
IF NEW.hour >= b.lunch_start AND NEW.hour < b.lunch_end THEN RAISE EXCEPTION 'Pausa para almoço'; END IF;
IF NEW.booking_date + make_interval(hours => NEW.hour) <= local_now THEN RAISE EXCEPTION 'Horário já passou'; END IF;
RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.daily_availability() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT jsonb_build_object('date', (now() AT TIME ZONE 'America/Sao_Paulo')::date, 'barber', 'Marcos', 'startHour', b.start_hour, 'endHour', b.end_hour, 'lunchStart', b.lunch_start, 'lunchEnd', b.lunch_end, 'booked', COALESCE((SELECT jsonb_agg(a.hour) FROM public.appointments a WHERE a.barber_id = b.id AND a.booking_date = (now() AT TIME ZONE 'America/Sao_Paulo')::date), '[]'::jsonb)) FROM public.barbers b WHERE id = 'marcos';
$$;