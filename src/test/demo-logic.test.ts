import { describe, it, expect } from 'vitest';
import { patterns, initialPosts } from '@/data/mockData';
import { filterPatterns, toggleLike, canPublish, downloadContent } from '@/data/demoLogic';
describe('Regras da demonstração',()=>{
 it('Este mês exibe somente os novos moldes de dezembro',()=>{expect(filterPatterns(patterns,{}).map(p=>p.id)).toEqual([1,2,3])});
 it('Últimos 2 meses inclui dezembro e novembro',()=>{expect(filterPatterns(patterns,{period:'two'})).toHaveLength(6)});
 it('Um mês escolhido filtra os moldes daquele mês',()=>{expect(filterPatterns(patterns,{month:'2026-11'}).map(p=>p.id)).toEqual([4,5,6])});
 it('Uma categoria exibe os moldes do setor mesmo de meses anteriores',()=>{expect(filterPatterns(patterns,{category:'natal'}).map(p=>p.id)).toEqual([4])});
 it('Curtir soma um e descurtir restaura o contador',()=>{const post=initialPosts[0]!;const liked=toggleLike(post);expect(liked.likes).toBe(25);expect(liked.liked).toBe(true);expect(toggleLike(liked).likes).toBe(24)});
 it('Publicação precisa de texto ou imagem',()=>{expect(canPublish('  ','')).toBe(false);expect(canPublish('Minha criação','')).toBe(true);expect(canPublish('','data:image/png;base64,abc')).toBe(true)});
 it('Download demonstra o item sem fingir um molde real',()=>{expect(downloadContent(patterns[0]!)).toContain('Necessaire Floral');expect(downloadContent(patterns[0]!)).toContain('Não contém um molde real')});
});
