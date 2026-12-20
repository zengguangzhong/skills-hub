import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Heart, Code, GraduationCap, Scale, Brain, Palette, BookOpen, Briefcase, Globe, ChefHat, Dumbbell, Plane, Music, ArrowRight, X, Copy, Check, Download, Lightbulb, Zap, Info } from 'lucide-react';
import { AGENTS, CATEGORIES } from '../data/agents';

const CAT_ICONS = { '全部': Sparkles, '生活': Heart, '编码': Code, '教育': GraduationCap, '法律': Scale, '哲学': Brain, '创意': Palette };
const ICON_MAP = { BookOpen, Code, Scale, Brain, Heart, Briefcase, Palette, Globe, ChefHat, Dumbbell, Plane, Music };

export default function Square() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('全部');
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const filtered = useMemo(() => AGENTS.filter(a => {
    const matchCat = category === '全部' || a.category === category;
    const q = search.toLowerCase().trim();
    const matchSearch = !q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q) || a.tags.some(t => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  }), [search, category]);

  const handleCopy = () => {
    navigator.clipboard.writeText(selected.prompt).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 24px' }}>
      {/* Hero */}
      <section style={{ position:'relative', textAlign:'center', padding:'80px 0 48px', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-60, right:'10%', width:180, height:180, borderRadius:'50%', background:'#FBBF24', border:'2px solid #1E293B', pointerEvents:'none', zIndex:0 }} />
        <div style={{ position:'absolute', bottom:-30, left:'5%', width:100, height:100, borderRadius:'50%', background:'#34D399', border:'2px solid #1E293B', pointerEvents:'none', zIndex:0 }} />
        <div style={{ position:'absolute', top:20, left:'15%', width:40, height:40, borderRadius:'50%', background:'#F472B6', border:'2px solid #1E293B', pointerEvents:'none', zIndex:0 }} />
        <h1 style={{ fontFamily:'system-ui,-apple-system,"Segoe UI",sans-serif', fontSize:'clamp(36px,6vw,64px)', fontWeight:800, lineHeight:1.15, marginBottom:16, position:'relative', zIndex:1 }}>
          找到你的<span style={{ display:'inline-block', background:'#FBBF24', padding:'2px 8px', borderRadius:8, border:'2px solid #1E293B' }}>专属专家</span><br />一键开启深度对话
        </h1>
        <p style={{ fontSize:'clamp(16px,2.5vw,20px)', color:'#64748B', maxWidth:560, margin:'0 auto 32px', position:'relative', zIndex:1, lineHeight:1.6 }}>
          挑选一张专家卡片，即刻进入专业对话。作文批改、代码审查、法律咨询、哲学思辨——你需要的角色，这里都有。
        </p>
        <div style={{ position:'relative', maxWidth:560, margin:'0 auto', zIndex:1 }}>
          <input className="search-input" type="text" placeholder="搜索专家角色…" value={search} onChange={e => setSearch(e.target.value)} />
          <Search size={20} strokeWidth={2.5} color="#94A3B8" style={{ position:'absolute', right:20, top:'50%', transform:'translateY(-50%)' }} />
        </div>
      </section>

      {/* Category bar */}
      <section style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', padding:'0 0 40px', position:'relative', zIndex:1 }}>
        {CATEGORIES.map(cat => {
          const Ico = CAT_ICONS[cat];
          const active = cat === category;
          return (
            <button key={cat} className={'tag-pill bouncy' + (active ? ' active' : '')} onClick={() => setCategory(cat)}>
              {Ico ? <Ico size={16} strokeWidth={2.5} /> : null}{cat}
            </button>
          );
        })}
      </section>

      {/* Grid */}
      <section style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:20, padding:'0 0 48px', position:'relative', zIndex:1 }}>
        {filtered.length === 0 ? (
          <div style={{ gridColumn:'1 / -1', textAlign:'center', padding:'60px 20px', color:'#64748B', fontSize:16 }}>
            <Search size={40} strokeWidth={2.5} color="#CBD5E1" style={{ marginBottom:12 }} />
            <p>没有找到匹配的专家，试试换个关键词？</p>
          </div>
        ) : filtered.map(agent => {
          const Ico = ICON_MAP[agent.icon];
          return (
            <div key={agent.id} className="agent-card bouncy">
              <div style={{ display:'flex', alignItems:'flex-start', gap:14, marginBottom:14 }}>
                <div style={{ width:48, height:48, borderRadius:'50%', background:agent.color, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #1E293B', flex:'none' }}>
                  {Ico ? <Ico size={22} strokeWidth={2.5} color="#1E293B" /> : <span style={{fontSize:20,fontWeight:700,color:'#1E293B'}}>{agent.name[0]}</span>}
                </div>
                <div style={{flex:1}}>
                  <div style={{ fontFamily:'system-ui,-apple-system,"Segoe UI",sans-serif', fontSize:18, fontWeight:700, color:'#1E293B', marginBottom:4 }}>{agent.name}</div>
                  <span style={{ display:'inline-block', padding:'2px 8px', fontSize:11, fontWeight:600, borderRadius:9999, background:agent.color, color:'#1E293B', border:'2px solid #1E293B' }}>{agent.category}</span>
                </div>
              </div>
              <p style={{ fontSize:13, color:'#64748B', lineHeight:1.6, marginBottom:12 }}>{agent.desc}</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginBottom:12 }}>
                {agent.tags.map(t => <span key={t} style={{ padding:'2px 8px', fontSize:11, fontWeight:500, borderRadius:6, background:'#F1F5F9', color:'#475569', border:'1px solid #E2E8F0' }}>{t}</span>)}
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button className="btn-primary" style={{flex:1,justifyContent:'center',fontSize:13,padding:'8px 16px'}} onClick={() => navigate('/chat/' + agent.id)}>
                  开始对话 <ArrowRight size={14} strokeWidth={2.5} />
                </button>
                <button className="btn-icon" onClick={e => { e.stopPropagation(); setSelected(agent); }} title="查看详情">
                  <Info size={16} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) { setSelected(null); setCopied(false); } }}>
          <div className="modal-content">
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:20 }}>
              <div style={{ width:48, height:48, borderRadius:'50%', background:selected.color, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #1E293B', flex:'none' }}>
                {(() => { const I = ICON_MAP[selected.icon]; return I ? <I size={22} strokeWidth={2.5} color="#1E293B" /> : <span style={{fontSize:20,fontWeight:700,color:'#1E293B'}}>{selected.name[0]}</span>; })()}
              </div>
              <div style={{flex:1}}>
                <h2 style={{ fontFamily:'system-ui,-apple-system,"Segoe UI",sans-serif', fontSize:26, fontWeight:700, color:'#1E293B', marginBottom:4 }}>{selected.name}</h2>
                <span style={{ display:'inline-block', padding:'2px 8px', fontSize:11, fontWeight:600, borderRadius:9999, background:selected.color, color:'#1E293B', border:'2px solid #1E293B' }}>{selected.category}</span>
              </div>
              <button className="btn-icon" onClick={() => { setSelected(null); setCopied(false); }}><X size={18} strokeWidth={2.5} /></button>
            </div>
            <p style={{ fontSize:14, color:'#475569', lineHeight:1.7, marginBottom:20 }}>{selected.desc}</p>
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:12, fontWeight:600, color:'#64748B', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>
                <Lightbulb size={14} strokeWidth={2.5} style={{ display:'inline', verticalAlign:'middle', marginRight:4 }} />System Prompt
              </div>
              <div className="prompt-box">{selected.prompt}</div>
            </div>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:20 }}>
              <button className={'btn-primary' + (copied ? ' copied' : '')} onClick={handleCopy}>
                {copied ? <Check size={18} strokeWidth={2.5} /> : <Copy size={18} strokeWidth={2.5} />}
                {copied ? '已复制！' : '复制 Prompt'}
              </button>
              <button className="btn-yellow" onClick={() => { window.downloadSkillFile?.(selected.prompt, selected.name + '.md'); }}>
                <Download size={18} strokeWidth={2.5} />下载 Skill 文件
              </button>
            </div>
            <div style={{ padding:16, background:'#F1F5F9', border:'2px solid #E2E8F0', borderRadius:14, fontSize:13, color:'#475569', lineHeight:1.7 }}>
              <strong style={{ color:'#1E293B' }}><Zap size={14} strokeWidth={2.5} style={{ display:'inline', verticalAlign:'middle', marginRight:4 }} />如何使用？</strong>
              <p style={{ marginTop:6 }}>复制 Prompt 粘贴到任意 AI 工具，或下载 Skill 文件加载到 Claude Code / CodeX。</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{ textAlign:'center', padding:'48px 0 40px', borderTop:'2px solid #E2E8F0' }}>
        <div style={{ display:'flex', justifyContent:'center', gap:12, marginBottom:20 }}>
          {['#F472B6','#8B5CF6','#FBBF24','#34D399'].map((c,i) => (
            <div key={i} style={{ width:16, height:16, borderRadius:'50%', background:c, border:'2px solid #1E293B' }} />
          ))}
        </div>
        <p style={{ fontSize:13, color:'#94A3B8', lineHeight:1.8 }}>
          Skills Hub — 技能广场<br />由 CodeX 生成
        </p>
      </footer>
    </div>
  );
}
