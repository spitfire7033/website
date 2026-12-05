"""Structured bilingual content and project data for alfonswalker.com."""

PROJECTS = {
    "client": [
        {
            "slug": "frydryskova",
            "status": "live",
            "domain": "katerinafrydryskova.cz",
            "url": "https://katerinafrydryskova.cz",
            "image": "assets/img/katerina-frydryskova.jpg",
            "image_width": 1024,
            "image_height": 510,
            "preview_bg": "#F8F7F5",
            "icon": "fa-solid fa-leaf",
            "palette": ["#C17B5C", "#F6EFE9", "#8A5A44", "#3B3735"],
            "cs": {
                "status_label": "Dokončeno",
                "eyebrow": "Terapie • Zdraví • Wellbeing",
                "title": "Kateřina Frydryšková – Terapie",
                "description": (
                    "Web pro Mgr. Kateřinu Frydryškovou – terapeutku vztahu k jídlu, tělu a sobě. "
                    "Klidný vizuální styl s teplou terakotovou paletou, přehlednou prezentací služeb, "
                    "rychlým načítáním a bezproblémovým zobrazením na mobilu."
                ),
                "highlights": [
                    {"icon": "fa-solid fa-spa", "text": "Klidná, důvěryhodná atmosféra"},
                    {"icon": "fa-solid fa-route", "text": "Jasná cesta od úvodu ke kontaktu"},
                    {"icon": "fa-solid fa-gauge-high", "text": "Rychlý, responzivní a SEO-ready"},
                ],
                "palette_label": "Barevná paleta",
                "tags": ["Klientský web", "Responzivní design", "SEO"],
                "cta_label": "Chci podobný web",
                "visit_label": "Navštívit web",
            },
            "en": {
                "status_label": "Live",
                "eyebrow": "Therapy • Health • Wellbeing",
                "title": "Kateřina Frydryšková – Therapy",
                "description": (
                    "Website for Mgr. Kateřina Frydryšková – a therapist specializing in the relationship with food, "
                    "body, and self. A calm visual style with a warm terracotta palette, clear service presentation, "
                    "fast loading, and flawless mobile behavior."
                ),
                "highlights": [
                    {"icon": "fa-solid fa-spa", "text": "Calm, trustworthy atmosphere"},
                    {"icon": "fa-solid fa-route", "text": "Clear path from intro to contact"},
                    {"icon": "fa-solid fa-gauge-high", "text": "Fast, responsive and SEO-ready"},
                ],
                "palette_label": "Colour palette",
                "tags": ["Client Website", "Responsive Design", "SEO"],
                "cta_label": "Request a Similar Site",
                "visit_label": "Visit Website",
            },
        },
        {
            "slug": "stachova",
            "status": "live",
            "domain": "janastach.cz",
            "url": "https://janastach.cz",
            "image": "assets/img/jana-stachova.jpg",
            "image_width": 1024,
            "image_height": 576,
            "preview_bg": "#F6F3EC",
            "icon": "fa-solid fa-camera-retro",
            "palette": ["#F6F2EC", "#1E1D1B", "#9A846E", "#6E675F"],
            "cs": {
                "status_label": "Dokončeno",
                "eyebrow": "Fotografie • Portfolio • Praha",
                "title": "Jana Stachová – Fotografie",
                "description": (
                    "Elegantní editorial portfolio pro pražskou fotografku s více než 25 lety praxe. "
                    "Sazba v patkovém písmu Cormorant Garamond, velkorysý prostor pro fotografie a minimum "
                    "rušivých prvků – aby mluvily snímky, ne web."
                ),
                "highlights": [
                    {"icon": "fa-solid fa-images", "text": "Portfolio v 8 kategoriích s editorial mřížkou"},
                    {"icon": "fa-solid fa-expand", "text": "Prolínající se úvod a celoobrazovkový prohlížeč"},
                    {"icon": "fa-solid fa-gift", "text": "Ceník, dárkové poukazy a kalendář Lesataj"},
                ],
                "palette_label": "Barevná paleta",
                "tags": ["Portfolio", "Editorial design", "Galerie", "Lightbox"],
                "cta_label": "Chci podobný web",
                "visit_label": "Navštívit web",
            },
            "en": {
                "status_label": "Live",
                "eyebrow": "Photography • Portfolio • Prague",
                "title": "Jana Stachová – Photography",
                "description": (
                    "An elegant editorial portfolio for a Prague photographer with over 25 years of experience. "
                    "Set in Cormorant Garamond serif type, with generous room for photographs and as few "
                    "distractions as possible – so the images speak, not the website."
                ),
                "highlights": [
                    {"icon": "fa-solid fa-images", "text": "8-category portfolio with an editorial grid"},
                    {"icon": "fa-solid fa-expand", "text": "Crossfading intro and full-screen lightbox"},
                    {"icon": "fa-solid fa-gift", "text": "Pricing, gift vouchers and the Lesataj calendar"},
                ],
                "palette_label": "Colour palette",
                "tags": ["Portfolio", "Editorial Design", "Gallery", "Lightbox"],
                "cta_label": "Request a Similar Site",
                "visit_label": "Visit Website",
            },
        },
        {
            "slug": "next-client",
            "status": "next",
            "icon": "fa-solid fa-code",
            "cs": {
                "status_label": "Volné kapacity",
                "title": "Další místo v portfoliu je volné",
                "description": (
                    "Momentálně přijímám nové projekty. Pošlete mi pár vět o tom, co potřebujete, "
                    "a ozvu se s návrhem řešení."
                ),
                "cta_label": "Napsat mi",
            },
            "en": {
                "status_label": "Available",
                "title": "The next spot in the portfolio is open",
                "description": (
                    "I'm currently taking on new projects. Send me a few lines about what you need "
                    "and I'll get back to you with a proposed approach."
                ),
                "cta_label": "Get in touch",
            },
        },
    ],
    "other": [
        {
            "slug": "zs-vitae",
            "icon": "fa-solid fa-chalkboard-user",
            "image": None,
            "logo": "assets/img/zs-vitae-logo.svg",
            "cs": {
                "badge": "Workshopy & Vzdělávání • ZŠ Vitae",
                "title": "Lektor workshopů pro studenty na ZŠ Vitae",
                "description": (
                    "Vedu praktické IT, AI a technologické workshopy pro žáky základní školy Vitae v Praze – "
                    "srozumitelnou a interaktivní formou předávám zkušenosti s moderními technologiemi a digitální bezpečností."
                ),
                "links": [
                    {
                        "label": "Web školy (skolavitae.cz)",
                        "url": "https://www.skolavitae.cz",
                        "icon": "fa-solid fa-arrow-up-right-from-square",
                        "primary": False,
                    },
                ],
            },
            "en": {
                "badge": "Workshops & Education • ZŠ Vitae",
                "title": "Student Workshop Instructor at ZŠ Vitae",
                "description": (
                    "I lead hands-on IT, AI, and technology workshops for students at ZŠ Vitae in Prague – "
                    "teaching practical digital skills and safe tech habits in an engaging, approachable way."
                ),
                "links": [
                    {
                        "label": "School Website (skolavitae.cz)",
                        "url": "https://www.skolavitae.cz",
                        "icon": "fa-solid fa-arrow-up-right-from-square",
                        "primary": False,
                    },
                ],
            },
        },
        {
            "slug": "next-zone",
            "icon": "fa-solid fa-users-gear",
            "image": "assets/img/IMG_20260419_215743_241_web.jpg",
            "cs": {
                "badge": "Organizace & Logistika • Next Zone",
                "title": "Spoluorganizace akce „Staň se politikem“",
                "description": (
                    "Příprava a produkce soutěže zaměřené na kritické myšlení a komunikaci v prostoru Next Zone "
                    "(za podpory UŠI) – zajištění prostor, logistiky, hladkého průběhu a návrh soutěžních disciplín."
                ),
                "links": [],
            },
            "en": {
                "badge": "Event Production • Next Zone",
                "title": "Co-organizer of 'Become a Politician'",
                "description": (
                    "Preparation and production of a competition focused on critical thinking and communication at Next Zone "
                    "(supported by UŠI) – managing venue logistics, event flow, and competition tasks."
                ),
                "links": [],
            },
        },
    ],
}


