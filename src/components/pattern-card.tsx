import { Download, LockKeyhole, Heart } from 'lucide-react';
import { useState } from 'react';
import type { Pattern } from '@/data/mockData';
import { getCurrentMonthKey } from '@/lib/admin-date';
export function PatternCard({pattern}:{pattern:Pattern}) {
 const [favorite,setFavorite]=useState(false);
 return <article className="pattern-card"><div className="pattern-image">{pattern.image&&<img src={pattern.image} alt={pattern.title}/ >}{pattern.month===getCurrentMonthKey()&&<span className="new-tag"><span/> Novo</span>}<button className={`favorite ${favorite?'selected':''}`} aria-label={`${favorite?'Remover dos':'Adicionar aos'} favoritos: ${pattern.title}`} onClick={()=>setFavorite(!favorite)}><Heart size={17} fill={favorite?'currentColor':'none'}/></button></div><div className="pattern-info"><span className="pattern-category">{pattern.category}</span><h3>{pattern.title}</h3><div className="pattern-meta"><span>Molde em PDF</span><span>•</span><span>{pattern.level}</span></div>{pattern.pdfUrl&&pattern.isUnlocked?<a className="download-button" href={pattern.pdfUrl} target="_blank" rel="noreferrer"><Download size={16}/> Baixar Molde</a>:<button className="download-button" disabled><LockKeyhole size={16}/> PDF não disponível</button>}</div></article>;
}
