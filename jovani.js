(() => {
  const toggle = document.querySelector('#jovani-toggle');
  const panel = document.querySelector('#jovani-panel');
  const close = document.querySelector('#jovani-close');
  const messages = document.querySelector('#jovani-messages');
  const form = document.querySelector('#jovani-form');
  const input = document.querySelector('#jovani-input');
  const suggestions = document.querySelector('.jovani-suggestions');

  const knowledge = [
    {
      keywords: ['hello', 'hi', 'hey', 'jovani', 'who are you'],
      answer: "Hi! I'm Jovani, Rechcel's childhood dog. I can help with Rechcel's work, services, projects, schedule, and contact details.",
    },
    {
      keywords: ['name', 'who is rechcel', 'about', 'background', 'bio'],
      answer: "Rechcel Toledo, also known as phcodesage, is an AI and software developer based in Davao City, Philippines. He builds AI agents, web and mobile products, real-time systems, and backend services.",
    },
    {
      keywords: ['service', 'services', 'build', 'help', 'project'],
      answer: "Rechcel builds custom AI agents, RAG pipelines, workflow automation, Voice AI, SaaS MVPs, React/Next.js web apps, Flutter mobile apps, Rust/Python backends, and real-time WebRTC/WebSocket systems.",
    },
    {
      keywords: ['stack', 'technology', 'tech', 'language', 'framework'],
      answer: "His stack includes Python, Rust, TypeScript, React, Next.js, Flutter, Flask/FastAPI, OpenAI/Claude integrations, MCP servers, WebRTC, WebSockets, Cloudflare, and deployment automation.",
    },
    {
      keywords: ['experience', 'work history', 'career', 'jobs'],
      answer: "Rechcel worked as a backend Python developer at Rooche Digital, a frontend developer at Purple Roof, and has been a software developer at Onlinejobs.ph since 2023.",
    },
    {
      keywords: ['project', 'projects', 'portfolio', 'works', 'case study'],
      answer: "Selected work includes Clara Health, Tawaflick, Sage Cinema, Bugnaw, Unban Discord, Exceed Learning Center, and Unbreakable You. The portfolio also lists Jinjalume and other open-source experiments.",
    },
    {
      keywords: ['schedule', 'availability', 'available', 'calendar', 'booking', 'meeting', 'time'],
      answer: "Rechcel usually replies within 24 hours (GMT+8). Project meetings and availability are confirmed directly by chat, because this static GitHub Pages chatbot does not have live calendar access. Send your preferred date/time and timezone.",
    },
    {
      keywords: ['contact', 'email', 'whatsapp', 'telegram', 'call', 'message'],
      answer: "You can email rechceltoledo@gmail.com, message on WhatsApp at +63 970 322 4930, or use Telegram at @phcodesage-portfolio. Rechcel usually replies within 24 hours (GMT+8).",
    },
    {
      keywords: ['rate', 'rates', 'price', 'pricing', 'cost', 'quote'],
      answer: "Rechcel has fixed-price packages: a quick fix from $49, a speed and mobile tune-up from $149, an AI chatbot add-on from $299, and a website redesign from $599. Bigger apps and AI builds are quoted per project. Send your website link and what you need for a free fixed quote within 24 hours.",
    },
    {
      keywords: ['location', 'where', 'davao', 'philippines'],
      answer: "Rechcel is based in Davao City, Philippines, and works with clients locally and worldwide.",
    },
    {
      keywords: ['rag', 'retrieval', 'knowledge', 'ai'],
      answer: "Rechcel builds Retrieval-Augmented Generation systems, custom AI agents, MCP servers, and LLM workflow automation using OpenAI, Claude, Python, and Rust backends.",
    },
  ];

  const normalize = value => value.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

  function answerFor(query) {
    const normalized = normalize(query);
    if (!normalized) return "Ask me about Rechcel's services, projects, experience, schedule, or contact details.";
    let best = null;
    let bestScore = 0;
    knowledge.forEach(chunk => {
      const score = chunk.keywords.reduce((total, keyword) => {
        const key = normalize(keyword);
        return total + (normalized.includes(key) ? key.split(' ').length : 0);
      }, 0);
      if (score > bestScore) {
        best = chunk;
        bestScore = score;
      }
    });
    if (best) return best.answer;
    return "I can help with Rechcel's services, projects, experience, stack, schedule, and contact details. For a precise quote or booking, send a short project brief to rechceltoledo@gmail.com.";
  }

  function addMessage(text, role) {
    if (!messages) return;
    const message = document.createElement('div');
    message.className = `jovani-message ${role}`;
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
  }

  function send(text) {
    const query = text.trim();
    if (!query) return;
    addMessage(query, 'user');
    addMessage(answerFor(query), 'bot');
  }

  function setOpen(open) {
    if (!panel || !toggle) return;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      input?.focus();
      messages?.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
    } else {
      toggle.focus();
    }
  }

  toggle?.addEventListener('click', () => setOpen(panel?.hidden ?? true));
  close?.addEventListener('click', () => setOpen(false));
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!input) return;
    send(input.value);
    input.value = '';
  });
  suggestions?.addEventListener('click', event => {
    const button = event.target.closest('[data-jovani-prompt]');
    if (!button) return;
    send(button.dataset.jovaniPrompt);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel && !panel.hidden) setOpen(false);
  });
})();
