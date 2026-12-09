import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarCheck, Clock, Loader2, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CustomerSignIn, useCustomerSession } from "@/components/CustomerSession";
import { BARBER_ID, BARBER_NAME, commentSchema, dailySlots, hourLabel, nameSchema } from "@/lib/booking";
import { bookAppointment, cancelAppointment, deleteComment, getMyActivity, publishComment } from "@/lib/shop.functions";
import { shopQuery } from "@/lib/shop.queries";

function useActivity() {
  const { user } = useCustomerSession();
  const fetchActivity = useServerFn(getMyActivity);
  return useQuery({ queryKey: ["my-appointments", user?.id], queryFn: () => fetchActivity(), enabled: Boolean(user) });
}
const errorText = (error: unknown) => error instanceof Error ? error.message : "Algo deu errado. Tente novamente.";

export function Comments() {
  const { data } = useSuspenseQuery(shopQuery);
  const { user, ready } = useCustomerSession();
  const activity = useActivity();
  const queryClient = useQueryClient();
  const publish = useServerFn(publishComment);
  const remove = useServerFn(deleteComment);
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const parsed = commentSchema.safeParse({ name: form.get("name"), rating, message: form.get("message") });
    if (!parsed.success) { setStatus(parsed.error.issues[0]?.message ?? "Revise seu comentário."); return; }
    setBusy(true); setStatus("");
    try { await publish({ data: parsed.data }); formElement.reset(); setStatus("Comentário publicado."); await queryClient.invalidateQueries(); }
    catch (error) { setStatus(errorText(error)); } finally { setBusy(false); }
  }
  async function erase(id: string) {
    setBusy(true);
    try { await remove({ data: { id } }); setStatus("Comentário apagado."); await queryClient.invalidateQueries(); }
    catch (error) { setStatus(errorText(error)); } finally { setBusy(false); }
  }
  return <section id="comentarios" className="border-t border-border bg-background">
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
      <div><p className="text-sm font-semibold uppercase text-primary">Comentários</p><h2 className="mt-3 font-display text-5xl md:text-6xl">Quem senta na cadeira, comenta</h2><p className="mt-4 text-muted-foreground">Conte como foi sua experiência na Mega John.</p>
        <div className="mt-8 rounded-lg border border-border bg-card p-5">
          {!ready ? <Loader2 className="animate-spin" aria-label="Carregando" /> : !user ? <><p className="mb-4 text-sm text-muted-foreground">Entre para publicar seu comentário.</p><CustomerSignIn /></> : activity.data?.commentId ? <div><p>Seu comentário já está publicado.</p><Button className="mt-4" variant="outline" disabled={busy} onClick={() => { const id = activity.data?.commentId; if (id) void erase(id); }}><Trash2 />Apagar meu comentário</Button></div> :
            <form onSubmit={submit} className="space-y-4">
              <Input name="name" maxLength={60} defaultValue={user.user_metadata["full_name"] ?? ""} placeholder="Seu nome" aria-label="Seu nome" />
              <div className="flex gap-1" aria-label="Avaliação">{[1,2,3,4,5].map(n => <Button key={n} type="button" size="icon" variant="ghost" aria-label={`${n} estrelas`} aria-pressed={rating === n} onClick={() => setRating(n)}><Star className={n <= rating ? "fill-primary text-primary" : ""} /></Button>)}</div>
              <Textarea name="message" maxLength={1000} rows={4} placeholder="Como foi seu atendimento?" aria-label="Comentário" />
              <Button disabled={busy}>{busy && <Loader2 className="animate-spin" />}Publicar comentário</Button>
            </form>}
          {status && <p role="status" className="mt-3 text-sm text-muted-foreground">{status}</p>}
        </div>
      </div>
      <div className="grid content-start gap-4 sm:grid-cols-2">
        {data.comments.length === 0 ? <p className="rounded-lg border border-dashed border-border p-8 text-muted-foreground sm:col-span-2">Ainda não há comentários. Seja o primeiro a compartilhar sua experiência.</p> : data.comments.map(c => <article key={c.id} className="rounded-lg border border-border bg-card p-5">
          <div className="flex text-primary" aria-label={`${c.rating} de 5 estrelas`}>{Array.from({ length: c.rating }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</div>
          <p className="mt-4 break-words leading-relaxed">“{c.message}”</p><p className="mt-4 text-sm font-semibold">{c.name}</p>
          <time className="text-xs text-muted-foreground">{new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(c.created_at))}</time>
        </article>)}
      </div>
    </div>
  </section>;
}

