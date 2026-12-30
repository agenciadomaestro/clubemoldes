import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Download, Pencil, Plus, Trash2, Upload, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeading, useMemberUser } from '@/components/member-layout';
import { adminSupabase, getDriveDownloadUrl } from '@/integrations/supabase/admin-database';
import { supabase } from '@/integrations/supabase/client';
import { getLocalDateValue } from '@/lib/admin-date';
import '@/admin.css';

type Category = { id: string; name: string };
type PatternRow = {
  id: string;
  title: string;
  category_id: string;
  cover_url: string | null;
  pdf_url: string | null;
  created_on: string;
};
type CourseRow = {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  link_url: string | null;
};
type PostRow = {
  id: string;
  author_name: string;
  caption: string;
  image_url: string | null;
  created_at: string;
};
type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  created_at: string;
};
type MoldRequestStatus = 'pending' | 'in_production' | 'completed';
type MoldRequestRow = {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  photo_url: string;
  notes: string;
  status: MoldRequestStatus;
  created_at: string;
  photo_signed_url: string;
  photo_download_url: string;
};

const moldRequestStatuses: { value: MoldRequestStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'in_production', label: 'Em produção' },
  { value: 'completed', label: 'Concluído' },
];

function describeError(error: unknown) {
  return error instanceof Error ? error.message : 'Tente novamente mais tarde.';
}

async function uploadCover(file: File, folder: string) {
  if (!file.type.startsWith('image/')) throw new Error('Selecione um arquivo de imagem.');
  if (file.size > 10 * 1024 * 1024) throw new Error('A imagem deve ter no máximo 10 MB.');

  const extension = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await adminSupabase.storage.from('pattern-covers').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return adminSupabase.storage.from('pattern-covers').getPublicUrl(path).data.publicUrl;
}

function AdminFrame({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      {children}
    </>
  );
}

const emptyPatternForm = (date = getLocalDateValue()) => ({
  title: '',
  category: '',
  coverUrl: '',
  pdfUrl: '',
  createdOn: date,
});

