import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { CalendarCheck, MapPin, MessageCircle, Scissors, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Comments, DailyBooking } from "@/components/Community";
import { shopQuery } from "@/lib/shop.queries";
import { ReelCard } from "@/components/ReelCard";
import { HeroVideo } from "@/components/HeroVideo";
import { ADDRESS, INSTAGRAM_URL, MAPS_URL, WHATSAPP_PHONE_DISPLAY, whatsappLink } from "@/lib/business";
import logo from "@/assets/logo.jpg.asset.json";
import v1 from "@/assets/DgsD6acy4MS.mobile.mp4.asset.json";
import p1 from "@/assets/DgsD6acy4MS.jpg.asset.json";
import v2 from "@/assets/DgKhPqJRK2P.mobile.mp4.asset.json";
import p2 from "@/assets/DgKhPqJRK2P.jpg.asset.json";
import v3 from "@/assets/DeuMBBexRPe.mobile.mp4.asset.json";
import p3 from "@/assets/DeuMBBexRPe.jpg.asset.json";
import v4 from "@/assets/Dejsgcyx_ao.mobile.mp4.asset.json";
import p4 from "@/assets/Dejsgcyx_ao.jpg.asset.json";
import v5 from "@/assets/DehXs7pRn1p.mobile.mp4.asset.json";
import p5 from "@/assets/DehXs7pRn1p.jpg.asset.json";
import v6 from "@/assets/DeeoEY-x0qg.mobile.mp4.asset.json";
import p6 from "@/assets/DeeoEY-x0qg.jpg.asset.json";
import v7 from "@/assets/DePWBmZROmD.mobile.mp4.asset.json";
import p7 from "@/assets/DePWBmZROmD.jpg.asset.json";

