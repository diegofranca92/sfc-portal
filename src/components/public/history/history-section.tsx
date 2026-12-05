import { cn } from "@/lib/utils";

interface HistorySectionProps {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  reverse?: boolean;
}

export function HistorySection({
  number,
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  reverse = false,
}: HistorySectionProps) {
  return (
    <section className="py-16 sm:py-24">
      <div
        className={cn(
          "flex flex-col items-center gap-10 lg:flex-row lg:gap-16",
          reverse && "lg:flex-row-reverse"
        )}
      >
        <div className="w-full lg:w-1/2">
          <div
            role="img"
            aria-label={imageAlt}
            className="aspect-[5/4] overflow-hidden bg-[#E5DCCB] bg-cover bg-center"
            style={{
              backgroundImage: `url('${image}')`,
            }}
          />
        </div>

        <div className="w-full lg:w-1/2">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A75A42]">
            {number} — {eyebrow}
          </span>

          <h2 className="mt-5 max-w-xl font-display text-3xl leading-tight text-[#173F38] sm:text-4xl lg:text-5xl">
            {title}
          </h2>

          <p className="mt-6 max-w-xl whitespace-pre-line text-sm leading-8 text-[#292A26]/70 sm:text-base">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}