export function AdminPatternsPage() {
  const [patterns, setPatterns] = useState<PatternRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyPatternForm());
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [{ data: patternRows, error: patternError }, { data: categoryRows, error: categoryError }] =
      await Promise.all([
        adminSupabase
          .from('patterns')
          .select('id,title,category_id,cover_url,pdf_url,created_on')
          .order('created_on', { ascending: false }),
        adminSupabase.from('pattern_categories').select('id,name').order('name'),
      ]);
    const error = patternError ?? categoryError;
    if (error) throw error;
    if (!patternRows || !categoryRows) throw new Error('O Supabase retornou dados incompletos.');
    setPatterns(patternRows);
    setCategories(categoryRows);
  }

  useEffect(() => {
    let active = true;
    void loadData()
      .catch((error: unknown) => {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar o catálogo.', { description: describeError(error) });
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm(emptyPatternForm());
    setCoverFile(null);
    setEditingId(null);
  }

  function editPattern(pattern: PatternRow) {
    const category = categories.find((item) => item.id === pattern.category_id);
    setForm({
      title: pattern.title,
      category: category?.name ?? '',
      coverUrl: pattern.cover_url ?? '',
      pdfUrl: pattern.pdf_url ?? '',
      createdOn: pattern.created_on,
    });
    setCoverFile(null);
    setEditingId(pattern.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function savePattern(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const categoryName = form.category.trim();
      const { data: category, error: categoryError } = await adminSupabase
        .from('pattern_categories')
        .upsert({ name: categoryName }, { onConflict: 'name' })
        .select('id')
        .single();
      if (categoryError) throw categoryError;

      const coverUrl = coverFile
        ? await uploadCover(coverFile, 'patterns')
        : form.coverUrl.trim() || null;
      const values = {
        title: form.title.trim(),
        category_id: category.id,
        cover_url: coverUrl,
        pdf_url: form.pdfUrl.trim() ? getDriveDownloadUrl(form.pdfUrl.trim()) : null,
        created_on: form.createdOn,
      };
      const result = editingId
        ? await adminSupabase.from('patterns').update(values).eq('id', editingId)
        : await adminSupabase.from('patterns').insert(values);
      if (result.error) throw result.error;

      await loadData();
      resetForm();
      toast.success(editingId ? 'Molde atualizado.' : 'Molde cadastrado.');
    } catch (error) {
      toast.error('Não foi possível salvar o molde.', { description: describeError(error) });
    } finally {
      setSaving(false);
    }
  }

  async function deletePattern(pattern: PatternRow) {
    if (!window.confirm(`Excluir o molde "${pattern.title}"?`)) return;
    const { error } = await adminSupabase.from('patterns').delete().eq('id', pattern.id);
    if (error) {
      toast.error('Não foi possível excluir o molde.', { description: error.message });
      return;
    }
    setPatterns((current) => current.filter((item) => item.id !== pattern.id));
    toast.success('Molde excluído.');
  }

  return (
    <AdminFrame eyebrow="PAINEL ADMINISTRATIVO" title="Cadastrar Moldes" description="Gerencie moldes, categorias, capas e arquivos para download.">
      <form className="admin-panel admin-form" onSubmit={(event) => void savePattern(event)}>
        <div className="admin-panel-heading">
          <h2>{editingId ? 'Editar molde' : 'Novo molde'}</h2>
          {editingId && <button type="button" className="text-button" onClick={resetForm}>Cancelar edição</button>}
        </div>
        <div className="admin-form-grid">
          <label>Nome do molde
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          </label>
          <label>Categoria
            <input
              list="pattern-category-options"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              placeholder="Escolha ou digite uma categoria"
              required
            />
            <datalist id="pattern-category-options">
              {categories.map((category) => <option key={category.id} value={category.name} />)}
            </datalist>
          </label>
          <label>Link do PDF (Google Drive ou link direto)
            <input type="url" value={form.pdfUrl} onChange={(event) => setForm({ ...form, pdfUrl: event.target.value })} placeholder="https://drive.google.com/file/d/..." />
          </label>
          <label>Data de cadastro
            <input type="date" value={form.createdOn} onChange={(event) => setForm({ ...form, createdOn: event.target.value })} required />
          </label>
          <label>Foto de capa por URL
            <input type="url" value={form.coverUrl} onChange={(event) => { setForm({ ...form, coverUrl: event.target.value }); setCoverFile(null); }} placeholder="https://..." />
          </label>
          <label className="admin-file-field">Ou envie uma imagem
            <span><Upload size={16} /> {coverFile?.name ?? 'Escolher imagem (máx. 10 MB)'}</span>
            <input type="file" accept="image/*" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} />
          </label>
        </div>
        <button className="primary-button" disabled={saving}>
          <Plus size={16} /> {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar molde'}
        </button>
      </form>

      <section className="admin-panel admin-list">
        <div className="admin-panel-heading">
          <div><h2>Moldes cadastrados</h2><span>{patterns.length} {patterns.length === 1 ? 'molde' : 'moldes'}</span></div>
        </div>
        {loading ? <p className="admin-feedback">Carregando moldes...</p> : loadError ? <p className="admin-feedback" role="alert">Não foi possível carregar o catálogo.</p> : patterns.length === 0 ? (
          <p className="admin-feedback">Nenhum molde cadastrado.</p>
        ) : patterns.map((pattern) => (
          <article className="admin-list-item" key={pattern.id}>
            {pattern.cover_url ? <img src={pattern.cover_url} alt="" /> : <div className="admin-image-placeholder">Sem capa</div>}
            <div className="admin-list-copy">
              <strong>{pattern.title}</strong>
              <span>{categories.find((item) => item.id === pattern.category_id)?.name ?? 'Categoria'} · {pattern.created_on}</span>
              {pattern.pdf_url && <a href={pattern.pdf_url} target="_blank" rel="noreferrer">Abrir PDF</a>}
            </div>
            <div className="admin-row-actions">
              <button type="button" aria-label={`Editar ${pattern.title}`} onClick={() => editPattern(pattern)}><Pencil size={17} /> Editar</button>
              <button type="button" aria-label={`Excluir ${pattern.title}`} onClick={() => void deletePattern(pattern)}><Trash2 size={17} /> Excluir</button>
            </div>
          </article>
        ))}
      </section>
    </AdminFrame>
  );
}

const emptyCourseForm = () => ({ title: '', description: '', coverUrl: '', linkUrl: '' });

export function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [form, setForm] = useState(emptyCourseForm());
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadCourses() {
    const { data, error } = await adminSupabase.from('courses').select('id,title,description,cover_url,link_url').order('created_at', { ascending: false });
    if (error) throw error;
    setCourses(data);
  }

  useEffect(() => {
    let active = true;
    void loadCourses()
      .catch((error: unknown) => {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar os cursos.', { description: describeError(error) });
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setForm(emptyCourseForm());
    setCoverFile(null);
    setEditingId(null);
  }

  async function saveCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const coverUrl = coverFile ? await uploadCover(coverFile, 'courses') : form.coverUrl.trim() || null;
      const values = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        cover_url: coverUrl,
        link_url: form.linkUrl.trim() || null,
      };
      const result = editingId
        ? await adminSupabase.from('courses').update(values).eq('id', editingId)
        : await adminSupabase.from('courses').insert(values);
      if (result.error) throw result.error;
      await loadCourses();
      resetForm();
      toast.success(editingId ? 'Curso atualizado.' : 'Curso cadastrado.');
    } catch (error) {
      toast.error('Não foi possível salvar o curso.', { description: describeError(error) });
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse(course: CourseRow) {
    if (!window.confirm(`Excluir o curso "${course.title}"?`)) return;
    const { error } = await adminSupabase.from('courses').delete().eq('id', course.id);
    if (error) {
      toast.error('Não foi possível excluir o curso.', { description: error.message });
      return;
    }
    setCourses((current) => current.filter((item) => item.id !== course.id));
    toast.success('Curso excluído.');
  }

  return (
    <AdminFrame eyebrow="PAINEL ADMINISTRATIVO" title="Cadastrar Cursos" description="Cadastre e mantenha os cursos disponíveis para o clube.">
      <form className="admin-panel admin-form" onSubmit={(event) => void saveCourse(event)}>
        <div className="admin-panel-heading"><h2>{editingId ? 'Editar curso' : 'Novo curso'}</h2>{editingId && <button type="button" className="text-button" onClick={resetForm}>Cancelar edição</button>}</div>
        <div className="admin-form-grid">
          <label>Título<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
          <label>Link do curso<input type="url" value={form.linkUrl} onChange={(event) => setForm({ ...form, linkUrl: event.target.value })} placeholder="https://..." /></label>
          <label className="admin-span-two">Descrição<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} /></label>
          <label>Capa por URL<input type="url" value={form.coverUrl} onChange={(event) => { setForm({ ...form, coverUrl: event.target.value }); setCoverFile(null); }} placeholder="https://..." /></label>
          <label className="admin-file-field">Ou envie uma imagem<span><Upload size={16} /> {coverFile?.name ?? 'Escolher imagem (máx. 10 MB)'}</span><input type="file" accept="image/*" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} /></label>
        </div>
        <button className="primary-button" disabled={saving}><Plus size={16} /> {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar curso'}</button>
      </form>
      <section className="admin-panel admin-list">
        <div className="admin-panel-heading"><div><h2>Cursos cadastrados</h2><span>{courses.length} {courses.length === 1 ? 'curso' : 'cursos'}</span></div></div>
        {loading ? <p className="admin-feedback">Carregando cursos...</p> : loadError ? <p className="admin-feedback" role="alert">Não foi possível carregar os cursos.</p> : courses.length === 0 ? <p className="admin-feedback">Nenhum curso cadastrado.</p> : courses.map((course) => (
          <article className="admin-list-item" key={course.id}>
            {course.cover_url ? <img src={course.cover_url} alt="" /> : <div className="admin-image-placeholder">Sem capa</div>}
            <div className="admin-list-copy"><strong>{course.title}</strong><span>{course.description || 'Sem descrição'}</span>{course.link_url && <a href={course.link_url} target="_blank" rel="noreferrer">Abrir curso</a>}</div>
            <div className="admin-row-actions">
              <button type="button" aria-label={`Editar ${course.title}`} onClick={() => { setForm({ title: course.title, description: course.description ?? '', coverUrl: course.cover_url ?? '', linkUrl: course.link_url ?? '' }); setCoverFile(null); setEditingId(course.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil size={17} /> Editar</button>
              <button type="button" aria-label={`Excluir ${course.title}`} onClick={() => void deleteCourse(course)}><Trash2 size={17} /> Excluir</button>
            </div>
          </article>
        ))}
      </section>
    </AdminFrame>
  );
}

export function AdminUsersPage() {
  const user = useMemberUser();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [creatingUser, setCreatingUser] = useState(false);

  async function loadProfiles() {
    const { data, error } = await adminSupabase.from('profiles').select('id,full_name,email,role,created_at').order('created_at', { ascending: false });
    if (error) throw error;
    setProfiles(data);
  }

  useEffect(() => {
    let active = true;
    void loadProfiles()
      .catch((error: unknown) => {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar os usuários.', { description: describeError(error) });
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function toggleRole(profile: ProfileRow) {
    const role = profile.role === 'admin' ? 'member' : 'admin';
    const { error } = await adminSupabase.from('profiles').update({ role }).eq('id', profile.id);
    if (error) {
      toast.error('Não foi possível atualizar o perfil.', { description: error.message });
      return;
    }
    setProfiles((current) => current.map((item) => item.id === profile.id ? { ...item, role } : item));
    toast.success(role === 'admin' ? 'Acesso de administrador concedido.' : 'Acesso de administrador removido.');
  }

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingUser(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) throw new Error('Sua sessão expirou. Entre novamente.');

      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Não foi possível cadastrar o usuário.';
        throw new Error(message);
      }

      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      toast.success('Usuário cadastrado e e-mail confirmado.');
      try {
        await loadProfiles();
        setLoadError(false);
      } catch (error) {
        setLoadError(true);
        toast.error('Usuário criado, mas a lista não pôde ser atualizada.', { description: describeError(error) });
      }
    } catch (error) {
      toast.error('Não foi possível cadastrar o usuário.', { description: describeError(error) });
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <AdminFrame eyebrow="PAINEL ADMINISTRATIVO" title="Administrar Usuários" description="Consulte os perfis cadastrados e gerencie os níveis de acesso.">
      <form className="admin-panel admin-form" onSubmit={(event) => void createUser(event)}>
        <div className="admin-panel-heading"><h2>Cadastrar novo usuário</h2></div>
        <div className="admin-form-grid">
          <label>Nome
            <input autoComplete="name" value={newUserName} onChange={(event) => setNewUserName(event.target.value)} required maxLength={120} />
          </label>
          <label>E-mail
            <input type="email" autoComplete="email" value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} required maxLength={254} />
          </label>
          <label>Senha (mínimo 8 caracteres)
            <input type="password" autoComplete="new-password" value={newUserPassword} onChange={(event) => setNewUserPassword(event.target.value)} required minLength={8} maxLength={72} />
          </label>
        </div>
        <button className="primary-button" disabled={creatingUser}>
          <UserPlus size={16} /> {creatingUser ? 'Cadastrando...' : 'Cadastrar usuário'}
        </button>
      </form>
      <section className="admin-panel admin-list">
        <div className="admin-panel-heading"><div><h2>Perfis cadastrados</h2><span>{profiles.length} {profiles.length === 1 ? 'usuário' : 'usuários'}</span></div></div>
        {loading ? <p className="admin-feedback">Carregando usuários...</p> : loadError ? <p className="admin-feedback" role="alert">Não foi possível carregar os usuários.</p> : profiles.length === 0 ? <p className="admin-feedback">Nenhum perfil cadastrado.</p> : profiles.map((profile) => (
          <article className="admin-list-item admin-user-item" key={profile.id}>
            <div className="admin-avatar">{(profile.full_name || profile.email || 'M').slice(0, 1).toLocaleUpperCase('pt-BR')}</div>
            <div className="admin-list-copy"><strong>{profile.full_name || 'Sem nome informado'}</strong><span>{profile.email || profile.id}</span><span>Cadastrado em {new Date(profile.created_at).toLocaleDateString('pt-BR')}</span></div>
            <div className="admin-row-actions"><span className={`admin-role ${profile.role === 'admin' ? 'is-admin' : ''}`}>{profile.role === 'admin' ? 'Administrador' : 'Membro'}</span>{profile.id !== user?.id && <button type="button" onClick={() => void toggleRole(profile)}>{profile.role === 'admin' ? 'Remover admin' : 'Tornar admin'}</button>}</div>
          </article>
        ))}
      </section>
    </AdminFrame>
  );
}

export function AdminCommunityPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await adminSupabase
          .from('community_posts')
          .select('id,author_name,caption,image_url,created_at')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) {
          setLoadError(true);
          toast.error('Não foi possível carregar as publicações.', { description: error.message });
        }
        else if (data) setPosts(data);
        else {
          setLoadError(true);
          toast.error('O Supabase retornou uma lista de publicações vazia inesperada.');
        }
      } catch (error) {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar as publicações.', { description: describeError(error) });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  async function deletePost(post: PostRow) {
    if (!window.confirm(`Excluir a publicação de ${post.author_name}?`)) return;
    const { error } = await adminSupabase.from('community_posts').delete().eq('id', post.id);
    if (error) {
      toast.error('Não foi possível excluir a publicação.', { description: error.message });
      return;
    }
    setPosts((current) => current.filter((item) => item.id !== post.id));
    toast.success('Publicação removida.');
  }

  return (
    <AdminFrame eyebrow="PAINEL ADMINISTRATIVO" title="Administrar Comunidade" description="Revise as publicações e remova conteúdo quando necessário.">
      <section className="admin-panel admin-list">
        <div className="admin-panel-heading"><div><h2>Publicações</h2><span>{posts.length} {posts.length === 1 ? 'publicação' : 'publicações'}</span></div></div>
        {loading ? <p className="admin-feedback">Carregando publicações...</p> : loadError ? <p className="admin-feedback" role="alert">Não foi possível carregar as publicações.</p> : posts.length === 0 ? <p className="admin-feedback">Nenhuma publicação cadastrada.</p> : posts.map((post) => (
          <article className="admin-list-item admin-post-item" key={post.id}>
            {post.image_url && <img src={post.image_url} alt="" />}
            <div className="admin-list-copy"><strong>{post.author_name}</strong><span>{new Date(post.created_at).toLocaleString('pt-BR')}</span><p>{post.caption}</p></div>
            <div className="admin-row-actions"><button type="button" onClick={() => void deletePost(post)}><Trash2 size={17} /> Excluir</button></div>
          </article>
        ))}
      </section>
    </AdminFrame>
  );
}

export function AdminMoldRequestsPage() {
  const [requests, setRequests] = useState<MoldRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadRequests() {
    const { data, error } = await adminSupabase
      .from('mold_requests')
      .select('id,user_id,user_name,user_email,photo_url,notes,status,created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    if (!data) throw new Error('O Supabase retornou uma lista de pedidos vazia inesperada.');

    const requestsWithPhotos = await Promise.all(data.map(async (request) => {
      const [signedResponse, downloadResponse] = await Promise.all([
        adminSupabase.storage.from('mold-request-photos').createSignedUrl(request.photo_url, 3600),
        adminSupabase.storage.from('mold-request-photos').createSignedUrl(request.photo_url, 3600, { download: true }),
      ]);
      if (signedResponse.error) throw signedResponse.error;
      if (downloadResponse.error) throw downloadResponse.error;
      return {
        ...request,
        photo_signed_url: signedResponse.data.signedUrl,
        photo_download_url: downloadResponse.data.signedUrl,
      };
    }));
    setRequests(requestsWithPhotos);
  }

  useEffect(() => {
    let active = true;
    void loadRequests()
      .catch((error: unknown) => {
        if (active) {
          setLoadError(true);
          toast.error('Não foi possível carregar os pedidos de molde.', { description: describeError(error) });
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function updateStatus(requestId: string, status: MoldRequestStatus) {
    setUpdatingId(requestId);
    try {
      const { error } = await adminSupabase.from('mold_requests').update({ status }).eq('id', requestId);
      if (error) throw error;
      setRequests((current) => current.map((request) => (
        request.id === requestId ? { ...request, status } : request
      )));
      toast.success('Status do pedido atualizado.');
    } catch (error) {
      toast.error('Não foi possível atualizar o status do pedido.', { description: describeError(error) });
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteRequest(request: MoldRequestRow) {
    if (!window.confirm(`Excluir o pedido de ${request.user_name}?`)) return;
    let requestDeleted = false;
    try {
      const { error } = await adminSupabase.from('mold_requests').delete().eq('id', request.id);
      if (error) throw error;
      requestDeleted = true;
      setRequests((current) => current.filter((item) => item.id !== request.id));
      const { error: photoError } = await adminSupabase.storage
        .from('mold-request-photos')
        .remove([request.photo_url]);
      if (photoError) {
        toast.error('O pedido foi excluído, mas não foi possível remover a foto.', {
          description: photoError.message,
        });
        return;
      }
      toast.success('Pedido excluído.');
    } catch (error) {
      toast.error(
        requestDeleted ? 'O pedido foi excluído, mas não foi possível remover a foto.' : 'Não foi possível excluir o pedido.',
        { description: describeError(error) },
      );
    }
  }

  return (
    <AdminFrame
      eyebrow="PAINEL ADMINISTRATIVO"
      title="Pedidos de Molde"
      description="Consulte as referências enviadas pelas alunas e acompanhe a produção de cada molde."
    >
      <section className="admin-panel admin-list">
        <div className="admin-panel-heading">
          <div><h2>Pedidos recebidos</h2><span>{requests.length} {requests.length === 1 ? 'pedido' : 'pedidos'}</span></div>
        </div>
        {loading ? <p className="admin-feedback">Carregando pedidos...</p> : loadError ? (
          <p className="admin-feedback" role="alert">Não foi possível carregar os pedidos.</p>
        ) : requests.length === 0 ? (
          <p className="admin-feedback">Nenhum pedido recebido.</p>
        ) : requests.map((request) => (
          <article className="admin-list-item admin-mold-request-item" key={request.id}>
            <a href={request.photo_signed_url} target="_blank" rel="noreferrer" aria-label={`Ampliar foto de ${request.user_name}`}>
              <img src={request.photo_signed_url} alt={`Referência enviada por ${request.user_name}`} />
            </a>
            <div className="admin-list-copy">
              <strong>{request.user_name}</strong>
              <span>{request.user_email}</span>
              <span>{new Date(request.created_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</span>
              {request.notes && <p>{request.notes}</p>}
              <a href={request.photo_download_url} download>
                <Download size={14} /> Baixar foto
              </a>
            </div>
            <div className="admin-row-actions admin-mold-request-actions">
              <label>
                Status
                <select
                  value={request.status}
                  disabled={updatingId === request.id}
                  onChange={(event) => {
                    const selectedStatus = moldRequestStatuses.find(({ value }) => value === event.target.value);
                    if (selectedStatus) void updateStatus(request.id, selectedStatus.value);
                  }}
                >
                  {moldRequestStatuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <button type="button" aria-label={`Excluir pedido de ${request.user_name}`} onClick={() => void deleteRequest(request)}>
                <Trash2 size={17} /> Excluir
              </button>
            </div>
          </article>
        ))}
      </section>
    </AdminFrame>
  );
}
