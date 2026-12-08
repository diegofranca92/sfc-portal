
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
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
} from "lucide-react";

import type { Banner } from "@/types/banner";

interface BannerForm {
  title: string;
  subtitle: string;
  description: string;
  image: Banner["image"] | null;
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
  enabled: true,
  order: 0,
  startsAt: "",
  endsAt: "",
  ctaLabel: "",
  ctaHref: "",
  ctaExternal: false,
};

function toDateInput(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function toISOString(value: string) {
  return value ? new Date(value).toISOString() : "";
}

export function BannerManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState<BannerForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setSelectedFile(null);
    setEditingId(null);
    setError("");
    setSuccess("");
  }

  function startEditing(banner: Banner) {
    setEditingId(banner.id);
    setSelectedFile(null);
    setError("");
    setSuccess("");

    setForm({
      title: banner.title,
      subtitle: banner.subtitle ?? "",
      description: banner.description ?? "",
      image: banner.image,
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
      setError("Preencha o texto e o endereço do botão, ou deixe ambos vazios.");
      return;
    }

    setSaving(true);

    try {
      let image = form.image;

      if (selectedFile) {
        image = await uploadImage(selectedFile);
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
      const response = await fetch(
        `/api/admin/banners/${banner.id}`,
        { method: "DELETE" },
      );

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
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-base-content/60 mb-2">
            Conteúdo da página inicial
          </p>

          <h1 className="text-3xl font-bold">
            Banners
          </h1>

          <p className="text-base-content/60 mt-2">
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

      <section className="card bg-base-100 border border-base-300">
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

          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="form-control">
                <label className="label" htmlFor="banner-title">
                  <span className="label-text font-medium">
                    Título *
                  </span>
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
                  <span className="label-text font-medium">
                    Subtítulo
                  </span>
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
                <span className="label-text font-medium">
                  Descrição
                </span>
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
              <label className="label" htmlFor="banner-image">
                <span className="label-text font-medium">
                  Imagem principal *
                </span>
              </label>

              <div className="border border-dashed border-base-300 rounded-xl p-4 space-y-4">
                {form.image && !selectedFile && (
                  <div className="relative max-w-xl">
                    <img
                      src={form.image.url}
                      alt={form.image.alt || form.title}
                      className="w-full aspect-video object-cover rounded-lg"
                    />

                    <span className="badge badge-success absolute top-3 left-3">
                      Imagem atual
                    </span>
                  </div>
                )}

                {selectedFile && (
                  <div className="flex items-center gap-3">
                    <ImagePlus size={24} className="text-primary" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-base-content/60">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                )}

                <input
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
                  Preferencialmente, utilize imagens horizontais.
                </p>
              </div>
            </div>

            <div className="divider">Botão de chamada para ação</div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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

              <span className="label-text font-medium">
                Banner ativo
              </span>
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3">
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
            <h2 className="text-xl font-bold">
              Banners cadastrados
            </h2>

            <p className="text-sm text-base-content/60">
              {banners.length} {banners.length === 1 ? "banner" : "banners"}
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
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body items-center text-center py-12">
              <ImagePlus size={38} className="text-base-content/40" />

              <h3 className="font-semibold text-lg">
                Nenhum banner cadastrado
              </h3>

              <p className="text-sm text-base-content/60">
                Cadastre o primeiro destaque para a página inicial.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {banners.map((banner) => (
              <article
                key={banner.id}
                className="card bg-base-100 border border-base-300 overflow-hidden"
              >
                <div className="card-body p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <img
                      src={banner.image.url}
                      alt={banner.image.alt || banner.title}
                      className="w-full sm:w-48 aspect-video object-cover rounded-lg bg-base-200"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`badge ${banner.enabled ? "badge-success" : "badge-ghost"}`}>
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
                          Ordem {banner.order}
                        </span>
                      </div>

                      <h3 className="font-bold text-lg">
                        {banner.title}
                      </h3>

                      {banner.subtitle && (
                        <p className="text-sm text-base-content/60">
                          {banner.subtitle}
                        </p>
                      )}

                      {banner.description && (
                        <p className="text-sm mt-2 line-clamp-2">
                          {banner.description}
                        </p>
                      )}

                      {banner.cta && (
                        <p className="text-xs text-base-content/60 mt-2 flex items-center gap-1">
                          <ExternalLink size={12} />
                          {banner.cta.label}: {banner.cta.href}
                        </p>
                      )}
                    </div>

                    <div className="flex sm:flex-col gap-2 sm:justify-center">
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
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