export function DailyBooking() {
  const { data } = useSuspenseQuery({ ...shopQuery, refetchInterval: 60000 });
  const { user, ready } = useCustomerSession();
  const activity = useActivity();
  const queryClient = useQueryClient();
  const book = useServerFn(bookAppointment);
  const cancel = useServerFn(cancelAppointment);
  const [selected, setSelected] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date(`${data.availability.date}T03:00:00Z`));
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    const midnight = new Date(`${data.availability.date}T03:00:00Z`).getTime() + 86400000;
    const reset = window.setTimeout(() => { setSelected(null); setStatus(""); setNow(new Date()); void queryClient.invalidateQueries({ queryKey: ["shop"] }); }, Math.max(0, midnight - Date.now()) + 100);
    return () => { window.clearInterval(timer); window.clearTimeout(reset); };
  }, [data.availability.date, queryClient]);
  const slots = dailySlots(data.availability, now);
  const today = activity.data?.appointments.find(a => a.booking_date === data.availability.date);
  async function reserve() {
    const customerName = nameSchema.safeParse(name || user?.user_metadata["full_name"]);
    if (!customerName.success || selected === null) { setStatus(customerName.success ? "Escolha um horário." : "Informe seu nome."); return; }
    setBusy(true); setStatus("");
    try { await book({ data: { customerName: customerName.data, barberId: BARBER_ID, date: data.availability.date, hour: selected } }); setStatus(`Reserva confirmada com ${BARBER_NAME} às ${hourLabel(selected)}.`); setSelected(null); await queryClient.invalidateQueries(); }
    catch (error) { setStatus(errorText(error)); await queryClient.invalidateQueries({ queryKey: ["shop"] }); } finally { setBusy(false); }
  }
  async function removeBooking(id: string) {
    setBusy(true);
    try { await cancel({ data: { id } }); setStatus("Reserva cancelada."); await queryClient.invalidateQueries(); }
    catch (error) { setStatus(errorText(error)); } finally { setBusy(false); }
  }
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${data.availability.date}T12:00:00Z`));
  return <section id="agenda" className="border-t border-border bg-card">
    <div className="mx-auto max-w-6xl px-5 py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="text-sm font-semibold uppercase text-primary">Agenda beta · renova diariamente</p><h2 className="mt-3 font-display text-5xl md:text-6xl">Reserve hoje online</h2><p className="mt-3 capitalize text-muted-foreground">{dateLabel}</p></div>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-4"><span className="flex size-12 items-center justify-center rounded-full bg-primary font-display text-2xl text-primary-foreground">M</span><div><p className="text-sm text-muted-foreground">Barbeiro</p><p className="text-xl font-semibold">{BARBER_NAME}</p></div></div></div>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Clock className="size-4 shrink-0" />9h às 18h · Almoço das 12h às 13h · Cada corte: 1 hora</p>
      {slots.length === 0 ? <p className="mt-8 text-muted-foreground">Atualizando os horários de hoje…</p> :
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{slots.map(s => <Button key={s.hour} type="button" variant={selected === s.hour ? "default" : "outline"} disabled={!s.available || Boolean(today)} aria-pressed={selected === s.hour} onClick={() => setSelected(s.hour)} className="h-16 flex-col gap-0 rounded-lg">
            <span className="text-lg">{hourLabel(s.hour)}</span><span className="text-xs opacity-75">{s.lunch ? "Almoço" : s.past ? "Encerrado" : s.available ? "1 hora" : "Ocupado"}</span></Button>)}</div>
          <div className="rounded-lg border border-border bg-background p-5">{!ready ? <Loader2 className="animate-spin" /> : !user ? <><p className="mb-4 text-sm text-muted-foreground">Entre para confirmar e acompanhar sua reserva.</p><CustomerSignIn /></> : today ? <div><CalendarCheck className="text-primary" /><p className="mt-3 font-semibold">Hoje às {hourLabel(today.hour)} com {BARBER_NAME}</p><Button className="mt-4" variant="outline" disabled={busy} onClick={() => void removeBooking(today.id)}>Cancelar reserva</Button></div> :
            <div className="space-y-4"><Input value={name} onChange={e => setName(e.target.value)} maxLength={60} placeholder={user.user_metadata["full_name"] ?? "Seu nome"} aria-label="Nome para reserva" /><p className="text-sm text-muted-foreground">{selected === null ? "Selecione um horário." : `${hourLabel(selected)} até ${hourLabel(selected + 1)}`}</p><Button className="w-full" disabled={busy || selected === null} onClick={() => void reserve()}>{busy && <Loader2 className="animate-spin" />}Confirmar reserva</Button></div>}
            {status && <p role="status" className="mt-3 text-sm text-muted-foreground">{status}</p>}</div>
        </div>}
    </div>
  </section>;
}