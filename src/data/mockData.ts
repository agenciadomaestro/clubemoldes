import atelie from '@/assets/atelie.asset.json';
import necessaire from '@/assets/necessaire.asset.json';
import mesa from '@/assets/mesa.asset.json';
import coelho from '@/assets/coelho.asset.json';
import natal from '@/assets/natal.asset.json';
import pascoa from '@/assets/pascoa.asset.json';
import decoracao from '@/assets/decoracao.asset.json';
export const brand = { name: 'Clube de Moldes', hero: atelie.url };
export const categories = [
 { id:'natal', name:'Natal', image:natal.url, count:12 },
 { id:'pascoa', name:'Páscoa', image:pascoa.url, count:8 },
 { id:'infantil', name:'Infantil', image:coelho.url, count:16 },
 { id:'mesa', name:'Festa Junina', image:mesa.url, count:10 },
 { id:'bolsas', name:'Safari', image:necessaire.url, count:14 },
 { id:'decoracao', name:'Comemoração', image:decoracao.url, count:11 },
];
export interface Pattern { id: string | number; title: string; category: string; image: string; month: string; isUnlocked: boolean; level: string; pdfUrl?: string }
export const patterns: Pattern[] = [
 {id:1,title:'Necessaire Floral',category:'bolsas',image:necessaire.url,month:'2026-12',isUnlocked:true,level:'Iniciante'},
 {id:2,title:'Jogo Americano Ondas',category:'mesa',image:mesa.url,month:'2026-12',isUnlocked:true,level:'Iniciante'},
 {id:3,title:'Coelhinha de Pano',category:'infantil',image:coelho.url,month:'2026-12',isUnlocked:true,level:'Intermediário'},
 {id:4,title:'Enfeites de Natal',category:'natal',image:natal.url,month:'2026-11',isUnlocked:true,level:'Iniciante'},
 {id:5,title:'Cestinha de Páscoa',category:'pascoa',image:pascoa.url,month:'2026-11',isUnlocked:true,level:'Iniciante'},
 {id:6,title:'Almofada Aconchego',category:'decoracao',image:decoracao.url,month:'2026-11',isUnlocked:true,level:'Intermediário'},
];
export interface Post { id:number; name:string; initials:string; time:string; caption:string; image:string; likes:number; comments:number; liked:boolean }
export const initialPosts: Post[] = [
 {id:1,name:'Ana Carolina',initials:'AC',time:'Há 2 horas',caption:'Minha primeira necessaire com o molde do mês! Apaixonada por cada detalhe. 🌷 Quem mais já costurou a sua?',image:necessaire.url,likes:24,comments:6,liked:false},
 {id:2,name:'Beatriz Oliveira',initials:'BO',time:'Há 4 horas',caption:'Uma mesa posta cheia de carinho para o almoço de domingo. Esse acabamento de ondas ganhou meu coração! ✨',image:mesa.url,likes:38,comments:8,liked:false},
 {id:3,name:'Luciana Santos',initials:'LS',time:'Ontem',caption:'A coelhinha está pronta para presentear minha netinha. Feita com muito amor e os moldes do nosso clube. 🐰',image:coelho.url,likes:42,comments:12,liked:false},
];
export const courses = [ {title:'Costura do zero',subtitle:'Seus primeiros pontos, com confiança',image:necessaire.url}, {title:'Mesa posta com afeto',subtitle:'Detalhes que transformam sua mesa',image:mesa.url}, {title:'Bonecas e bichinhos',subtitle:'Pequenas criações, grandes sorrisos',image:coelho.url} ];
export const faqs = [
 {question:'Como baixar os moldes no celular?',answer:'Toque em “Baixar Molde”. No Android, o arquivo fica na pasta Downloads. No iPhone, use a opção “Salvar em Arquivos” quando disponível. Nesta demonstração, o arquivo é apenas um exemplo em texto.'},
 {question:'Como baixar os moldes no computador?',answer:'Clique em “Baixar Molde” no card da peça desejada. O arquivo será salvo na pasta Downloads do seu computador. Nesta versão visual, os arquivos são exemplos, não moldes de costura reais.'},
 {question:'Como imprimir meus moldes no tamanho correto?',answer:'Quando os moldes reais estiverem disponíveis, selecione papel A4 e impressão em tamanho real (100%), sem ajustar à página. Confira o quadrado de teste antes de imprimir todas as páginas.'},
 {question:'Todos os moldes estão incluídos no meu acesso?',answer:'Sim! Todos os moldes disponíveis aqui na plataforma estão inclusos no seu acesso. E, se você procurar algo específico que ainda não esteja no catálogo, pode solicitar um molde que a nossa equipe produz para você.'},
 {question:'Quando novos moldes ficam disponíveis?',answer:'Toda semana lançamos pelo menos um molde novo para inspirar seus projetos! Além das novidades semanais, você também pode enviar sugestões e pedir novos moldes sempre que precisar.'},
];
