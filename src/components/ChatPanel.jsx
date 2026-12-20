import { useState, useRef, useEffect, useCallback } from 'react';
import { marked } from 'marked';
import { streamChat } from '../store/api';

marked.setOptions({ breaks: true, gfm: true });

const WAIT_TIPS = [
  { min: 0, text: '正在思考…' },
  { min: 3, text: '这个问题需要多想一想…' },
  { min: 8, text: '快好了，组织语言中…' },
  { min: 15, text: '还在努力思考，请再等等…' },
  { min: 25, text: '这个问题比较复杂，值得等待 ✨' },
];

function MessageBubble({ role, content, reasoning, isStreaming }) {
  const isUser = role === 'user';
  const html = !isUser && content ? marked.parse(content) : null;
  const [showReasoning, setShowReasoning] = useState(false);

  return (
    <div style={{ display:'flex', gap:10, padding:'12px 0', flexDirection: isUser ? 'row-reverse' : 'row' }}>
      <div style={{ width:32, height:32, borderRadius:'50%', flex:'none', background: isUser ? '#8B5CF6' : '#F1F5F9', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color: isUser ? '#fff' : '#64748B', border:'2px solid #1E293B' }}>
        {isUser ? 'U' : 'AI'}
      </div>
      <div style={{ maxWidth:'75%', minWidth:60 }}>
        {!isUser && reasoning && (
          <div style={{ marginBottom:6 }}>
            <div
              onClick={() => setShowReasoning(!showReasoning)}
              style={{ cursor:'pointer', fontSize:12, color:'#8B5CF6', fontWeight:600, display:'flex', alignItems:'center', gap:4, userSelect:'none' }}>
              <span style={{ display:'inline-block', transition:'transform 0.2s', transform: showReasoning ? 'rotate(90deg)' : 'rotate(0)' }}>▸</span>
              推理过程
            </div>
            {showReasoning && (
              <div style={{ marginTop:4, padding:'8px 12px', borderRadius:10, background:'#FEFCE8', border:'1px solid #FDE68A', fontSize:12, color:'#92400E', lineHeight:1.6, maxHeight:200, overflowY:'auto' }}>
                {reasoning}
              </div>
            )}
          </div>
        )}
        {content ? (
          <div style={{ padding:'10px 14px', borderRadius:14, background: isUser ? '#8B5CF6' : '#F1F5F9', color: isUser ? '#fff' : '#1E293B', fontSize:14, lineHeight:1.7, border:'2px solid #1E293B' }}>
            {isUser ? <p>{content}</p> : <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />}
          </div>
        ) : isStreaming ? (
          <div style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 0' }}>
            <div className="thinking-dots"><span /><span /><span /></div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function ChatPanel({ systemPrompt, settings, conversationKey }) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('chat-' + conversationKey);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [waitTip, setWaitTip] = useState('');
  const bottomRef = useRef(null);
  const abortRef = useRef(null);
  const waitStart = useRef(0);

  // 持久化到 sessionStorage
  useEffect(() => {
    sessionStorage.setItem('chat-' + conversationKey, JSON.stringify(messages));
  }, [messages, conversationKey]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // 等待提示：根据等待时长切换
  useEffect(() => {
    if (!streaming) { setWaitTip(''); return; }
    waitStart.current = Date.now();
    const tick = () => {
      const elapsed = (Date.now() - waitStart.current) / 1000;
      const tip = [...WAIT_TIPS].reverse().find(t => elapsed >= t.min);
      if (tip) setWaitTip(tip.text);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [streaming]);

  const send = useCallback(() => {
    const text = input.trim();
    if (!text || streaming) return;
    if (!settings.apiKey) { setError('请先在设置中配置 API Key'); return; }

    setError(null);
    const userMsg = { role: 'user', content: text, reasoning: '' };
    const newMessages = [...messages, userMsg];
    setMessages([...newMessages, { role: 'assistant', content: '', reasoning: '' }]);
    setInput('');
    setStreaming(true);

    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...newMessages.map(m => ({ role: m.role, content: m.content })),
    ];

    abortRef.current = streamChat({
      ...settings,
      messages: apiMessages,
      onDelta: (delta, isReasoning) => {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last.role !== 'assistant') return prev;
          const updated = { ...last };
          if (isReasoning) {
            updated.reasoning = (updated.reasoning || '') + delta;
          } else {
            updated.content = (updated.content || '') + delta;
          }
          return [...prev.slice(0, -1), updated];
        });
      },
      onDone: () => { setStreaming(false); abortRef.current = null; },
      onError: (err) => {
        setError(err.message || String(err));
        setStreaming(false);
        abortRef.current = null;
      },
    });
  }, [input, messages, streaming, settings, systemPrompt]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => { setMessages([]); setError(null); };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Toolbar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:8, padding:'4px 16px', borderBottom:'1px solid #F1F5F9' }}>
        {messages.length > 0 && (
          <button className="btn-icon" onClick={clearChat} style={{fontSize:12}}>清空对话</button>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflow:'auto', padding:'0 20px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign:'center', padding:60, color:'#94A3B8', fontSize:14 }}>
            开始对话吧
          </div>
        )}
        {messages.map((m, i) => (
          <MessageBubble
            key={i}
            role={m.role}
            content={m.content}
            reasoning={m.reasoning}
            isStreaming={streaming && i === messages.length - 1 && m.role === 'assistant'}
          />
        ))}
        {/* 等待提示 */}
        {streaming && waitTip && (
          <div style={{ padding:'8px 0', color:'#94A3B8', fontSize:12, display:'flex', alignItems:'center', gap:6 }}>
            <div className="thinking-dots"><span /><span /><span /></div>
            {waitTip}
          </div>
        )}
        {error && (
          <div style={{ padding:12, margin:16, background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, color:'#b91c1c', fontSize:13 }}>
            {error}
            <button onClick={() => setError(null)} style={{ marginLeft:12, fontSize:12, fontWeight:600, color:'#b91c1c', background:'none', border:'none', cursor:'pointer', textDecoration:'underline' }}>关闭</button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display:'flex', gap:8, padding:'12px 16px', background:'#fff', borderTop:'2px solid #E2E8F0' }}>
        <textarea
          className="chat-input"
          rows={2}
          placeholder="输入消息…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        {streaming ? (
          <button className="btn-danger" onClick={() => { abortRef.current?.(); setStreaming(false); }}>停止</button>
        ) : (
          <button className="btn-primary" onClick={send}>发送</button>
        )}
      </div>
    </div>
  );
}
