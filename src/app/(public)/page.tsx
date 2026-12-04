
export default function HomePage() {
  return (
    <main className="min-h-screen">

      <section className="mx-auto flex min-h-[65vh] max-w-[1280px] flex-col justify-center px-5 py-20 sm:px-8 lg:px-10">

        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          São Francisco do Conde · Bahia
        </span>

        <h1 className="mt-6 max-w-4xl font-display text-5xl leading-[1.08] text-base-content sm:text-6xl lg:text-7xl">
          Onde a história encontra as águas do Recôncavo.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-base-content/65 sm:text-lg">
          Um território de memórias, paisagens e manifestações
          culturais que atravessam gerações.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <a href="/turismo" className="btn btn-primary">
            Explorar turismo
          </a>

          <a
            href="/historia"
            className="btn btn-outline btn-primary"
          >
            Conhecer nossa história
          </a>
        </div>

      </section>

    </main>
  );
}
