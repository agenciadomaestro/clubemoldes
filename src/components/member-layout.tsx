import { Link, useRouter, useRouterState } from '@tanstack/react-router';
import {
  Scissors,
  BookOpen,
  Users,
  CircleHelp,
  LogOut,
  ChevronDown,
  Heart,
  Search,
  Bell,
  ArrowUpRight,
  UserRound,
  GraduationCap,
  UserCog,
  Shield,
  ClipboardList,
} from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { brand } from '@/data/mockData';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { adminSupabase, hasAdminClaim } from '@/integrations/supabase/admin-database';
import { toast } from 'sonner';

const navigation = [
  { to: '/' as const, label: 'Moldes', short: 'Moldes', icon: Scissors },
  { to: '/cursos' as const, label: 'Cursos', short: 'Cursos', icon: BookOpen },
  { to: '/comunidade' as const, label: 'Comunidade', short: 'Comunidade', icon: Users },
  { to: '/duvidas' as const, label: 'Portal de Dúvidas', short: 'Dúvidas', icon: CircleHelp },
];

const adminNavigation = [
  { to: '/admin/moldes' as const, label: 'Cadastrar Moldes', icon: Scissors },
  { to: '/admin/pedidos' as const, label: 'Pedidos de Molde', icon: ClipboardList },
  { to: '/admin/cursos' as const, label: 'Cadastrar Cursos', icon: GraduationCap },
  { to: '/admin/usuarios' as const, label: 'Administrar Usuários', icon: UserCog },
];

const MemberUserContext = createContext<User | null>(null);
const MemberAdminContext = createContext(false);

export function useMemberUser() {
  return useContext(MemberUserContext);
}

export function useMemberIsAdmin() {
  return useContext(MemberAdminContext);
}

export function getMemberName(user: User | null) {
  if (!user) return 'Membro';

  const metadata = user.user_metadata;
  const metadataName = [metadata['full_name'], metadata['name']].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  );
  const name = metadataName?.trim() ?? user.email?.split('@')[0]?.trim();
  return name || 'Membro';
}

export function getMemberInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('pt-BR') || 'M';
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Tente novamente mais tarde.';
}

export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><Scissors size={25} /></span>
      <div>Clube de<span>Moldes<span className="brand-dot">.</span></span></div>
    </div>
  );
}

