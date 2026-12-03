/* Keep the actual supplied image in place when opening capabilities from Home.
   Rendering locally avoids file-URL fetch restrictions; real links remain fallbacks. */
function portfolioInstallCapabilityNavigation(render) {
  const homeURL = location.href, homeTitle = document.title;
  const main = document.querySelector('main');
  const homeMap = main.querySelector('.hero-capability-map img');
  if (!homeMap) return;
  const homeLink = homeMap.parentElement;
  const headLinks = [...document.querySelectorAll('.rail a')].map(a => ({a,href:a.getAttribute('href'),current:a.getAttribute('aria-current')}));
  const metadata = [...document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[property="og:url"],meta[name="twitter:title"],meta[name="twitter:description"],link[rel="canonical"]')].map(node => ({node,attribute:node.tagName==='LINK'?'href':'content',value:node.getAttribute(node.tagName==='LINK'?'href':'content')}));
  let storedHome, active = false, homeScroll = 0;
  const pixels = n => `${n}px`;
  function alignMap(bounds) {
    const map = main.querySelector('.capability-map-art');
    map.style.left = '0px'; map.style.top = '0px';
    const current = homeMap.getBoundingClientRect();
    map.style.left = pixels(bounds.left-current.left);
    map.style.top = pixels(bounds.top-current.top);
  }
  function showCapabilities(animate = true) {
    if (active) return;
    const bounds = homeMap.getBoundingClientRect();
    const homeHero = main.querySelector('.new-hero');
    const homeGrid = main.querySelector('.hero-layout');
    const homeCopy = main.querySelector('.hero-copy');
    const heroStyle = getComputedStyle(homeHero), gridStyle = getComputedStyle(homeGrid);
    const geometry = {padding:heroStyle.padding,columns:gridStyle.gridTemplateColumns,gap:gridStyle.gap,
      copyHeight:homeCopy.getBoundingClientRect().height,figureHeight:homeMap.closest('figure').getBoundingClientRect().height};
    homeScroll = window.scrollY;
    // Prepare off-DOM so a failed render leaves normal navigation available.
    const template = document.createElement('template'); template.innerHTML = render();
    const hero = template.content.querySelector('.capabilities-hero');
    const grid = hero.querySelector('.capabilities-hero-layout');
    const copy = grid.querySelector('.capabilities-hero-copy');
    const map = grid.querySelector('.capability-map-art');
    const back = hero.querySelector('.back');
    back.textContent = 'Back to home'; back.href = homeURL;
    const nav = hero.querySelector('.capabilities-nav'); nav.before(back);
    hero.style.padding = geometry.padding;
    hero.querySelector('.wrap').style.maxWidth = '1280px';
    grid.style.gridTemplateColumns = geometry.columns; grid.style.gap = geometry.gap; grid.style.margin = '0';
    copy.style.minHeight = pixels(geometry.copyHeight);
    map.style.width = pixels(bounds.width); map.style.maxWidth = '100%';
    map.style.height = pixels(geometry.figureHeight);
    map.style.justifySelf = getComputedStyle(homeMap.closest('figure')).justifySelf;
    map.replaceChildren(homeMap); // No copies, slices, assembly, or image animation.
    storedHome = document.createDocumentFragment();
    while(main.firstChild) storedHome.appendChild(main.firstChild);
    document.body.dataset.page = 'specs'; document.body.dataset.capabilityArrival = 'true';
    main.appendChild(template.content); active = true;
    alignMap(bounds);
    headLinks.forEach(({a,href}) => {
      if(href.startsWith('#')) a.setAttribute('href',`index.html${href}`);
      if(/specs\.html/.test(href)) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    metadata.forEach(({node,attribute}) => {
      if(attribute==='href' || node.getAttribute('property')==='og:url') node.setAttribute(attribute,'https://salman.prodmap.co.uk/specs.html');
      else if((node.getAttribute('property')||node.getAttribute('name')||'').includes('title')) node.setAttribute(attribute,document.title);
      else node.setAttribute(attribute,'Product leadership, architecture, business analysis and engineering capabilities, with industry experience, certifications and tools.');
    });
    const motion = document.documentElement.dataset.motionPreview==='true' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(animate && motion) main.classList.add('capability-arrival-fade');
    main.addEventListener('animationend',()=>main.classList.remove('capability-arrival-fade'),{once:true});
    const heading = copy.querySelector('h1'); heading.tabIndex=-1; heading.focus({preventScroll:true});
  }
  function showHome() {
    if(!active) return;
    homeLink.appendChild(homeMap);
    main.replaceChildren(storedHome); main.classList.remove('capability-arrival-fade');
    document.body.dataset.page='home'; delete document.body.dataset.capabilityArrival;
    document.title=homeTitle;
    headLinks.forEach(({a,href,current})=>{a.setAttribute('href',href);if(current===null)a.removeAttribute('aria-current');else a.setAttribute('aria-current',current);});
    metadata.forEach(({node,attribute,value})=>node.setAttribute(attribute,value));
    active=false; window.scrollTo({top:homeScroll,behavior:'instant'}); homeLink.focus({preventScroll:true});
  }
  // Some file: engines restrict history to the same pathname; retain a refreshable
  // local hash route there. HTTPS uses the actual specs.html URL.
  function pushCapabilities() {
    const destination=new URL('specs.html',homeURL);
    if(location.protocol==='file:' && new URLSearchParams(location.search).get('motion')==='on') destination.searchParams.set('motion','on');
    try { history.pushState({portfolioCapabilityView:'specs'},'',destination.href); }
    catch { history.pushState({portfolioCapabilityView:'specs'},'',new URL('#capabilities-view',homeURL).href); }
  }
  history.replaceState({...history.state,portfolioCapabilityView:'home'},'',location.href);
  document.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link=event.target.closest('a'); if(!link || link.target==='_blank' || link.hasAttribute('download'))return;
    if(!active && link.closest('.hero-capability-map')) {
      event.preventDefault();
      try { showCapabilities(); pushCapabilities(); }
      catch(error) { console.error('Capability transition unavailable',error); location.assign(link.href); }
    } else if(active && (link.classList.contains('back') || link.classList.contains('identity'))) {
      event.preventDefault(); showHome(); history.pushState({portfolioCapabilityView:'home'},'',homeURL);
    }
  });
  window.addEventListener('popstate',event=>{
    if(event.state?.portfolioCapabilityView==='home')showHome();
    else if(event.state?.portfolioCapabilityView==='specs')showCapabilities(false);
  });
  window.addEventListener('resize',()=>{
    if(!active)return;
    const grid=main.querySelector('.capabilities-hero-layout'),map=main.querySelector('.capability-map-art'),copy=main.querySelector('.capabilities-hero-copy');
    grid.style.gridTemplateColumns='';map.style.left='';map.style.top='';map.style.width='';map.style.height='';map.style.justifySelf='';copy.style.minHeight='';
  });
  if(location.hash==='#capabilities-view') { showCapabilities(false); history.replaceState({portfolioCapabilityView:'specs'},'',location.href); }
}
/* Employment-first presentation. Evidence remains sourced from content/site.js. */
window.portfolioActionIcon = function(name) {
  const paths = {
    home: '<path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    left: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    heart: '<path d="M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-4 4 2 10 8 15 6-5 12-11 8-15Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    right: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3c0-4 6-4 6 0v4"/>'
  };
  return `<svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name] || paths.right}</svg>`;
};
/* Original portfolio illustrations; no confidential source artwork is embedded. */
window.portfolioCapabilityMotion = function() {
  const src='assets/capability-map-comic-neue-regular-circle-v010.webp';
  const label='AI-enabled Product and delivery lead: Strategy, Analysis and Architecture; Product management and Delivery excellence; Stakeholder management and Commercial leadership; Governance, Risk management and Quality assurance.';
  return `<span class="capability-motion" role="img" aria-label="${label}"><picture><source media="(max-width:640px)" srcset="assets/capability-map-mobile-comic-neue-regular-v002.webp" width="780" height="704"><img class="capability-motion-static" src="${src}" width="1880" height="1696" alt=""></picture></span>`;
};
window.portfolioGmmEcosystem = function() {
 return `<figure class="loyalty-platform-visual"><picture><source media="(max-width:640px)" srcset="assets/loyalty-platform-mobile-straight-bold-approved-v004.webp" width="780" height="1178"><img src="assets/loyalty-platform-straight-bold-approved-v004.webp" width="1800" height="1362" alt="Sketch of a loyalty platform: Customer at the top, Bank and Retailer in the middle, and Loyalty Platform below, connected by arrows."></picture></figure>`;
};
window.portfolioGmmVisuals = function() {
 const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
 const ic={
  home:svg('<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
  tag:svg('<path d="M3 12V4h8l10 10-8 8L3 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.5" cy="8" r="1.6" fill="currentColor"/>'),
  chart:svg('<path d="M5 20v-8m7 8V5m7 15v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  card:svg('<rect x="3" y="6" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10.5h18M6.5 15.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  back:svg('<path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  heart:svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
  check:svg('<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  bell:svg('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Zm4 4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  arrow:svg('<path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
 };
 const food='<svg class="cb-art" viewBox="0 0 220 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="220" height="110" fill="#f3e9dc"/><path d="M0 82 220 55v55H0" fill="#ead9c4"/><ellipse cx="113" cy="63" rx="50" ry="39" fill="#e2d2bd" opacity=".6"/><ellipse cx="112" cy="59" rx="50" ry="40" fill="#fffdf9"/><ellipse cx="112" cy="59" rx="37" ry="29" fill="none" stroke="#f1e7da" stroke-width="1.5"/><ellipse cx="86" cy="52" rx="8" ry="3.6" fill="#a9d2b0" transform="rotate(-28 86 52)"/><ellipse cx="91" cy="45" rx="7" ry="3.2" fill="#8fc19a" transform="rotate(-62 91 45)"/><ellipse cx="84" cy="62" rx="6.5" ry="3" fill="#bfe0c3" transform="rotate(12 84 62)"/><path d="M93 61c-1-9 9-15 21-14 12 0 21 6 20 14-1 7-10 11-21 10-12 0-19-3-20-10Z" fill="#f5ad8f"/><path d="M101 52l5 13M109 49l5 16M117 49l5 16M125 51l4 13" stroke="#fcd6c4" stroke-width="2.2" stroke-linecap="round"/><circle cx="136" cy="47" r="4.6" fill="#f2907f"/><circle cx="141" cy="55" r="3.8" fill="#ee8272"/><circle cx="135.2" cy="45.6" r="1.2" fill="#fff" opacity=".6"/><path d="M122 77a10 10 0 0 1 17-7l-8.5 7Z" fill="#f7df92"/><path d="M124.5 75.5a7 7 0 0 1 12-5" fill="none" stroke="#fbecbd" stroke-width="1.4"/><path d="M40 30v50m-5-50v18h10V30m134 0v50m0-50c-13 0-13 24 0 24" stroke="#8a8274" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="185" cy="16" r="28" fill="#b6d3bc" opacity=".75"/></svg>';
 const status='<div class="cb-status"><span>9:41</span><span class="cb-island"></span><span class="cb-sys"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.5"/><rect x="23.5" y="4" width="2" height="4" rx="1" opacity=".45"/></svg></span></div>';
 const nav=a=>'<div class="cb-nav"><span class="'+(a==='home'?'on':'')+'">'+ic.home+'<small>Home</small></span><span class="'+(a==='offers'?'on':'')+'">'+ic.tag+'<small>Offers</small></span><span class="'+(a==='activity'?'on':'')+'">'+ic.chart+'<small>Activity</small></span></div>';
 const step=(n,t,s,label,inner)=>'<figure class="cb-step"><figcaption><span class="cb-num">'+n+'</span><span><b>'+t+'</b><small>'+s+'</small></span></figcaption><div class="cb-phone" role="img" aria-label="'+label+'"><div class="cb-device">'+status+inner+'</div></div></figure>';
 const arrow='<span class="cb-arrow" aria-hidden="true">'+ic.arrow+'</span>';
 const p1='<div class="cb-screen"><div class="cb-hello"><span class="cb-avatar">JS</span><span><small>Good evening</small><b>John Smith</b></span><span class="cb-bell">'+ic.bell+'</span></div><div class="cb-balance"><small>Cashback this month</small><strong>£14.20</strong><div class="cb-balance-foot"><span class="cb-chip">+£3.00 this week</span><span>Visa •••• 4821</span></div></div><div class="cb-section"><b>Picked for you</b><span>See all</span></div><div class="cb-feature"><div class="cb-feature-art">'+food+'<span class="cb-rate">10% back</span></div><div class="cb-feature-body"><span><b>Harbour Kitchen</b><small>Dining · 0.4 mi</small></span><span class="cb-plus">+</span></div></div><div class="cb-row"><span class="cb-logo" style="--c:#ffe8d9;--t:#b4532a">S</span><span><b>Sunday Market</b><small>Groceries</small></span><span class="cb-pill">£3 back</span></div></div>'+nav('offers');
 const p2='<div class="cb-screen cb-flush"><div class="cb-hero">'+food+'<div class="cb-hero-bar"><span class="cb-round">'+ic.back+'</span><span class="cb-round">'+ic.heart+'</span></div><span class="cb-brand">H</span></div><div class="cb-pad"><small class="cb-kicker">Harbour Kitchen · Dining</small><b class="cb-title">10% cashback</b><div class="cb-terms"><span><small>Min spend</small><b>£20</b></span><span><small>Up to</small><b>£5</b></span><span><small>Valid</small><b>30 days</b></span></div><div class="cb-linked">'+ic.card+'<span><small>Linked card</small><b>Visa •••• 4821</b></span><span class="cb-tick">'+ic.check+'</span></div><div class="cb-cta">Activate offer</div></div></div><div class="cb-homebar"></div>';
 const p3='<div class="cb-screen"><div class="cb-topbar"><b>Activity</b></div><div class="cb-success"><span class="cb-burst">'+ic.check+'</span><strong>+£3.00</strong><small>Cashback from Harbour Kitchen</small></div><ol class="cb-steps"><li><span>'+ic.check+'</span><span><b>Paid by card</b><small>£30.00 · Visa •••• 4821</small></span></li><li><span>'+ic.check+'</span><span><b>Matched to offer</b><small>Automatically</small></span></li><li class="now"><span></span><span><b>Cashback pending</b><small>Paid within 30 days</small></span></li></ol><div class="cb-total"><small>This month</small><b>£17.20</b></div></div>'+nav('activity');
 return '<div class="gmm-story-visual gmm-customer-visual"><div class="gmm-visual-heading"><p class="section-label">Customer experience</p><h2>Offers to cashback.</h2></div><div class="cb-phones">'
  +step('01','Discover','Find an offer','Offers screen with £14.20 cashback this month and a 10% Harbour Kitchen offer',p1)+arrow
  +step('02','Activate','Link it to the card','Offer details for 10% cashback at Harbour Kitchen with an Activate offer button',p2)+arrow
  +step('03','Earn','Cashback matched','Activity screen showing £3.00 cashback matched to a card purchase',p3)
  +'</div><p class="product-illustration-note">Illustrative product views</p></div>';
};
window.portfolioArticleCards = function(articles,heading='h2'){return articles.map(article=>`<article class="article-entry" id="${article.id}" data-article-category="${article.category}"><a class="portfolio-article" href="${article.url}" target="_blank" rel="noopener noreferrer"><div class="article-cover ${article.coverClass}"><img src="${article.image}" alt="${article.imageAlt}" loading="lazy" decoding="async"><span class="article-cover-mark" aria-hidden="true">↗</span></div><div class="article-card-copy"><div class="article-meta"><span class="article-category">${article.category}</span><span class="article-source">LinkedIn</span></div><${heading}>${article.title}</${heading}><p>${article.description}</p><span class="article-read">Read article <span aria-hidden="true">↗</span></span></div></a></article>`).join('');};
window.portfolioHeadingStyle = function(html){const titles=(window.SITE.articles||[]).map(a=>a.title);return html.replace(/<(h[12])([^>]*)>([\s\S]*?)<\/\1>/g,(all,tag,attrs,inside)=>{const text=inside.replace(/<[^>]*>/g,'').trim();if(!text||titles.includes(text)||inside.includes('heading-stop'))return all;inside=inside.replace(/<span class="articles-title-dot"[^>]*>\.<\/span>/g,'').replace(/\.(<\/em>)?\s*$/,'$1');attrs=/class="/.test(attrs)?attrs.replace(/class="([^"]*)"/,'class="$1 portfolio-heading"'):attrs+' class="portfolio-heading"';return '<'+tag+attrs+'>'+inside+'<span class="heading-stop" aria-hidden="true">.</span></'+tag+'>';});};
window.portfolioHeader = function(S,page){
 const prefix=page==='home'?'':'index.html';
 const items=[{label:'Leadership',href:prefix+'#approach',active:page==='approach'},{label:'Capabilities',href:'specs.html',active:page==='specs'},{label:'Experience',href:prefix+'#changelog'},{label:'Case studies',href:'cases.html',active:['case','cases'].includes(page)},{label:'Articles',href:'articles.html',active:page==='articles'},{label:'Work samples',href:'gallery-preview.html',active:page==='gallery'}];
 const links=()=>items.map(item=>`<a href="${item.href}" ${item.active?'aria-current="page"':''}>${item.label}</a>`).join('');
 return `<div class="header-inner"><a class="identity" href="${prefix}#top" aria-label="Salman Abdul Ghaffar, home"><span class="identity-name">Salman Abdul Ghaffar</span></a><nav aria-label="Main navigation">${links()}</nav><a class="header-contact" href="${prefix}#contact">Contact me ${window.portfolioActionIcon('mail')}</a><button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button></div><nav id="mobile-menu" class="mobile-menu" aria-label="Mobile navigation" hidden>${links()}<a href="${prefix}#contact">Contact</a></nav>`;
};
window.portfolioCVDownloads = function(person, className='quiet-link') {
  return `<details class="cv-downloads"><summary class="${className}">Download CV ${window.portfolioActionIcon('download')}</summary><div class="cv-download-menu"><a href="${person.resumeShort}" download>Short CV <small>PDF · Quick overview</small></a><a href="${person.resume}" download>Full CV <small>PDF · Detailed experience</small></a></div></details>`;
};
window.portfolioProductPreview = function(kind) {
 const toolbar=title=>`<div class="preview-toolbar"><span class="preview-window-dots" aria-hidden="true"><i></i><i></i><i></i></span><b>${title}</b><span class="preview-avatar" aria-hidden="true">S</span></div>`;
 if(kind==='public') return `<div class="product-preview education-preview" role="img" aria-label="Illustrative leave and claims interface showing a request, approval and readiness for payroll">${toolbar('Leave & claims')}<div class="education-workspace"><aside class="preview-sidebar"><b>Workspace</b><span class="selected">Requests</span><span>Claims</span><span>Payroll</span></aside><div class="preview-main"><div class="preview-page-title"><b>Leave requests</b><span class="preview-add">+ New request</span></div><div class="preview-list-row"><span class="preview-person">AM</span><div><b>Alex Morgan</b><small>Annual leave · 3 days</small></div><span class="preview-state">Approved</span></div><div class="preview-list-row secondary"><span class="preview-person">JT</span><div><b>Jamie Taylor</b><small>Leave request · 1 day</small></div><span class="preview-review">In review</span></div><div class="preview-payroll"><span class="preview-check" aria-hidden="true">✓</span><div><b>Ready for payroll</b><small>Approved request · record updated</small></div></div></div></div></div>`;
 return `<div class="product-preview broker-preview" role="img" aria-label="Illustrative broker journey from application capture through risk review to a quote">${toolbar('Broker workspace')}<div class="broker-journey"><div class="broker-stage"><span class="preview-stage-label">01 / Application</span><b>Start with the details</b><div class="preview-field"><small>Cover</small><span>Equine insurance <i>⌄</i></span></div><div class="preview-field"><small>Applicant</small><span>Harbour Stables</span></div><span class="preview-primary">Continue <span aria-hidden="true">→</span></span></div><div class="broker-stage"><span class="preview-stage-label">02 / Review</span><b>A clear risk picture</b><div class="preview-risk-ring"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="20" fill="none" stroke="#e5e1f2" stroke-width="5"/><path d="M26 6a20 20 0 1 1-19 26" fill="none" stroke="#8171b1" stroke-width="5" stroke-linecap="round"/></svg><span>✓</span></div><span class="preview-risk-line">Details checked</span><span class="preview-risk-line">Ready for review</span></div><div class="broker-stage"><span class="preview-stage-label">03 / Quote</span><b>Ready for the client</b><span class="preview-quote-icon" aria-hidden="true">${window.portfolioActionIcon('download')}</span><span class="preview-state">Quote prepared</span><span class="preview-primary">View quote <span aria-hidden="true">→</span></span></div></div></div>`;
};
window.portfolioProjectEmblem = function(kind) {
 const emblems = {
  reward: {className:'reward-emblem',image:'logos/reward-transparent-v001.webp',alt:'Reward',category:'Fintech · International',title:'Multi-tenant B2B2C loyalty platform'},
  public: {className:'education-emblem',image:'logos/ey-supplied-v001.webp',alt:'EY Ireland',category:'Education · Ireland',title:'National leave & claims platform'},
  insurance: {className:'equine-emblem',image:'equine-horse.webp',alt:'Horse silhouette',category:'Insurance · United States',title:'Equine & livestock underwriting'}
 };
 const emblem=emblems[kind];
 return `<div class="project-emblem ${emblem.className}"><img src="assets/${emblem.image}" alt="${emblem.alt}"><div><span>${emblem.category}</span><b>${emblem.title}</b></div></div>`;
};
window.portfolioCaseProductVisual = function(kind) {
 const education=kind==='public';
 return `<figure class="case-product-visual ${education?'education-case-preview':'broker-case-preview'}"><div class="case-preview-heading"><p class="section-label">${education?'Leave & claims':'Broker experience'}</p><h2>${education?'A clearer path from request to payroll.':'From application to quote.'}</h2></div>${window.portfolioProductPreview(kind)}<figcaption>Illustrative product view</figcaption></figure>`;
};
window.portfolioSummaryYears = function(dateRange='') {
 const years=String(dateRange).match(/\b(?:19|20)\d{2}\b/g) || [];
 return years.length>1 && years[0]!==years[years.length-1] ? `${years[0]}–${years[years.length-1]}` : years[0] || String(dateRange);
};
window.portfolioCaseCard = function(c, presentation={}) {
 const icon=window.portfolioActionIcon;
 return `<article class="project-card ${presentation.visual?'project-card-illustrated':''}" data-case-card="${c.id}">${presentation.visual?`<div class="project-card-visual ${presentation.type||''}">${presentation.visual}</div>`:''}<div class="project-card-body"><div class="project-card-identity">${c.logo?`<img class="project-card-logo" src="${encodeURI(c.logo)}" alt="" width="64" height="48" loading="lazy" decoding="async">`:""}<div class="project-card-meta"><span class="project-card-company">${c.company}</span>${c.year?`<span class="project-card-year">${window.portfolioSummaryYears(c.year)}</span>`:''}</div></div><h3>${presentation.title||c.title}</h3>${presentation.description?`<p class="project-card-description">${presentation.description}</p>`:''}${c.metric?`<div class="project-card-metric"><b>${c.metric[0]}</b><span>${c.metric[1]}</span></div>`:''}<a class="project-card-link" href="case.html?id=${encodeURIComponent(c.id)}" aria-label="Read the case study: ${(presentation.title||c.title).replace(/"/g,'&quot;')}">View case study ${icon('right')}</a></div></article>`;
};
window.portfolioRecommendations = function(reviews) {
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const all = [...reviews.featured, ...reviews.more];
  const selections = [
    ['Declan Ballantyne', 'Salman is a product-minded leader who brings clarity to complex problems, unifies teams into a single delivery unit, and sets a high quality bar.'],
    ['Piers Sanders', 'Salman’s leadership transformed the GMM vision into reality, propelling Reward to new heights in the global fintech space.']
  ];
  const logos = {'Declan Ballantyne':'assets/logos/ey-supplied-v001.webp','Piers Sanders':'assets/logos/reward-transparent-v001.webp'};
  const relationship = r => r.relationship ? `<span class="recommendation-relationship">${escape(r.relationship)}</span>` : '';
  const attribution = r => {
    const split = r.role.lastIndexOf(',');
    const location = r.location ? ` · ${escape(r.location)}` : '';
    const role = split < 0 ? `<strong>${escape(r.role)}</strong>${location ? `<span class="recommendation-company">${escape(r.location)}</span>` : ''}` : `<strong>${escape(r.role.slice(0, split))}</strong><span class="recommendation-company">${escape(r.role.slice(split + 1).trim())}${location}</span>`;
    return `<span class="recommendation-role">${role}</span>`;
  };
  const headMeta = r => { const split = r.role.lastIndexOf(','); const parts = split < 0 ? [r.role] : [r.role.slice(0, split), r.role.slice(split + 1).trim()]; if (r.location) parts.push(r.location); return parts.map(escape).join(' ·&nbsp;'); };
  const fullText = r => `${r.context ? `<p class="recommendation-context">${escape(r.context)}</p>` : ''}${r.text.map(p => `<p>${escape(p)}</p>`).join('')}`;
  const primary = selections.map(([name, excerpt]) => {
    const r = all.find(item => item.name === name);
    return `<figure class="recommendation-entry"><figcaption class="recommendation-head"><div class="recommendation-logo-slot">${logos[r.name]?`<img class="recommendation-head-logo" src="${logos[r.name]}" alt="" loading="lazy">`:''}</div><div class="recommendation-head-text"><h3>${escape(r.name)}</h3><div class="recommendation-head-meta">${headMeta(r)}</div></div></figcaption><blockquote><p>“${escape(excerpt)}”</p></blockquote><details class="recommendation-full"><summary><span class="recommendation-expand-icon" aria-hidden="true"></span><span class="recommendation-expand-label">Read full recommendation<span class="visually-hidden"> from ${escape(r.name)}</span></span><span class="recommendation-collapse-label">Show less</span></summary><div>${relationship(r)}${fullText(r)}</div></details></figure>`;
  }).join('');
  const selectedNames = new Set(selections.map(([name]) => name));
  const remaining = all.filter(r => !selectedNames.has(r.name)).sort((a,b) => Number(b.name === 'Tracy Webb') - Number(a.name === 'Tracy Webb'));
  return `<section class="recommendation-spotlight" id="reviews"><div class="wrap testimonials-preview-layout"><div class="testimonials-preview-intro"><h2>Leadership, <em>seen by others</em></h2></div><div class="testimonials-preview-voices" id="featured-recommendations">${primary}<details class="recommendations-more testimonials-preview-all"><summary class="quiet-link home-panel-summary">View ${remaining.length} more testimonials</summary><div class="recommendations-directory">${remaining.map(r => `<details class="recommendation-directory-entry"><summary><span class="recommendation-person">${relationship(r)}<b>${escape(r.name)}</b>${attribution(r)}${r.teaser ? `<span class="recommendation-teaser">“${escape(r.teaser)}”</span>` : ''}</span></summary><div>${fullText(r)}</div></details>`).join('')}<div class="recommendations-source"><a class="quiet-link" href="${escape(reviews.linkedin)}" target="_blank" rel="noopener">Recommendations on LinkedIn ${window.portfolioActionIcon('linkedin')}</a></div></div></details></div></div></section>`;
};
window.portfolioIndustryGrid = function(industries) {
  return `<div class="capabilities-industries">${industries.map(g => `<article><img class="industry-icon" src="${g.icon}" alt="" width="56" height="56" loading="lazy"><h3>${g.name}</h3><p>${g.detail}</p></article>`).join('')}</div>`;
};

window.portfolioHome = function(S) {
  const caseLink=id=>`case.html?id=${encodeURIComponent(id)}`;
  const email=`mailto:${S.person.email}?subject=Senior%20product%20opportunity`;
  const icon=window.portfolioActionIcon;
  const current=S.changelog[0];
  const selected=[
    {id:'reward-gmm',type:'platform',title:'Building a global loyalty platform.',description:'A multi-tenant B2B2C loyalty platform for tier-1 banks and retailers.',visual:window.portfolioProjectEmblem('reward')},
    {id:'olcs',type:'public',title:'Modernising a national leave & claims platform.',description:'Product ownership across three teams, connecting policy, service and payroll.',visual:window.portfolioProjectEmblem('public')},
    {id:'liberty-equine',type:'insurance',title:'Digital underwriting for brokers.',description:'Equine and livestock products, from concept to launch.',visual:window.portfolioProjectEmblem('insurance')}
  ];
  const experienceBody=e=>{
    const intro=[],groups=[];
    let active=null;
    for(const paragraph of e.more||[]){
      if(paragraph.startsWith('## ')){
        const heading=paragraph.slice(3),name=heading.replace(/^(Client|Internal):\s*/, '');
        active={name,internal:heading.startsWith('Internal:'),paragraphs:[]};
        groups.push(active);
      }else (active?active.paragraphs:intro).push(paragraph);
    }
    const paragraphs=items=>items.length?`<ul class="experience-evidence">${items.map(p=>`<li${p.startsWith('Role:')?' class="experience-role-statement"':''}>${p}</li>`).join('')}</ul>`:'';
    return `${paragraphs(intro)}${groups.length?`<div class="experience-engagements">${groups.map(g=>{
      if(e.company==='Ocorian') return `<details class="experience-engagement experience-topic"><summary><span class="engagement-identity"><b>${g.name}</b></span><span class="engagement-toggle" aria-hidden="true">+</span></summary><div class="engagement-detail">${paragraphs(g.paragraphs)}</div></details>`;
      const meta=(S.experienceEngagements||{})[g.name]||{};
      const mark=meta.logo?`<img src="${meta.logo}" alt="" width="44" height="44" loading="lazy">`:`<span aria-hidden="true">${meta.initials||g.name.slice(0,2)}</span>`;
      return `<details class="experience-engagement"><summary><span class="engagement-mark">${mark}</span><span class="engagement-identity"><b>${meta.role||g.name}</b><span>${g.internal?'Deloitte · ':''}${g.name}</span></span><span class="engagement-toggle" aria-hidden="true">+</span></summary><div class="engagement-detail">${paragraphs(g.paragraphs)}</div></details>`;
    }).join('')}</div>`:''}`;
  };
  const experienceRow=(e)=>`<details class="experience-row"><summary><span class="experience-identity"><span class="experience-logo-slot">${e.logo ? `<span class="experience-mark ${e.company==='Malaysian Board of Technology'?'experience-mark-mbot':''}"><img src="${e.company==='Reward' ? 'assets/logos/reward-transparent-v001.webp' : e.company.includes('Department of Education') ? 'assets/logos/irish-harp-transparent-v001.png' : e.logo}" alt="" width="56" height="56" loading="lazy"></span>` : `<span class="experience-mark experience-initials" aria-hidden="true">${e.initials||e.company.slice(0,2)}</span>`}</span><span class="experience-position"><b>${e.role}</b><span>${e.company.includes(' · ')?`<span class="experience-company-nowrap">${e.company}</span>`:e.company}${e.contract?' ·&nbsp;Contract':e.employmentType?' ·&nbsp;'+e.employmentType:''}</span><span class="experience-meta-date"><span class="experience-meta-sep"> ·&nbsp;</span><span class="experience-meta-dates">${e.dates}</span></span>${e.endClient?`<small class="experience-end-client">End client: ${e.endClient}</small>`:''}</span></span><span class="experience-toggle" aria-hidden="true">+</span></summary><div class="experience-detail"><p>${e.highlight}</p>${experienceBody(e)}${(e.cases||[]).map(id=>`<a class="quiet-link" href="case.html?id=${encodeURIComponent(id)}">Read the case study</a>`).join('')}</div></details>`;
  const careerGroups=[
    {id:'experience-product',title:'Product & delivery leadership',period:'2016–present',phase:'3'},
    {id:'experience-consulting',title:'Consulting, strategy & architecture',period:'2012–2016',phase:'2'},
    {id:'experience-foundations',title:'Software engineering',period:'2006–2012',phase:'1'}
  ];
  const careerTimeline=[...careerGroups].reverse().map(g=>`<button type="button" class="career-milestone career-stage-${g.phase}" role="tab" id="${g.id}-tab" aria-selected="${g.phase==='3'}" tabindex="${g.phase==='3'?'0':'-1'}" data-career-target="${g.id}" aria-controls="${g.id}"><span class="career-stage-dot" aria-hidden="true"></span><span class="career-stage-title">${g.title.replace('Software engineering','Software<br> engineering')}</span><span class="career-stage-date">${g.period}</span></button>`).join('');
  const careerSections=careerGroups.map((g,index)=>{
    const entries=S.changelog.filter(e=>e.ver.split('.')[0]===g.phase);
    const earlier=g.phase==='1' ? S.changelog.filter(e=>e.ver.split('.')[0]==='0') : [];
    return `<section class="career-group" id="${g.id}" role="tabpanel" tabindex="0" aria-labelledby="${g.id}-tab" ${index===0?'':'hidden'}>${g.phase==='3'?'<span id="experience-ai" aria-hidden="true"></span>':''}<div class="career-group-heading"><span><b>${g.title}</b><small>${g.period}</small></span></div><div class="experience-list">${entries.slice(0,4).map(experienceRow).join('')}${entries.length>4?`<details class="experience-more"><summary class="quiet-link"><span class="experience-more-open">Show ${entries.length-4} earlier roles</span><span class="experience-more-close">Show fewer roles</span></summary>${entries.slice(4).map(experienceRow).join('')}</details>`:''}${earlier.length?`<h4 class="career-earlier-heading">Earlier experience · 2004–2006</h4>${earlier.map(experienceRow).join('')}`:''}</div></section>`;
  }).join('');
  return `
  <section class="new-hero" id="top"><div class="wrap hero-layout"><div class="hero-copy"><p class="section-label hero-positioning"><span class="hero-positioning-term">Product-led transformation</span><span class="hero-positioning-sep" aria-hidden="true"> · </span><span class="hero-positioning-term">Responsible AI</span><span class="hero-positioning-sep" aria-hidden="true"> · </span><span class="hero-positioning-term">Strategy &amp; architecture</span></p><h1>From complex business problems <em class="hero-heading-secondary">to products that work at scale.</em></h1><p class="hero-intro">I don’t just set direction, I get complex work built and shipped. Combining hands-on product craft with AI-enabled delivery, I work across strategy, architecture, commercial and stakeholder alignment, and governance to take messy business problems all the way to operational readiness.</p><div class="hero-actions"><a class="btn hero-primary" href="cases.html">See case studies ${icon('right')}</a>${window.portfolioCVDownloads(S.person)}</div></div><figure class="hero-capability-map"><a href="specs.html" aria-label="Explore my capabilities and credentials"><picture><source media="(max-width:640px)" srcset="assets/capability-map-mobile-comic-neue-regular-v002.webp" width="780" height="704"><img src="assets/capability-map-comic-neue-regular-circle-v010.webp" width="1880" height="1696" alt="AI-enabled Product and delivery lead, connecting strategy, analysis and architecture; product management and delivery excellence; stakeholder management and commercial leadership; governance, risk management and quality assurance."></picture></a><figcaption><a class="quiet-link" href="specs.html">Explore my capabilities</a></figcaption></figure></div></section><section class="home-figures"><div class="wrap hero-evidence career-evidence">${[['20', 'years’ experience'], ...S.intro.kpis.slice(0,2), ['9', 'industries']].map(([value,label])=>`<div><b>${value}</b><p>${label}</p></div>`).join('')}</div></section>



  <section class="selected-work" id="work"><div class="wrap work-preview-layout"><div class="work-preview-intro"><h2>Selected <em>work</em></h2></div><div class="work-preview-projects"><a class="work-preview-project" href="case-reward-gmm.html" aria-label="Read the case study: Building a global loyalty platform"><div><div class="work-preview-identity"><img src="assets/logos/reward-transparent-v001.webp" alt="Reward" loading="lazy"><span class="work-preview-meta">Reward Insights ·&nbsp;London</span></div><div class="work-preview-outcome"><b>£1M+</b><span>profit by year two</span></div><h3>Building a global loyalty platform</h3></div></a><a class="work-preview-project" href="case-olcs.html" aria-label="Read the case study: Modernising a national leave &amp; claims platform"><div><div class="work-preview-identity"><img src="assets/logos/ey-supplied-v001.webp" alt="EY Ireland" loading="lazy"><span class="work-preview-meta">EY / Irish government ·&nbsp;Ireland</span></div><div class="work-preview-outcome"><b>400K</b><span>hours saved / year</span></div><h3>Modernising a national leave &amp; claims platform</h3></div></a><a class="work-preview-project" href="case-liberty-equine.html" aria-label="Read the case study: Digital underwriting for brokers"><div><div class="work-preview-identity"><img src="assets/equine-horse.webp" alt="Equine underwriting" loading="lazy"><span class="work-preview-meta">Liberty Mutual ·&nbsp;USA</span></div><div class="work-preview-outcome"><b>$5M</b><span><abbr title="Gross written premium">GWP</abbr></span></div><h3>Digital underwriting for brokers</h3></div></a><div class="home-panel-foot"><a class="quiet-link" href="cases.html">View all six case studies</a></div></div></div></section>

  <section class="leadership homepage-approach" id="approach"><div class="wrap"><div class="section-heading home-block-head"><div><h2>Clarity before velocity.<br><em>Outcomes over output.</em></h2></div></div><div class="home-panel home-approach-panel"><div class="home-approach-motion" data-diagram-motion>${[
    ['Philosophy: watercolour compass','Start with<br class="home-caption-break"> the impact.'],
    ['Principles: watercolour three pillars','Make complexity<br class="home-caption-break"> clear.'],
    ['Process: watercolour connected steps','Create systems<br class="home-caption-break"> to deliver.']
  ].map(([label,caption],i)=>`<article class="approach-motion-part"><div class="approach-motion-art"><picture><source media="(max-width:640px)" srcset="assets/approach-ppp-mobile-transparent-v002.webp" width="780" height="2148"><img src="assets/approach-ppp-transparent-v005.webp" width="2200" height="812" alt="${label}" style="--piece:${i}"></picture></div><h3>${caption}</h3></article>`).join('')}</div><div class="home-panel-foot"><a class="quiet-link" href="approach.html">Explore my approach</a></div></div></div></section>



  ${window.portfolioRecommendations(S.reviews)}



  <section class="now-section"><div class="wrap now-layout"><div><h2>Putting AI to work.<br><em>Beyond the prototype.</em></h2><p>I led HR transformation at Ocorian, covering HR operations in ${current.countries} countries and connecting business priorities, HR processes and technology across the colleague lifecycle.</p><p>I delivered AI-enabled automation for verification letters and Change of Circumstances, modernised employee-file management in iManage, and built compensation planning and calibration tools. An onboarding app built through AI-assisted coding is now transitioning to development.</p></div><div class="now-evidence"><span class="now-label">Annual capacity released (hours)</span><div class="now-benefits">${current.benefits.map(benefit=>`<div class="now-benefit"><strong>${benefit.hours.toLocaleString('en-GB')}</strong><div><b>${benefit.label}</b><p>${benefit.detail}</p></div></div>`).join('')}</div></div><div class="home-panel-foot now-panel-foot"><a class="quiet-link" href="case-hr-coc.html">Read the case study</a></div></div></section>

  <section class="experience" id="changelog"><div class="wrap"><div class="section-heading home-block-head"><div><h2>A track record<br><em>across complex domains.</em></h2></div></div><div class="home-panel home-experience-panel"><p class="experience-breadth">Professional training and hands-on experience across product strategy, architecture, large-scale programme management, engineering, quality and service management.</p><figure class="career-journey-visual"><div class="career-journey-interactive career-three-stage" role="tablist" aria-label="Career stages">${careerTimeline}</div></figure>${careerSections}<div class="experience-foot home-panel-foot"><a class="quiet-link experience-capabilities-link" href="specs.html">Explore my capabilities &amp; credentials</a></div></div></div></section>

  <section class="home-industries" id="industries"><div class="wrap"><div class="section-heading"><div><h2>Across nine industries.</h2></div></div>${window.portfolioIndustryGrid(S.specs.industries)}</div></section>

  <section class="hiring-contact" id="contact"><div class="wrap contact-layout"><div><h2>Have a complex<br>product challenge?<br><em>Let’s talk.</em></h2><p>I’m interested in senior product roles where strategy, technical depth and delivery leadership can make a measurable difference.</p><div class="contact-actions"><a class="btn btn-accent" href="${email}">Discuss a role ${icon("mail")}</a>${window.portfolioCVDownloads(S.person,"contact-cv")}</div></div><div class="contact-details"><div class="contact-portrait"><img src="assets/salman.jpg" alt="Salman Abdul Ghaffar" loading="lazy"><div class="contact-portrait-caption">Salman Abdul Ghaffar<small>Product-led transformation leader</small></div></div><a href="${S.person.links[0].url}" target="_blank" rel="noopener">Connect on LinkedIn ${icon("linkedin")}</a><p>Belfast, United Kingdom</p></div></div></section>`;
};

/* Renders the site from window.SITE (content/site.js).
   You shouldn't need to edit this file to change content or section order. */
(function () {
  const S = window.SITE;
  const page = document.body.dataset.page;          // 'home' | 'case'
  const onHome = page === 'home';
  const live = S.sections.filter(s => s.on);
  const num = i => String(i).padStart(2, '0');
  const kindLabel = { add: 'Added', imp: 'Improved', fix: 'Fixed' };
  const caseUrl = c => `case.html?id=${encodeURIComponent(c.id)}`;
  const tags = list => list && list.length ? `<div class="tags">${list.map(t => `<span>${t}</span>`).join('')}</div>` : '';
  const eyebrow = (i, label) => `<div class="eyebrow mono">${num(i)} · ${label}</div>`;

  /* ---------------- Rail ---------------- */
  function rail() {
    const p = S.person;
    const href = id => (onHome ? '' : 'index.html') + '#' + id;
    return `
      <a href="${href('top')}" class="brand">
        <i class="brand-bar" aria-hidden="true"></i>
        <span class="brand-name">${(p.nameLines || [p.name]).map(n => `<b>${n}</b>`).join('')}</span>
        <span class="brand-title">${p.title}</span>
      </a>
      ${p.status ? `<div class="status"><span class="dot"></span>${p.status}</div>` : ''}
      <ul class="nav" aria-label="Main navigation">
        ${live.map((s, i) => {
          const active = (page === 'specs' && s.id === 'specs') || ((page === 'case' || page === 'cases') && s.type === 'cases');
          return `<li><a href="${s.href || href(s.id)}" data-id="${s.id}" class="${active ? 'active' : ''}"><span class="n">${num(i)}</span>${s.label}</a></li>`;
        }).join('')}
      </ul>
      <div class="rail-foot">
        <div class="socials">
          ${p.links.map(l => `<a href="${l.url}" aria-label="${l.name}" title="${l.name}">${l.label}</a>`).join('')}
          ${p.resume ? `<a href="${p.resume}" aria-label="Download resume" title="Download resume" download>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>
          </a>` : ''}
        </div>
      </div>`;
  }

  /* ---------------- Section renderers ---------------- */
  const R = {};

  R.intro = (s) => {
    const d = S.intro;
    const casesSec = live.find(x => x.type === 'cases');
    return `
    <section class="hero" id="${s.id}">
      <div class="wrap">
        <div class="hero-main reveal">
          ${d.release ? `<div class="release"><span class="tag">${d.release.tag}</span>${d.release.text}</div>` : ''}
          ${d.focus && d.focus.length ? `<p class="focus mono">${d.focus.map(f => `<span>${f}</span>`).join('')}</p>` : ''}
          <h1>${d.headline}</h1>
          <p class="sub">${d.sub}</p>
          ${tags(d.skills)}
          <div class="cta-row">
            ${casesSec ? `<a href="#${casesSec.id}" class="btn btn-primary">Explore my case studies</a>` : ''}
            <a href="#contact" class="btn btn-ghost">Let’s talk</a>
          </div>
        </div>
        <div class="kpi-row reveal">${d.kpis.map(([v, l, href]) => href
          ? `<a class="kpi" href="${href}"><b>${v}</b><span>${l}</span></a>`
          : `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
        ${d.companies && d.companies.length ? `
        <div class="logos">
          <span class="mono">Shipped with</span>
          <div class="track">${d.companies.map(c => `<span>${c}</span>`).join('')}</div>
        </div>` : ''}
      </div>
    </section>`;
  };

  /* Shared card treatment: one primary impact measure per project. */
  function caseCard(c, compact) {
    return window.portfolioCaseCard(c);
  }

  R.cases = (s, i) => {
    const shown = S.cases.filter(c => c.home !== false).slice(0, 3);
    return `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>${S.shippedHeading || 'Case studies'}</h2>
        <div class="cases">${shown.map(c => caseCard(c, true)).join('')}</div>
        ${S.cases.length > shown.length ? `<a class="all-cases btn btn-ghost" href="cases.html">See all ${S.cases.length} case studies</a>` : ''}
      </div>
    </section>`;
  };

  /* ---------------- All case studies page ---------------- */
  function casesPage() {
    document.title = `Case studies | ${S.person.name}`;
    const byYear=c=>Math.max(0,...(String(c.year||'').match(/(?:19|20)\d{2}/g)||[]).map(Number));
    const chronological=[...S.cases].sort((a,b)=>byYear(b)-byYear(a)||(a.id==='hr-coc'?-1:b.id==='hr-coc'?1:0));
    return `
    <section class="cs-head">
      <div class="wrap">
        <a class="back" href="index.html#work">${window.portfolioActionIcon('left')} Back to home</a>
        <h1>All case <em>studies</em></h1>
        <p class="lede">${S.cases.length} products and platforms, from my first build to global launches.</p>
        </div></section><section class="case-list-body" aria-label="Case studies, newest first"><div class="wrap"><div class="cases">${chronological.map(c => caseCard(c, false)).join('')}</div>
      </div>
    </section>`;
  }

  function logEntry(e) {
    const logo = e.logo
      ? `<img class="co-logo" src="${encodeURI(e.logo)}" alt="" loading="lazy">`
      : `<span class="co-logo co-initials" aria-hidden="true">${e.initials || e.company.slice(0, 2)}</span>`;
    const links = (e.cases || []).map(id => S.cases.find(c => c.id === id)).filter(Boolean);
    return `
      <div class="entry ${e.current ? 'current' : ''}">
        <div class="ver"><b>${e.ver}</b><span>${e.dates}</span>${e.contract ? '<span class="contract">Contract</span>' : ''}</div>
        <div class="entry-body">
          <div class="entry-head">${logo}<div><h3>${e.role}</h3><span class="co">${e.company}</span></div></div>
          ${e.highlight ? `<p class="highlight">${e.highlight}</p>` : ''}
          ${e.wins ? `<ul class="wins">${e.wins.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}
          ${e.more && e.more.length ? `
          <details class="more-changes">
            <summary><span class="lbl-more">Show more</span><span class="lbl-less">Show less</span></summary>
            <ul class="wins">${e.more.map(w => w.startsWith('## ') ? `<li class="sub">${w.slice(3)}</li>` : `<li>${w}</li>`).join('')}</ul>
          </details>` : ''}
          ${links.length ? `<div class="entry-links">${links.map(c => `<a class="inline-link" href="${caseUrl(c)}">${links.length > 1 ? `Case study: ${c.short || c.title}` : 'Read the case study'}</a>`).join('')}</div>` : ''}
        </div>
      </div>`;
  }

  R.changelog = (s, i) => {
    const all = S.changelog, n = S.changelogShown || 4;
    const shown = all.slice(0, n), older = all.slice(n);
    const groups = [...new Set(older.map(e => e.ver.split('.')[0]))];
    return `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>${S.changelogHeading || 'Changelog'}</h2>
        <div class="log">${shown.map(logEntry).join('')}</div>
        ${older.length ? `
        <details class="older">
          <summary class="btn btn-ghost"><span class="lbl-more">Show earlier versions (${older.length})</span><span class="lbl-less">Hide earlier versions</span></summary>
          ${groups.map(g => `
            <h4 class="phase"><b>${g}.x</b> ${(S.phases || {})[g] || ''}</h4>
            <div class="log">${older.filter(e => e.ver.split('.')[0] === g).map(logEntry).join('')}</div>`).join('')}
        </details>` : ''}
      </div>
    </section>`;
  };

  R.writing = (s, i) => `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>Work examples and articles</h2>
        <p class="lede">Real artefacts: specs, decks, and things I've written about building products.</p>
        <div class="writing">
          ${S.writing.map(w => `
            <a href="${w.url}" class="post reveal" target="_blank" rel="noopener">
              <span class="type ${w.type === 'Article' ? 't-article' : ''}">${w.type}</span>
              <h4>${w.title}</h4>
              <p>${w.blurb || ''}</p>
              <div class="src"><span>${w.source || ''}</span><span>${w.date || ''}</span></div>
            </a>`).join('')}
        </div>
      </div>
    </section>`;

  /* Short text with an inline "Read more" that reveals the continuation underneath. */
  const textMore = (short, more) => `
    <p class="rm-short">${short}${more ? ` <button type="button" class="rm-btn rm-open" aria-expanded="false">Read more</button>` : ''}</p>
    ${more ? `<div class="rm-more" hidden>${more}<button type="button" class="rm-btn rm-close">Show less</button></div>` : ''}`;

  R.approach = (s, i) => {
    const a = S.approach;
    return `
    <section id="${s.id}">
      <div class="wrap">
        <h2>${a.heading}</h2>
        ${a.sub ? `<p class="lede">${a.sub}</p>` : ''}
        <div class="method reveal">
          <div class="ppp">
            ${a.frame.map(f => `
              <div class="ppp-item">
                <span class="mono">${f.label}</span>
                <h4>${f.title}</h4>
                ${textMore(f.short, f.more)}
              </div>`).join('')}
          </div>
          <div class="aaa">
            <div class="stages">
              ${a.stages.map(st => `
                <div class="stage">
                  <div class="stage-body">
                    <h4>${st.name}</h4>
                    ${textMore(st.short, st.more)}
                  </div>
                  <div class="stage-d mono">${st.d}</div>
                </div>`).join('')}
            </div>
            ${a.loop ? `<p class="loop"><b aria-hidden="true">↻</b> ${a.loop}</p>` : ''}
          </div>
        </div>
      </div>
    </section>`;
  };

  R.toolkit = (s, i) => `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>Feature set</h2>
        <div class="matrix">
          ${S.toolkit.map(g => `
            <div class="group reveal"><h4>${g.group}</h4><p>${g.note}</p>
              ${g.skills.map(([n, l]) => `<div class="skill">${n}<span class="lvl">${[1, 2, 3, 4, 5].map(x => `<i class="${x <= l ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}
            </div>`).join('')}
        </div>
      </div>
    </section>`;

  const who = r => `
    <div class="who"><div><b>${r.name}</b><span>${r.role}</span></div></div>`;

  /* First paragraph shows; the rest sits behind "Read more". */
  const reviewText = paras => textMore(paras[0], paras.slice(1).map(p => `<p>${p}</p>`).join(''));

  /* ---------------- Specs page (specs.html) ---------------- */
  const ICONS = {
    kanban: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    bank: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    gov: '<path d="M4 20h16M6 20V10h12v10M12 4l7 6H5l7-6Z"/><path d="M10 20v-5h4v5"/>',
    bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/>',
    antenna: '<path d="M12 10v11M8 21h8"/><circle cx="12" cy="8" r="2"/><path d="M7.8 4.8a6 6 0 0 0 0 6.4M16.2 4.8a6 6 0 0 1 0 6.4"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    doc: '<path d="M14 3H6v18h12V7l-4-4Z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  };
  const icon = k => `<svg class="sp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;
  const toolTile = ([name, slug]) => `
    <div class="tool">
      ${slug ? `<span class="tool-ico" style="--ico:url('https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg')" aria-hidden="true"></span>`
             : `<span class="tool-ico tool-init" aria-hidden="true">${name.replace(/[^A-Za-z ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</span>`}
      <span class="tool-name">${name}</span>
    </div>`;

  function specsPage() {
    const sp = S.specs;
    const action = window.portfolioActionIcon;
    document.title = `Capabilities & credentials - ${S.person.name}`;
    const links = entries => entries.map(link => `<a class="quiet-link" href="${link.href}">${link.label}</a>`).join('');
    const capabilityIcons=['product-delivery','stakeholder-commercial','strategy-architecture','governance-quality'];
    const credential = name => {
      const badge = sp.badges.find(b => b.name === name);
      return `<li>${badge && badge.img ? `<img src="${encodeURI(badge.img)}" alt="" width="88" height="88" loading="lazy">` : '<span class="credential-dot" aria-hidden="true"></span>'}<span>${name}</span></li>`;
    };
    return `
    <section class="capabilities-hero"><div class="wrap">
      <a class="back" href="index.html#changelog">${action('left')} Experience</a>
      <div class="capabilities-hero-layout"><div class="capabilities-hero-copy"><h1>Capabilities &amp;<br><em>credentials.</em></h1><p class="lede">${sp.lead}</p><p class="capabilities-breadth">From strategy and large programme delivery to software engineering and service management.</p></div>
      <figure class="capability-map-art">${window.portfolioCapabilityMotion()}</figure></div>
      <nav class="capabilities-nav" aria-label="On this page"><a href="#capabilities">Capabilities</a><a href="#industries">Industries</a><a href="#credentials">Credentials</a><a href="#tools">Tools</a></nav>
    </div></section>
    <section class="capabilities-section" id="capabilities"><div class="wrap">
      <h2>What I bring.</h2>
      <div class="capabilities-list">${sp.capabilities.map((g,i) => `<article class="capability-chapter"><div class="capability-heading"><div class="capability-heading-meta"><img class="capability-heading-icon" src="assets/capability-icons/watercolour-v002/${capabilityIcons[i]}.svg" width="48" height="48" alt="" aria-hidden="true"></div><h3>${g.titleLines?g.titleLines.map(line=>`<span class="capability-heading-line">${line}</span>`).join(''):g.title}</h3>${g.focus?`<p class="capability-heading-focus">${g.focus}</p>`:''}</div><div class="capability-copy"><p>${g.description}</p><ul>${g.strengths.map(item => `<li>${item}</li>`).join('')}</ul><div class="capability-evidence">${links(g.evidence)}</div></div></article>`).join('')}</div>

    </div></section>
    <section class="capabilities-section" id="industries"><div class="wrap"><div class="capabilities-section-heading"><h2>Across nine industries.</h2></div>
      ${window.portfolioIndustryGrid(sp.industries)}
    </div></section>
    <section class="capabilities-section" id="credentials"><div class="wrap"><h2>Credentials that support the work.</h2>
      <div class="capabilities-credentials">${sp.certifications.map(g => `<article><h3>${g.group}</h3>${g.note?`<p class="credential-note">${g.note}</p>`:''}<ul>${g.items.map(credential).join('')}</ul></article>`).join('')}</div>
      ${sp.historicalTraining?.length?`<details class="capabilities-detail"><summary>Earlier professional training</summary><div class="capabilities-detail-grid">${sp.historicalTraining.map(g=>`<div><h3>${g.group}</h3><ul>${g.items.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div></details>`:''}
      <h3 class="capabilities-education-title">Education</h3><p class="capabilities-intro">${sp.educationIntro}</p>
      <div class="cred-edu">${sp.education.map(e=>`<article class="edu-card"><div class="edu-top">${e.logo ? `<img src="${encodeURI(e.logo)}" alt="" width="52" height="52" loading="lazy">`:''}<div><h3>${e.degree}</h3><p>${e.school} &middot; ${e.years}</p>${e.result?`<span class="edu-result">${e.result}</span>`:''}</div></div>${e.modules?`<details class="edu-mods"><summary>Course modules</summary><dl>${e.modules.map(([g,m])=>`<dt>${g}</dt><dd>${m}</dd>`).join('')}</dl></details>`:''}</article>`).join('')}</div>
    </div></section>
    <section class="capabilities-section" id="tools"><div class="wrap"><h2>Tools &amp; technologies across the transformation lifecycle.</h2><p class="capabilities-intro">Tools and technologies used across discovery, architecture, delivery and operations, including earlier engineering experience.</p>
      <div class="capabilities-tools">${sp.tools.map(g=>`<div><h3>${g.group}</h3><ul>${g.items.map(([name])=>`<li>${name}</li>`).join('')}</ul></div>`).join('')}</div>
    </div></section>
    <section class="capabilities-close"><div class="wrap"><h2>See these capabilities in practice.</h2><div><a class="btn btn-primary" href="cases.html">Explore selected work</a>${window.portfolioCVDownloads(S.person)}</div></div></section>`;
  }

  R.reviews = (s, i) => {
    const rv = S.reviews;
    const total = rv.featured.length + rv.more.length;
    return `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>${rv.heading}</h2>
        ${rv.sub ? `<p class="lede">${rv.sub}</p>` : ''}
        <div class="reviews">
          ${rv.featured.map(r => `
            <figure class="review reveal">
              <blockquote class="pull">“${r.pull}”</blockquote>
              ${who(r)}
              <details class="rev-full"><summary><span class="lbl-more">Read full recommendation</span><span class="lbl-less">Hide full recommendation</span></summary>
                ${r.text.map(p => `<p>${p}</p>`).join('')}
              </details>
            </figure>`).join('')}
        </div>
        <details class="rev-all">
          <summary class="btn btn-ghost"><span class="lbl-more">Show all ${total} recommendations</span><span class="lbl-less">Show fewer</span></summary>
          <div class="rev-grid">
            ${rv.more.map(r => `
              <figure class="rev-card">
                ${who(r)}
                <div class="rev-body">${reviewText(r.text)}</div>
              </figure>`).join('')}
          </div>
        </details>
        ${rv.linkedin ? `<p class="rev-source">From my LinkedIn recommendations. <a class="inline-link" href="${rv.linkedin}" target="_blank" rel="noopener">View my LinkedIn profile ${window.portfolioActionIcon("linkedin")}</a></p>` : ''}
      </div>
    </section>`;
  };

  R.roadmap = (s, i) => `
    <section id="${s.id}">
      <div class="wrap">
        ${eyebrow(i, s.label)}
        <h2>What I'm working on next</h2>
        <div class="board">
          ${Object.entries(S.roadmap).map(([col, items]) => `
            <div class="col"><div class="col-h"><b>${col}</b></div>
              ${items.map(([k, t, p]) => `<div class="ticket reveal"><span class="mono">${k}</span><b>${t}</b><p>${p}</p></div>`).join('')}
            </div>`).join('')}
        </div>
      </div>
    </section>`;

  R.contact = (s, i) => {
    const c = S.contact, p = S.person;
    return `
    <section class="contact" id="${s.id}">
      <div class="wrap">
        <div class="cta-card reveal">
          <div style="position:relative;z-index:1">
            ${c.photo ? `<img class="cta-photo" src="${c.photo}" alt="${p.name}">` : ''}
            ${eyebrow(i, s.label)}
            <h2>${c.headline}</h2>
            <p class="lede">${c.sub}</p>
            ${c.location ? `<p class="cta-loc">${c.location}</p>` : ''}
            ${c.cta ? `<div class="cta-row" style="margin-top:28px"><a href="${c.cta.url}" class="btn btn-accent">${c.cta.label}</a></div>` : ''}
          </div>
          <div class="cta-list">
            ${p.links.map(l => `<a href="${l.url}">${l.name}<span>${l.handle || ''}</span></a>`).join('')}
            ${p.resume ? `<a href="${p.resume}">Resume<span>PDF</span></a>` : ''}
          </div>
        </div>
      </div>
    </section>`;
  };

  /* ---------------- Case study page ---------------- */
  /* New case study layout (layout: 'v2'): header with logo, tinted hero numbers, fact cards, partner logos,
     quote, then the story as icon cards (long sections full width) behind "Read the full story". Wording unchanged. */
  function caseHeading(c) {
    return `<div class="case-heading-layout"><div class="case-heading-copy">
      <h1>${c.title}</h1>
    </div><div class="case-company-identity">
      ${c.logo ? `<img src="${encodeURI(c.logo)}" alt="">` : ''}
      <b>${c.identityLabel || c.company}</b>
    </div></div>`;
  }

  function casePageV2(c, next) {
    const editorialClass = {'reward-gmm':'gmm-case',olcs:'doe-case','liberty-equine':'liberty-case','service-hive':'hive-case','hr-coc':'coc-case','copyrite-genuscan':'genuscan-case'}[c.id];
    const caseClass = editorialClass ? `${editorialClass} editorial-case` : '';
    const blockText = b => [].concat(b.p).map(t => t.trim().startsWith('<') ? t : `<p>${t}</p>`).join('');
    const isLong = b => [].concat(b.p).join(' ').replace(/<[^>]+>/g, '').length > 520 || [].concat(b.p).some(t => /<(ol|ul)\b/.test(t));
    const quotes = [c.quote, c.quote2].filter(Boolean);
    // Short sections pair up two per row; a short one without a short neighbour goes full width (no half-empty rows).
    const story = c.story || [];
    const contentsHeadings = {
      'reward-gmm':['From concept to flagship global platform','Product leadership and the golden thread','Impact and commercial outcomes','Media coverage'],
      'service-hive':['The challenge','Architecture & Smart Resolutions','Outcomes & impact','Reflection'],
      'liberty-equine':['The challenge','Vision & strategic decisions','Outcomes & impact','Reflection'],
      'copyrite-genuscan':['The challenge','Approach & key decisions','Outcomes & impact','Reflection'],
      'hr-coc':['The challenge','Key decisions','Outcomes','What I learned'],
      olcs:['Diagnosis and constraints','What I built and changed','Outcomes','What I learned']
    };
    const labels = c.id === 'reward-gmm' ? ['Challenge','Decisions','Outcomes','Media'] : ['Challenge','Decisions','Outcomes','Lessons'];
    const contents = [['Overview','case-overview'],...(contentsHeadings[c.id] || []).flatMap((heading,i) => {
      const index = story.findIndex(block => block.h === heading);
      return index < 0 ? [] : [[labels[i],`case-section-${index+1}`]];
    })];
    const contentsLinks = () => contents.map(([label,id])=>`<a class="case-contents-link" href="#${id}">${label}</a>`).join('');
    const wide = story.map(isLong);
    for (let k = 0; k < story.length; k++) {
      if (wide[k]) continue;
      if (k + 1 < story.length && !wide[k + 1]) { k++; continue; }
      wide[k] = true;
    }
    return `
    <div class="case-reading-layout"><aside class="case-contents" aria-label="Case study contents"><nav class="case-contents-desktop" aria-label="On this page"><p>On this page</p>${contentsLinks()}</nav><details class="case-contents-mobile"><summary>On this page</summary><nav aria-label="On this page">${contentsLinks()}</nav></details></aside><div class="case-reading-content">
    <section class="cs2-head ${caseClass} animator-case-overview" id="case-overview" tabindex="-1">
      <div class="wrap">
        <a class="back" href="cases.html">${window.portfolioActionIcon('left')} All case studies</a>
        ${caseHeading(c)}
        ${c.heroStats ? `<div class="cs2-hero">${c.heroStats.map(([v, l], index) => `<div><b>${c.id === "hr-coc" ? `<img class="coc-result-icon" src="assets/coc-local/${["annual-capacity", "incremental-releases", "operating-footprint"][index]}.svg" alt="" width="34" height="34">` : ""}${v}</b><p>${l}</p></div>`).join('')}</div>` : ''}
        ${c.facts ? `<div class="cs2-facts">${c.facts.map(([v, l], index) => `<div><b>${c.id === "service-hive" ? `<img class="hive-result-icon" src="assets/service-hive-results/${["handoff", "root-causes", "cardholders", "revenue"][index]}.svg" alt="" width="30" height="30">` : ""}${v}</b><span>${l}</span></div>`).join('')}</div>` : ''}
      </div>
    </section>
    <section class="cs2-story-sec ${caseClass}">
      <div class="wrap">
        <div class="cs2-story-head">
          <h2>${c.id === 'reward-gmm' ? 'From concept to flagship global platform' : c.id === 'olcs' ? 'From complex policy to a clearer service' : c.id === 'liberty-equine' ? 'From manual underwriting to a broker product' : c.id === 'service-hive' ? 'From fragmented support to global servicing' : c.id === 'hr-coc' ? 'From manual tracking to intelligent automation' : c.id === 'copyrite-genuscan' ? 'From an idea to customer rollout' : 'The full story'}</h2>
          ${!editorialClass?`<button type="button" class="cs2-toggle" aria-expanded="true" aria-controls="cs2-story">
            <span class="lbl-more">Read the full story</span><span class="lbl-less">Hide the full story</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </button>`:''}
        </div>
        <div class="cs2-story is-open" id="cs2-story"><div>
          <div class="cs2-steps">
            ${story.map((b, k) => `
              <article class="cs2-step" id="case-section-${k+1}" tabindex="-1">
                <span class="cs2-ic">${icon((c.storyIcons || {})[b.h] || 'doc')}</span>
                ${c.id === 'reward-gmm' && k === 0 ? '' : `<h3>${b.h}</h3>`}
                ${blockText(b)}
              </article>${c.id === 'service-hive' && b.h === 'Vision & operating model' ? `<figure class="service-hive-team-visual"><picture><source media="(max-width:640px)" srcset="assets/service-hive-team-mobile-colour-approved-v003.webp" width="780" height="634"><img src="assets/service-hive-team-colour-approved-v003.webp" width="1700" height="1162" alt="Service Hive brings together business operations, product owners, architects, product designers and engineers." loading="lazy"></picture></figure>` : ''}${c.id === 'reward-gmm' && b.h === 'From concept to flagship global platform' ? `<div class="gmm-story-visual"><div class="gmm-visual-heading"><p class="section-label">The loyalty platform</p><h2>Connecting retailers, banks and consumers.</h2></div>${window.portfolioGmmEcosystem()}</div>` : ''}${c.id === 'reward-gmm' && b.h === 'Platform architecture and commercial design' ? window.portfolioGmmVisuals() : ''}`).join('')}
          </div>
          ${quotes.length || c.partners || c.recognition ? `<div class="cs2-endorse">
          ${quotes.map(q => `
          <figure class="cs2-quote">
            <blockquote>“${q.text}”</blockquote>
            <figcaption><b>${q.name}</b> · ${q.role}${q.source ? ` · <small>${q.source}</small>` : ''}</figcaption>
          </figure>`).join('')}
          ${c.partners ? `
          <div class="cs2-partners">
            <span class="cs2-label">${c.partnersLabel || 'Partners'}</span>
            <div class="cs2-plist">${c.partners.map(([n, logo]) => `<div class="pp">${logo ? `<img src="${encodeURI(logo)}" alt="">` : `<i>${n.slice(0, 2)}</i>`}<b>${n}</b></div>`).join('')}</div>
          </div>` : ''}
          ${c.recognition ? `
          <div class="cs2-partners">
            <span class="cs2-label">Recognition</span>
            <div class="cs2-plist">${c.recognition.map(r => `<div class="pp"><i class="rec">${icon('star')}</i><b>${r}</b></div>`).join('')}</div>
          </div>` : ''}
          </div>` : ''}
        </div></div>
      </div>
    </section>
    ${next && next !== c ? `
    <section class="contact">
      <div class="wrap">
        <a class="cs-next" href="${caseUrl(next)}"><div><span class="mono" style="color:var(--muted)">Next case study</span><b>${next.title}</b></div><span class="more"></span></a>
      </div>
    </section>` : ''}</div></div>`;
  }

  function casePage() {
    const id = document.body.dataset.caseId || new URLSearchParams(location.search).get('id');
    const idx = S.cases.findIndex(c => c.id === id);
    const c = S.cases[idx];
    if (!c) return `<section><div class="wrap"><a class="back" href="cases.html">${window.portfolioActionIcon('left')} All case studies</a><h2>Case study not found</h2></div></section>`;
    document.title = `${c.title} | ${S.person.name}`;
    const next = S.cases[(idx + 1) % S.cases.length];
    if (c.layout === 'v2') return casePageV2(c, next);
    const facts = [['Timeline', c.timeline]].filter(x => x[1]);
    const results = c.results || (c.metric ? [c.metric] : []);
    return `
    <section class="cs-head">
      <div class="wrap">
        <a class="back" href="cases.html">${window.portfolioActionIcon('left')} All case studies</a>
        ${caseHeading(c)}
        ${c.summary ? `<p class="lede">${c.summary}</p>` : ''}
        ${facts.length ? `<div class="cs-facts">${facts.map(([k, v]) => `<div><span>${k}</span>${v}</div>`).join('')}</div>` : ''}
        ${results.length ? `<div class="cs-results">${results.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>` : ''}
      </div>
    </section>
    <section>
      <div class="wrap cs-body">
        ${c.story && c.story.length
          ? c.story.map(b => `<div class="cs-block reveal"><h3>${b.h}</h3>${[].concat(b.p).map(t => t.trim().startsWith('<') ? t : `<p>${t}</p>`).join('')}${b.img ? `<img src="${b.img}" alt="${b.alt || ''}">` : ''}</div>`).join('')
          : `<p class="cs-pending">Full write-up coming soon.</p>`}
        ${[c.quote, c.quote2].filter(Boolean).map(q => `
        <figure class="cs-quote reveal">
          <blockquote>“${q.text}”</blockquote>
          <figcaption><b>${q.name}</b><span>${q.role}</span>${q.source ? `<small>${q.source}</small>` : ''}</figcaption>
        </figure>`).join('')}
      </div>
    </section>
    ${next && next !== c ? `
    <section class="contact">
      <div class="wrap">
        <a class="cs-next" href="${caseUrl(next)}"><div><span class="mono" style="color:var(--muted)">Next case study</span><b>${next.title}</b></div><span class="more"></span></a>
      </div>
    </section>` : ''}`;
  }


  function approachPage() {
    document.title = `My approach | ${S.person.name}`;
    const frame = S.approach.frame;
    const processDiagram = `<figure class="approach-process-visual"><button type="button" class="diagram-zoom-trigger" aria-haspopup="dialog" aria-controls="leadership-diagram-dialog" aria-label="Enlarge the product leadership diagram"><picture><source media="(max-width:640px)" srcset="assets/approach-process-mobile-approved-390-v005.webp" width="780" height="1170"><img src="assets/approach-process-desktop-comic-neue-regular-v003.webp" width="2200" height="1080" alt="Hands-on product leadership: set direction, shape the product, engineer for scale, deliver and evolve, with continuous learning. Responsible AI underpins every stage; human-led."></picture></button><figcaption class="diagram-zoom-hint"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6"/></svg> Click to enlarge</figcaption></figure><dialog id="leadership-diagram-dialog" class="diagram-dialog" aria-labelledby="leadership-diagram-title"><div class="diagram-dialog-heading"><h2 id="leadership-diagram-title">Hands-on product leadership</h2><button type="button" class="diagram-dialog-close" aria-label="Close enlarged diagram" autofocus>×</button></div><picture><source media="(max-width:640px)" srcset="assets/approach-process-mobile-approved-390-v005.webp" width="780" height="1170"><img src="assets/approach-process-desktop-comic-neue-regular-v003.webp" width="2200" height="1080" alt="Hands-on product leadership: set direction, shape the product, engineer for scale, deliver and evolve, with continuous learning. Responsible AI underpins every stage; human-led."></picture><a class="diagram-download-link" href="assets/approach-process-desktop-comic-neue-regular-v003.webp" target="_blank" rel="noopener">Open original image</a></dialog>`;
    const chapters = frame.map((item, index) => `<section class="approach-chapter" id="approach-${item.label.toLowerCase()}"><div class="wrap approach-chapter-layout"><header><p class="section-label">${item.label}</p><h2>${item.title}</h2></header><div class="approach-chapter-copy"><p class="approach-chapter-lead">${item.short}</p>${item.more}${item.label==='Process'?`<div class="approach-delivery-stages">${S.approach.stages.map((stage,i)=>`<article><div class="approach-stage-heading"><span>0${i+1}</span><h3>${stage.name}</h3><small>${stage.d}</small></div><p>${stage.short}</p>${stage.more}</article>`).join('')}</div><p class="approach-feedback">${S.approach.loop}</p>`:''}</div>${item.label==='Process'?processDiagram:''}</div></section>`).join('');
    return `<section class="approach-intro approach-redesign"><div class="wrap"><a class="quiet-link back-navigation" href="index.html#approach">${window.portfolioActionIcon('left')} Back to Leadership</a><p class="section-label">How I work</p><h1>A clear direction.<br><em>A system for delivery.</em></h1><nav class="approach-contents" aria-label="My approach sections">${frame.map(item=>`<a href="#approach-${item.label.toLowerCase()}">${item.label} ${window.portfolioActionIcon('down')}</a>`).join('')}</nav></div></section>${chapters}<section class="approach-evidence"><div class="wrap"><div><p class="section-label">In practice</p><h2>See the decisions.<br>And what changed.</h2></div><a class="btn btn-primary" href="cases.html">Explore the case studies</a></div></section>`;
  }
  /* ---------------- Mount ---------------- */
  const normaliseCaseLinks = html => window.portfolioHeadingStyle(S.cases.reduce((result, c) => result.replaceAll(`href="case.html?id=${encodeURIComponent(c.id)}"`, `href="case-${c.id}.html"`), html));
  function articlesPage(){const categories=[...new Set((S.articles||[]).map(article=>article.category))];return `<section class="articles-page-intro"><div class="wrap"><a class="quiet-link back-navigation" href="index.html">${window.portfolioActionIcon('left')} Back to home</a><h1>Articles <em>&amp; ideas</em><span class="articles-title-dot" aria-hidden="true">.</span></h1><p>Lessons from product leadership, transformation and putting AI to work.</p></div></section><section class="portfolio-articles articles-page-list" aria-label="Published articles"><div class="wrap"><div class="article-toolbar"><div class="article-filters" role="group" aria-label="Filter articles by topic"><button type="button" class="article-filter" data-article-filter="all" aria-pressed="true">All articles</button>${categories.map(category=>`<button type="button" class="article-filter" data-article-filter="${category}" aria-pressed="false">${category}</button>`).join('')}</div><p id="article-result-count" role="status" aria-live="polite">${S.articles.length} articles</p></div><div class="article-list article-card-grid">${window.portfolioArticleCards(S.articles)}</div></div></section>`;}

  const legacyCase = page === 'case' && !document.body.dataset.caseId && S.cases.find(c => c.id === new URLSearchParams(location.search).get('id'));
  if (legacyCase && typeof location.replace === 'function') {
    location.replace(`case-${legacyCase.id}.html${location.hash || ''}`);
    return;
  }
  if (document.body.dataset.prerendered !== 'true') {
  document.querySelector('.rail').innerHTML = window.portfolioHeader ? window.portfolioHeader(S, page) : rail();
  const main = document.querySelector('main');
  main.innerHTML = (onHome
    ? (window.portfolioHome ? window.portfolioHome(S) : live.map((s, i) => (R[s.type] ? R[s.type](s, i) : '')).join(''))
    : page === 'articles' ? articlesPage() : page === 'approach' ? approachPage() : page === 'cases' ? casesPage() : page === 'specs' ? specsPage() : casePage())
    + `<footer><span>© ${new Date().getFullYear()} ${S.person.name}</span>${onHome ? '' : `<a href="${S.person.links[0].url}" target="_blank" rel="noopener">LinkedIn ${window.portfolioActionIcon("linkedin")}</a>`}</footer>`;
  main.innerHTML = normaliseCaseLinks(main.innerHTML);
  if (onHome) main.innerHTML = main.innerHTML.replace(/<span class="heading-stop" aria-hidden="true">\.<\/span>/g, '');
  }

  if (onHome && typeof history !== 'undefined' && typeof getComputedStyle === 'function') {
    portfolioInstallCapabilityNavigation(() => normaliseCaseLinks(specsPage()) + `<footer><span>© ${new Date().getFullYear()} ${S.person.name}</span><a href="${S.person.links[0].url}" target="_blank" rel="noopener">LinkedIn ${window.portfolioActionIcon('linkedin')}</a></footer>`);
  }

  /* Local-only review opt-in; public pages always follow the system preference. */
  if (location.protocol === 'file:' && new URLSearchParams(location.search).get('motion') === 'on') {
    document.documentElement.dataset.motionPreview = 'true';
    document.querySelectorAll('a[href]').forEach(link => {
      const destination = new URL(link.getAttribute('href'), location.href);
      if (destination.protocol === 'file:' && destination.pathname.endsWith('.html')) {
        destination.searchParams.set('motion', 'on');
        link.href = destination.href;
      }
    });
  }

  /* Career stages switch in place; selection never scrolls the page. */
  if (onHome) {
    const tabs = [...document.querySelectorAll('.career-milestone[role="tab"]')];
    const revealCareer = (tab, animate = true) => {
      const viewport = document.querySelector('.career-journey-visual');
      if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
      const left = tab.offsetLeft, right = left + tab.offsetWidth;
      const current = viewport.scrollLeft;
      const target = left < current ? left : right > current + viewport.clientWidth ? right - viewport.clientWidth : current;
      if (target !== current) viewport.scrollTo({left: target, behavior: animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto'});
    };
    const selectCareer = (tab, updateUrl = true) => {
      const timeline = document.querySelector('.career-journey-visual');
      const anchorTop = timeline && typeof timeline.getBoundingClientRect === 'function' ? timeline.getBoundingClientRect().top : null;
      const target = document.getElementById(tab.getAttribute('aria-controls'));
      const changed = target.hidden;
      tabs.forEach(item => {
        const selected = item === tab;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        if (changed || !updateUrl) panel.classList.remove('career-fade-in');
        panel.hidden = !selected;
      });
      if (changed && updateUrl && (document.documentElement?.dataset?.motionPreview === 'true' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        void target.offsetWidth;
        target.classList.add('career-fade-in');
      }
      if (updateUrl) history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
      revealCareer(tab, updateUrl);
      if (updateUrl && anchorTop !== null && typeof window.scrollBy === 'function') {
        const restore = () => { const shift = timeline.getBoundingClientRect().top - anchorTop; if (Math.abs(shift) > 0.5) window.scrollBy(0, shift); };
        restore();
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(restore);
      }
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectCareer(tab));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        selectCareer(tabs[next]);
        tabs[next].focus({preventScroll: true});
      });
    });
    const requestedCareerHash = location.hash === '#experience-ai' ? '#experience-product' : location.hash;
    const initialTab = tabs.find(tab => '#' + tab.getAttribute('aria-controls') === requestedCareerHash);
    if (initialTab) selectCareer(initialTab, false);
    else {
      const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
      if (selected) revealCareer(selected, false);
    }
  }

  /* Diagram animation runs once after the artwork is loaded and enters view. */
  const motionDiagrams = [...document.querySelectorAll('[data-diagram-motion]')];
  if (motionDiagrams.length && typeof window.matchMedia === 'function') {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const previewMotion = document.documentElement?.dataset?.motionPreview === 'true';
    const motionAllowed = () => previewMotion || !preference.matches;
    if (motionAllowed() && typeof IntersectionObserver !== 'undefined') {
      const motionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          if (motionAllowed()) entry.target.classList.add('motion-is-playing');
          motionObserver.unobserve(entry.target);
        });
      }, {threshold:0.3});
      motionDiagrams.forEach(diagram => {
        const images = [...diagram.querySelectorAll('img')];
        Promise.all(images.map(img => img.complete ? Promise.resolve() : new Promise(resolve => {
          img.addEventListener('load', resolve, {once:true});
          img.addEventListener('error', resolve, {once:true});
        }))).then(() => {
          if (motionAllowed()) motionObserver.observe(diagram);
        });
      });
      preference.addEventListener?.('change', () => {
        if (!motionAllowed()) motionDiagrams.forEach(diagram => diagram.classList.remove('motion-is-playing'));
      });
    }
  }

  /* Case contents: close the mobile disclosure and reveal a collapsed story before following anchors. */
  document.querySelectorAll('.case-contents-link').forEach(link => link.addEventListener('click', () => {
    const target = document.getElementById(link.getAttribute('href').slice(1));
    const story = target && target.closest('.cs2-story');
    if (story) {
      story.classList.add('is-open');
      const toggle = document.querySelector('.cs2-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
    const mobile = document.querySelector('.case-contents-mobile');
    if (mobile) mobile.open = false;
  }));

  /* Responsive navigation */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mobileMenu.hidden = !open;
    });
    mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) { mobileMenu.hidden = true; menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open navigation'); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobileMenu.hidden) { mobileMenu.hidden = true; menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open navigation'); menuToggle.focus(); } });
  }

  /* Diagram enlargement: native modal handles focus containment and Escape. */
  const diagramTrigger = document.querySelector('.diagram-zoom-trigger');
  const diagramDialog = document.getElementById('leadership-diagram-dialog');
  if (diagramTrigger && diagramDialog && typeof diagramDialog.showModal === 'function') {
    const closeDiagram = () => diagramDialog.close();
    diagramTrigger.addEventListener('click', () => diagramDialog.showModal());
    diagramDialog.querySelector('.diagram-dialog-close').addEventListener('click', closeDiagram);
    diagramDialog.addEventListener('click', event => {
      if (event.target !== diagramDialog) return;
      const bounds = diagramDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDiagram();
    });
    diagramDialog.addEventListener('close', () => diagramTrigger.focus({preventScroll:true}));
  }

  /* Active nav on scroll (home only) */
  if (onHome) {
    const links = document.querySelectorAll('.nav a');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.dataset.id === e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    live.forEach(s => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    if (location.hash && document.body.dataset.prerendered !== 'true') { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView({behavior:'instant'}); }
  }

  /* Case study v2: "Read the full story" toggle */
  document.addEventListener('click', e => {
    const t = e.target.closest('.cs2-toggle');
    if (!t) return;
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-open', open);
  });

  /* Inline "Read more" / "Show less" */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.rm-btn');
    if (!btn) return;
    const box = btn.closest('.ppp-item, .stage-body, .rev-body') || btn.parentElement.parentElement;
    const open = btn.classList.contains('rm-open');
    box.querySelector('.rm-more').hidden = !open;
    const opener = box.querySelector('.rm-open');
    opener.hidden = open;
    opener.setAttribute('aria-expanded', String(open));
    if (!open) opener.focus();
  });

  /* Reveal on scroll */
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => rev.observe(el));

  /* Visitor stats (GoatCounter: no cookies, no banner). Only on the live site, only when a code is set. */
  const gc = S.analytics && S.analytics.goatcounter;
  if (false && gc && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${gc}.goatcounter.com/count`;
    document.body.appendChild(s);
  }
})();


/* CoC illustration expansion is local to pages with release images. */
(()=>{if(document.body.dataset.caseId!=='hr-coc')return;const triggers=document.querySelectorAll('[data-coc-image]');if(!triggers.length)return;const dialog=document.createElement('dialog');dialog.className='coc-image-dialog';dialog.setAttribute('aria-label','Expanded release illustration');dialog.innerHTML='<div class="coc-dialog-head"><p></p><button type="button">Close</button></div><img alt="">';document.body.append(dialog);let opener=null,overflow='';const image=dialog.querySelector('img'),title=dialog.querySelector('p'),close=dialog.querySelector('button');triggers.forEach(button=>button.addEventListener('click',()=>{opener=button;image.src=button.dataset.cocImage;image.alt=button.querySelector('img').alt;title.textContent=button.dataset.cocTitle;overflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';close.focus()}));close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow=overflow;opener?.focus({preventScroll:true})});})();
/* Download CV menus: close on Escape (focus returns to the button) and on a click or tap outside. */
(()=>{
  const openMenus=()=>document.querySelectorAll('details.cv-downloads[open]');
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;openMenus().forEach(d=>{d.open=false;d.querySelector('summary')?.focus();});});
  document.addEventListener('click',e=>{openMenus().forEach(d=>{if(!d.contains(e.target))d.open=false;});});
})();
