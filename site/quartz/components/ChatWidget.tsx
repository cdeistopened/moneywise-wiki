import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

interface Options {
  wiki: string
  apiUrl: string
}

export default ((opts: Options) => {
  const ChatWidget: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
    const wiki = opts.wiki || "scott_adams"
    const apiUrl = opts.apiUrl || "http://localhost:8081"

    // Inline the chat widget script
    const widgetScript = `
(function() {
  const WIKI = "${wiki}";
  const API_URL = "${apiUrl}";

  const THINKING_PHRASES = [
    "Consulting the archives...",
    "Searching transcripts...",
    "Cross-referencing sources...",
    "Pondering the question...",
    "Evaluating the evidence...",
    "Synthesizing insights...",
  ];

  const styles = \`
    #wiki-chat-widget {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #wiki-chat-toggle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--secondary, #2563eb);
      color: white;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s;
    }
    #wiki-chat-toggle:hover { transform: scale(1.05); }
    #wiki-chat-toggle svg { width: 26px; height: 26px; }
    #wiki-chat-panel {
      display: none;
      position: absolute;
      bottom: 65px;
      right: 0;
      width: 360px;
      max-height: 480px;
      background: var(--light, white);
      border-radius: 12px;
      box-shadow: 0 8px 30px rgba(0,0,0,0.15);
      overflow: hidden;
      flex-direction: column;
    }
    #wiki-chat-panel.open { display: flex; }
    #wiki-chat-header {
      background: var(--secondary, #2563eb);
      color: white;
      padding: 14px 16px;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    #wiki-chat-close {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      font-size: 20px;
    }
    #wiki-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      max-height: 280px;
      background: var(--lightgray, #f9fafb);
    }
    .wiki-chat-message {
      margin-bottom: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      max-width: 90%;
      line-height: 1.5;
      font-size: 13px;
    }
    .wiki-chat-message.user {
      background: var(--secondary, #2563eb);
      color: white;
      margin-left: auto;
    }
    .wiki-chat-message.bot {
      background: var(--light, white);
      border: 1px solid var(--gray, #e5e7eb);
      color: var(--dark, #333);
    }
    .wiki-chat-message.bot p { margin: 0 0 8px 0; }
    .wiki-chat-message.bot p:last-child { margin-bottom: 0; }
    .wiki-chat-thinking { color: var(--gray, #6b7280); font-style: italic; }
    #wiki-chat-input-area {
      padding: 12px;
      border-top: 1px solid var(--gray, #e5e7eb);
      background: var(--light, white);
    }
    #wiki-chat-email-gate { text-align: center; padding: 16px; }
    #wiki-chat-email-gate input {
      width: 100%;
      padding: 10px;
      border: 1px solid var(--gray, #d1d5db);
      border-radius: 6px;
      margin-bottom: 10px;
      font-size: 14px;
    }
    #wiki-chat-email-gate button, #wiki-chat-send {
      padding: 10px 16px;
      background: var(--secondary, #2563eb);
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
    }
    #wiki-chat-email-gate button:disabled, #wiki-chat-send:disabled {
      background: var(--gray, #9ca3af);
      cursor: not-allowed;
    }
    #wiki-chat-form { display: flex; gap: 8px; }
    #wiki-chat-input {
      flex: 1;
      padding: 10px;
      border: 1px solid var(--gray, #d1d5db);
      border-radius: 6px;
      font-size: 14px;
    }
  \`;

  function createWidget() {
    const widget = document.createElement('div');
    widget.id = 'wiki-chat-widget';
    widget.innerHTML = \`
      <style>\${styles}</style>
      <button id="wiki-chat-toggle" aria-label="Open chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>
      <div id="wiki-chat-panel">
        <div id="wiki-chat-header">
          <span>Ask the Archive</span>
          <button id="wiki-chat-close">&times;</button>
        </div>
        <div id="wiki-chat-messages"></div>
        <div id="wiki-chat-input-area">
          <div id="wiki-chat-email-gate">
            <p style="margin-bottom:12px;color:var(--dark,#374151);">Enter your email to start chatting</p>
            <input type="email" id="wiki-chat-email" placeholder="you@example.com" />
            <button id="wiki-chat-email-submit" style="width:100%;" disabled>Continue</button>
          </div>
          <form id="wiki-chat-form" style="display:none;">
            <input type="text" id="wiki-chat-input" placeholder="Ask a question..." />
            <button type="submit" id="wiki-chat-send">Send</button>
          </form>
        </div>
      </div>
    \`;
    document.body.appendChild(widget);
    initWidget();
  }

  function initWidget() {
    const toggle = document.getElementById('wiki-chat-toggle');
    const panel = document.getElementById('wiki-chat-panel');
    const closeBtn = document.getElementById('wiki-chat-close');
    const emailGate = document.getElementById('wiki-chat-email-gate');
    const emailInput = document.getElementById('wiki-chat-email');
    const emailSubmit = document.getElementById('wiki-chat-email-submit');
    const chatForm = document.getElementById('wiki-chat-form');
    const chatInput = document.getElementById('wiki-chat-input');
    const messages = document.getElementById('wiki-chat-messages');

    let userEmail = localStorage.getItem('wiki_chat_email');
    let isLoading = false;

    if (userEmail) {
      emailGate.style.display = 'none';
      chatForm.style.display = 'flex';
    }

    toggle.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) {
        (userEmail ? chatInput : emailInput).focus();
      }
    });

    closeBtn.addEventListener('click', () => panel.classList.remove('open'));

    emailInput.addEventListener('input', () => {
      emailSubmit.disabled = !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(emailInput.value);
    });

    emailSubmit.addEventListener('click', async () => {
      userEmail = emailInput.value.toLowerCase();
      localStorage.setItem('wiki_chat_email', userEmail);
      try {
        await fetch(API_URL + '/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail }),
        });
      } catch (e) {}
      emailGate.style.display = 'none';
      chatForm.style.display = 'flex';
      chatInput.focus();
      addMessage('bot', "Hi! Ask me anything about the archive.");
    });

    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = chatInput.value.trim();
      if (!query || isLoading) return;
      addMessage('user', query);
      chatInput.value = '';
      isLoading = true;
      let phraseIdx = 0;
      const thinkingMsg = addMessage('bot', THINKING_PHRASES[0], 'wiki-chat-thinking');
      const interval = setInterval(() => {
        phraseIdx = (phraseIdx + 1) % THINKING_PHRASES.length;
        thinkingMsg.textContent = THINKING_PHRASES[phraseIdx];
      }, 2000);
      try {
        const res = await fetch(API_URL + '/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-User-Email': userEmail },
          body: JSON.stringify({ wiki: WIKI, query, limit: 8 }),
        });
        const data = await res.json();
        thinkingMsg.remove();
        if (res.ok) {
          let html = formatMd(data.answer);
          if (data.sources?.length) {
            html += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--gray,#e5e7eb);font-size:11px;color:var(--gray,#6b7280);"><strong>Sources:</strong> ' +
              data.sources.slice(0,3).map(s => s.title).join(', ') + '</div>';
          }
          addMessage('bot', html, null, true);
        } else {
          addMessage('bot', 'Error: ' + (data.detail || 'Request failed'));
        }
      } catch (err) {
        thinkingMsg.remove();
        addMessage('bot', 'Error: ' + err.message);
      } finally {
        clearInterval(interval);
        isLoading = false;
      }
    });

    function addMessage(type, content, extraClass, isHtml) {
      const msg = document.createElement('div');
      msg.className = 'wiki-chat-message ' + type + (extraClass ? ' ' + extraClass : '');
      if (isHtml) msg.innerHTML = content;
      else msg.textContent = content;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
      return msg;
    }

    function formatMd(text) {
      return text
        .replace(/\\*\\*(.+?)\\*\\*/g, '<strong>$1</strong>')
        .replace(/\\*(.+?)\\*/g, '<em>$1</em>')
        .replace(/\\n\\n/g, '</p><p>')
        .replace(/\\n/g, '<br>')
        .replace(/^/, '<p>').replace(/$/, '</p>');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
`

    return (
      <script dangerouslySetInnerHTML={{ __html: widgetScript }} />
    )
  }

  return ChatWidget
}) satisfies QuartzComponentConstructor
