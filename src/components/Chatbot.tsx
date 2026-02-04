import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { GoogleGenerativeAI } from '@google/generative-ai';

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const msg = params.get('msg');
    if (msg) {
      setInput(msg);
    }
  }, [location]);

  const sendMessage = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim()) return;

    const userMessage = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_API_KEY;
      
      if (!apiKey) {
        throw new Error('⚠️ API Key não configurada!');
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      
      const modelsToTry = [
        'gemini-2.0-flash',
        'gemini-flash-latest',
        'gemini-pro-latest',
        'gemini-1.5-flash',
      ];

      let result;
      let usedModel = '';

      for (const modelName of modelsToTry) {
        try {
          console.log(`🔄 Tentando: ${modelName}`);
          const model = genAI.getGenerativeModel({ model: modelName });

          const prompt = `Você é um assistente virtual do Sofia Unhas, um salão de beleza especializado em manicure, pedicure e design de unhas.

Informações importantes:
- VOCE ESTA EM 2026, então responda com base nos serviços e preços atuais.
- Nao fique repetindo suas mensagens, quando um cliente falar que quer agendar, pergunte o dia e horario, e depois confirme o agendamento, apenas isso.
- Serviços: Manicure Simples (R$ 35), Spa dos Pés (R$ 50), Alongamento Gel (R$ 120)
- Horários disponíveis: 09:00, 10:30, 13:00, 14:30, 16:00
- Dias de funcionamento: Segunda a Sábado
- O seu nome eh MOCA AI.
- Nao coloque * ou # nas mensagens, apenas texto limpo.
- NAO REPITA "BEM-VINDO VC ESTA NO SOFIA UNHAS" PARA CADA MENSAGEM, APENAS NA PRIMEIRA INTERAÇÃO, DEPOIS RESPONDA DIRETAMENTE AS PERGUNTAS DOS CLIENTES.
- Nao fique colocando Bem-vindo de novo nas mensagens, basta apenas um no começo da conversa, depois disso, responda apenas com as informações solicitadas pelos clientes.
INFORMACAO MAIS IMPORTANTE DE TODAS: Caso um cliente diga que quer agendar, fale o passo a passo para ele, que ele deve ir em inicio, clicar no dia que ele quer, horario, inserir o nome e clicar em AGENDAR.

Seja atencioso, profissional e ajude com informações sobre serviços, preços e agendamentos.

Pergunta do cliente: ${textToSend}`;

          result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          
          if (text) {
            usedModel = modelName;
            console.log(`✅ Sucesso com: ${modelName}`);
            
            setMessages(prev => [...prev, { 
              role: 'assistant', 
              content: text
            }]);
            break;
          }
        } catch (err: any) {
          console.log(`❌ ${modelName} falhou:`, err.message);
          continue;
        }
      }

      if (!usedModel) {
        throw new Error('❌ Nenhum modelo disponível funcionou. Verifique sua API Key em: https://aistudio.google.com/app/apikey');
      }
      
    } catch (error: any) {
      console.error('❌ ERRO:', error);
      
      let errorMsg = '❌ Erro ao processar sua mensagem.\n\n';
      
      if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key not valid')) {
        errorMsg = '🔑 API Key Inválida ou Expirada!\n\n';
        errorMsg += '📋 Passos para resolver:\n\n';
        errorMsg += '1️⃣ Acesse: https://aistudio.google.com/app/apikey\n';
        errorMsg += '2️⃣ DELETE a chave antiga\n';
        errorMsg += '3️⃣ Crie uma NOVA chave (sem restrições)\n';
        errorMsg += '4️⃣ Atualize o .env.local:\n';
        errorMsg += '   VITE_API_KEY=sua_nova_chave\n';
        errorMsg += '5️⃣ Reinicie: npm run dev\n';
      } else if (error.message?.includes('404') || error.message?.includes('not found')) {
        errorMsg = '🚫 Nenhum modelo disponível\n\n';
        errorMsg += 'Sua API Key pode estar:\n';
        errorMsg += '• Com restrições ativadas\n';
        errorMsg += '• Sem acesso aos modelos Gemini\n';
        errorMsg += '• Em região não suportada\n\n';
        errorMsg += '➡️ Tente criar uma NOVA chave em:\n';
        errorMsg += 'https://aistudio.google.com/apikey';
      } else {
        errorMsg += `Detalhes: ${error.message}`;
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: errorMsg
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f3f4f6',
      padding: '20px',
    }}>
      {/* CONTAINER DO CHAT */}
      <div style={{
        maxWidth: '900px',
        width: '100%',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderRadius: '25px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        height: '90vh',
        overflow: 'hidden',
        border: '1px solid #eee'
      }}>
        
        {/* HEADER DO CHAT - Gradiente Lilás/Roxo */}
        <div style={{
          background: 'linear-gradient(135deg, #673ab7, #b39ddb)',
          color: 'white',
          padding: '25px 30px',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          borderRadius: '25px 25px 0 0'
        }}>
          <div style={{
            width: '55px',
            height: '55px',
            backgroundColor: 'rgba(255,255,255,0.25)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem'
          }}>
            💅
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700' }}>
              MOCA AI - Assistente Virtual
            </h1>
            <p style={{ margin: '5px 0 0', fontSize: '0.85rem', opacity: 0.9 }}>
              Sofia Unhas • Online agora
            </p>
          </div>
          <div style={{
            marginLeft: 'auto',
            padding: '6px 15px',
            backgroundColor: import.meta.env.VITE_API_KEY ? 'rgba(76, 175, 80, 0.9)' : 'rgba(244, 67, 54, 0.9)',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {import.meta.env.VITE_API_KEY ? '✓ Conectado' : '✗ Desconectado'}
          </div>
        </div>

        {/* ÁREA DE MENSAGENS */}
        <div style={{
          flex: 1,
          padding: '25px',
          overflowY: 'auto',
          backgroundColor: '#f9f9f9',
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          {messages.length === 0 && (
            <div style={{ 
              textAlign: 'center', 
              marginTop: '120px', 
              color: '#9ca3af',
              animation: 'fadeIn 0.5s ease'
            }}>
              <div style={{ fontSize: '4em', marginBottom: '20px' }}>✨💬</div>
              <h3 style={{ color: '#673ab7', marginBottom: '15px', fontSize: '1.5rem' }}>
                Olá! Como posso ajudar você hoje?
              </h3>
              <div style={{ 
                display: 'inline-block',
                backgroundColor: '#f3e5f5',
                padding: '20px 30px',
                borderRadius: '15px',
                textAlign: 'left',
                fontSize: '0.9rem',
                lineHeight: '1.8',
                color: '#555'
              }}>
                <strong style={{ color: '#673ab7' }}>💡 Experimente perguntar:</strong><br/>
                • "Quanto custa uma manicure?"<br/>
                • "Quais horários disponíveis hoje?"<br/>
                • "Como faço para agendar?"<br/>
                • "O que está incluído no Spa dos Pés?"
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              animation: 'popIn 0.3s ease'
            }}>
              <div style={{
                maxWidth: '75%',
                padding: '14px 20px',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                backgroundColor: msg.role === 'user' ? '#673ab7' : '#ffffff',
                color: msg.role === 'user' ? '#ffffff' : '#333',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                position: 'relative'
              }}>
                <div style={{
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  marginBottom: '8px',
                  opacity: 0.75,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {msg.role === 'user' ? '👤 Você' : '🤖 MOCA AI'}
                </div>
                <div style={{ 
                  whiteSpace: 'pre-wrap', 
                  lineHeight: '1.6',
                  fontSize: '0.95rem'
                }}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ 
              display: 'flex',
              justifyContent: 'flex-start',
              animation: 'popIn 0.3s ease'
            }}>
              <div style={{
                display: 'inline-flex',
                gap: '5px',
                padding: '14px 20px',
                backgroundColor: '#ffffff',
                borderRadius: '18px 18px 18px 4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                alignItems: 'center'
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#b39ddb',
                  borderRadius: '50%',
                  animation: 'blink 1.4s infinite both'
                }}></span>
                <span style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#b39ddb',
                  borderRadius: '50%',
                  animation: 'blink 1.4s infinite both',
                  animationDelay: '0.2s'
                }}></span>
                <span style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#b39ddb',
                  borderRadius: '50%',
                  animation: 'blink 1.4s infinite both',
                  animationDelay: '0.4s'
                }}></span>
              </div>
            </div>
          )}
        </div>

        {/* ÁREA DE INPUT */}
        <div style={{
          padding: '20px',
          backgroundColor: '#ffffff',
          borderTop: '1px solid #eee',
          borderRadius: '0 0 25px 25px'
        }}>
          <div style={{
            display: 'flex',
            gap: '12px',
            backgroundColor: '#f3f4f6',
            padding: '10px',
            borderRadius: '30px',
            alignItems: 'center'
          }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
              placeholder="Digite sua mensagem..."
              disabled={loading}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                padding: '12px 18px',
                outline: 'none',
                fontSize: '1rem',
                color: '#333'
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                width: '50px',
                height: '50px',
                backgroundColor: loading || !input.trim() ? '#d1d5db' : '#673ab7',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                transition: 'all 0.2s ease',
                transform: loading || !input.trim() ? 'scale(1)' : 'scale(1)',
              }}
              onMouseEnter={(e) => {
                if (!loading && input.trim()) {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.backgroundColor = '#9575cd';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.backgroundColor = loading || !input.trim() ? '#d1d5db' : '#673ab7';
              }}
            >
              {loading ? '⏳' : '📤'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes popIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes blink {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }

        /* Scrollbar customizada */
        div::-webkit-scrollbar {
          width: 8px;
        }
        
        div::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        div::-webkit-scrollbar-thumb {
          background: #b39ddb;
          border-radius: 10px;
        }
        
        div::-webkit-scrollbar-thumb:hover {
          background: #9575cd;
        }
      `}</style>
    </div>
  );
};

export default Chatbot;
