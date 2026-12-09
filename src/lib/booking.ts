import { z } from "zod";

export const BARBER_ID = "marcos";
export const BARBER_NAME = "Marcos";
export const CUT_DURATION_MINUTES = 60;
export const nameSchema = z.string().trim().min(2, "Informe seu nome.").max(60);
export const commentSchema = z.object({ name: nameSchema, rating: z.number().int().min(1).max(5), message: z.string().trim().min(5, "Escreva pelo menos 5 caracteres.").max(1000) });
export const appointmentSchema = z.object({ customerName: nameSchema, barberId: z.literal("marcos"), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), hour: z.number().int().min(0).max(23) });
export const availabilitySchema = z.object({ date: z.string(), barber: z.string(), startHour: z.number().nullable(), endHour: z.number().nullable(), lunchStart: z.number().default(12), lunchEnd: z.number().default(13), booked: z.array(z.number()) });
export type Availability = z.infer<typeof availabilitySchema>;

export function localDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function dailySlots(availability: Omit<Availability, "lunchStart" | "lunchEnd"> & Partial<Pick<Availability, "lunchStart" | "lunchEnd">>, now: Date) {
  const { startHour, endHour } = availability;
  if (startHour === null || endHour === null || availability.date !== localDate(now)) return [];
  const currentHour = Number(new Intl.DateTimeFormat("en-US", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(now));
  return Array.from({ length: endHour - startHour }, (_, i) => {
    const hour = startHour + i;
    const lunch = hour >= (availability.lunchStart ?? 12) && hour < (availability.lunchEnd ?? 13);
    return { hour, available: !lunch && !availability.booked.includes(hour) && hour > currentHour, past: hour <= currentHour, lunch };
  });
}
export const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;