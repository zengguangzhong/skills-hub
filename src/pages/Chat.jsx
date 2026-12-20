import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings, X, PanelLeft, Plus } from 'lucide-react';
import { AGENTS } from '../data/agents';
import { loadSettings, saveSettings } from '../store/settings';
import ChatPanel from '../components/ChatPanel';

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const agent = AGENTS.find(a => a.id === id);
  const [settings, setSettings] = useState(loadSettings);
  const [showSettings, setShowSettings] = useState(!settings.apiKey);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

  if (!agent) return <div style={{padding:40,textAlign:'center'}}>专家未找到</div>;

  const handleSaveSettings = () => {
    saveSettings(settings);
    setShowSettings(false);
  };

  return (
    <div style={{ height:'100vh', display:'flex', flexDirection:'column', background:'#FFFDF5' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 16px', background:'#fff', borderBottom:'2px solid #E2E8F0', minHeight:48 }}>
        <button className="btn-icon" onClick={() => navigate('/')}>
          <ArrowLeft size={16} strokeWidth={2.5} /> 广场
        </button>
        <button className="btn-icon" onClick={() => setSidebarOpen(!sidebarOpen)} title={sidebarOpen ? '收起侧栏' : '展开侧栏'}>
          <PanelLeft size={16} strokeWidth={2.5} />
        </button>
        <div style={{ width:32, height:32, borderRadius:'50%', background:agent.color, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #1E293B', flex:'none' }}>
          <span style={{fontSize:16,fontWeight:700,color:'#1E293B'}}>{agent.name[0]}</span>
        </div>
        <span style={{ fontSize:15, fontWeight:700, color:'#1E293B', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {agent.name}
        </span>
        <button className="btn-icon" onClick={() => setShowSettings(true)}>
          <Settings size={16} strokeWidth={2.5} /> 设置
        </button>
      </div>

      {/* Body */}
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        {/* Sidebar */}
        <div className={'sidebar' + (sidebarOpen ? '' : ' collapsed')}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 12px', borderBottom:'1px solid #E2E8F0' }}>
            <span style={{ fontSize:12, fontWeight:600, color:'#94A3B8', textTransform:'uppercase', letterSpacing:'0.05em' }}>专家角色</span>
            <button className="btn-icon" style={{padding:'2px 6px',fontSize:11}} onClick={() => navigate('/')}>
              <Plus size={14} strokeWidth={2} />
            </button>
          </div>
          <div className="sidebar-list">
            {AGENTS.map(a => (
              <div
                key={a.id}
                className={'sidebar-item bouncy' + (a.id === id ? ' active' : '')}
                onClick={() => navigate('/chat/' + a.id)}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:a.color, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid #1E293B', flex:'none', fontSize:13, fontWeight:700, color:'#1E293B' }}>
                  {a.name[0]}
                </div>
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div style={{ flex:1, overflow:'hidden' }}>
          <ChatPanel systemPrompt={agent.prompt} settings={settings} conversationKey={id} />
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSettings(false); }}>
          <div className="modal-content" style={{maxWidth:480}}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <h2 style={{ fontFamily:'system-ui,-apple-system,"Segoe UI",sans-serif', fontSize:22, fontWeight:700, color:'#1E293B' }}>API 设置</h2>
              <button className="btn-icon" onClick={() => setShowSettings(false)}><X size={18} strokeWidth={2.5} /></button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#64748B', marginBottom:4 }}>API Base URL</label>
                <input className="setting-input" value={settings.baseUrl} onChange={e => setSettings({...settings, baseUrl: e.target.value})} placeholder="/api" />
              </div>
              <div>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#64748B', marginBottom:4 }}>API Key</label>
                <input className="setting-input" type="password" value={settings.apiKey} onChange={e => setSettings({...settings, apiKey: e.target.value})} placeholder="sk-..." />
              </div>
              <div>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#64748B', marginBottom:4 }}>模型名称</label>
                <input className="setting-input" value={settings.model} onChange={e => setSettings({...settings, model: e.target.value})} placeholder="deepseek-v4-1-flash-economy-261017" />
              </div>
              <button className="btn-primary" onClick={handleSaveSettings}>保存设置</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
