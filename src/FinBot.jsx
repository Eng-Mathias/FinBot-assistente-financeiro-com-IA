import { useState, useRef, useEffect } from "react";
import "./FinBot.css";

const FAQS = [
  {
    q: "O que é CDI e como afeta meus investimentos?",
    tag: "inv",
    tl: "Investimento",
    a: "O CDI (Certificado de Depósito Interbancário) é a taxa usada em empréstimos entre bancos, servindo de referência para investimentos de renda fixa. Quando um CDB rende '100% do CDI', você ganha exatamente essa taxa no período. Atualmente o CDI acompanha de perto a Selic, taxa básica de juros definida pelo Banco Central.",
  },
  {
    q: "Qual a diferença entre CDB, LCI e LCA?",
    tag: "inv",
    tl: "Investimento",
    a: "CDB: empréstimo ao banco com incidência de IR sobre o rendimento. LCI e LCA: também são empréstimos ao banco, porém isentos de IR para pessoa física. CDBs costumam pagar taxas maiores para compensar a tributação. Todos têm cobertura do FGC até R$ 250 mil por CPF por instituição.",
  },
  {
    q: "Como funciona o Pix?",
    tag: "basic",
    tl: "Básico",
    a: "O Pix é o sistema de pagamento instantâneo do Banco Central, disponível 24h por dia, 7 dias por semana. As transferências e pagamentos são feitos usando uma chave Pix (CPF, e-mail, celular ou chave aleatória) e caem na conta em segundos. Para pessoas físicas, geralmente é gratuito.",
  },
  {
    q: "O que é o FGC e o que ele protege?",
    tag: "basic",
    tl: "Básico",
    a: "O Fundo Garantidor de Créditos (FGC) protege correntistas e investidores em caso de falência de instituições financeiras. Garante até R$ 250 mil por CPF por instituição, com limite global de R$ 1 milhão a cada 4 anos. Cobre conta corrente, poupança, CDB, LCI, LCA e outros.",
  },
  {
    q: "Vale mais a pena poupança ou CDB?",
    tag: "inv",
    tl: "Investimento",
    a: "Na maioria dos casos, o CDB é mais rentável. A poupança rende 70% da Selic quando esta está acima de 8,5% ao ano. Um CDB que pague 100% do CDI já supera a poupança mesmo considerando o IR. Para valores pequenos ou curto prazo, um CDB de liquidez diária é a melhor alternativa à poupança.",
  },
  {
    q: "O que é score de crédito e como melhorá-lo?",
    tag: "cred",
    tl: "Crédito",
    a: "O score é uma pontuação de 0 a 1000 que indica sua probabilidade de pagar dívidas. Calculado por birôs como Serasa com base no seu histórico financeiro. Para melhorá-lo: pague contas em dia, quite dívidas em atraso, mantenha cadastro atualizado, use crédito com moderação e evite solicitar vários créditos em pouco tempo.",
  },
  {
    q: "Como funciona SAC vs Tabela Price?",
    tag: "cred",
    tl: "Crédito",
    a: "SAC (Sistema de Amortização Constante): parcelas começam maiores e diminuem ao longo do tempo, pois você amortiza o mesmo valor todo mês — você paga menos juros no total. Tabela Price: parcelas fixas durante todo o prazo. No início paga-se mais juros e menos do principal. SAC é mais vantajoso no longo prazo; Price facilita o planejamento.",
  },
];

const SUGGESTIONS = [
  "O que é CDI?",
  "Simular empréstimo",
  "CDB vs LCI",
  "Como funciona o Pix?",
  "O que é FGC?",
];

const TAG_CLASS = {
  inv: "tag-inv",
  cred: "tag-cred",
  basic: "tag-basic",
};

