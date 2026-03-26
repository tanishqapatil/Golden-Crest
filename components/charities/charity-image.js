export function CharityImage({ src, alt, className = "" }) {
  return (
    <div
      className={`overflow-hidden border border-white/10 bg-slate-950/60 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </div>
  );
}
