import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Scissors, ArrowLeft, Heart, ImagePlus } from 'lucide-react';
import { brand, type Pattern } from '@/data/mockData';
import { filterPatterns } from '@/data/demoLogic';
import { PatternCard } from '@/components/pattern-card';
import { getMemberName, useMemberUser, SearchField } from '@/components/member-layout';
import { adminSupabase } from '@/integrations/supabase/admin-database';
import { toast } from 'sonner';
import '@/mold-request.css';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): {
    category?: string;
    period?: string;
    month?: string;
    q?: string;
  } => ({
    ...(typeof search['category'] === 'string' ? { category: search['category'] } : {}),
    ...(typeof search['period'] === 'string' ? { period: search['period'] } : {}),
    ...(typeof search['month'] === 'string' ? { month: search['month'] } : {}),
    ...(typeof search['q'] === 'string' ? { q: search['q'] } : {}),
  }),
  head: () => ({
    meta: [
      { title: 'Moldes | Clube de Moldes' },
      { name: 'description', content: 'Inspirações e moldes para transformar tecidos em peças cheias de carinho.' },
      { property: 'og:title', content: 'Moldes | Clube de Moldes' },
      { property: 'og:description', content: 'Seu espaço para costurar, criar e se inspirar.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:image', content: brand.hero },
      { name: 'twitter:image', content: brand.hero },
    ],
  }),
  component: Moldes,
});

function monthLabel(value: string) {
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
    .format(new Date(`${value}-01T00:00:00`));
  return label.charAt(0).toLocaleUpperCase('pt-BR') + label.slice(1);
}

