import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Camera,
  Scissors,
  Heart,
  Sparkles,
  Download,
  ShieldCheck,
  UsersRound,
  Check,
  LockKeyhole,
  BookOpen,
  MessageCircle,
  LayoutGrid,
  ChevronRight,
  Menu,
  X,
  Flower2,
  FileDown,
  Monitor,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { patterns, siteConfig } from "@/config/siteConfig";
import "@/sales.css";

export const Route = createFileRoute("/conheca")({
  head: () => ({
    meta: [
      {
        title: "Clube de Moldes | Novos moldes de costura toda semana",
      },
      {
        name: "description",
        content:
          "Novos moldes de costura em PDF toda semana por R$ 19,90. Comunidade, suporte e 7 dias de garantia. Sem fidelidade: cancele quando quiser.",
      },
      {
        property: "og:title",
        content: "Clube de Moldes — R$ 19,90/mês",
      },
      {
        property: "og:description",
        content:
          "Mais inspiração para costurar. Moldes em tamanho real, comunidade e liberdade para cancelar quando quiser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        children: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '727904735989629');
fbq('track', 'PageView');`,
      },
    ],
  }),
  component: Index,
});

const benefits = [
  {
    icon: Sparkles,
    title: "Novos moldes toda semana",
    description: "Sua criatividade sempre renovada com novidades e coleções sazonais.",
  },
  {
    icon: FileDown,
    title: "PDF em tamanho real",
    description: "Baixe no celular ou no PC, imprima e comece a costurar.",
  },
  {
    icon: Heart,
    title: "Liberdade total",
    description: "Sem fidelidade, sem multa. Você fica porque ama, não porque precisa.",
  },
  {
    icon: FileDown,
    title: "Peça moldes por foto",
    description:
      "Viu um artesanato que amou? Mande a foto e criamos o molde para você. Pode pedir toda semana!",
  },
  {
    icon: UsersRound,
    title: "Comunidade & suporte",
    description: "Compartilhe suas peças, troque ideias e tire suas dúvidas.",
  },
];

const faqs = [
  {
    question: "Tem fidelidade ou multa se eu cancelar?",
    answer:
      "Não! Não há fidelidade nem multa. Você pode cancelar sua assinatura a qualquer momento, com total liberdade.",
  },
  {
    question: "Como recebo meu acesso?",
    answer:
      "Assim que seu pagamento for aprovado na HeroSpark, você recebe automaticamente no seu e-mail o link e os dados para acessar o Clube de Moldes. Confira também sua caixa de spam.",
  },
  {
    question: "Consigo baixar os moldes pelo celular?",
    answer:
      "Sim! Você pode acessar a plataforma e baixar os arquivos em PDF pelo celular, tablet ou computador. Depois, é só imprimir em folha A4 em tamanho real, seguindo as orientações do molde.",
  },
  {
    question: "Chegam moldes novos toda semana?",
    answer:
      "Sim! Toda semana você recebe novos moldes e coleções para continuar criando, além do acesso a todo o catálogo disponível enquanto sua assinatura estiver ativa.",
  },
  {
    question: "Posso pedir um molde específico?",
    answer:
      "Sim! Toda semana você pode enviar a foto de um artesanato que viu e amou, e a nossa equipe cria o molde em PDF em tamanho real para você.",
  },
  {
    question: "Tem suporte se eu tiver dúvidas?",
    answer:
      "Sim! Você pode tirar suas dúvidas no Portal de Dúvidas e compartilhar suas peças na comunidade exclusiva. Nosso suporte também está disponível pelo WhatsApp.",
  },
];

function Brand() {
  return (
    <span className="brand">
      <span className="brand-icon">
        <Scissors size={22} strokeWidth={1.5} />
      </span>
      <span>
        clube de <strong>moldes</strong>
        <small>FEITO PARA SUA CRIATIVIDADE</small>
      </span>
    </span>
  );
}

function Subscribe({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      className={`cta ${className}`}
      href={siteConfig.checkoutUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ArrowRight size={18} />
    </a>
  );
}

function PlatformMockup({ large = false }: { large?: boolean }) {
  return (
    <div
      className={`platform-mockup ${large ? "large" : ""}`}
      aria-label="Ilustração da plataforma Clube de Moldes"
    >
      <div className="browser-bar">
        <span />
        <span />
        <span />
        <div>clubedemoldes · seu espaço de criar</div>
        <LockKeyhole size={10} />
      </div>
      <div className="platform-shell">
        <aside>
          <Scissors size={23} />
          <b>clube de moldes</b>
          <div className="mock-active">
            <LayoutGrid size={11} /> Moldes
          </div>
          <div>
            <BookOpen size={11} /> Cursos
          </div>
          <div>
            <UsersRound size={11} /> Comunidade
          </div>
          <div>
            <MessageCircle size={11} /> Dúvidas
          </div>
          <small>Feito com carinho ♡</small>
        </aside>
        <div className="mock-content">
          <div className="mock-greeting">
            Seu próximo projeto começa aqui <span>♡</span>
          </div>
          <p>Um pouquinho de inspiração, muitas possibilidades.</p>
          <div className="mock-tabs">
            <span>Moldes da semana</span>
            <span>Todos os moldes</span>
          </div>
          <div className="mock-grid">
            {patterns.slice(0, 3).map((pattern) => (
              <div key={pattern.name}>
                <img src={pattern.image} alt="" />
                <b>{pattern.name}</b>
                <small>PDF · Tamanho real</small>
              </div>
            ))}
          </div>
          <div className="mock-bottom">
            <Sparkles size={13} /> Novos moldes. Novas possibilidades.
          </div>
        </div>
      </div>
    </div>
  );
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <>
      <div className="announcement">
        <Sparkles size={13} /> Uma nova semana. Novos moldes. Infinitas possibilidades.{" "}
        <Heart size={12} />
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#inicio" aria-label="Clube de Moldes, início">
            <Brand />
          </a>
          <nav
            aria-label="Navegação principal"
            className={menuOpen ? "nav open" : "nav"}
          >
            <a href="#como-funciona" onClick={() => setMenuOpen(false)}>
              Como funciona
            </a>
            <a href="#moldes" onClick={() => setMenuOpen(false)}>
              Os moldes
            </a>
            <a href="#duvidas" onClick={() => setMenuOpen(false)}>
              Dúvidas
            </a>
          </nav>
          <Link className="header-cta" to="/login">
            Já sou aluna <ArrowRight size={15} />
          </Link>
          {ready && (
            <button
              className="menu-button"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          )}
        </div>
      </header>
      <main className="sales-main">
        <section id="inicio" className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="pill">
                <span className="pill-dot" /> ASSINATURA MENSAL · SEM FIDELIDADE
              </span>
              <h1>
                Novos moldes de costura <em>toda semana,</em> prontos para baixar e
                imprimir.
              </h1>
              <p className="hero-price">
                Sua próxima criação começa com{" "}
                <strong className="hero-price-now">
                  R$ 19,90<span>/mês.</span>
                </strong>
              </p>
              <p className="hero-description">
                Tenha uma biblioteca completa sempre atualizada na palma da mão.
                Entre agora, baixe os moldes que precisar e cancele quando quiser.
              </p>
              <div className="hero-photo-request">
                <span className="hero-photo-request-icon">
                  <Camera size={22} />
                </span>
                <span>
                  <strong>Peça moldes por foto toda semana</strong>
                  Viu um artesanato que amou? Mande a foto e criamos o molde para você.
                </span>
              </div>
              <Subscribe>Quero Assinar o Clube</Subscribe>
              <p className="micro">
                <ShieldCheck size={14} /> Acesso imediato <span>·</span> Cancele
                quando quiser <span>·</span> 7 dias de garantia
              </p>
            </div>
            <div className="hero-visual">
              <div className="visual-topline">
                <span>UM CANTINHO SÓ SEU PARA CRIAR</span>
                <Flower2 size={29} strokeWidth={1} />
              </div>
              <div className="laptop">
                <PlatformMockup />
                <div className="laptop-base" />
              </div>
              <div className="phone">
                <div className="phone-notch" />
                <span className="phone-side-button phone-side-button-top" />
                <span className="phone-side-button phone-side-button-bottom" />
                <Scissors size={14} />
                <b>Vamos criar?</b>
                <img
                  src={siteConfig.images.hero}
                  alt="Coleção de Natal ilustrativa na versão mobile da plataforma"
                  fetchPriority="high"
                />
                <strong>Coleção de Natal</strong>
                <span>
                  <Download size={10} /> Baixar molde em PDF
                </span>
                <div className="phone-home-indicator" />
              </div>
              <div className="floating-note">
                <div>
                  <Camera size={17} />
                </div>
                <span>
                  Peça moldes por foto.
                  <br />
                  <strong>Sua inspiração vira PDF.</strong>
                </span>
              </div>
              <div className="visual-caption">
                <Heart size={13} /> Do primeiro ponto à sua próxima paixão.
              </div>
            </div>
          </div>
        </section>
        <div className="trust-strip">
          <div className="container">
            <span>
              <Download /> Baixe e imprima em casa
            </span>
            <span>
              <Scissors /> Moldes em tamanho real
            </span>
            <span>
              <Heart /> Sem fidelidade, de verdade
            </span>
            <span>
              <ShieldCheck /> 7 dias para experimentar
            </span>
          </div>
        </div>
        <section id="como-funciona" className="section benefits">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">SIMPLES, DO SEU JEITO</span>
              <h2>Como funciona a sua assinatura?</h2>
              <p>Você cuida dos pontos. A gente cuida da inspiração.</p>
            </div>
            <div className="benefit-grid">
              {benefits.map((benefit) => (
                <article className="benefit-card" key={benefit.title}>
                  <span className="icon-tile">
                    <benefit.icon size={23} strokeWidth={1.5} />
                  </span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="moldes" className="section showcase">
          <div className="container">
            <div className="showcase-heading">
              <div>
                <span className="eyebrow">DA IDEIA À PRIMEIRA COSTURA</span>
                <h2>Seu próximo projeto está aqui.</h2>
                <p>Um gostinho dos moldes que você encontra no Clube.</p>
              </div>
              <span className="catalog-label">
                <span className="pill-dot" /> O que já está liberado hoje
              </span>
            </div>
            <div className="pattern-grid">
              {patterns.map((pattern, index) => (
                <article className="pattern-card" key={pattern.name}>
                  <a
                    className="pattern-card-link"
                    href={siteConfig.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Assinar o Clube e conhecer ${pattern.name}`}
                  >
                  <div className="pattern-image">
                    <img
                      src={pattern.image}
                      alt={`Imagem ilustrativa: ${pattern.name}`}
                      loading="lazy"
                    />
                    {index === 0 && (
                      <span className="image-badge">
                        <Sparkles size={11} /> PARA SE INSPIRAR
                      </span>
                    )}
                    <span className="pdf-badge">
                      <FileDown size={11} /> PDF
                    </span>
                  </div>
                  <div className="pattern-info">
                    <div>
                      {pattern.category && <p>{pattern.category}</p>}
                      <h3>{pattern.name}</h3>
                    </div>
                    <span>
                      <ArrowRight size={17} />
                    </span>
                  </div>
                  </a>
                </article>
              ))}
            </div>
            <div className="showcase-foot">
              <p>
                Tudo isso e muito mais. Toda semana, novas possibilidades para suas
                mãos.
              </p>
              <Subscribe>Quero acesso aos moldes</Subscribe>
              <small>
                Imagens ilustrativas das peças. Os arquivos são disponibilizados
                na plataforma.
              </small>
            </div>
          </div>
        </section>
        <section className="photo-request-section section" aria-labelledby="photo-request-title">
          <div className="container photo-request-grid">
            <div className="photo-request-copy">
              <span className="eyebrow">EXCLUSIVO DO CLUBE</span>
              <h2 id="photo-request-title">Peça moldes por foto</h2>
              <p>
                Viu um artesanato que amou? Mande a foto e criamos o molde para
                você. Pode pedir toda semana!
              </p>
              <ol className="photo-request-steps">
                <li>
                  <span><Camera size={18} /></span>
                  <div>
                    <strong>1. Inspire-se</strong>
                    <p>Envie a foto da peça que você se inspirou.</p>
                  </div>
                </li>
                <li>
                  <span><Sparkles size={18} /></span>
                  <div>
                    <strong>2. Nós criamos</strong>
                    <p>Nossa equipe cria o molde em PDF em tamanho real.</p>
                  </div>
                </li>
                <li>
                  <span><Download size={18} /></span>
                  <div>
                    <strong>3. Comece a costurar</strong>
                    <p>Baixe, imprima e comece a costurar.</p>
                  </div>
                </li>
              </ol>
              <Subscribe>Quero pedir meus moldes</Subscribe>
            </div>
            <div className="photo-request-flow" aria-label="Fluxo para solicitar molde por foto">
              <div className="flow-card flow-photo">
                <span><Camera size={28} /></span>
                <strong>Sua foto de inspiração</strong>
                <small>A peça que você amou</small>
              </div>
              <div className="flow-arrow">
                <ArrowRight size={26} />
                <span>nós criamos</span>
              </div>
              <div className="flow-card flow-pdf">
                <span><FileDown size={28} /></span>
                <strong>Molde pronto em PDF</strong>
                <small>Tamanho real para imprimir</small>
              </div>
              <div className="flow-sparkle">
                <Sparkles size={22} />
              </div>
            </div>
          </div>
        </section>
        <section className="section inside">
          <div className="container inside-grid">
            <div className="inside-visual">
              <PlatformMockup large />
              <span className="inside-note">
                <Monitor size={16} /> No celular ou no computador. Sempre com
                você.
              </span>
            </div>
            <div>
              <span className="eyebrow">UM ESPAÇO PARA CHAMAR DE SEU</span>
              <h2>
                Muito mais que moldes.
                <br />
                <em>Um clube para criar juntas.</em>
              </h2>
              <p className="inside-intro">
                Tudo organizado em um só lugar, para você passar menos tempo
                procurando e mais tempo costurando.
              </p>
              <div className="area-list">
                {[
                  {
                    icon: LayoutGrid,
                    name: "Moldes",
                    text: "Encontre os moldes da semana e explore por categoria.",
                  },
                  {
                    icon: FileDown,
                    name: "Pedido de Moldes",
                    text: "Mande a foto de um artesanato que você viu e criamos o molde para você, toda semana.",
                  },
                  {
                    icon: BookOpen,
                    name: "Cursos",
                    text: "Novos aprendizados para ir além.",
                    soon: true,
                  },
                  {
                    icon: UsersRound,
                    name: "Comunidade",
                    text: "Mostre suas peças e inspire-se em outras costureiras.",
                  },
                  {
                    icon: MessageCircle,
                    name: "Portal de Dúvidas",
                    text: "Um espaço para perguntar e seguir criando com confiança.",
                  },
                ].map((area) => (
                  <div key={area.name}>
                    <span className="area-icon">
                      <area.icon size={19} />
                    </span>
                    <div>
                      <h3>
                        {area.name} {area.soon && <small>EM BREVE</small>}
                      </h3>
                      <p>{area.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="oferta" className="section offer-section">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">INVISTA NA SUA CRIATIVIDADE</span>
              <h2>
                Um pequeno valor.
                <br />
                Muitas novas possibilidades.
              </h2>
              <p>Seu momento de criar merece um lugar especial.</p>
            </div>
            <div className="offer-card">
              <span className="plan-label">
                <Sparkles size={13} /> PLANO MENSAL
              </span>
              <div className="offer-top">
                <Scissors size={29} strokeWidth={1.4} />
                <h3>Clube de Moldes</h3>
                <p>Assinatura mensal</p>
                <div className="price">
                  <span>R$</span> 19,90 <small>/mês</small>
                </div>
                <div className="cancel-note">
                  Sem fidelidade <span>·</span> Cancele quando quiser
                </div>
              </div>
              <div className="offer-bottom">
                <ul>
                  {[
                    "Acesso imediato a todo o catálogo de moldes",
                    "Novos moldes e coleções toda semana",
                    "Peça moldes por foto toda semana (nós criamos para você)",
                    "Comunidade exclusiva para trocar e inspirar",
                    "Portal de Dúvidas e suporte",
                    "Download em PDF no celular e no computador",
                  ].map((text) => (
                    <li key={text}>
                      <Check size={17} />
                      {text}
                    </li>
                  ))}
                </ul>
                <a
                  className="cta checkout"
                  href={siteConfig.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Assinar Agora por R$ 19,90/mês <ArrowRight size={17} />
                </a>
                <p className="purchase-safe">
                  <LockKeyhole size={12} /> Compra segura via HeroSpark
                </p>
                <p className="email-note">
                  Liberação imediata por e-mail após pagamento aprovado
                </p>
              </div>
            </div>
            <div className="offer-under">
              <Heart size={14} /> Você fica pelo carinho. Nunca por obrigação.
            </div>
          </div>
        </section>
        <section className="section faq-section" id="duvidas">
          <div className="container faq-grid">
            <div>
              <span className="eyebrow">PODE CHEGAR SEM RECEIO</span>
              <h2>
                Sua tranquilidade
                <br />
                também faz parte.
              </h2>
              <div className="guarantee">
                <span>
                  <ShieldCheck size={34} strokeWidth={1.4} />
                </span>
                <div>
                  <h3>
                    7 dias de garantia
                    <br />
                    incondicional
                  </h3>
                  <p>
                    Entre, conheça e experimente. Se não for para você, solicite
                    seu reembolso em até 7 dias. Simples assim.
                  </p>
                </div>
              </div>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="faq-contact"
              >
                Ainda tem alguma dúvida? Fale com a gente <ChevronRight size={15} />
              </a>
            </div>
            <div className="faq-panel">
              <h3>Para você não ficar com nenhuma dúvida</h3>
              <Accordion type="single" collapsible defaultValue="faq-0">
                {faqs.map((faq, index) => (
                  <AccordionItem value={`faq-${index}`} key={faq.question}>
                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                    <AccordionContent>{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
        <section className="closing">
          <div className="container">
            <Flower2 size={32} strokeWidth={1.2} />
            <h2>
              Vamos transformar inspiração
              <br />
              em peças feitas com carinho?
            </h2>
            <Subscribe>Quero fazer parte do Clube</Subscribe>
            <p>Seu próximo projeto começa com um sim.</p>
          </div>
        </section>
      </main>
      <footer>
        <div className="container footer-top">
          <a href="#inicio" aria-label="Voltar ao início">
            <Brand />
          </a>
          <p>
            Inspiração que chega.
            <br />
            Criatividade que fica.
          </p>
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} /> Suporte no WhatsApp <ArrowRight size={14} />
          </a>
        </div>
        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} Clube de Moldes. Todos os direitos
            reservados.
          </span>
          <span>
            Feito com carinho, ponto a ponto. <Heart size={11} />
          </span>
        </div>
      </footer>
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src="https://www.facebook.com/tr?id=727904735989629&ev=PageView&noscript=1"
          alt=""
        />
      </noscript>
    </>
  );
}