TESTIMONIALS = [
    {
        "slug": "stachova",
        "author": "Jana Stachová",
        "initials": "JS",
        "date_iso": "2026-12-03",
        "project_domain": "janastach.cz",
        "project_url": "https://janastach.cz",
        "palette": ["#F6F2EC", "#1E1D1B", "#9A846E", "#6E675F"],
        "cs": {
            "role": "Fotografka • Praha",
            "date": "Prosinec 2026",
            "project_label": "Web janastach.cz",
            "paragraphs": [
                (
                    "Spolupráce pro mne byla od začátku až do konce vynikající. Naprosto jasná komunikace, "
                    "kdykoliv jsem si nebyla jistá technickými věcmi ohledně fungování webu, bylo mi vše "
                    "jasně a stručně vysvětleno."
                ),
                (
                    "Hodnotím jak velký cit pro grafiku a detail, tak rychlost zpracování. "
                    "Byl to pro mne již třetí web za dobu mého fungování v profesi."
                ),
            ],
            "closing": "Tuto spolupráci hodnotím jako jednoznačně nejlepší! Mohu jen doporučit!",
        },
        "en": {
            "role": "Photographer • Prague",
            "date": "December 2026",
            "project_label": "Website janastach.cz",
            "paragraphs": [
                (
                    "Working together was outstanding from start to finish. Communication was completely clear, "
                    "and whenever I was unsure about technical aspects of how the website works, everything was "
                    "explained clearly and concisely."
                ),
                (
                    "I really appreciate both the strong eye for design and detail and the speed of execution. "
                    "This was already my third website over the course of my career."
                ),
            ],
            "closing": "I rate this collaboration as by far the best! I can only recommend it!",
        },
    },
]


