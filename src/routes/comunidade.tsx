import { createFileRoute } from '@tanstack/react-router';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Copy,
  Heart,
  ImagePlus,
  MessageCircle,
  Pencil,
  Send,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { getMemberInitials, getMemberName, PageHeading, useMemberIsAdmin, useMemberUser } from '@/components/member-layout';
import { buildCommunityShareText } from '@/data/communityShare';
import { adminSupabase } from '@/integrations/supabase/admin-database';
import '@/community.css';

type CommunityPost = {
  id: string;
  author_id: string | null;
  author_name: string;
  caption: string;
  image_url: string | null;
  created_at: string;
};
type CommunityComment = {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  body: string;
  created_at: string;
};
type CommunityLike = { id: string; post_id: string; user_id: string };

export const Route = createFileRoute('/comunidade')({
  head: () => ({
    meta: [
      { title: 'Comunidade | Clube de Moldes' },
      { name: 'description', content: 'Compartilhe suas criações e inspire outras pessoas apaixonadas por costura.' },
      { property: 'og:title', content: 'Comunidade | Clube de Moldes' },
      { property: 'og:description', content: 'Um espaço de troca, inspiração e carinho.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Comunidade,
});

function getShareUrl(postId: string) {
  return `${window.location.origin}/comunidade#post-${postId}`;
}

function getShareText(post: CommunityPost) {
  return buildCommunityShareText(post.caption, getShareUrl(post.id));
}

function getCommunityPhotoPath(imageUrl: string | null) {
  if (!imageUrl) return null;
  const marker = '/storage/v1/object/public/community-photos/';
  const markerIndex = imageUrl.indexOf(marker);
  return markerIndex < 0 ? null : imageUrl.slice(markerIndex + marker.length);
}

function Comunidade() {
  const user = useMemberUser();
  const isAdmin = useMemberIsAdmin();
  const memberName = getMemberName(user);
  const initials = getMemberInitials(memberName);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [likes, setLikes] = useState<CommunityLike[]>([]);
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [openComments, setOpenComments] = useState<string[]>([]);
  const [sharePostId, setSharePostId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editedCaption, setEditedCaption] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [busyLikePost, setBusyLikePost] = useState<string | null>(null);
  const [busyCommentPost, setBusyCommentPost] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data: postRows, error: postError } = await adminSupabase
          .from('community_posts')
          .select('id,author_id,author_name,caption,image_url,created_at')
          .order('created_at', { ascending: false });
        if (postError) throw postError;
        if (!postRows) throw new Error('O Supabase retornou uma lista de publicações vazia.');

        if (postRows.length === 0) {
          if (active) setPosts([]);
          return;
        }

        const postIds = postRows.map((post) => post.id);
        const [{ data: commentRows, error: commentError }, { data: likeRows, error: likeError }] =
          await Promise.all([
            adminSupabase
              .from('community_comments')
              .select('id,post_id,author_id,author_name,body,created_at')
              .in('post_id', postIds)
              .order('created_at', { ascending: true }),
            adminSupabase
              .from('community_likes')
              .select('id,post_id,user_id')
              .in('post_id', postIds),
          ]);
        if (commentError) throw commentError;
        if (likeError) throw likeError;
        if (!active) return;
        setPosts(postRows);
        setComments(commentRows ?? []);
        setLikes(likeRows ?? []);
      } catch (error) {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar a comunidade.', {
            description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!imagePreview.startsWith('blob:')) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId.startsWith('post-')) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [posts]);

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      toast.error('Entre na sua conta para publicar.');
      return;
    }
    if (!caption.trim() && !imageFile) return;
    setPublishing(true);

    let uploadedPath: string | null = null;
    try {
      let imageUrl: string | null = null;
      if (imageFile) {
        const extension = imageFile.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
        uploadedPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await adminSupabase.storage
          .from('community-photos')
          .upload(uploadedPath, imageFile, { contentType: imageFile.type });
        if (uploadError) throw uploadError;
        imageUrl = adminSupabase.storage.from('community-photos').getPublicUrl(uploadedPath).data.publicUrl;
      }

      const { data, error } = await adminSupabase
        .from('community_posts')
        .insert({
          author_id: user.id,
          author_name: memberName,
          caption: caption.trim(),
          image_url: imageUrl,
        })
        .select('id,author_id,author_name,caption,image_url,created_at')
        .single();
      if (error) throw error;

      setPosts((current) => [data, ...current]);
      setCaption('');
      setImageFile(null);
      setImagePreview('');
      if (fileInput.current) fileInput.current.value = '';
      toast.success('Sua criação foi compartilhada!');
    } catch (error) {
      if (uploadedPath) {
        const { error: cleanupError } = await adminSupabase.storage
          .from('community-photos')
          .remove([uploadedPath]);
        if (cleanupError) console.error('Falha ao remover imagem órfã da publicação.', cleanupError);
      }
      toast.error('Não foi possível publicar sua criação.', {
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    } finally {
      setPublishing(false);
    }
  }

  async function toggleLike(postId: string) {
    if (!user) return;
    setBusyLikePost(postId);
    try {
      const existingLike = likes.find((like) => like.post_id === postId && like.user_id === user.id);
      if (existingLike) {
        const { error } = await adminSupabase
          .from('community_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
        if (error) throw error;
        setLikes((current) => current.filter((like) => like.id !== existingLike.id));
      } else {
        const { data, error } = await adminSupabase
          .from('community_likes')
          .insert({ post_id: postId, user_id: user.id })
          .select('id,post_id,user_id')
          .single();
        if (error) throw error;
        setLikes((current) => [...current, data]);
      }
    } catch (error) {
      toast.error('Não foi possível atualizar a curtida.', {
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    } finally {
      setBusyLikePost(null);
    }
  }

  async function addComment(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault();
    if (!user) return;
    const body = commentDrafts[postId]?.trim() ?? '';
    if (!body) return;
    setBusyCommentPost(postId);
    try {
      const { data, error } = await adminSupabase
        .from('community_comments')
        .insert({ post_id: postId, author_id: user.id, author_name: memberName, body })
        .select('id,post_id,author_id,author_name,body,created_at')
        .single();
      if (error) throw error;
      setComments((current) => [...current, data]);
      setCommentDrafts((current) => ({ ...current, [postId]: '' }));
    } catch (error) {
      toast.error('Não foi possível publicar o comentário.', {
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
    } finally {
      setBusyCommentPost(null);
    }
  }

  async function savePostText(post: CommunityPost) {
    const nextCaption = editedCaption.trim();
    if (!nextCaption) {
      toast.error('O texto da publicação não pode ficar vazio.');
      return;
    }
    const { error } = await adminSupabase
      .from('community_posts')
      .update({ caption: nextCaption })
      .eq('id', post.id);
    if (error) {
      toast.error('Não foi possível editar a publicação.', { description: error.message });
      return;
    }
    setPosts((current) => current.map((item) => item.id === post.id ? { ...item, caption: nextCaption } : item));
    setEditingPostId(null);
    toast.success('Texto da publicação atualizado.');
  }

  async function deletePost(post: CommunityPost) {
    if (!window.confirm(`Excluir a publicação de ${post.author_name} e seus comentários?`)) return;
    const { error } = await adminSupabase.from('community_posts').delete().eq('id', post.id);
    if (error) {
      toast.error('Não foi possível excluir a publicação.', { description: error.message });
      return;
    }
    setPosts((current) => current.filter((item) => item.id !== post.id));
    setComments((current) => current.filter((comment) => comment.post_id !== post.id));
    setLikes((current) => current.filter((like) => like.post_id !== post.id));
    const imagePath = getCommunityPhotoPath(post.image_url);
    if (imagePath) {
      const { error: imageError } = await adminSupabase.storage.from('community-photos').remove([imagePath]);
      if (imageError) {
        toast.error('Publicação excluída, mas não foi possível remover a foto.', { description: imageError.message });
        return;
      }
    }
    toast.success('Publicação excluída.');
  }

  async function deleteComment(comment: CommunityComment) {
    if (!window.confirm('Excluir este comentário?')) return;
    const { error } = await adminSupabase.from('community_comments').delete().eq('id', comment.id);
    if (error) {
      toast.error('Não foi possível excluir o comentário.', { description: error.message });
      return;
    }
    setComments((current) => current.filter((item) => item.id !== comment.id));
    toast.success('Comentário excluído.');
  }

  async function copyShareText(post: CommunityPost) {
    try {
      await navigator.clipboard.writeText(getShareText(post));
      toast.success('Texto e link copiados para compartilhar.');
    } catch (error) {
      toast.error('Não foi possível copiar o texto.', {
        description: error instanceof Error ? error.message : 'Verifique a permissão de área de transferência.',
      });
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="JUNTAS, CRIAMOS MAIS"
        title="Nossa comunidade"
        description="Cada criação tem uma história. Compartilhe a sua."
      />
      <div className="community-layout">
        <div className="feed">
          <form className="composer" onSubmit={(event) => void publishPost(event)}>
            <div className="composer-title"><span className="avatar">{initials}</span><strong>Compartilhar o que você costurou</strong></div>
            <textarea
              aria-label="Legenda da publicação"
              placeholder="Conte um pouquinho sobre a sua criação..."
              value={caption}
              maxLength={3000}
              onChange={(event) => setCaption(event.target.value)}
            />
            {imagePreview && (
              <div className="upload-preview">
                <img src={imagePreview} alt="Prévia da sua criação" />
                <button type="button" aria-label="Remover imagem" onClick={() => { setImageFile(null); setImagePreview(''); if (fileInput.current) fileInput.current.value = ''; }}>
                  <X size={16} />
                </button>
              </div>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              aria-label="Selecionar foto da criação"
              className="sr-only"
              onChange={(event) => {
                const selected = event.target.files?.[0];
                if (!selected) return;
                if (!selected.type.startsWith('image/')) {
                  toast.error('Selecione uma imagem.');
                  event.target.value = '';
                  return;
                }
                if (selected.size > 8 * 1024 * 1024) {
                  toast.error('Escolha uma imagem de até 8 MB.');
                  event.target.value = '';
                  return;
                }
                setImageFile(selected);
                setImagePreview(URL.createObjectURL(selected));
              }}
            />
            <div className="composer-actions">
              <button type="button" className="text-button" onClick={() => fileInput.current?.click()}><ImagePlus size={18} /> Adicionar foto</button>
              <button className="primary-button" disabled={publishing || (!caption.trim() && !imageFile)}>
                {publishing ? 'Publicando...' : 'Publicar'} <Send size={15} />
              </button>
            </div>
          </form>
          <p className="local-note">Compartilhe suas criações, comente e inspire outras pessoas do clube.</p>

          {loading && <p className="community-feedback">Carregando publicações...</p>}
          {loadError && <p className="community-feedback" role="alert">Não foi possível carregar o feed. Tente atualizar a página.</p>}
          {!loading && !loadError && posts.length === 0 && (
            <div className="community-feedback">Ainda não há publicações. Compartilhe a primeira criação!</div>
          )}

          {posts.map((post) => {
            const postComments = comments.filter((comment) => comment.post_id === post.id);
            const postLikes = likes.filter((like) => like.post_id === post.id);
            const liked = Boolean(user && postLikes.some((like) => like.user_id === user.id));
            const canModerate = isAdmin || post.author_id === user?.id;
            const shareUrl = getShareUrl(post.id);
            const shareText = getShareText(post);
            const isCommentsOpen = openComments.includes(post.id);

            return (
              <article className="post-card" id={`post-${post.id}`} key={post.id}>
                <header>
                  <span className="avatar">{getMemberInitials(post.author_name)}</span>
                  <div><strong>{post.author_name}</strong><span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR })}</span></div>
                  <span className="post-member">{post.author_id === user?.id ? 'Sua publicação' : 'Membro do clube'}</span>
                </header>
                {post.image_url && <img className="post-image" src={post.image_url} alt={`Criação de ${post.author_name}`} loading="lazy" />}
                <div className="post-body">
                  {editingPostId === post.id ? (
                    <div className="community-edit-form">
                      <textarea aria-label="Editar texto da publicação" value={editedCaption} maxLength={3000} onChange={(event) => setEditedCaption(event.target.value)} />
                      <div>
                        <button type="button" className="text-button" onClick={() => setEditingPostId(null)}>Cancelar</button>
                        <button type="button" className="primary-button" onClick={() => void savePostText(post)}>Salvar texto</button>
                      </div>
                    </div>
                  ) : <p>{post.caption}</p>}
                  <div className="post-actions">
                    <button type="button" aria-label={`${liked ? 'Descurtir' : 'Curtir'} publicação de ${post.author_name}`} aria-pressed={liked} className={liked ? 'liked' : ''} disabled={busyLikePost === post.id} onClick={() => void toggleLike(post.id)}>
                      <Heart size={19} fill={liked ? 'currentColor' : 'none'} /> {postLikes.length} curtidas
                    </button>
                    <button type="button" aria-expanded={isCommentsOpen} onClick={() => setOpenComments((current) => isCommentsOpen ? current.filter((id) => id !== post.id) : [...current, post.id])}>
                      <MessageCircle size={19} /> {postComments.length} comentários
                    </button>
                    <button type="button" aria-expanded={sharePostId === post.id} onClick={() => setSharePostId((current) => current === post.id ? null : post.id)}>
                      <Share2 size={18} /> Compartilhar
                    </button>
                  </div>

                  {canModerate && (
                    <div className="community-moderation">
                      <button type="button" onClick={() => { setEditingPostId(post.id); setEditedCaption(post.caption); }}>
                        <Pencil size={15} /> Editar texto
                      </button>
                      <button type="button" onClick={() => void deletePost(post)}>
                        <Trash2 size={15} /> Excluir publicação
                      </button>
                    </div>
                  )}

                  {sharePostId === post.id && (
                    <div className="community-share-menu" aria-label="Opções para compartilhar">
                      <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">Facebook</a>
                      <button type="button" onClick={() => void copyShareText(post)}><Copy size={15} /> Copiar texto para Instagram / TikTok</button>
                    </div>
                  )}

                  {isCommentsOpen && (
                    <section className="community-comments" aria-label={`Comentários da publicação de ${post.author_name}`}>
                      {postComments.map((comment) => {
                        const canDeleteComment = isAdmin || comment.author_id === user?.id;
                        return (
                          <div className="community-comment" key={comment.id}>
                            <div><strong>{comment.author_name}</strong><p>{comment.body}</p></div>
                            {canDeleteComment && (
                              <button type="button" aria-label="Excluir comentário" title="Excluir comentário" onClick={() => void deleteComment(comment)}>
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                      <form className="community-comment-form" onSubmit={(event) => void addComment(event, post.id)}>
                        <input
                          aria-label="Escrever comentário"
                          placeholder="Escreva um comentário..."
                          value={commentDrafts[post.id] ?? ''}
                          maxLength={1000}
                          onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
                        />
                        <button type="submit" disabled={busyCommentPost === post.id || !commentDrafts[post.id]?.trim()} aria-label="Enviar comentário">
                          <Send size={16} />
                        </button>
                      </form>
                    </section>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <aside className="community-aside">
          <span className="coming-icon"><Users size={27} /></span>
          <h3>Nosso ponto de encontro</h3>
          <p>Aqui, cada ponto importa e toda criação merece ser celebrada.</p>
          <hr />
          <h4>Vamos cultivar esse espaço?</h4>
          <p>🌷 Compartilhe com carinho</p>
          <p>💬 Respeite cada história</p>
          <p>✨ Inspire e deixe-se inspirar</p>
          <div className="soft-tag">Feito por nós, para nós.</div>
        </aside>
      </div>
    </>
  );
}
