import { Download, LockKeyhole, Heart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { categories, type Pattern } from '@/data/mockData';
import { downloadContent } from '@/data/demoLogic';
export function PatternCard({pattern}:{pattern:Pattern}) {
 const [favorite,setFavorite]=useState(false);
 function download() {if(!pattern.isUnlocked) {toast.info('Este molde ainda não está liberado.');return;} const blob=new Blob([downloadContent(pattern)],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`molde-${pattern.id}-demonstracao.txt`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast.success('Download iniciado!',{description:'Arquivo de demonstração, sem molde real.'});}
 return <article className="pattern-card"><div className="pattern-image"><img src={pattern.image} alt={pattern.title}/>{pattern.month==='2026-12'&&<span className="new-tag"><span/> Novo</span>}<button className={`favorite ${favorite?'selected':''}`} aria-label={`${favorite?'Remover dos':'Adicionar aos'} favoritos: ${pattern.title}`} onClick={()=>setFavorite(!favorite)}><Heart size={17} fill={favorite?'currentColor':'none'}/></button></div><div className="pattern-info"><span className="pattern-category">{categories.find(c=>c.id===pattern.category)?.name}</span><h3>{pattern.title}</h3><div className="pattern-meta"><span>Arquivo de exemplo</span><span>•</span><span>{pattern.level}</span></div><button className="download-button" onClick={download}>{pattern.isUnlocked?<Download size={16}/>:<LockKeyhole size={16}/>} {pattern.isUnlocked?'Baixar Molde':'Acesso bloqueado'}</button></div></article>;
}