function fmt(n) {
  return (
    "R$ " +
    n
      .toFixed(2)
      .replace(".", ",")
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

function nowTime() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ChatTab({ convHistory, setConvHistory }) {
  const [messages, setMessages] = useState([
    {
      id: 0,
      who: "bot",
      text: "Olá! Sou o <strong>FinBot</strong> ✨<br/>Seu assistente financeiro inteligente. Posso te ajudar com dúvidas sobre produtos bancários, crédito, investimentos e muito mais.<br/><br/>Como posso te ajudar hoje?",
      time: nowTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showChips, setShowChips] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const addMsg = (text, who) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), who, text, time: nowTime() },
    ]);
  };

  const saveHistory = (q) => {
    const t = new Date().toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    try {
      const prev = JSON.parse(localStorage.getItem("fb_hist") || "[]");
      prev.push({ q, time: t });
      localStorage.setItem("fb_hist", JSON.stringify(prev));
    } catch (_) {}
  };

  const send = async (text) => {
    if (!text.trim() || loading) return;
    setInput("");
    setShowChips(false);
    addMsg(text, "user");
    saveHistory(text);
    setLoading(true);

    const newHistory = [...convHistory, { role: "user", content: text }];
    setConvHistory(newHistory);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system:
            "Você é o FinBot, assistente financeiro inteligente de um banco digital brasileiro. Responda APENAS perguntas sobre finanças pessoais, produtos bancários, investimentos, crédito e economia. Seja claro, objetivo e use linguagem simples. Use R$ para valores em reais. Máximo 3 parágrafos curtos. Nunca recomende produtos de concorrentes.",
          messages: newHistory,
        }),
      });
      const data = await res.json();
      const reply = data.content.map((c) => c.text || "").join("");
      setConvHistory([...newHistory, { role: "assistant", content: reply }]);
      addMsg(reply.replace(/\n/g, "<br/>"), "bot");
    } catch (_) {
      addMsg("Ocorreu um erro ao processar sua solicitação. Tente novamente.", "bot");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.who}`}>
            {m.who === "bot" && <div className="avatar">🤖</div>}
            <div>
              <div
                className="bubble"
                dangerouslySetInnerHTML={{ __html: m.text }}
              />
              <div className="msg-time">{m.time}</div>
            </div>
            {m.who === "user" && <div className="avatar">👤</div>}
          </div>
        ))}

        {loading && (
          <div className="typing-bubble">
            <div className="avatar">🤖</div>
            <div className="dots">
              <div className="dot" />
              <div className="dot" />
              <div className="dot" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showChips && (
        <div className="chips-wrap">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-area">
        <input
          className="chat-input"
          type="text"
          placeholder="Pergunte sobre finanças..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          disabled={loading}
        />
        <button
          className="send-btn"
          onClick={() => send(input)}
          disabled={loading}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
            <path d="M2 12L22 2 14 22 11 13z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function SimuladorTab() {
  const [loanP, setLoanP] = useState(10000);
  const [loanR, setLoanR] = useState(2);
  const [loanM, setLoanM] = useState(24);

  const [invIni, setInvIni] = useState(5000);
  const [invMen, setInvMen] = useState(500);
  const [invRat, setInvRat] = useState(1);
  const [invPer, setInvPer] = useState(12);

  const r = loanR / 100;
  const parcela = loanP * (r * Math.pow(1 + r, loanM)) / (Math.pow(1 + r, loanM) - 1);
  const total = parcela * loanM;
  const juros = total - loanP;

  const ir = invRat / 100;
  let montante = invIni;
  for (let i = 0; i < invPer; i++) montante = montante * (1 + ir) + invMen;
  const investido = invIni + invMen * invPer;
  const rendimento = montante - investido;

  return (
    <div className="sim-panel">
      <div className="sim-card">
        <h3><span>💰</span> Simulador de empréstimo</h3>
        <SliderField label="Valor do empréstimo" value={fmt(loanP)} min={1000} max={100000} step={1000} current={loanP} onChange={setLoanP} />
        <SliderField label="Taxa de juros ao mês" value={loanR.toFixed(1).replace(".", ",") + "%"} min={0.5} max={10} step={0.1} current={loanR} onChange={setLoanR} />
        <SliderField label="Prazo" value={loanM + " meses"} min={3} max={120} step={3} current={loanM} onChange={setLoanM} />
        <div className="res-grid">
          <ResCard label="Parcela mensal" value={fmt(parcela)} accent />
          <ResCard label="Total a pagar" value={fmt(total)} />
          <ResCard label="Juros totais" value={fmt(juros)} />
        </div>
      </div>

      <div className="sim-card">
        <h3><span>📈</span> Simulador de investimento</h3>
        <SliderField label="Aporte inicial" value={fmt(invIni)} min={500} max={50000} step={500} current={invIni} onChange={setInvIni} />
        <SliderField label="Aporte mensal" value={fmt(invMen)} min={0} max={5000} step={100} current={invMen} onChange={setInvMen} />
        <SliderField label="Rentabilidade / mês" value={invRat.toFixed(1).replace(".", ",") + "%"} min={0.3} max={3} step={0.1} current={invRat} onChange={setInvRat} />
        <SliderField label="Período" value={invPer + " meses"} min={6} max={120} step={6} current={invPer} onChange={setInvPer} />
        <div className="res-grid">
          <ResCard label="Montante final" value={fmt(montante)} accent />
          <ResCard label="Total investido" value={fmt(investido)} />
          <ResCard label="Rendimento" value={fmt(rendimento)} />
        </div>
      </div>
    </div>
  );
}

function SliderField({ label, value, min, max, step, current, onChange }) {
  return (
    <div className="field">
      <div className="field-header">
        <span className="field-label">{label}</span>
        <span className="field-val">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}

function ResCard({ label, value, accent }) {
  return (
    <div className="res-card">
      <div className="rl">{label}</div>
      <div className={`rv${accent ? " blue" : ""}`}>{value}</div>
    </div>
  );
}

function FAQTab() {
  const [openIdx, setOpenIdx] = useState(null);

  const toggle = (i) => setOpenIdx(openIdx === i ? null : i);

  return (
    <div className="faq-panel">
      <p className="faq-header">Perguntas frequentes — clique para expandir</p>
      {FAQS.map((f, i) => (
        <div key={i} className="faq-item" style={{ animationDelay: `${i * 0.05}s` }}>
          <div className={`faq-q${openIdx === i ? " open" : ""}`} onClick={() => toggle(i)}>
            <span>{f.q}</span>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <span className={`faq-tag ${TAG_CLASS[f.tag]}`}>{f.tl}</span>
              <span className="faq-arr">▼</span>
            </div>
          </div>
          {openIdx === i && <div className="faq-a open">{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

function HistoricoTab() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("fb_hist") || "[]"));
    } catch (_) {}
  }, []);

  const clear = () => {
    localStorage.setItem("fb_hist", "[]");
    setItems([]);
  };

  return (
    <div className="hist-panel">
      <div className="hist-toolbar">
        <span className="hist-title">Conversas recentes</span>
        <button className="clear-btn" onClick={clear}>Limpar tudo</button>
      </div>
      {items.length === 0 ? (
        <div className="hist-empty">
          <div className="hist-empty-icon">💬</div>
          Nenhuma conversa ainda.
          <br />
          Faça perguntas no chat para registrar o histórico.
        </div>
      ) : (
        items
          .slice()
          .reverse()
          .map((h, i) => (
            <div key={i} className="hist-item" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="hi-icon">💬</div>
              <div className="hi-body">
                <div className="hi-q">{h.q}</div>
                <div className="hi-time">{h.time}</div>
              </div>
              <div className="hi-arrow">›</div>
            </div>
          ))
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const TABS = [
  { id: "chat", icon: "💬", label: "Chat" },
  { id: "sim", icon: "📊", label: "Simulador" },
  { id: "faq", icon: "❓", label: "FAQ" },
  { id: "hist", icon: "🕐", label: "Histórico" },
];

export default function FinBot() {
  const [activeTab, setActiveTab] = useState("chat");
  const [convHistory, setConvHistory] = useState([]);

  const resetChat = () => {
    setConvHistory([]);
    setActiveTab("chat");
  };

  return (
    <div className="finbot-app">
      <header className="finbot-header">
        <div className="logo">💳</div>
        <div className="hinfo">
          <p>FinBot Assistente</p>
          <span>
            <div className="online-dot" />
            Online agora
          </span>
        </div>
        <div className="header-actions">
          <button className="hbtn" title="Novo chat" onClick={resetChat}>↺</button>
        </div>
      </header>

      <nav className="finbot-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="finbot-panels">
        {activeTab === "chat" && (
          <ChatTab convHistory={convHistory} setConvHistory={setConvHistory} />
        )}
        {activeTab === "sim" && <SimuladorTab />}
        {activeTab === "faq" && <FAQTab />}
        {activeTab === "hist" && <HistoricoTab />}
      </div>
    </div>
  );
}
