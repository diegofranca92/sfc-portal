"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ImagePlus,
  Pencil,
  Trash2,
  Plus,
  X,
  Save,
  LoaderCircle,
  Eye,
  EyeOff,
  ArrowUpDown,
  ExternalLink,
  Play,
  Pause,
} from "lucide-react";

import type { Banner, BannerPlacement } from "@/types/banner";

interface BannerForm {
  title: string;
  subtitle: string;
  description: string;
  image: Banner["image"] | null;
  placement: BannerPlacement;
  alignment: "left" | "center" | "right";
  enabled: boolean;
  order: number;
  startsAt: string;
  endsAt: string;
  ctaLabel: string;
  ctaHref: string;
  ctaExternal: boolean;
}

const EMPTY_FORM: BannerForm = {
  title: "",
  subtitle: "",
  description: "",
  image: null,
  placement: "home",
  alignment: "left",
  enabled: true,
  order: 0,
  startsAt: "",
  endsAt: "",
  ctaLabel: "",
  ctaHref: "",
  ctaExternal: false,
};

const PLACEMENT_LABELS: Record<BannerPlacement, string> = {
  home: "Página inicial",
  tourism: "Turismo",
  culture: "Cultura",
  events: "Eventos",
};

const ALIGNMENT_LABELS = {
  left: "Texto à esquerda",
  center: "Texto centralizado",
  right: "Texto à direita",
} as const;

