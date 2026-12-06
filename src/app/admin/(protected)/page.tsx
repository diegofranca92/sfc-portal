
import { LayoutDashboard, Image, MapPin, CalendarDays, Users } from "lucide-react";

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
        {[
          {
            title: "Banners",
            description: "Destaques da página inicial",
            icon: Image,
          },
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
            Próxima etapa: gerenciamento de banners
          </h2>

          <p className="text-sm text-base-content/60">
            A primeira integração com o Firestore será o cadastro,
            edição, publicação e remoção dos banners da página inicial.
            As imagens serão armazenadas pelo ImageKit.
          </p>
        </div>
      </div>
    </div>
  );
}
