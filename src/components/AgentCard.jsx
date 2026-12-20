import { ArrowRight } from 'lucide-react';

export default function AgentCard({ agent, selected, onClick }) {
  const isSel = selected && selected.id === agent.id;
  const cardCls = 'agent-card' + (isSel ? ' selected' : '');

  const hdStyle = { display:'flex', alignItems:'flex-start', gap:12, marginBottom:12 };
  const iconWrap = { width:48, height:48, borderRadius:'50%', background:agent.color, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #1E293B', flex:'none' };
  const nameStyle = { fontFamily:'"Outfit",system-ui,sans-serif', fontSize:18, fontWeight:700, color:'#1E293B', marginBottom:2 };
  const catStyle = { display:'inline-block', padding:'2px 8px', fontSize:11, fontWeight:600, borderRadius:9999, background:agent.color, color:'#1E293B', border:'2px solid #1E293B' };
  const descStyle = { fontSize:13, color:'#64748B', lineHeight:1.6, marginBottom:12 };
  const tagsWrap = { display:'flex', flexWrap:'wrap', gap:4 };
  const tagStyle = { padding:'2px 8px', fontSize:11, fontWeight:500, borderRadius:6, background:'#F1F5F9', color:'#475569', border:'1px solid #E2E8F0' };
  const arrowStyle = { marginTop:12, display:'flex', alignItems:'center', gap:4, fontSize:12, fontWeight:600, color:'#8B5CF6' };

  return (
    <div className={cardCls} onClick={onClick}>
      <div style={hdStyle}>
        <div style={iconWrap}>
          {agent.icon ? <span style={{fontSize:20}}>{agent.icon}</span> : <span style={{fontSize:20,fontWeight:700}}>{agent.name[0]}</span>}
        </div>
        <div>
          <div style={nameStyle}>{agent.name}</div>
          <span style={catStyle}>{agent.category}</span>
        </div>
      </div>
      <p style={descStyle}>{agent.desc}</p>
      <div style={tagsWrap}>
        {agent.tags.map(t => <span key={t} style={tagStyle}>{t}</span>)}
      </div>
      <div style={arrowStyle}>
        {isSel ? '收起详情' : '查看详情'}
        <ArrowRight size={14} strokeWidth={2.5} />
      </div>
    </div>
  );
}
