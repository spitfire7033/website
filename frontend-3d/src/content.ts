export type Lang = "cs" | "en";

type Service = { title: string; desc: string; points: string[] };
type Step = { title: string; text: string };
type Cert = { title: string; text: string };
type Testimonial = {
  author: string;
  initials: string;
  role: string;
  date: string;
  projectDomain: string;
  projectUrl: string;
  palette: string[];
  paragraphs: string[];
  closing: string;
};

export type Copy = {
  nav: { services: string; projects: string; process: string; about: string; contact: string };
  hero: {
    status: string;
    eyebrow: string;
    sub: string;
    tags: string[];
    lead: string;
    cta1: string;
    cta2: string;
    scroll: string;
    metaLeft: string;
    metaRight: string;
  };
  pillars: { label: string; value: string }[];
  services: { kicker: string; title: [string, string]; items: Service[] };
  projects: {
    kicker: string;
    title: [string, string];
    clientsTitle: string;
    live: string;
    palette: string;
    kate: { tag: string; title: string; text: string; points: string[]; chips: string[] };
    jana: { tag: string; title: string; text: string; points: string[]; chips: string[] };
    open: { tag: string; title: string; text: string; cta: string };
    testimonialsTag: string;
    testimonialsTitle: string;
    verifiedLabel: string;
    testimonials: Testimonial[];
    otherTitle: string;
    others: { tag: string; title: string; text: string }[];
    visit: string;
  };
  process: { kicker: string; title: [string, string]; steps: Step[] };
  about: {
    kicker: string;
    title: [string, string];
    bio: string;
    certs: Cert[];
    brandTitle: string;
    brandText: string;
    logos: string[];
  };
  contact: {
    kicker: string;
    title: [string, string];
    lead: string;
    name: string;
    namePh: string;
    email: string;
    emailPh: string;
    message: string;
    messagePh: string;
    send: string;
    sending: string;
    ok: string;
    err: string;
    net: string;
    find: string;
  };
  footer: string;
  skip: string;
};

