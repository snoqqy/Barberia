CREATE TABLE public.barbers (id text PRIMARY KEY CHECK (id = 'marcos'), name text NOT NULL, start_hour integer, end_hour integer, CHECK (start_hour >= 0 AND end_hour <= 24 AND end_hour > start_hour));
GRANT SELECT ON public.barbers TO anon, authenticated;
GRANT ALL ON public.barbers TO service_role;
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public barber information" ON public.barbers FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.barbers(id,name) VALUES ('marcos','Marcos');
CREATE TABLE public.customer_comments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid() UNIQUE, name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60), rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5), message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 1000), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.customer_comments TO anon, authenticated;
GRANT INSERT, DELETE ON public.customer_comments TO authenticated;
GRANT ALL ON public.customer_comments TO service_role;
ALTER TABLE public.customer_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public comments" ON public.customer_comments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Write own comment" ON public.customer_comments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Delete own comment" ON public.customer_comments FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.appointments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), barber_id text NOT NULL REFERENCES public.barbers(id), booking_date date NOT NULL, hour integer NOT NULL CHECK (hour BETWEEN 0 AND 23), customer_name text NOT NULL CHECK (char_length(trim(customer_name)) BETWEEN 2 AND 60), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (barber_id, booking_date, hour), UNIQUE (user_id, booking_date));
GRANT SELECT, INSERT, DELETE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own appointments" ON public.appointments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Book own appointment" ON public.appointments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Cancel own appointment" ON public.appointments FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.validate_appointment() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE b public.barbers; local_now timestamp := now() AT TIME ZONE 'America/Sao_Paulo';
BEGIN
SELECT * INTO b FROM public.barbers WHERE id = NEW.barber_id;
IF NEW.booking_date <> local_now::date THEN RAISE EXCEPTION 'Somente reservas para hoje'; END IF;
IF b.start_hour IS NULL OR b.end_hour IS NULL THEN RAISE EXCEPTION 'Atendimento ainda não configurado'; END IF;
IF NEW.hour < b.start_hour OR NEW.hour >= b.end_hour THEN RAISE EXCEPTION 'Fora do horário de atendimento'; END IF;
IF NEW.booking_date + make_interval(hours => NEW.hour) <= local_now THEN RAISE EXCEPTION 'Horário já passou'; END IF;
RETURN NEW;
END $$;
CREATE TRIGGER validate_appointment BEFORE INSERT OR UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.validate_appointment();
CREATE FUNCTION public.daily_availability() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT jsonb_build_object('date', (now() AT TIME ZONE 'America/Sao_Paulo')::date, 'barber', 'Marcos', 'startHour', b.start_hour, 'endHour', b.end_hour, 'booked', COALESCE((SELECT jsonb_agg(a.hour) FROM public.appointments a WHERE a.barber_id = b.id AND a.booking_date = (now() AT TIME ZONE 'America/Sao_Paulo')::date), '[]'::jsonb)) FROM public.barbers b WHERE id = 'marcos';
$$;
REVOKE ALL ON FUNCTION public.daily_availability() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.daily_availability() TO anon, authenticated, service_role;