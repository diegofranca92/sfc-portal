import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
  className,
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "mb-4 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em]",
            isDark ? "text-accent" : "text-primary"
          )}
        >
          <span className="h-px w-7 bg-accent" />
          {eyebrow}
        </span>
      )}

      <h2
        className={cn(
          "font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]",
          isDark ? "text-white" : "text-base-content"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "mt-5 max-w-xl text-sm leading-7 sm:text-base",
            align === "center" && "mx-auto",
            isDark ? "text-white/65" : "text-base-content/65"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}