export const copy: Record<Lang, Copy> = {
  cs: {
    nav: { services: "Služby", projects: "Projekty", process: "Spolupráce", about: "O mně", contact: "Kontakt" },
    hero: {
      status: "Praha • Volné kapacity pro projekty i konzultace",
      eyebrow: "Nezávislý vývojář & IT/AI konzultant",
      sub: "Weby na míru • IT & AI konzultace • Kybernetická bezpečnost",
      tags: ["Weby na míru", "IT & AI konzultace", "Kybernetická bezpečnost"],
      lead: "Navrhuji a vyvíjím moderní, rychlé a bezpečné webové stránky pro podnikatele i firmy – a pomáhám jim s IT, praktickým využitím AI i digitální bezpečností.",
      cta1: "Nezávazná poptávka",
      cta2: "Ukázky práce",
      scroll: "Scrolluj",
      metaLeft: "SSPŠ · Kybernetická bezpečnost",
      metaRight: "ZŠ Vitae · Workshopy",
    },
    pillars: [
      { label: "01", value: "Moderní weby na míru" },
      { label: "02", value: "Praktické AI & automatizace" },
      { label: "03", value: "Důraz na kyberbezpečnost" },
      { label: "04", value: "Čeština & angličtina (B2)" },
    ],
    services: {
      kicker: "Služby",
      title: ["Co pro vás", "mohu vytvořit"],
      items: [
        {
          title: "Firemní a osobní weby",
          desc: "Reprezentativní weby pro firmy, živnostníky i osobní značky, které skvěle vypadají na mobilu i počítači a přivádějí nové zákazníky.",
          points: ["Design na míru pro mobil i počítač", "Rychlé načítání a dobrá dohledatelnost", "Přehledná prezentace vašich služeb"],
        },
        {
          title: "Webové aplikace & chytré funkce",
          desc: "Interaktivní weby a nástroje na míru – od poptávkových formulářů a rezervací až po automatizaci, která vám ušetří práci.",
          points: ["Formuláře, kalkulačky a interaktivní prvky", "Vícejazyčné weby (čeština, angličtina i další)", "Automatizace a napojení na vaše nástroje"],
        },
        {
          title: "IT & AI konzultace",
          desc: "Praktické technologické a AI poradenství – pomohu vám vybrat vhodné nástroje, smysluplně zapojit AI do každodenní práce a zjednodušit IT.",
          points: ["Výběr nástrojů, softwaru a technického řešení", "Praktické využití AI a automatizace procesů", "Srozumitelné poradenství bez zbytečného žargonu"],
        },
        {
          title: "Spuštění, zabezpečení & péče o web",
          desc: "Postarám se o vše od zprovoznění na vlastní doméně až po spolehlivé zabezpečení a průběžné úpravy obsahu.",
          points: ["Nastavení domény a spolehlivý provoz", "Důkladné zabezpečení a ochrana proti spamu", "Dlouhodobá správa a úpravy podle potřeby"],
        },
      ],
    },
    projects: {
      kicker: "Vybrané projekty",
      title: ["Klientské weby", "a realizace"],
      clientsTitle: "Klientské weby a realizace",
      live: "Dokončeno",
      palette: "Barevná paleta",
      kate: {
        tag: "Terapie • Zdraví • Wellbeing",
        title: "katerinafrydryskova.cz",
        text: "Web pro Mgr. Kateřinu Frydryškovou – terapeutku vztahu k jídlu, tělu a sobě. Klidný vizuální styl s teplou terakotovou paletou, přehlednou prezentací služeb, rychlým načítáním a bezproblémovým zobrazením na mobilu.",
        points: ["Klidná, důvěryhodná atmosféra", "Jasná cesta od úvodu ke kontaktu", "Rychlý, responzivní a SEO-ready"],
        chips: ["Klientský web", "Responzivní design", "SEO"],
      },
      jana: {
        tag: "Fotografie • Portfolio • Praha",
        title: "Jana Stachová – Fotografie",
        text: "Elegantní editorial portfolio pro pražskou fotografku s více než 25 lety praxe. Sazba v patkovém písmu Cormorant Garamond, velkorysý prostor pro fotografie a minimum rušivých prvků – aby mluvily snímky, ne web.",
        points: ["Portfolio v 8 kategoriích s editorial mřížkou", "Prolínající se úvod a celoobrazovkový prohlížeč", "Ceník, dárkové poukazy a kalendář Lesataj"],
        chips: ["Portfolio", "Editorial design", "Galerie", "Lightbox"],
      },
      open: {
        tag: "Volné kapacity",
        title: "Další místo v portfoliu je volné",
        text: "Momentálně přijímám nové projekty. Pošlete mi pár vět o tom, co potřebujete, a ozvu se s návrhem řešení.",
        cta: "Napsat mi",
      },
      testimonialsTag: "Reference klientů",
      testimonialsTitle: "Co říkají klienti",
      verifiedLabel: "Ověřená reference",
      testimonials: [
        {
          author: "Jana Stachová",
          initials: "JS",
          role: "Fotografka • Praha",
          date: "Prosinec 2026",
          projectDomain: "janastach.cz",
          projectUrl: "https://janastach.cz",
          palette: ["#F6F2EC", "#1E1D1B", "#9A846E", "#6E675F"],
          paragraphs: [
            "Spolupráce pro mne byla od začátku až do konce vynikající. Naprosto jasná komunikace, kdykoliv jsem si nebyla jistá technickými věcmi ohledně fungování webu, bylo mi vše jasně a stručně vysvětleno.",
            "Hodnotím jak velký cit pro grafiku a detail, tak rychlost zpracování. Byl to pro mne již třetí web za dobu mého fungování v profesi.",
          ],
          closing: "Tuto spolupráci hodnotím jako jednoznačně nejlepší! Mohu jen doporučit!",
        },
      ],
      otherTitle: "Workshopy a organizační projekty",
      others: [
        {
          tag: "Workshopy & Vzdělávání • ZŠ Vitae",
          title: "Lektor workshopů pro studenty na ZŠ Vitae",
          text: "Vedu praktické IT, AI a technologické workshopy pro žáky základní školy Vitae v Praze – srozumitelnou a interaktivní formou předávám zkušenosti s moderními technologiemi a digitální bezpečností.",
        },
        {
          tag: "Organizace & Logistika • Next Zone",
          title: "Spoluorganizace akce „Staň se politikem“",
          text: "Příprava a produkce soutěže zaměřené na kritické myšlení a komunikaci v prostoru Next Zone (za podpory UŠI) – zajištění prostor, logistiky, hladkého průběhu a návrh soutěžních disciplín.",
        },
      ],
      visit: "Navštívit web",
    },
    process: {
      kicker: "Postup",
      title: ["Jak probíhá", "spolupráce"],
      steps: [
        { title: "Konzultace & zadání", text: "Probereme vaše cíle, cílovou skupinu a představu o webu. Vše srozumitelně a bez závazků." },
        { title: "Návrh & struktura", text: "Připravím rozvržení obsahu, vizuální směr a jasný plán realizace." },
        { title: "Vývoj & ladění", text: "Web nakóduji s důrazem na rychlost, responzivitu a bezpečnost. Průběžně vidíte postup." },
        { title: "Spuštění & podpora", text: "Nasadím web na vaši doménu, nastavím měření i zabezpečení a postarám se o další chod." },
      ],
    },
    about: {
      kicker: "O mně",
      title: ["Vývojář,", "který hlídá záda"],
      bio: "Jsem nezávislý vývojář a IT & AI konzultant se zaměřením na moderní webové stránky, zakázkový software a kybernetickou bezpečnost. Studuji Kybernetickou bezpečnost na Smíchovské střední průmyslové škole (SSPŠ) a své zkušenosti předávám dál také na praktických workshopech pro studenty na ZŠ Vitae. Spolehlivost, srozumitelnost a bezpečnost pro mě nejsou jen doplněk, ale základ každého projektu.",
      certs: [
        { title: "Cambridge English (B2)", text: "Mezinárodní certifikát prokazující pokročilou angličtinu a plynulou komunikaci se zahraničními klienty." },
        { title: "Elements of AI", text: "Odborný certifikát zaměřený na principy umělé inteligence, strojového učení a jejich praktické využití." },
        { title: "Kybernetická bezpečnost (SSPŠ)", text: "Studium se zaměřením na bezpečný vývoj aplikací, síťovou bezpečnost a ochranu systémů." },
      ],
      brandTitle: "Vizuální identita & variace loga",
      brandText: "Minimalistické logo značky Alfons Walker odráží můj přístup k vývoji – jednoduchost, přesnost a funkčnost napříč světlým i tmavým režimem.",
      logos: ["Horizontální logo", "Vertikální logo", "Monogram"],
    },
    contact: {
      kicker: "Kontakt",
      title: ["Spojme", "se"],
      lead: "Potřebujete nový web, chcete vylepšit ten stávající, nebo se jen nezávazně poradit? Napište mi pár vět o vašem projektu a brzy se vám ozvu.",
      name: "Jméno",
      namePh: "Vaše jméno",
      email: "Email",
      emailPh: "Váš email",
      message: "Zpráva",
      messagePh: "S čím vám mohu pomoci?",
      send: "Odeslat zprávu",
      sending: "Odesílám…",
      ok: "Zpráva byla úspěšně odeslána! Brzy se vám ozvu.",
      err: "Něco se pokazilo. Zkuste to prosím znovu.",
      net: "Chyba sítě. Zkontrolujte připojení a zkuste to znovu.",
      find: "Najdete mě také na",
    },
    footer: "Alfons Walker",
    skip: "Přeskočit na hlavní obsah",
  },
  en: {
    nav: { services: "Services", projects: "Work", process: "Process", about: "About", contact: "Contact" },
    hero: {
      status: "Prague • Available for projects & consulting",
      eyebrow: "Independent Developer & IT/AI Consultant",
      sub: "Custom Websites • IT & AI Consulting • Cybersecurity",
      tags: ["Custom Websites", "IT & AI Consulting", "Cybersecurity"],
      lead: "I design and build modern, fast, and secure websites for businesses and professionals – and advise on practical IT, AI adoption, and digital security.",
      cta1: "Start a Project",
      cta2: "Selected Work",
      scroll: "Scroll",
      metaLeft: "SSPŠ · Cybersecurity",
      metaRight: "ZŠ Vitae · Workshops",
    },
    pillars: [
      { label: "01", value: "Custom Web Engineering" },
      { label: "02", value: "Practical AI & Automation" },
      { label: "03", value: "Security-First Approach" },
      { label: "04", value: "Czech & English Delivery" },
    ],
    services: {
      kicker: "Services",
      title: ["What I can", "build for you"],
      items: [
        {
          title: "Business & Personal Websites",
          desc: "Polished websites for businesses, freelancers, and personal brands that look great on phones and desktops and help win new clients.",
          points: ["Custom design for mobile and desktop", "Fast loading and search-friendly structure", "Clear presentation of your services"],
        },
        {
          title: "Web Apps & Custom Features",
          desc: "Interactive websites and custom tools – from inquiry forms and booking flows to automation that saves you time.",
          points: ["Custom forms, calculators, and interactive tools", "Multilingual websites (Czech, English & more)", "Automation and integration with your workflow"],
        },
        {
          title: "IT & AI Consulting",
          desc: "Practical technology and AI advisory – helping businesses and individuals choose the right tools, adopt AI in daily work, and simplify their IT setup.",
          points: ["Technology, software, and architecture guidance", "Practical AI adoption and workflow automation", "Clear, jargon-free technical consulting"],
        },
        {
          title: "Launch, Security & Ongoing Care",
          desc: "I handle everything from launching on your own domain to keeping your website secure and updated over time.",
          points: ["Domain setup and reliable hosting", "Strong security and spam protection", "Ongoing maintenance and content updates"],
        },
      ],
    },
    projects: {
      kicker: "Selected Work",
      title: ["Client websites", "& case studies"],
      clientsTitle: "Client Websites & Case Studies",
      live: "Live",
      palette: "Colour palette",
      kate: {
        tag: "Therapy • Health • Wellbeing",
        title: "katerinafrydryskova.cz",
        text: "Website for Mgr. Kateřina Frydryšková – a therapist specializing in the relationship with food, body, and self. A calm visual style with a warm terracotta palette, clear service presentation, fast loading, and flawless mobile behavior.",
        points: ["Calm, trustworthy atmosphere", "Clear path from intro to contact", "Fast, responsive and SEO-ready"],
        chips: ["Client Website", "Responsive Design", "SEO"],
      },
      jana: {
        tag: "Photography • Portfolio • Prague",
        title: "Jana Stachová – Photography",
        text: "An elegant editorial portfolio for a Prague photographer with over 25 years of experience. Set in Cormorant Garamond serif type, with generous room for photographs and as few distractions as possible – so the images speak, not the website.",
        points: ["8-category portfolio with an editorial grid", "Crossfading intro and full-screen lightbox", "Pricing, gift vouchers and the Lesataj calendar"],
        chips: ["Portfolio", "Editorial Design", "Gallery", "Lightbox"],
      },
      open: {
        tag: "Available",
        title: "The next spot in the portfolio is open",
        text: "I'm currently taking on new projects. Send me a few lines about what you need and I'll get back to you with a proposed approach.",
        cta: "Get in touch",
      },
      testimonialsTag: "Client Testimonials",
      testimonialsTitle: "What clients say",
      verifiedLabel: "Verified Client Review",
      testimonials: [
        {
          author: "Jana Stachová",
          initials: "JS",
          role: "Photographer • Prague",
          date: "December 2026",
          projectDomain: "janastach.cz",
          projectUrl: "https://janastach.cz",
          palette: ["#F6F2EC", "#1E1D1B", "#9A846E", "#6E675F"],
          paragraphs: [
            "Working together was outstanding from start to finish. Communication was completely clear, and whenever I was unsure about technical aspects of how the website works, everything was explained clearly and concisely.",
            "I really appreciate both the strong eye for design and detail and the speed of execution. This was already my third website over the course of my career.",
          ],
          closing: "I rate this collaboration as by far the best! I can only recommend it!",
        },
      ],
      otherTitle: "Workshops & Event Projects",
      others: [
        {
          tag: "Workshops & Education • ZŠ Vitae",
          title: "Student Workshop Instructor at ZŠ Vitae",
          text: "I lead hands-on IT, AI, and technology workshops for students at ZŠ Vitae in Prague – teaching practical digital skills and safe tech habits in an engaging, approachable way.",
        },
        {
          tag: "Event Production • Next Zone",
          title: "Co-organizer of 'Become a Politician'",
          text: "Preparation and production of a competition focused on critical thinking and communication at Next Zone (supported by UŠI) – managing venue logistics, event flow, and competition tasks.",
        },
      ],
      visit: "Visit site",
    },
    process: {
      kicker: "Process",
      title: ["How we work", "together"],
      steps: [
        { title: "Discovery & Consultation", text: "We discuss your goals, audience, and vision for the project — clearly and with no obligation." },
        { title: "Structure & Design", text: "I prepare the content layout, visual direction, and a clear implementation plan." },
        { title: "Build & Refinement", text: "I code a fast, responsive, and secure website while sharing progress with you along the way." },
        { title: "Launch & Support", text: "I deploy the site to your domain, configure security and SEO, and stay available for ongoing updates." },
      ],
    },
    about: {
      kicker: "About",
      title: ["The developer", "who watches your back"],
      bio: "I am an independent web developer and IT & AI consultant focused on modern websites, custom web applications, and cybersecurity. I study Cybersecurity at Smíchov Secondary Technical School (SSPŠ) and also lead hands-on technology workshops for students at ZŠ Vitae. Reliability, clarity, and security aren't an afterthought for me – they are the foundation of every project I build.",
      certs: [
        { title: "Cambridge English (B2)", text: "Internationally recognized certificate proving advanced English proficiency and fluent client communication." },
        { title: "Elements of AI", text: "Certified training focused on artificial intelligence fundamentals, machine learning, and practical applications." },
        { title: "Cybersecurity (SSPŠ)", text: "Specialized studies focused on secure application development, network security, and system defense." },
      ],
      brandTitle: "Visual Identity & Logo Variants",
      brandText: "The minimalist Alfons Walker brand mark reflects my engineering philosophy – clarity, precision, and functionality across both light and dark themes.",
      logos: ["Horizontal Logo", "Stacked Logo", "Monogram Mark"],
    },
    contact: {
      kicker: "Contact",
      title: ["Let's", "connect"],
      lead: "Need a new website, want to improve your current one, or just want to talk it through? Send me a few lines about your project and I'll get back to you soon.",
      name: "Name",
      namePh: "Your name",
      email: "Email",
      emailPh: "Your email",
      message: "Message",
      messagePh: "How can I help?",
      send: "Send message",
      sending: "Sending…",
      ok: "Message sent successfully! I'll get back to you soon.",
      err: "Something went wrong. Please try again.",
      net: "Network error. Check your connection and try again.",
      find: "Find me on",
    },
    footer: "Alfons Walker",
    skip: "Skip to main content",
  },
};
