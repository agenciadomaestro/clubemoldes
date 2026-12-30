import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Heart,
  Printer,
  Sparkles,
  Smartphone,
  Video,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { brand, categories } from "@/data/mockData";

const CHECKOUT_URL = "https://SEU-LINK-DE-CHECKOUT-HEROSPARK";

const benefits = [
  "Moldes testados e prontos para imprimir em tamanho real",
  "Novos moldes e coleções liberados todo mês",
  "Passo a passo organizado por categoria e dificuldade",
  "Acesso imediato pelo celular, tablet ou computador",
];

const previews = [
  { title: "Bonequinha Primavera", category: "Infantil", image: categories[2].image },
  { title: "Ursinho Dorminhoco", category: "Infantil", image: categories[2].image },
  { title: "Guirlanda Maternidade", category: "Decoração", image: categories[5].image },
  { title: "Chaveiro Coração", category: "Presentes", image: categories[4].image },
];

const faqs = [
  {
    question: "Como recebo meu acesso?",
    answer:
      "Seu acesso chega automaticamente no e-mail logo após a confirmação do pagamento.",
  },
  {
    question: "Os moldes vêm prontos para imprimir?",
    answer: "Sim. Os moldes são disponibilizados em PDF, prontos para impressão em folha A4.",
  },
  {
    question: "Posso cancelar quando quiser?",
    answer: "Sim. Você pode cancelar quando quiser, sem fidelidade.",
  },
  {
    question: "Preciso ter experiência com feltro?",
    answer: "Não. Nossa biblioteca foi pensada para atender desde iniciantes até artesãs avançadas.",
  },
];

export const Route = createFileRoute("/conheca")({
  head: () => ({
    meta: [
      { title: "Conheça o Clube de Moldes" },
      {
        name: "description",
        content:
          "Moldes de feltro prontos para imprimir, passo a passo detalhado e novidades todo mês.",
      },
    ],
  }),
  component: SalesLanding,
});

function SalesLanding() {
  return (
    <main className="sales-page">
      <header className="sales-header">
        <Link to="/" className="sales-brand" aria-label="Clube de Moldes">
          <span className="sales-brand-mark">
            <Heart size={21} fill="currentColor" />
          </span>
          <span>{brand.name}</span>
        </Link>
        <Link to="/login" className="sales-login">
          Já sou aluna <ArrowRight size={16} />
        </Link>
      </header>

      <section className="sales-hero">
        <div className="sales-hero-copy">
          <span className="sales-eyebrow">
            <Sparkles size={14} /> PARA QUEM AMA CRIAR COM AS MÃOS
          </span>
          <h1>Pequenos pontos. Grandes possibilidades.</h1>
          <p>
            Acesse uma biblioteca exclusiva de moldes em feltro prontos para
            imprimir, passo a passo detalhado e novidades todo mês para
            encantar seus clientes e lucrar mais com seu artesanato.
          </p>
          <a href="#oferta" className="sales-primary-button">
            Quero fazer parte do Clube <ArrowRight size={18} />
          </a>
          <div className="sales-reassurance">
            <Check size={15} /> Acesso imediato após a confirmação
          </div>
        </div>
        <div className="sales-hero-visual">
          <img src={brand.hero} alt="Materiais e peças de feltro em um ateliê acolhedor" />
          <div className="sales-visual-card sales-visual-card-top">
            <Printer size={20} />
            <span>
              <strong>Prontos para imprimir</strong>
              PDF em tamanho real
            </span>
          </div>
          <div className="sales-visual-card sales-visual-card-bottom">
            <Sparkles size={20} />
            <span>
              <strong>Novidades todo mês</strong>
              Sempre algo novo para criar
            </span>
          </div>
        </div>
      </section>

      <section className="sales-benefits" aria-labelledby="benefits-title">
        <div className="sales-section-heading">
          <span className="sales-eyebrow">SEU NOVO CANTINHO DE CRIAÇÃO</span>
          <h2 id="benefits-title">O que você vai encontrar no Clube</h2>
        </div>
        <div className="sales-benefit-grid">
          {[
            { icon: Printer, title: "Impressão fácil", text: benefits[0] },
            { icon: Sparkles, title: "Sempre novidades", text: benefits[1] },
            { icon: Video, title: "Passo a passo", text: benefits[2] },
            { icon: Smartphone, title: "Acesso em qualquer lugar", text: benefits[3] },
          ].map(({ icon: Icon, title, text }) => (
            <article className="sales-benefit-card" key={title}>
              <span>
                <Icon size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sales-preview" aria-labelledby="preview-title">
        <div className="sales-section-heading sales-section-heading-row">
          <div>
            <span className="sales-eyebrow">UM PREVIEW DA SUA PRÓXIMA CRIAÇÃO</span>
            <h2 id="preview-title">Uma biblioteca cheia de possibilidades</h2>
          </div>
          <p>Escolha um projeto, imprima o molde e comece a criar com carinho.</p>
        </div>
        <div className="sales-preview-grid">
          {previews.map((pattern) => (
            <article className="sales-preview-card" key={pattern.title}>
              <div>
                <img src={pattern.image} alt={pattern.title} loading="lazy" />
                <span>{pattern.category}</span>
              </div>
              <h3>{pattern.title}</h3>
              <p>Molde em PDF · Passo a passo</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sales-offer" id="oferta" aria-labelledby="offer-title">
        <span className="sales-eyebrow">COMECE HOJE MESMO</span>
        <h2 id="offer-title">Seu próximo projeto está a um clique</h2>
        <div className="sales-offer-card">
          <div className="sales-offer-heading">
            <span className="sales-offer-icon">
              <Heart size={25} fill="currentColor" />
            </span>
            <div>
              <h3>Assinatura Clube de Moldes</h3>
              <p>Crie mais, inspire-se e venda com confiança.</p>
            </div>
          </div>
          <div className="sales-price">
            R$ 29,90 <span>/mês</span>
          </div>
          <ul>
            {benefits.map((benefit) => (
              <li key={benefit}>
                <Check size={17} /> {benefit}
              </li>
            ))}
          </ul>
          <a
            href={CHECKOUT_URL}
            className="sales-primary-button sales-checkout-button"
          >
            Quero fazer parte do Clube <ArrowRight size={18} />
          </a>
          <p className="sales-offer-note">
            Acesso imediato após a confirmação · Cancele quando quiser
          </p>
        </div>
      </section>

      <section className="sales-faq" aria-labelledby="faq-title">
        <div className="sales-section-heading">
          <span className="sales-eyebrow">TUDO QUE VOCÊ PRECISA SABER</span>
          <h2 id="faq-title">Perguntas Frequentes</h2>
        </div>
        <Accordion type="single" collapsible className="sales-accordion">
          {faqs.map((faq) => (
            <AccordionItem value={faq.question} key={faq.question}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <footer className="sales-footer">
        <span>Clube de Moldes © 2026</span>
        <Link to="/login">Área de Alunas</Link>
      </footer>
    </main>
  );
}