LOGO_VARIANTS = [
    {
        "file": "assets/img/brand/logo-horizontal.png",
        "width": 1645,
        "height": 612,
        "cs_label": "Horizontální logo",
        "en_label": "Horizontal Logo",
    },
    {
        "file": "assets/img/brand/logo-stacked.png",
        "width": 839,
        "height": 902,
        "cs_label": "Vertikální logo",
        "en_label": "Stacked Logo",
    },
    {
        "file": "assets/img/brand/logo-mark.png",
        "width": 792,
        "height": 886,
        "cs_label": "Monogram",
        "en_label": "Monogram Mark",
    },
]


PAGES = {
    "cs": {
        "lang": "cs",
        "locale": "cs_CZ",
        "canonical_url": "https://alfonswalker.com/",
        "alt_url": "/en",
        "alt_lang": "en",
        "switch_label": "English",
        "switch_title": "Switch to English",
        "switch_aria": "Přepnout do angličtiny",
        "theme_dark_label": "Tmavý",
        "theme_light_label": "Světlý",
        "theme_to_dark_aria": "Přepnout na tmavý režim",
        "theme_to_light_aria": "Přepnout na světlý režim",
        "banner_3d": {
            "aria_label": "Oznámení o novém 3D designu",
            "badge": "3D Preview",
            "text": "Vyzkoušejte nový interaktivní 3D design tohoto webu",
            "cta": "Otestovat 3D verzi",
        },
        "meta": {
            "title": "Alfons Walker – Tvorba webů, IT & AI konzultace",
            "description": (
                "Alfons Walker – nezávislý vývojář a IT & AI konzultant. Tvořím moderní, rychlé a bezpečné webové stránky, "
                "aplikace na míru a poskytuji praktické IT & AI poradenství."
            ),
            "og_title": "Alfons Walker – Weby na míru, IT & AI konzultace",
            "og_description": (
                "Moderní webové stránky, software na míru, IT & AI poradenství a důraz na kybernetickou bezpečnost. "
                "Prohlédněte si vybrané projekty a ozvěte se pro nezávaznou konzultaci."
            ),
            "og_image_alt": "Alfons Walker - Independent Web Developer & IT/AI Consultant",
        },
        "nav": {
            "skip": "Přeskočit na hlavní obsah",
            "aria_label": "Hlavní navigace",
            "hide_nav": "Skrýt navigaci",
            "show_nav": "Zobrazit navigaci",
            "services": "Služby",
            "projects": "Projekty",
            "process": "Spolupráce",
            "about": "O mně",
            "contact": "Kontakt",
        },
        "hero": {
            "subtitle": "Weby na míru • IT & AI konzultace • Kybernetická bezpečnost",
            "lead": (
                "Navrhuji a vyvíjím moderní, rychlé a bezpečné webové stránky pro podnikatele i firmy "
                "– a pomáhám jim s IT, praktickým využitím AI i digitální bezpečností."
            ),
            "cta_primary": "Nezávazná poptávka",
            "cta_secondary": "Ukázky práce",
        },
        "services": {
            "kicker": "01 · Služby",
            "title": "Co pro vás mohu vytvořit",
            "cards": [
                {
                    "icon": "fa-solid fa-laptop-code",
                    "title": "Firemní a osobní weby",
                    "description": (
                        "Reprezentativní weby pro firmy, živnostníky i osobní značky, které skvěle vypadají "
                        "na mobilu i počítači a přivádějí nové zákazníky."
                    ),
                    "points": [
                        "Design na míru",
                        "Mobil & desktop",
                        "Rychlost & SEO",
                    ],
                },
                {
                    "icon": "fa-solid fa-gears",
                    "title": "Webové aplikace & chytré funkce",
                    "description": (
                        "Interaktivní weby a nástroje na míru – od poptávkových formulářů a rezervací "
                        "až po automatizaci, která vám ušetří práci."
                    ),
                    "points": [
                        "Formuláře & rezervace",
                        "Vícejazyčnost",
                        "Automatizace",
                    ],
                },
                {
                    "icon": "fa-solid fa-microchip",
                    "title": "IT & AI konzultace",
                    "description": (
                        "Praktické technologické a AI poradenství – pomohu vám vybrat vhodné nástroje, "
                        "smysluplně zapojit AI do každodenní práce a zjednodušit IT."
                    ),
                    "points": [
                        "Výběr nástrojů",
                        "AI v praxi",
                        "Bez žargonu",
                    ],
                },
                {
                    "icon": "fa-solid fa-shield-halved",
                    "title": "Spuštění, zabezpečení & péče o web",
                    "description": (
                        "Postarám se o vše od zprovoznění na vlastní doméně až po spolehlivé zabezpečení "
                        "a průběžné úpravy obsahu."
                    ),
                    "points": [
                        "Doména & provoz",
                        "Bezpečnost & antispam",
                        "Dlouhodobá správa",
                    ],
                },
            ],
        },
        "projects": {
            "kicker": "02 · Portfolio",
            "title": "Vybrané projekty",
            "client_subtitle": "Klientské weby a realizace",
            "testimonials_subtitle": "Reference klientů",
            "testimonial_badge": "Ověřená reference",
            "other_subtitle": "Workshopy a organizační projekty",
        },
        "process": {
            "kicker": "03 · Spolupráce",
            "title": "Jak probíhá spolupráce",
            "steps": [
                {
                    "num": "01",
                    "title": "Konzultace & zadání",
                    "description": "Probereme vaše cíle, cílovou skupinu a představu o webu. Vše srozumitelně a bez závazků.",
                },
                {
                    "num": "02",
                    "title": "Návrh & struktura",
                    "description": "Připravím rozvržení obsahu, vizuální směr a jasný plán realizace.",
                },
                {
                    "num": "03",
                    "title": "Vývoj & ladění",
                    "description": "Web nakóduji s důrazem na rychlost, responzivitu a bezpečnost. Průběžně vidíte postup.",
                },
                {
                    "num": "04",
                    "title": "Spuštění & podpora",
                    "description": "Nasadím web na vaši doménu, nastavím měření i zabezpečení a postarám se o další chod.",
                },
            ],
        },
        "about": {
            "kicker": "04 · O mně",
            "title": "O mně",
            "facts": [
                {"icon": "fa-solid fa-location-dot", "text": "Praha & online"},
                {"icon": "fa-solid fa-shield-halved", "text": "SSPŠ · Kyberbezpečnost"},
                {"icon": "fa-solid fa-chalkboard-user", "text": "ZŠ Vitae · Workshopy"},
                {"icon": "fa-solid fa-language", "text": "Čeština & Angličtina (B2)"},
            ],
            "description": (
                "Jsem nezávislý vývojář a IT & AI konzultant se zaměřením na moderní webové stránky, zakázkový software "
                "a kybernetickou bezpečnost. Studuji Kybernetickou bezpečnost na Smíchovské střední průmyslové škole (SSPŠ) "
                "a své zkušenosti předávám dál také na praktických workshopech pro studenty na ZŠ Vitae. "
                "Spolehlivost, srozumitelnost a bezpečnost pro mě nejsou jen doplněk, ale základ každého projektu."
            ),
            "credentials_title": "Certifikáty & odbornost",
            "credentials": [
                {
                    "icon": "fa-solid fa-language",
                    "title": "Cambridge English (B2)",
                    "text": "Mezinárodní certifikát prokazující pokročilou angličtinu a plynulou komunikaci se zahraničními klienty.",
                },
                {
                    "icon": "fa-solid fa-robot",
                    "title": "Elements of AI",
                    "text": "Odborný certifikát zaměřený na principy umělé inteligence, strojového učení a jejich praktické využití.",
                },
                {
                    "icon": "fa-solid fa-shield-halved",
                    "title": "Kybernetická bezpečnost (SSPŠ)",
                    "text": "Studium se zaměřením na bezpečný vývoj aplikací, síťovou bezpečnost a ochranu systémů.",
                },
            ],
            "brand_title": "Vizuální identita & variace loga",
            "brand_text": (
                "Minimalistické logo značky Alfons Walker odráží můj přístup k vývoji – "
                "jednoduchost, přesnost a funkčnost napříč světlým i tmavým režimem."
            ),
        },
        "contact": {
            "title": "Spojme se",
            "intro": (
                "Potřebujete nový web, chcete vylepšit ten stávající, nebo se jen nezávazně poradit?<br>"
                "Napište mi pár vět o vašem projektu a brzy se vám ozvu."
            ),
            "name": "Jméno",
            "name_placeholder": "Vaše jméno",
            "email": "Email",
            "email_placeholder": "Váš email",
            "message": "Zpráva",
            "message_placeholder": "S čím vám mohu pomoci?",
            "submit": "Odeslat zprávu",
            "response_note": "Obvykle odpovídám do 24 hodin • Nezávazná konzultace zdarma",
            "kicker": "05 · Kontakt",
            "sending": "Odesílám…",
            "success": "Zpráva byla úspěšně odeslána! Brzy se vám ozvu.",
            "error": "Něco se pokazilo. Zkuste to prosím znovu.",
            "network_error": "Chyba sítě. Zkontrolujte připojení a zkuste to znovu.",
            "social_title": "Najdete mě také na",
        },
    },
    "en": {
        "lang": "en",
        "locale": "en_US",
        "canonical_url": "https://alfonswalker.com/en",
        "alt_url": "/",
        "alt_lang": "cs",
        "switch_label": "Čeština",
        "switch_title": "Přepnout do češtiny",
        "switch_aria": "Switch to Czech",
        "theme_dark_label": "Dark",
        "theme_light_label": "Light",
        "theme_to_dark_aria": "Switch to dark mode",
        "theme_to_light_aria": "Switch to light mode",
        "banner_3d": {
            "aria_label": "New 3D design announcement",
            "badge": "3D Preview",
            "text": "Test out the new interactive 3D design of this website",
            "cta": "Try 3D Design",
        },
        "meta": {
            "title": "Alfons Walker – Custom Websites, IT & AI Consulting",
            "description": (
                "Alfons Walker – independent web developer and IT & AI consultant. I build modern, fast, and secure custom websites, "
                "web applications, and provide practical IT & AI advisory."
            ),
            "og_title": "Alfons Walker – Custom Websites, IT & AI Consulting",
            "og_description": (
                "Modern websites, custom software, IT & AI consulting, and security-first engineering. "
                "Explore selected client work and get in touch for a consultation."
            ),
            "og_image_alt": "Alfons Walker - Independent Web Developer & IT/AI Consultant",
        },
        "nav": {
            "skip": "Skip to main content",
            "aria_label": "Main navigation",
            "hide_nav": "Hide navigation",
            "show_nav": "Show navigation",
            "services": "Services",
            "projects": "Projects",
            "process": "Process",
            "about": "About",
            "contact": "Contact",
        },
        "hero": {
            "subtitle": "Custom Websites • IT & AI Consulting • Cybersecurity",
            "lead": (
                "I design and build modern, fast, and secure websites for businesses and professionals "
                "– and advise on practical IT, AI adoption, and digital security."
            ),
            "cta_primary": "Start a Project",
            "cta_secondary": "Selected Work",
        },
        "services": {
            "kicker": "01 · Services",
            "title": "What I Can Build for You",
            "cards": [
                {
                    "icon": "fa-solid fa-laptop-code",
                    "title": "Business & Personal Websites",
                    "description": (
                        "Polished websites for businesses, freelancers, and personal brands that look great "
                        "on phones and desktops and help win new clients."
                    ),
                    "points": [
                        "Custom design",
                        "Mobile & desktop",
                        "Speed & SEO",
                    ],
                },
                {
                    "icon": "fa-solid fa-gears",
                    "title": "Web Apps & Custom Features",
                    "description": (
                        "Interactive websites and custom tools – from inquiry forms and booking flows "
                        "to automation that saves you time."
                    ),
                    "points": [
                        "Forms & booking",
                        "Multilingual",
                        "Automation",
                    ],
                },
                {
                    "icon": "fa-solid fa-microchip",
                    "title": "IT & AI Consulting",
                    "description": (
                        "Practical technology and AI advisory – helping businesses and individuals choose "
                        "the right tools, adopt AI in daily work, and simplify their IT setup."
                    ),
                    "points": [
                        "Tool selection",
                        "Practical AI",
                        "Jargon-free",
                    ],
                },
                {
                    "icon": "fa-solid fa-shield-halved",
                    "title": "Launch, Security & Ongoing Care",
                    "description": (
                        "I handle everything from launching on your own domain to keeping your website "
                        "secure and updated over time."
                    ),
                    "points": [
                        "Domain & hosting",
                        "Security & anti-spam",
                        "Ongoing care",
                    ],
                },
            ],
        },
        "projects": {
            "kicker": "02 · Portfolio",
            "title": "Selected Work",
            "client_subtitle": "Client Websites & Case Studies",
            "testimonials_subtitle": "Client Testimonials",
            "testimonial_badge": "Verified Client Review",
            "other_subtitle": "Workshops & Event Projects",
        },
        "process": {
            "kicker": "03 · Process",
            "title": "How We Work Together",
            "steps": [
                {
                    "num": "01",
                    "title": "Discovery & Consultation",
                    "description": "We discuss your goals, audience, and vision for the project — clearly and with no obligation.",
                },
                {
                    "num": "02",
                    "title": "Structure & Design",
                    "description": "I prepare the content layout, visual direction, and a clear implementation plan.",
                },
                {
                    "num": "03",
                    "title": "Build & Refinement",
                    "description": "I code a fast, responsive, and secure website while sharing progress with you along the way.",
                },
                {
                    "num": "04",
                    "title": "Launch & Support",
                    "description": "I deploy the site to your domain, configure security and SEO, and stay available for ongoing updates.",
                },
            ],
        },
        "about": {
            "kicker": "04 · About",
            "title": "About Me",
            "facts": [
                {"icon": "fa-solid fa-location-dot", "text": "Prague & remote"},
                {"icon": "fa-solid fa-shield-halved", "text": "SSPŠ · Cybersecurity"},
                {"icon": "fa-solid fa-chalkboard-user", "text": "ZŠ Vitae · Workshops"},
                {"icon": "fa-solid fa-language", "text": "Czech & English (B2)"},
            ],
            "description": (
                "I am an independent web developer and IT & AI consultant focused on modern websites, custom web applications, "
                "and cybersecurity. I study Cybersecurity at Smíchov Secondary Technical School (SSPŠ) and also lead hands-on "
                "technology workshops for students at ZŠ Vitae. Reliability, clarity, and security aren't an afterthought for me "
                "– they are the foundation of every project I build."
            ),
            "credentials_title": "Certificates & Background",
            "credentials": [
                {
                    "icon": "fa-solid fa-language",
                    "title": "Cambridge English (B2)",
                    "text": "Internationally recognized certificate proving advanced English proficiency and fluent client communication.",
                },
                {
                    "icon": "fa-solid fa-robot",
                    "title": "Elements of AI",
                    "text": "Certified training focused on artificial intelligence fundamentals, machine learning, and practical applications.",
                },
                {
                    "icon": "fa-solid fa-shield-halved",
                    "title": "Cybersecurity (SSPŠ)",
                    "text": "Specialized studies focused on secure application development, network security, and system defense.",
                },
            ],
            "brand_title": "Visual Identity & Logo Variants",
            "brand_text": (
                "The minimalist Alfons Walker brand mark reflects my engineering philosophy – "
                "clarity, precision, and functionality across both light and dark themes."
            ),
        },
        "contact": {
            "title": "Let's Connect",
            "intro": (
                "Need a new website, want to upgrade an existing one, or looking for a consultation?<br>"
                "Send me a short note about your project and I'll get back to you soon."
            ),
            "name": "Name",
            "name_placeholder": "Your Name",
            "email": "Email",
            "email_placeholder": "Your Email",
            "message": "Message",
            "message_placeholder": "How can I help with your project?",
            "submit": "Send Message",
            "response_note": "Usually replies within 24 hours • Free initial consultation",
            "kicker": "05 · Contact",
            "sending": "Sending…",
            "success": "Message sent successfully! I'll get back to you soon.",
            "error": "Something went wrong. Please try again.",
            "network_error": "Network error. Please check your connection and try again.",
            "social_title": "Also find me on",
        },
    },
}
