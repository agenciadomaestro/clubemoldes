import type { Pattern, Post } from './mockData';
import { getCurrentMonthKey, getRecentMonthKeys } from '@/lib/admin-date';
export function filterPatterns(items:Pattern[], {category='',period='current',month='',query=''}:{category?:string;period?:string;month?:string;query?:string}) {
 const recentMonths = getRecentMonthKeys();
 return items.filter(item => (!category || item.category===category) && (category || (month ? item.month===month : period==='two' ? recentMonths.includes(item.month) : item.month===getCurrentMonthKey())) && item.title.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')));
}
export function toggleLike(post:Post):Post { return {...post,liked:!post.liked,likes:post.likes+(post.liked?-1:1)}; }
export function canPublish(caption:string,image:string) { return Boolean(caption.trim() || image); }
export function downloadContent(item:Pattern) { return `CLUBE DE MOLDES — ARQUIVO DE DEMONSTRAÇÃO\n\n${item.title}\n\nEste arquivo simula o download. Não contém um molde real de costura.\nOs moldes completos serão disponibilizados na versão final.\n`; }
