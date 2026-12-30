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
      answer: "Rechcel Toledo is a freelance software developer and technical VA who goes by the code name phcodesage and is based in Davao City, Philippines. He builds and looks after websites, apps, AI agents and backend services, and does graphics and video editing too.",
    },
    {
      keywords: ['service', 'services', 'build', 'help', 'project'],
      answer: "Rechcel builds custom AI agents, RAG pipelines, workflow automation, Voice AI, SaaS MVPs, React/Next.js web apps, Flutter mobile apps, Rust/Python backends, real-time WebRTC/WebSocket systems, and browser games. As a technical VA he also handles website updates, tool setup, graphics and video editing.",
    },
    {
      keywords: ['stack', 'technology', 'tech', 'language', 'framework'],
      answer: "His stack includes Python, Rust, TypeScript, React, Next.js, Three.js, Flutter, Kotlin, Flask/FastAPI, OpenAI/Claude integrations, MCP servers, WebRTC, WebSockets, Cloudflare, and deployment automation.",
    },
    {
      keywords: ['experience', 'work history', 'career', 'jobs'],
      answer: "Rechcel worked as a backend Python developer at Rooche Digital, a frontend developer at Purple Roof, and has been a software developer at Onlinejobs.ph since 2023.",
    },
    {
      keywords: ['project', 'projects', 'portfolio', 'works', 'case study'],
      answer: "Selected work includes client sites like Unbreakable You and Exceed Learning Center, web apps like Clara Health, Quotewright and Hearsage, the game Plow Night, the Android app Kwentaro, and the Mac app Virex. In the Work section you can sort everything by type.",
    },
    {
      keywords: ['game', 'games', 'game developer', 'plow night'],
      answer: "Yes, Rechcel makes games too. Plow Night is a 3D snowplow game with 100 levels, built with Three.js. It's free to play in your browser, on phone or desktop. You'll find it in the Work section under Games.",
    },
    {
      keywords: ['virtual assistant', 'technical va', 'graphics', 'graphic design', 'video', 'video editing', 'editing', 'reels', 'podcast'],
      answer: "Yes, Rechcel works as a technical VA too: website updates, content uploads, tool setup, social media graphics, and video editing for podcasts, reels and short clips. Send what you need and you'll get a free quote.",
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
      answer: "It depends on the project, so Rechcel quotes each one. Send your website link and what you need, and you'll get a free quote within 24 hours (GMT+8).",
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
