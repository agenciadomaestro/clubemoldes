import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Heart, ArrowRight, Mail, LockKeyhole, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Brand } from '@/components/member-layout';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const Route = createFileRoute('/login')({
  head: () => ({
    meta: [
      { title: 'Entrar | Clube de Moldes' },
      { name: 'description', content: 'Entre no seu espaço de inspiração e costura.' },
      { property: 'og:title', content: 'Entrar | Clube de Moldes' },
      { property: 'og:description', content: 'Que bom ter você no nosso clube.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Login,
});

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

function Login() {
  const navigate = Route.useNavigate();
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setSubmitError(error.message);
          return;
        }
        if (data.session) void navigate({ to: '/' });
      })
      .catch((error: unknown) => {
        if (active) {
          setSubmitError(
            getErrorMessage(error, 'Não foi possível verificar sua sessão. Tente novamente.'),
          );
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError('');

    if (forgot) {
      toast.info('Recuperação simulada.', {
        description: 'Nenhum e-mail foi enviado nesta demonstração.',
      });
      setForgot(false);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setSubmitError(error.message);
        toast.error('Não foi possível entrar.', { description: error.message });
        return;
      }

      toast.success('Bem-vinda de volta!');
      await navigate({ to: '/' });
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Ocorreu um erro inesperado. Tente novamente.');
      setSubmitError(message);
      toast.error('Não foi possível entrar.', { description: message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Brand />
        <h1>{forgot ? 'Esqueceu sua senha?' : 'Seu momento de criar.'}</h1>
        <p>
          {forgot
            ? 'Informe seu e-mail para simular a recuperação.'
            : 'Entre e descubra o que vamos costurar juntas.'}
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">E-mail</label>
          <div className="login-input">
            <Mail size={18} />
            <input
              id="email"
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubmitError('');
              }}
              required
            />
          </div>
          {!forgot && (
            <>
              <label htmlFor="password">Senha</label>
              <div className="login-input">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  type={show ? 'text' : 'password'}
                  placeholder="Sua senha"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSubmitError('');
                  }}
                  required
                />
                <button
                  type="button"
                  aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button
                className="forgot-button"
                type="button"
                onClick={() => {
                  setSubmitError('');
                  setForgot(true);
                }}
              >
                Esqueci minha senha
              </button>
            </>
          )}
          {submitError && (
            <p className="text-sm text-destructive" role="alert">
              {submitError}
            </p>
          )}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Entrando...' : forgot ? 'Simular recuperação' : 'Entrar'}{' '}
            <ArrowRight size={17} />
          </button>
        </form>
        {forgot && (
          <button
            className="text-button"
            onClick={() => {
              setSubmitError('');
              setForgot(false);
            }}
          >
            <ArrowLeft size={15} /> Voltar para entrar
          </button>
        )}
        <div className="login-note">
          <Heart size={14} /> Feito para quem ama criar com as mãos.
        </div>
      </section>
    </main>
  );
}
