import type { PortalGalleryImage } from "@/lib/data/portal-content";

interface ContentGalleryProps {
  images: PortalGalleryImage[];
}

export function ContentGallery({ images }: ContentGalleryProps) {
  if (images.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="mb-6">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#173F38]">
          Registros do território
        </span>

        <h2 className="mt-3 font-display text-3xl text-[#292A26]">
          Galeria de imagens
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {images.map((image, index) => (
          <figure
            key={`${image.src}-${index}`}
            className="min-w-0"
          >
            <div
              role="img"
              aria-label={image.alt}
              className="aspect-[16/10] bg-[#E5DCCB] bg-cover bg-center"
              style={{
                backgroundImage: `url('${image.src}')`,
              }}
            />

            {(image.caption || image.credit) && (
              <figcaption className="mt-3 flex flex-col gap-1">
                {image.caption && (
                  <span className="text-xs text-[#292A26]/75">
                    {image.caption}
                  </span>
                )}

                {image.credit && (
                  <span className="text-[10px] text-[#292A26]/45">
                    Foto: {image.credit}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}