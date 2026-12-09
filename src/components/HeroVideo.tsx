import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    let visible = true;
    const start = () => {
      if (!visible || document.hidden) return;
      void video.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start(); else video.pause();
    }, { threshold: 0.15 });
    const visibility = () => { if (document.hidden) video.pause(); else start(); };
    video.addEventListener("canplay", start);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("pointerdown", start);
    observer.observe(video);
    start();
    return () => { observer.disconnect(); video.pause(); video.removeEventListener("canplay", start); document.removeEventListener("visibilitychange", visibility); document.removeEventListener("pointerdown", start); };
  }, [src]);
  return <>
    <video ref={ref} src={src} poster={poster} autoPlay muted loop playsInline preload="auto" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30" />
    {blocked && <Button size="icon" variant="secondary" aria-label="Reproduzir vídeo de fundo" title="Reproduzir vídeo de fundo" className="absolute bottom-4 right-4 z-10" onClick={() => { const video = ref.current; if (!video) return; video.muted = true; void video.play().then(() => setBlocked(false)).catch(() => setBlocked(true)); }}><Play /></Button>}
  </>;
}