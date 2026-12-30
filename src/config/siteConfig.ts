import atelie from "@/assets/atelie.asset.json";
import decoracao from "@/assets/decoracao.asset.json";
import necessaire from "@/assets/necessaire.asset.json";

export const siteConfig = {
  checkoutUrl: "https://SEU-LINK-DE-CHECKOUT-HEROSPARK",
  whatsappUrl: "https://wa.me/5500000000000",
  images: {
    hero: atelie.url,
  },
};

export const patterns = [
  {
    name: "Necessaire Floral",
    category: "Bolsas & Necessaires",
    image: necessaire.url,
  },
  {
    name: "Coelhinha de Pano",
    category: "Infantil",
    image: "/images/Imagem do ChatGPT 28 de dez. de 2026, 15_44_22.webp",
  },
  {
    name: "Guirlanda Maternidade",
    category: "Decoração",
    image: decoracao.url,
  },
];
