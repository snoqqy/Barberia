import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { src: string; poster: string; caption: string; date: string };

export function ReelCard({ src, poster, caption, date }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    let visible = false;
    const startSilent = () => {
      if (!visible || document.hidden) return;
      void video.play().catch(() => setPlaying(false));
    };
    const stopOther = (event: Event) => {
      if (event instanceof CustomEvent && event.detail !== video) video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.6);
      if (visible && !document.hidden) {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => setPlaying(false));
      } else video.pause();
    }, { threshold: [0, 0.6] });
    video.addEventListener("canplay", startSilent);
    const visibility = () => { if (document.hidden) video.pause(); };
    window.addEventListener("reel-playing", stopOther);
    document.addEventListener("visibilitychange", visibility);
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", startSilent);
      video.pause();
      window.removeEventListener("reel-playing", stopOther);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <figure className="group min-w-0 overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative aspect-[9/16] overflow-hidden bg-media">
        <video ref={ref} src={src} poster={poster} preload="metadata" muted={muted} loop playsInline
          aria-label={caption} className="h-full w-full object-cover"
          onPlay={() => { setPlaying(true); window.dispatchEvent(new CustomEvent("reel-playing", { detail: ref.current })); }}
          onPause={() => setPlaying(false)} />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-media/90 to-transparent p-4 pt-20">
          <span className="text-xs font-medium text-media-foreground">{date}</span>
          <div className="flex gap-2">
            <Button size="icon" variant="secondary" title={playing ? "Pausar vídeo" : "Reproduzir vídeo"} aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
              onClick={() => { const video = ref.current; if (!video) return; if (video.paused) void video.play().catch(() => setPlaying(false)); else video.pause(); }}>
              {playing ? <Pause /> : <Play />}
            </Button>
            <Button size="icon" variant="secondary" title={muted ? "Ativar som" : "Silenciar"} aria-label={muted ? "Ativar som" : "Silenciar"} aria-pressed={!muted}
              onClick={() => { const video = ref.current; if (!video) return; video.muted = !muted; setMuted(!muted); if (video.paused) void video.play().catch(() => setPlaying(false)); }}>
              {muted ? <VolumeX /> : <Volume2 />}
            </Button>
          </div>
        </div>
      </div>
      <figcaption className="p-4 text-sm leading-relaxed text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}