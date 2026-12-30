import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ImagePlus, Upload } from "lucide-react";
import { toast } from "sonner";
import { MoldRequestCooldown } from "@/components/mold-request";
import { PageHeading, getMemberName, useMemberUser } from "@/components/member-layout";
import { adminSupabase } from "@/integrations/supabase/admin-database";
import { supabase } from "@/integrations/supabase/client";
import { getNextMondayAtSix } from "@/lib/mold-request";
import { useMoldRequestCooldown } from "@/hooks/use-mold-request-cooldown";
import "@/mold-request.css";

function MoldRequestPage() {
  const user = useMemberUser();
  const cooldown = useMoldRequestCooldown(user?.id ?? null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function choosePhoto(file: File | null) {
    if (!file) {
      setPhoto(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"].includes(file.type)) {
      toast.error("Selecione um arquivo de imagem.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10 MB.");
      return;
    }
    setPhoto(file);
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !photo) return;

    setSending(true);
    let photoPath: string | null = null;
    try {
      const extension =
        photo.name
          .split(".")
          .pop()
          ?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
      photoPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("mold-request-photos")
        .upload(photoPath, photo, { contentType: photo.type, upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await adminSupabase.from("mold_requests").insert({
        user_id: user.id,
        user_name: getMemberName(user),
        user_email: user.email ?? "",
        photo_url: photoPath,
        notes: notes.trim(),
        next_available_at: getNextMondayAtSix(new Date()).toISOString(),
      });
      if (insertError) throw insertError;

      setSent(true);
      setPhoto(null);
      setNotes("");
      await cooldown.reload();
    } catch (error) {
      if (photoPath) {
        const { error: cleanupError } = await supabase.storage
          .from("mold-request-photos")
          .remove([photoPath]);
        if (cleanupError) {
          toast.error("Não foi possível limpar a foto do pedido que não foi salvo.", {
            description: cleanupError.message,
          });
        }
      }
      toast.error("Não foi possível enviar seu pedido.", {
        description: error instanceof Error ? error.message : "Tente novamente mais tarde.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mold-request-page">
      <PageHeading
        eyebrow="ATENDIMENTO PERSONALIZADO"
        title="Peça seu molde por foto"
        description="Envie uma referência e conte os detalhes para nossa equipe preparar seu molde."
      />
      <Link to="/" className="mold-request-back">
        <ArrowLeft size={16} /> Voltar aos moldes
      </Link>
      {sent && (
        <p className="mold-request-success" role="status">
          Molde enviado! Logo mais retornaremos com o seu molde aqui pela plataforma.
        </p>
      )}
      {cooldown.loading ? (
        <p className="mold-request-status">Verificando disponibilidade...</p>
      ) : cooldown.error ? (
        <p className="mold-request-status" role="alert">
          Não foi possível verificar o prazo para um novo pedido. Atualize a página para tentar
          novamente.
        </p>
      ) : cooldown.locked && cooldown.nextAvailableAt ? (
        <section className="mold-request-form-panel">
          <MoldRequestCooldown
            nextAvailableAt={cooldown.nextAvailableAt}
            remaining={cooldown.remaining}
            progress={cooldown.progress}
          />
        </section>
      ) : (
        <form className="mold-request-form-panel" onSubmit={(event) => void submitRequest(event)}>
          <label className="mold-request-upload">
            <span>
              <Upload size={19} /> Foto de referência
            </span>
            <small>Escolha uma imagem clara da peça (máximo de 10 MB).</small>
            <input
              key={photo?.name ?? "empty"}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/heic"
              required
              onChange={(event) => choosePhoto(event.target.files?.[0] ?? null)}
            />
            {photo && (
              <span className="mold-request-file-name">
                <ImagePlus size={16} /> {photo.name}
              </span>
            )}
            {preview && (
              <img
                className="mold-request-preview"
                src={preview}
                alt="Prévia da foto de referência"
              />
            )}
          </label>
          <label className="mold-request-notes">
            Observações
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={2000}
              rows={5}
              placeholder="Informe tamanho, detalhes, materiais ou outras características importantes."
            />
          </label>
          <button className="primary-button" disabled={sending || !user || cooldown.loading}>
            {sending ? "Enviando..." : "Enviar"}
          </button>
        </form>
      )}
    </div>
  );
}

export const Route = createFileRoute("/pedir-molde")({
  component: MoldRequestPage,
});