function toDateInput(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function toISOString(value: string) {
  return value ? new Date(value).toISOString() : "";
}

export function BannerManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState<BannerForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Configuração global do carrossel da página inicial.
  const [autoplay, setAutoplay] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const isEditing = Boolean(editingId);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/banners", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao carregar banners.");
      }

      setBanners(data.banners ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os banners.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHomepageSettings = useCallback(async () => {
    setLoadingSettings(true);

    try {
      const response = await fetch("/api/admin/homepage-settings", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Erro ao carregar as configurações da página inicial.",
        );
      }

      setAutoplay(
        typeof data.autoplay === "boolean" ? data.autoplay : true,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar as configurações.",
      );
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    void loadBanners();
    void loadHomepageSettings();
  }, [loadBanners, loadHomepageSettings]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setSelectedFile(null);
    setEditingId(null);
    setError("");
    setSuccess("");

    // Limpa o valor físico do input, não apenas o estado do React.
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function startEditing(banner: Banner) {
    setEditingId(banner.id);
    setSelectedFile(null);
    setError("");
    setSuccess("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setForm({
      title: banner.title,
      subtitle: banner.subtitle ?? "",
      description: banner.description ?? "",
      image: banner.image,
      placement: banner.placement ?? "home",
      alignment: banner.alignment ?? "left",
      enabled: banner.enabled,
      order: banner.order,
      startsAt: toDateInput(banner.startsAt),
      endsAt: toDateInput(banner.endsAt),
      ctaLabel: banner.cta?.label ?? "",
      ctaHref: banner.cta?.href ?? "",
      ctaExternal: Boolean(banner.cta?.external),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch("/api/admin/banners/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao enviar imagem.");
      }

      return data.image as Banner["image"];
    } finally {
      setUploading(false);
    }
  }

  async function handleAutoplayChange(value: boolean) {
    setError("");
    setSuccess("");
    setSavingSettings(true);

    try {
      const response = await fetch("/api/admin/homepage-settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          autoplay: value,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Não foi possível salvar a configuração.",
        );
      }

      setAutoplay(data.autoplay);

      setSuccess(
        data.autoplay
          ? "Autoplay ativado com sucesso."
          : "Autoplay desativado com sucesso.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a configuração.",
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Informe o título do banner.");
      return;
    }

    if (!form.image && !selectedFile) {
      setError("Selecione uma imagem para o banner.");
      return;
    }

    if (
      (form.ctaLabel.trim() && !form.ctaHref.trim()) ||
      (!form.ctaLabel.trim() && form.ctaHref.trim())
    ) {
      setError(
        "Preencha o texto e o endereço do botão, ou deixe ambos vazios.",
      );
      return;
    }

    setSaving(true);

    let uploadedFileId: string | null = null;
    let documentSaved = false;

    try {
      let image = form.image;

      if (selectedFile) {
        image = await uploadImage(selectedFile);
        uploadedFileId = image.fileId;
      }

      if (!image) {
        throw new Error("Não foi possível obter a imagem do banner.");
      }

      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        image: {
          ...image,
          alt: form.title.trim(),
        },
        placement: form.placement,
        alignment: form.alignment,
        enabled: form.enabled,
        order: Number(form.order) || 0,
        startsAt: toISOString(form.startsAt),
        endsAt: toISOString(form.endsAt),
        cta: form.ctaLabel.trim()
          ? {
              label: form.ctaLabel.trim(),
              href: form.ctaHref.trim(),
              external: form.ctaExternal,
            }
          : null,
      };

      const response = await fetch(
        editingId
          ? `/api/admin/banners/${editingId}`
          : "/api/admin/banners",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Não foi possível salvar o banner.");
      }

      documentSaved = true;

      setSuccess(
        editingId
          ? "Banner atualizado com sucesso."
          : "Banner cadastrado com sucesso.",
      );

      resetForm();
      await loadBanners();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o banner.",
      );
    } finally {
      // Se houve upload, mas o documento não foi salvo,
      // tentamos remover o arquivo recém-enviado.
      if (uploadedFileId && !documentSaved) {
        try {
          await fetch("/api/admin/banners/upload", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              fileId: uploadedFileId,
            }),
          });
        } catch (cleanupError) {
          console.error(
            "Não foi possível limpar o upload temporário:",
            cleanupError,
          );
        }
      }

      setSaving(false);
    }
  }

  async function handleDelete(banner: Banner) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o banner "${banner.title}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Não foi possível excluir o banner.");
      }

      if (editingId === banner.id) {
        resetForm();
      }

      setSuccess("Banner excluído com sucesso.");
      await loadBanners();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o banner.",
      );
    }
  }

  function updateForm<K extends keyof BannerForm>(
    key: K,
    value: BannerForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm text-base-content/60">
            Conteúdo da página inicial
          </p>

          <h1 className="text-3xl font-bold">Banners</h1>

          <p className="mt-2 text-base-content/60">
            Gerencie as imagens e chamadas principais do portal.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Plus size={18} />
          Novo banner
        </button>
      </div>

      {/* Configuração global do carrossel da página inicial. */}
      <section className="card border border-base-300 bg-base-100">
        <div className="card-body gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {autoplay ? <Play size={20} /> : <Pause size={20} />}
            </div>

            <div>
              <h2 className="card-title text-lg">
                Reprodução automática
              </h2>

              <p className="mt-1 max-w-2xl text-sm text-base-content/60">
                Controla a troca automática dos banners na página inicial.
                Quando desativada, os visitantes continuam podendo navegar
                pelas setas e pelos indicadores.
              </p>

              <p className="mt-2 text-xs text-base-content/50">
                {autoplay
                  ? "Ativada: os banners mudam automaticamente a cada 7 segundos."
                  : "Desativada: os banners só mudam por navegação manual."}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="text-sm font-medium">
              {loadingSettings
                ? "Carregando..."
                : autoplay
                  ? "Ativado"
                  : "Desativado"}
            </span>

            <input
              type="checkbox"
              className="toggle toggle-primary"
              checked={autoplay}
              disabled={loadingSettings || savingSettings}
              onChange={(event) =>
                void handleAutoplayChange(event.target.checked)
              }
              aria-label="Ativar reprodução automática dos banners"
            />

            {savingSettings && (
              <LoaderCircle
                size={18}
                className="animate-spin text-primary"
              />
            )}
          </div>
        </div>
      </section>

      {(error || success) && (
        <div
          role="alert"
          className={`alert ${error ? "alert-error" : "alert-success"}`}
        >
          <span>{error || success}</span>

          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => {
              setError("");
              setSuccess("");
            }}
            aria-label="Fechar mensagem"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="card-title">
                {isEditing ? "Editar banner" : "Cadastrar banner"}
              </h2>

              <p className="text-sm text-base-content/60">
                Configure o conteúdo e a apresentação do destaque.
              </p>
            </div>

            {isEditing && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetForm}
              >
                <X size={17} />
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="form-control">
                <label className="label" htmlFor="banner-title">
                  <span className="label-text font-medium">Título *</span>
                </label>

                <input
                  id="banner-title"
                  className="input input-bordered w-full"
                  value={form.title}
                  onChange={(event) =>
                    updateForm("title", event.target.value)
                  }
                  placeholder="Ex.: Descubra São Francisco do Conde"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label" htmlFor="banner-subtitle">
                  <span className="label-text font-medium">Subtítulo</span>
                </label>

                <input
                  id="banner-subtitle"
                  className="input input-bordered w-full"
                  value={form.subtitle}
                  onChange={(event) =>
                    updateForm("subtitle", event.target.value)
                  }
                  placeholder="Ex.: A Joia do Recôncavo"
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="banner-description">
                <span className="label-text font-medium">Descrição</span>
              </label>

              <textarea
                id="banner-description"
                className="textarea textarea-bordered w-full"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="Texto complementar exibido no destaque..."
              />
            </div>

            <div className="form-control">
              <label className="label" htmlFor="banner-alignment">
                <span className="label-text font-medium">
                  Posição do conteúdo *
                </span>
              </label>

              <select
                id="banner-alignment"
                className="select select-bordered w-full"
                value={form.alignment}
                onChange={(event) =>
                  updateForm(
                    "alignment",
                    event.target.value as BannerForm["alignment"],
                  )
                }
                required
              >
                <option value="left">Esquerda</option>
                <option value="center">Centralizado</option>
                <option value="right">Direita</option>
              </select>

              <p className="mt-2 text-xs text-base-content/60">
                Define o alinhamento do título, subtítulo, descrição e botão
                sobre a imagem.
              </p>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="banner-placement">
                <span className="label-text font-medium">
                  Destino do banner *
                </span>
              </label>

              <select
                id="banner-placement"
                className="select select-bordered w-full"
                value={form.placement}
                onChange={(event) =>
                  updateForm(
                    "placement",
                    event.target.value as BannerPlacement,
                  )
                }
                required
              >
                <option value="home">Página inicial</option>
                <option value="tourism">Turismo</option>
                <option value="culture">Cultura</option>
                <option value="events">Eventos</option>
              </select>

              <p className="mt-2 text-xs text-base-content/60">
                Define em qual página este banner poderá ser exibido.
              </p>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="banner-image">
                <span className="label-text font-medium">
                  Imagem principal *
                </span>
              </label>

              <div className="space-y-4 rounded-xl border border-dashed border-base-300 p-4">
                {form.image && !selectedFile && (
                  <div className="relative max-w-xl">
                    <img
                      src={form.image.url}
                      alt={form.image.alt || form.title}
                      className="aspect-video w-full rounded-lg object-cover"
                    />

                    <span className="badge badge-success absolute left-3 top-3">
                      Imagem atual
                    </span>
                  </div>
                )}

                {selectedFile && (
                  <div className="flex items-center gap-3">
                    <ImagePlus size={24} className="text-primary" />

                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {selectedFile.name}
                      </p>

                      <p className="text-xs text-base-content/60">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  id="banner-image"
                  type="file"
                  accept="image/*"
                  className="file-input file-input-bordered w-full max-w-xl"
                  onChange={(event) => {
                    setSelectedFile(event.target.files?.[0] ?? null);
                  }}
                />

                <p className="text-xs text-base-content/60">
                  Imagens de até 10 MB. O arquivo será enviado ao ImageKit.
                  Para melhores resultados, utilize imagens horizontais,
                  preferencialmente em 16:9 (1920 × 1080 px). O Hero tem
                  altura padronizada e a imagem será recortada para preencher
                  o espaço disponível.
                </p>
              </div>
            </div>

            <div className="divider">Botão de chamada para ação</div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="form-control">
                <label className="label" htmlFor="banner-cta-label">
                  <span className="label-text font-medium">
                    Texto do botão
                  </span>
                </label>

                <input
                  id="banner-cta-label"
                  className="input input-bordered w-full"
                  value={form.ctaLabel}
                  onChange={(event) =>
                    updateForm("ctaLabel", event.target.value)
                  }
                  placeholder="Ex.: Conheça o destino"
                />
              </div>

              <div className="form-control">
                <label className="label" htmlFor="banner-cta-href">
                  <span className="label-text font-medium">
                    Endereço do botão
                  </span>
                </label>

                <input
                  id="banner-cta-href"
                  className="input input-bordered w-full"
                  value={form.ctaHref}
                  onChange={(event) =>
                    updateForm("ctaHref", event.target.value)
                  }
                  placeholder="/turismo ou https://..."
                />
              </div>
            </div>

            <label className="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                className="checkbox checkbox-primary"
                checked={form.ctaExternal}
                onChange={(event) =>
                  updateForm("ctaExternal", event.target.checked)
                }
              />

              <span className="label-text">
                Abrir o endereço em outra aba
              </span>
            </label>

            <div className="divider">Exibição e agendamento</div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="form-control">
                <label className="label" htmlFor="banner-order">
                  <span className="label-text font-medium">
                    Ordem de exibição
                  </span>
                </label>

                <input
                  id="banner-order"
                  type="number"
                  min={0}
                  className="input input-bordered w-full"
                  value={form.order}
                  onChange={(event) =>
                    updateForm("order", Number(event.target.value))
                  }
                />
              </div>

              <div className="form-control">
                <label className="label" htmlFor="banner-start">
                  <span className="label-text font-medium">
                    Início da exibição
                  </span>
                </label>

                <input
                  id="banner-start"
                  type="datetime-local"
                  className="input input-bordered w-full"
                  value={form.startsAt}
                  onChange={(event) =>
                    updateForm("startsAt", event.target.value)
                  }
                />
              </div>

              <div className="form-control">
                <label className="label" htmlFor="banner-end">
                  <span className="label-text font-medium">
                    Fim da exibição
                  </span>
                </label>

                <input
                  id="banner-end"
                  type="datetime-local"
                  className="input input-bordered w-full"
                  value={form.endsAt}
                  onChange={(event) =>
                    updateForm("endsAt", event.target.value)
                  }
                />
              </div>
            </div>

            <label className="label cursor-pointer justify-start gap-3">
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={form.enabled}
                onChange={(event) =>
                  updateForm("enabled", event.target.checked)
                }
              />

              <span className="label-text font-medium">Banner ativo</span>
            </label>

            <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
              {isEditing && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancelar
                </button>
              )}

              <button
                type="submit"
                className="btn btn-primary min-w-40"
                disabled={saving || uploading}
              >
                {saving || uploading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    {uploading ? "Enviando imagem..." : "Salvando..."}
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {isEditing ? "Salvar alterações" : "Cadastrar banner"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Banners cadastrados</h2>

            <p className="text-sm text-base-content/60">
              {banners.length}{" "}
              {banners.length === 1 ? "banner" : "banners"}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void loadBanners()}
            disabled={loading}
          >
            <ArrowUpDown size={16} />
            Atualizar
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : banners.length === 0 ? (
          <div className="card border border-base-300 bg-base-100">
            <div className="card-body items-center py-12 text-center">
              <ImagePlus size={38} className="text-base-content/40" />

              <h3 className="text-lg font-semibold">
                Nenhum banner cadastrado
              </h3>

              <p className="text-sm text-base-content/60">
                Cadastre o primeiro destaque para o portal.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {banners.map((banner) => {
              const placement = banner.placement ?? "home";

              return (
                <article
                  key={banner.id}
                  className="card overflow-hidden border border-base-300 bg-base-100"
                >
                  <div className="card-body p-4">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <img
                        src={banner.image.url}
                        alt={banner.image.alt || banner.title}
                        className="aspect-video w-full rounded-lg bg-base-200 object-cover sm:w-48"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`badge ${
                              banner.enabled
                                ? "badge-success"
                                : "badge-ghost"
                            }`}
                          >
                            {banner.enabled ? (
                              <>
                                <Eye size={12} />
                                Ativo
                              </>
                            ) : (
                              <>
                                <EyeOff size={12} />
                                Inativo
                              </>
                            )}
                          </span>

                          <span className="badge badge-outline">
                            {PLACEMENT_LABELS[placement]}
                          </span>

                          <span className="badge badge-outline">
                            Ordem {banner.order}
                          </span>

                          <span className="badge badge-outline">
                            {ALIGNMENT_LABELS[banner.alignment ?? "left"]}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold">
                          {banner.title}
                        </h3>

                        {banner.subtitle && (
                          <p className="text-sm text-base-content/60">
                            {banner.subtitle}
                          </p>
                        )}

                        {banner.description && (
                          <p className="mt-2 line-clamp-2 text-sm">
                            {banner.description}
                          </p>
                        )}

                        {banner.cta && (
                          <p className="mt-2 flex items-center gap-1 text-xs text-base-content/60">
                            <ExternalLink size={12} />
                            {banner.cta.label}: {banner.cta.href}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 sm:flex-col sm:justify-center">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => startEditing(banner)}
                        >
                          <Pencil size={15} />
                          Editar
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-error btn-outline"
                          onClick={() => void handleDelete(banner)}
                        >
                          <Trash2 size={15} />
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}