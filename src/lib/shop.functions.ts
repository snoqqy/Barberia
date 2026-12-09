import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { availabilitySchema, appointmentSchema, commentSchema } from "@/lib/booking";

export const getShopData = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [comments, availability] = await Promise.all([
    client.from("customer_comments").select("id,name,rating,message,created_at").order("created_at", { ascending: false }).limit(30),
    client.rpc("daily_availability"),
  ]);
  if (comments.error || availability.error) throw new Error("Não foi possível carregar comentários e agenda.");
  return { comments: comments.data ?? [], availability: availabilitySchema.parse(availability.data) };
});

export const publishComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => commentSchema.parse(input)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("customer_comments").insert({ ...data, user_id: context.userId });
    if (error) throw new Error(error.code === "23505" ? "Você já publicou um comentário. Apague o anterior para escrever outro." : "Não foi possível publicar seu comentário.");
    return { ok: true };
  });
export const deleteComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("customer_comments").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error("Não foi possível apagar o comentário.");
    return { ok: true };
  });
export const getMyActivity = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [appointments, comments] = await Promise.all([
    context.supabase.from("appointments").select("id,booking_date,hour,customer_name").eq("user_id", context.userId).order("booking_date", { ascending: false }).limit(20),
    context.supabase.from("customer_comments").select("id").eq("user_id", context.userId),
  ]);
  if (appointments.error || comments.error) throw new Error("Não foi possível carregar suas reservas.");
  return { appointments: appointments.data ?? [], commentId: comments.data?.[0]?.id ?? null };
});
export const bookAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => appointmentSchema.parse(input)).handler(async ({ data, context }) => {
    const { data: appointment, error } = await context.supabase.from("appointments").insert({ user_id: context.userId, barber_id: data.barberId, booking_date: data.date, hour: data.hour, customer_name: data.customerName }).select("id,booking_date,hour,customer_name").single();
    if (error) throw new Error(error.code === "23505" ? "Horário indisponível ou você já possui uma reserva hoje." : "Não foi possível reservar. Atualize a agenda e escolha um horário futuro disponível.");
    return appointment;
  });
export const cancelAppointment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("appointments").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error("Não foi possível cancelar sua reserva.");
    return { ok: true };
  });