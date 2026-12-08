import Link from "next/link";
import {
  LayoutDashboard,
  Image,
  MapPin,
  CalendarDays,
  Users,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <p className="text-sm text-base-content/60 mb-2">
          Administração do portal
        </p>

        <h1 className="text-3xl font-bold flex items-center gap-3">
          <LayoutDashboard size={28} />
          Visão geral
        </h1>

        <p className="text-base-content/60 mt-2">
          Gerencie os conteúdos publicados no portal SFC.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          href="/admin/banners"
          className="card bg-base-100 border border-base-300 hover:border-primary transition-colors"
        >
          <div className="card-body">
            <Image size={25} className="text-primary" />

            <h2 className="font-semibold mt-2">
              Banners
            </h2>

            <p className="text-sm text-base-content/60">
              Destaques da página inicial
            </p>

            <span className="text-sm text-primary flex items-center gap-2 mt-2">
              Gerenciar
              <ArrowRight size={15} />
            </span>
          </div>
        </Link>

        {[
          {
            title: "Atrativos turísticos",
            description: "Locais e experiências",
            icon: MapPin,
          },
          {
            title: "Grupos culturais",
            description: "Grupos e manifestações",
            icon: Users,
          },
          {
            title: "Eventos",
            description: "Agenda cultural",
            icon: CalendarDays,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="card bg-base-100 border border-base-300"
            >
              <div className="card-body">
                <Icon size={25} className="text-primary" />

                <h2 className="font-semibold mt-2">
                  {item.title}
                </h2>

                <p className="text-sm text-base-content/60">
                  {item.description}
                </p>

                <span className="badge badge-outline mt-2">
                  Em implementação
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card bg-base-100 border border-base-300">
        <div className="card-body">
          <h2 className="text-lg font-semibold">
            Gerenciamento da página inicial
          </h2>

          <p className="text-sm text-base-content/60">
            Os banners são o primeiro conteúdo conectado ao Firestore.
            A partir daqui, você poderá cadastrar imagens, configurar
            chamadas e controlar a ordem de exibição.
          </p>

          <div>
            <Link href="/admin/banners" className="btn btn-primary btn-sm mt-2">
              Gerenciar banners
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}