const reels = [
  { v: v1, p: p1, date: "8 de dezembro", caption: "💈 Seu estilo em boas mãos! Qualidade, cuidado e aquele corte que faz a diferença." },
  { v: v2, p: p2, date: "25 de novembro", caption: "O antes é história. O depois é presença! Aguardamos sua visita." },
  { v: v3, p: p3, date: "20 de outubro", caption: "OLHA A REFERÊNCIA QUE O CLIENTE PEDIU!! 🤣" },
  { v: v4, p: p4, date: "16 de outubro", caption: "Barbeiro: fica quietinho, por favor. Cliente: não consigo! Resultado: 🤡" },
  { v: v5, p: p5, date: "15 de outubro", caption: "💈 Estilo, atitude e precisão em cada corte." },
  { v: v6, p: p6, date: "14 de outubro", caption: "🔥 Seu estilo, nosso trabalho! Seu próximo corte é aqui!" },
  { v: v7, p: p7, date: "8 de outubro", caption: "Me preparando para atender os clientes 😂" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mega John Barber Shop — Barbearia em Foz do Iguaçu" },
      { name: "description", content: "Barbearia na Vila Portes, Foz do Iguaçu, com vídeos, comentários, mapa e agenda beta com Marcos." },
      { property: "og:title", content: "Mega John Barber Shop — Barbearia em Foz do Iguaçu" },
      { property: "og:description", content: "Seu visual, nossa prioridade. Reserve seu horário pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(shopQuery),
  component: Index,
});

function BookButton({ className = "" }: { className?: string }) {
  return (
    <Button asChild className={`h-auto rounded-sm px-7 py-4 font-display text-xl ${className}`}><a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z" />
      </svg>
      Agendar horário
    </a></Button>
  );
}

function Index() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3">
          <a href="#inicio" className="flex min-w-0 items-center gap-3">
            <img src={logo.url} alt="Logo Mega John Barber Shop" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full border border-primary" />
            <span className="truncate font-display text-2xl tracking-wider">Mega John</span>
          </a>
          <nav className="flex items-center gap-6 text-sm">
            <a href="#videos" className="hidden text-muted-foreground hover:text-foreground sm:inline">Vídeos</a>
            <a href="#comentarios" className="hidden text-muted-foreground hover:text-foreground md:inline">Comentários</a>
            <a href="#agenda" className="hidden text-muted-foreground hover:text-foreground md:inline">Agenda</a>
            <a href="#contato" className="hidden text-muted-foreground hover:text-foreground sm:inline">Contato</a>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="rounded-sm border border-primary px-4 py-2 font-medium text-primary hover:bg-primary hover:text-primary-foreground">
              Reservar
            </a>
          </nav>
        </div>
      </header>

      <section id="inicio" className="relative overflow-hidden">
        <HeroVideo src={v5.url} poster={p5.url} />
        <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/70 to-background" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 py-16 text-center md:py-20">
          <img src={logo.url} alt="" width={120} height={120} className="h-28 w-28 rounded-full border-2 border-primary" />
          <p className="mt-8 text-sm uppercase tracking-[0.4em] text-primary">Barbearia · Foz do Iguaçu</p>
          <h1 className="mt-4 font-display text-6xl leading-none tracking-wide md:text-8xl">
            Mega John <span className="text-primary">Barber Shop</span>
          </h1>
          <p className="mt-6 max-w-xl font-serif text-xl italic text-muted-foreground md:text-2xl">
            Excelência em cuidados masculinos. Seu visual, nossa prioridade.
          </p>
          <BookButton className="mt-10" />
          <Button asChild variant="link" className="mt-3"><a href="#agenda"><CalendarCheck />Ver agenda de hoje</a></Button>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Scissors, "Corte masculino", "Atendimento com atenção ao estilo e à referência que você trouxer."],
            [Sparkles, "Barba", "Desenho, alinhamento e acabamento para completar o visual."],
            [CalendarCheck, "Agendamento", "Reserve com Marcos pela agenda beta ou pelo WhatsApp."],
            [MapPin, "Vila Portes", "Localização fácil de encontrar em Foz do Iguaçu."],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Scissors;
            return <div key={String(title)} className="bg-card p-7"><I className="text-primary" /><h2 className="mt-5 font-display text-3xl text-primary">{String(title)}</h2><p className="mt-2 text-muted-foreground">{String(text)}</p></div>;
          })}
        </div>
      </section>

      <section id="videos" className="mx-auto max-w-6xl px-5 py-24">
        <p className="text-sm uppercase tracking-[0.4em] text-primary">Direto do Instagram</p>
        <h2 className="mt-3 font-display text-5xl tracking-wide md:text-6xl">Nosso trabalho</h2>
        <p className="mt-3 text-muted-foreground">Cortes, transformações e o dia a dia da Mega John.</p>
        <div className="mt-12 flex flex-col gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {reels.map((r) => (
            <div key={r.v.url} className="mx-auto w-full max-w-[360px] sm:max-w-none"><ReelCard src={r.v.url} poster={r.p.url} caption={r.caption} date={r.date} /></div>
          ))}
        </div>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-10 inline-block text-primary underline-offset-4 hover:underline">
          Ver mais no @megajohn_barbershop →
        </a>
      </section>

      <Suspense fallback={<div className="py-20 text-center text-muted-foreground">Carregando comentários e agenda…</div>}>
        <Comments />
      </Suspense>

      <section id="contato" className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold uppercase text-primary">Contato e localização</p>
            <h2 className="mt-3 font-display text-5xl md:text-6xl">Venha conhecer a Mega John</h2>
            <dl className="mt-8 space-y-6">
              <div><dt className="text-xs font-semibold uppercase text-primary">Endereço</dt><dd className="mt-1 text-lg">{ADDRESS}</dd></div>
              <div><dt className="text-xs font-semibold uppercase text-primary">WhatsApp</dt><dd className="mt-1 text-lg"><a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{WHATSAPP_PHONE_DISPLAY}</a></dd></div>
              <div><dt className="text-xs font-semibold uppercase text-primary">Instagram</dt><dd className="mt-1 text-lg"><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-primary">@megajohn_barbershop</a></dd></div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3"><BookButton /></div>
          </div>
          <div className="flex flex-col justify-center border-l border-border pl-8">
            <MapPin className="size-12 text-primary" /><h3 className="mt-6 font-display text-4xl">Seu próximo corte é aqui</h3><p className="mt-3 text-xl">Rua Cassiano Ricardo, 568</p><p className="mt-2 text-muted-foreground">Vila Portes · Foz do Iguaçu · PR<br />CEP 85865-050</p>
            <Button asChild variant="outline" className="mt-8 h-12 w-fit"><a href={MAPS_URL} target="_blank" rel="noopener noreferrer"><MapPin />Ver loja no Google Maps</a></Button>
          </div>
        </div>
      </section>

      <Suspense fallback={<p className="py-12 text-center">Carregando agenda…</p>}><DailyBooking /></Suspense>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © Mega John Barber Shop · Foz do Iguaçu
      </footer>

      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Reservar horário pelo WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform hover:scale-110"
      >
        <MessageCircle className="h-7 w-7" aria-hidden="true" />
      </a>
    </div>
  );
}