function Moldes() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const user = useMemberUser();
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPatterns() {
      const [{ data: moldes, error: moldesError }, { data: categoryRows, error: categoryError }] =
        await Promise.all([
          adminSupabase
            .from('patterns')
            .select('id,title,category_id,cover_url,pdf_url,created_on')
            .order('created_on', { ascending: false }),
          adminSupabase.from('pattern_categories').select('id,name').order('name'),
        ]);

      if (!active) return;
      if (moldesError) {
        toast.error('Não foi possível carregar os moldes.', { description: moldesError.message });
        setLoadError(true);
        setLoading(false);
        return;
      }
      if (categoryError) {
        toast.error('Não foi possível carregar as categorias.', { description: categoryError.message });
        setLoadError(true);
        setLoading(false);
        return;
      }
      if (!moldes || !categoryRows) {
        toast.error('O Supabase retornou um catálogo vazio inesperado.');
        setLoadError(true);
        setLoading(false);
        return;
      }

      const categoryNames = new Map(categoryRows.map((item) => [item.id, item.name]));
      setPatterns(moldes.map((item) => ({
        id: item.id,
        title: item.title,
        category: categoryNames.get(item.category_id) ?? 'Sem categoria',
        image: item.cover_url ?? '',
        month: item.created_on.slice(0, 7),
        isUnlocked: true,
        level: 'Todos os níveis',
        ...(item.pdf_url ? { pdfUrl: item.pdf_url } : {}),
      })));
      setLoading(false);
    }

    void loadPatterns().catch((error: unknown) => {
      if (!active) return;
      toast.error('Não foi possível carregar os moldes.', {
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
      });
      setLoadError(true);
      setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const categories = [...new Map(patterns.map((pattern) => [
    pattern.category,
    { name: pattern.category, image: pattern.image },
  ])).values()];
  const category = categories.find((item) => item.name === search.category);
  const visible = filterPatterns(patterns, {
    category: search.category ?? '',
    period: search.period ?? 'current',
    month: search.month ?? '',
    query: search.q ?? '',
  });
  const availableMonths = [...new Set(patterns.map((pattern) => pattern.month))].sort().reverse();

  return (
    <>
      <div className="welcome-heading">
        <div>
          <span className="eyebrow">QUE BOM TER VOCÊ AQUI</span>
          <h1>Olá, {getMemberName(user)}<span className="greeting-flower">✳</span></h1>
          <p>Vamos transformar um pedacinho de tecido em algo especial?</p>
        </div>
      </div>
      <section className="welcome-banner">
        <div className="banner-copy">
          <span className="banner-label"><Sparkles size={14} /> SEU CLUBE, SUA INSPIRAÇÃO</span>
          <h2>Pequenos pontos.<br />Grandes possibilidades.</h2>
          <p>Novos moldes, ideias e muito carinho para<br className="desktop-break" /> acompanhar cada momento da sua costura.</p>
          <a href="#moldes" className="primary-button">Explore os moldes do mês <ArrowRight size={16} /></a>
        </div>
        <div className="banner-photo">
          <img
            src={brand.hero}
            alt="Necessaire floral e materiais em um ateliê de costura"
            fetchPriority="high"
          />
          <span className="photo-caption"><Scissors size={15} /> Feito à mão, feito com amor</span>
        </div>
      </section>
      <section className="mold-request-card" aria-labelledby="mold-request-title">
        <span className="mold-request-icon"><ImagePlus size={25} /></span>
        <div className="mold-request-copy">
          <span className="mold-request-eyebrow">ATENDIMENTO PERSONALIZADO</span>
          <h2 id="mold-request-title">Peça seu molde por foto</h2>
          <p>Tem uma ideia ou referência? Envie a foto da peça e nossa equipe transforma em molde PDF para você.</p>
        </div>
        <a href="https://wa.link/5kstjp" target="_blank" rel="noopener noreferrer" className="mold-request-button">
          Solicitar meu molde <ArrowRight size={17} />
        </a>
      </section>
      <section id="moldes" className="patterns-section">
        <div className="section-heading">
          <div>
            <div className="title-with-icon">
              <span className="section-icon"><Scissors size={19} /></span>
              <h2>{category ? category.name : 'Moldes do mês'}</h2>
            </div>
            <p>{category ? 'Um novo projeto está esperando por você.' : 'Novas inspirações para tirar suas ideias do papel.'}</p>
          </div>
          <SearchField
            value={search.q ?? ''}
            onChange={(q) => navigate({ to: '.', search: (previous) => ({ ...previous, q }) })}
          />
        </div>
        <div className="filter-row">
          {category ? (
            <Link to="/" search={{}} className="text-button"><ArrowLeft size={16} /> Ver todas as categorias</Link>
          ) : (
            <div className="pattern-filters">
              <div className="period-filter">
                <Link
                  to="/"
                  search={(previous) => {
                    const { month: _month, ...rest } = previous;
                    return { ...rest, period: 'current' };
                  }}
                  className={!search.month && search.period !== 'two' ? 'selected' : ''}
                >
                  Este mês
                </Link>
                <Link
                  to="/"
                  search={(previous) => {
                    const { month: _month, ...rest } = previous;
                    return { ...rest, period: 'two' };
                  }}
                  className={!search.month && search.period === 'two' ? 'selected' : ''}
                >
                  Últimos 2 meses
                </Link>
              </div>
              <select
                className="month-select"
                aria-label="Escolher mês"
                value={search.month ?? ''}
                onChange={(event) => {
                  const month = event.target.value;
                  void navigate({
                    to: '.',
                    search: (previous) => {
                      const { month: _previousMonth, ...rest } = previous;
                      return month ? { ...rest, month } : rest;
                    },
                  });
                }}
              >
                <option value="">Escolher mês</option>
                {availableMonths.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="pattern-grid">
          {visible.map((pattern) => <PatternCard key={pattern.id} pattern={pattern} />)}
        </div>
        {loading && <p className="admin-feedback">Carregando moldes...</p>}
        {loadError && <p className="admin-feedback" role="alert">Não foi possível carregar o catálogo. Atualize a página para tentar novamente.</p>}
        {!loadError && visible.length === 0 && !loading && (
          <div className="empty-results">
            <Scissors />
            <h3>Nenhum molde encontrado</h3>
            <p>Experimente buscar outro nome ou explorar as categorias.</p>
          </div>
        )}
      </section>
      {!category && categories.length > 0 && (
        <section className="categories-section">
          <div className="section-heading">
            <div>
              <h2>Um mundo de possibilidades</h2>
              <p>Encontre seu próximo projeto na sua categoria favorita.</p>
            </div>
          </div>
          <div className="category-grid">
            {categories.map((item) => (
              <Link to="/" search={{ category: item.name }} key={item.name} className="category-card">
                {item.image && <img src={item.image} alt={`Projetos de ${item.name}`} loading="lazy" />}
                <div>
                  <h3>{item.name}</h3>
                  <span>Explorar coleção <ArrowRight size={13} /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="community-strip">
        <span className="strip-icon"><Heart size={22} /></span>
        <div>
          <h3>A sua criação pode inspirar alguém.</h3>
          <p>Compartilhe suas peças, troque ideias e costure novas amizades.</p>
        </div>
        <Link to="/comunidade">Ir para a comunidade <ArrowRight size={16} /></Link>
      </div>
    </>
  );
}
