import { useRef, useState } from 'react';
import { Film, Play } from 'lucide-react';
import type { CollegeVideo } from '@/src/content/videos';

export function VideoShowcaseCard({
  video,
  compact = false,
}: {
  video: CollegeVideo;
  compact?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleStartPlayback = () => {
    const element = videoRef.current;
    if (!element) return;
    setIsPlaying(true);
    void element.play().catch(() => {
      // Browser autoplay policy fallback: native controls remain visible
    });
  };

  const embedSrc =
    video.embedUrl ||
    (video.videoUrl.includes('player.cloudinary.com/embed') ? video.videoUrl : null);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-card)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-elevated)]">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--color-bg-navy-deep)]">
        {embedSrc ? (
          <iframe
            src={embedSrc}
            title={video.title}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        ) : !hasError ? (
          <video
            ref={videoRef}
            src={`${video.videoUrl}#t=0.2`}
            preload="metadata"
            playsInline
            controls={isPlaying}
            onPlay={() => setIsPlaying(true)}
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          >
            Your browser does not support embedded video playback.
          </video>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0C1F4D] to-[#071436] p-6 text-center text-white">
            <Film className="size-8 text-blue-200" aria-hidden="true" />
            <p className="text-sm font-semibold">{video.title}</p>
            <a
              href={video.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg bg-[var(--color-accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-accent-hover)]"
            >
              Open Video in New Tab
            </a>
          </div>
        )}

        {!embedSrc && !isPlaying && !hasError ? (
          <button
            type="button"
            onClick={handleStartPlayback}
            aria-label={`Play video: ${video.title}`}
            className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#071436]/90 via-[#071436]/30 to-transparent p-5 sm:p-6 text-left cursor-pointer focus-visible:outline-offset-[-4px]"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-red-300">
              {video.category}
            </span>

            <div className="my-auto flex items-center justify-center">
              <span className="inline-flex size-16 sm:size-[72px] items-center justify-center rounded-full bg-[var(--color-accent)] text-white shadow-xl ring-4 ring-white/25 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[var(--color-accent-hover)] group-hover:ring-white/45">
                <Play className="size-7 fill-white translate-x-0.5" aria-hidden="true" />
              </span>
            </div>

            <div>
              <p className="text-xs text-blue-100/85 font-medium">
                {video.locationLabel} · {video.publishedLabel}
              </p>
              <p className="mt-1 text-base sm:text-lg font-bold text-white leading-snug line-clamp-2">
                {video.title}
              </p>
            </div>
          </button>
        ) : null}
      </div>

      {!compact ? (
        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <p className="text-xs font-semibold text-[var(--color-primary)]">
              <span>{video.category}</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span className="text-[var(--color-ink-subtle)] font-medium">
                {video.locationLabel}
              </span>
            </p>
            <h3 className="mt-2 text-lg sm:text-xl font-bold text-[var(--color-ink)] leading-snug group-hover:text-[var(--color-primary)] transition-colors">
              {video.title}
            </h3>
            <p className="mt-2.5 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {video.description}
            </p>
          </div>
        </div>
      ) : null}
    </article>
  );
}