export function MemberLayout({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profileAdminId, setProfileAdminId] = useState<string | null>(null);
  const [profile, setProfile] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const memberName = getMemberName(user);
  const isAdmin = hasAdminClaim(user) || profileAdminId === user?.id;
  const sidebarName = isAdmin ? 'Everson e Rafaela' : memberName;
  const initials = isAdmin ? 'ER' : getMemberInitials(memberName);

  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    void supabase.auth.getUser()
      .then(({ data: response, error }) => {
        if (!active) return;
        if (error) {
          toast.error('Não foi possível carregar seu perfil.', { description: error.message });
          return;
        }
        setUser(response.user);
      })
      .catch((error: unknown) => {
        if (active) {
          toast.error('Não foi possível carregar seu perfil.', {
            description: getErrorMessage(error),
          });
        }
      });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || hasAdminClaim(user)) {
      setProfileAdminId(null);
      return;
    }

    let active = true;
    void (async () => {
      try {
        const { data, error } = await adminSupabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        if (!active) return;
        if (error) {
          toast.error('Não foi possível verificar seu perfil de administrador.', {
            description: error.message,
          });
          return;
        }
        setProfileAdminId(data?.role === 'admin' ? user.id : null);
      } catch (error) {
        if (active) {
          toast.error('Não foi possível verificar seu perfil de administrador.', {
            description: getErrorMessage(error),
          });
        }
      }
    })();

    return () => { active = false; };
  }, [user]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error('Não foi possível sair.', { description: error.message });
      return;
    }
    await router.navigate({ to: '/login' });
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password });
    setChangingPassword(false);
    if (error) {
      toast.error('Não foi possível alterar a senha.', { description: error.message });
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setPasswordDialog(false);
    toast.success('Senha alterada com sucesso.');
  }

  if (path === '/login') return <>{children}</>;

  return (
    <MemberUserContext.Provider value={user}>
      <MemberAdminContext.Provider value={isAdmin}>
      <div className="app-shell">
        <aside className="sidebar">
          <Link to="/" aria-label="Clube de Moldes — início"><Brand /></Link>
          <div className="nav-caption">SEU ESPAÇO CRIATIVO</div>
          <nav aria-label="Menu principal">
            {navigation.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={`nav-link ${path === to ? 'active' : ''}`}>
                <Icon size={20} />
                <span>{label}</span>
                {path === to && <span className="active-dot" />}
              </Link>
            ))}
          </nav>
          {isAdmin && (
            <>
              <div className="nav-caption admin-nav-caption"><Shield size={14} /> ADMINISTRAÇÃO</div>
              <nav aria-label="Menu de administração">
                {adminNavigation.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className={`nav-link ${path === to ? 'active' : ''}`}>
                    <Icon size={20} />
                    <span>{label}</span>
                    {path === to && <span className="active-dot" />}
                  </Link>
                ))}
              </nav>
            </>
          )}
          <div className="sidebar-bottom">
            {!isAdmin && <div className="club-note">
              <span className="note-heart"><Heart size={19} /></span>
              <h3>Feito para criar com amor.</h3>
              <p>Cada ponto, uma nova<br />possibilidade.</p>
              <Link to="/comunidade">Conheça a comunidade <ArrowUpRight size={14} /></Link>
            </div>}
            <button className="member-profile" onClick={() => setProfile(true)}>
              <span className="avatar">{initials}</span>
              <span><strong>{sidebarName}</strong><small>{isAdmin ? 'Administrador' : 'Membro do clube'}</small></span>
              <ChevronDown size={15} />
            </button>
            <button className="logout" onClick={signOut}><LogOut size={16} /> Sair da conta</button>
          </div>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <div className="topbar-right">
              <button
                className="notification-button"
                aria-label="Notificações"
                onClick={() => setNotifications(true)}
              >
                <Bell size={19} /><i />
              </button>
            </div>
          </header>
          <main className="page-content">{children}</main>
          <footer className="page-footer">
            <span>Feito com carinho, para quem ama costurar.</span>
            <span>Clube de Moldes © 2026 <Heart size={12} /></span>
          </footer>
        </div>
        <nav className="bottom-nav" aria-label="Navegação no celular">
          {navigation.map(({ to, short, icon: Icon }) => (
            <Link to={to} key={to} className={path === to ? 'active' : ''}>
              <Icon size={21} /><span>{short}</span>
            </Link>
          ))}
        </nav>
        <Dialog open={profile} onOpenChange={setProfile}>
          <DialogContent>
            <DialogTitle>Seu perfil</DialogTitle>
            <DialogDescription>Gerencie sua conta do Clube de Moldes.</DialogDescription>
            <div className="profile-details">
              <UserRound />
              <strong>{memberName}</strong>
              {user?.email && <p>{user.email}</p>}
              <span className="soft-tag">{isAdmin ? 'Administrador' : 'Membro do Clube de Moldes'}</span>
            </div>
            <button className="primary-button" onClick={() => { setProfile(false); setPasswordDialog(true); }}>
              Alterar senha
            </button>
            <button className="primary-button" onClick={() => { setProfile(false); void signOut(); }}>
              <LogOut size={16} /> Sair da conta
            </button>
          </DialogContent>
        </Dialog>
        <Dialog open={passwordDialog} onOpenChange={setPasswordDialog}>
          <DialogContent>
            <DialogTitle>Alterar senha</DialogTitle>
            <DialogDescription>Informe sua nova senha.</DialogDescription>
            <form onSubmit={changePassword} className="password-form">
              <label htmlFor="new-password">Nova senha</label>
              <input
                id="new-password"
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label htmlFor="confirm-password">Confirmar nova senha</label>
              <input
                id="confirm-password"
                type="password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button className="primary-button" disabled={changingPassword}>
                {changingPassword ? 'Alterando...' : 'Salvar nova senha'}
              </button>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={notifications} onOpenChange={setNotifications}>
          <DialogContent>
            <DialogTitle>Novidades do clube</DialogTitle>
            <DialogDescription>Um pouquinho de inspiração para o seu dia.</DialogDescription>
            <div className="notification-item">
              <Scissors />
              <div><strong>Os moldes de dezembro chegaram!</strong><p>Três novas peças para costurar com carinho.</p></div>
            </div>
            <div className="notification-item">
              <Users />
              <div><strong>Seu espaço de troca está esperando</strong><p>Compartilhe sua criação na comunidade.</p></div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      </MemberAdminContext.Provider>
    </MemberUserContext.Provider>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {children}
    </div>
  );
}

export function SearchField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input
        aria-label="Buscar moldes"
        placeholder="Buscar um molde..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
