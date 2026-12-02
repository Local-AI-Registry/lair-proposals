window.ANCH={"ba":"home","dg1":"home","dg2":"home","glow":"home","meet-rowen":"home","homeProducts":"home","revRow":"home","revPrev":"home","revNext":"home","wp-summary":"white-paper","wp-refs":"white-paper","copyCite":"white-paper","ingCount":"ingredients","ingTabs":"ingredients","jobTabs":"ingredients","ingGrid":"ingredients","rowenReviewed":"dr-rowen","shopProducts":"shop","sets":"shop","gift-cards":"shop","pdpIng":"facebrella","answerGroups":"answers","journalGrid":"journal","glossary":"glossary","helpGrid":"help","privacy-0":"privacy","privacy-1":"privacy","privacy-2":"privacy","privacy-3":"privacy","privacy-4":"privacy","privacy-5":"privacy","privacy-6":"privacy","privacy-7":"privacy","privacy-8":"privacy","privacy-9":"privacy","privacy-10":"privacy","privacy-11":"privacy","terms-0":"terms","terms-1":"terms","terms-2":"terms","terms-3":"terms","terms-4":"terms","terms-5":"terms","terms-6":"terms","terms-7":"terms","terms-8":"terms","terms-9":"terms","terms-10":"terms","terms-11":"terms","terms-12":"terms","terms-13":"terms","terms-14":"terms","terms-15":"terms","terms-16":"terms","terms-17":"terms","terms-18":"terms","terms-19":"terms","terms-20":"terms","shipping-0":"shipping","shipping-1":"shipping","shipping-2":"shipping","shipping-3":"shipping","shipping-4":"shipping","returns-0":"returns","returns-1":"returns","returns-2":"returns","returns-3":"returns","returns-4":"returns","tbyb-0":"try-before-you-buy","tbyb-1":"try-before-you-buy","tbyb-2":"try-before-you-buy","tbyb-3":"try-before-you-buy","tbyb-4":"try-before-you-buy","tbyb-5":"try-before-you-buy","tbyb-6":"try-before-you-buy","tbyb-7":"try-before-you-buy","tbyb-8":"try-before-you-buy","tbyb-9":"try-before-you-buy"};
const SHOPBASE='https://www.shopmamasol.com';
const PURL={facebrella:'/products/100-mineral-moisturizing-sunscreen-spf-30',tints:'/products/facebrella-tint-100-mineral-glow-serum-spf-45-pa',eyebrella:'/products/eyebrella-100-mineral-tinted-eye-brightener-corrector-spf-45',lipbrella:'/products/lipbrella-100-mineral-tinted-lip-oil-spf-20',bodybrella:'/products/bodybrella-100-mineral-hydrating-milk-spf-40'};
const SHOPURL=t=>{const v=(t.dataset.cart||'').toLowerCase();if(v==='1')return SHOPBASE+'/cart';
 const pg=((document.querySelector('.page.on')||{}).id||'').slice(2);
 const hit=Object.keys(PURL).find(k=>v.includes(k==='tints'?'tints':k));
 if(hit&&!(hit==='facebrella'&&v.includes('tints')))return SHOPBASE+PURL[hit];
 if(PURL[pg])return SHOPBASE+PURL[pg];
 return SHOPBASE+'/collections/all'};
const RELP={facebrella:['FACEBRELLA™','100% Mineral Moisturizing Sunscreen SPF 30','p-facebrella'],tints:['FACEBRELLA™ TINTS','100% Mineral Tinted Glow Serum SPF 45','p-tints-light'],eyebrella:['EYEBRELLA™','Mineral Under-Eye Brightener & Corrector SPF 45','p-eyebrella-light'],lipbrella:['LIPBRELLA™','100% Mineral Tinted Lip Oil SPF 20','p-lipbrella-rise'],bodybrella:['BODYBRELLA™','100% Mineral Hydrating Milk SPF 40','p-bodybrella']};
const REL=q=>{q=q.toLowerCase();const k=/lip/.test(q)?'lipbrella':/eye/.test(q)?'eyebrella':/makeup|dark spot|melasma|tint/.test(q)?'tints':/body|reef|beach/.test(q)?'bodybrella':'facebrella';const r=RELP[k];
 return `<div class="rel"><span class="win rel-win"><img loading="lazy" decoding="async" src="assets/img/${r[2]}.webp" alt="${r[0]}"></span><div><span class="tag">Biological Suncare™</span><h3>${r[0]}</h3><p class="small">${r[1]}</p><a class="btn" href="#${k}">Learn more</a> <a class="btn ol" href="${SHOPBASE+PURL[k]}" target="_blank" rel="noopener">Shop now</a></div></div>`};
const $=id=>document.getElementById(id)||document.createElement("div");
const P=[
 {id:'facebrella',n:'FACEBRELLA™',d:'100% Mineral Moisturizing Sunscreen SPF 30',c:'FaceSOL Complex™',p:'$48'},
 {id:'tints',n:'FACEBRELLA™ TINTS',d:'100% Mineral Tinted Glow Serum SPF 45 / PA++++',c:'FaceSOL Complex II™',p:'$48'},
 {id:'eyebrella',n:'EYEBRELLA™',d:'Mineral Under-Eye Brightener & Corrector SPF 45',c:'EyeSOL Complex™',p:'$36'},
 {id:'lipbrella',n:'LIPBRELLA™',d:'100% Mineral Tinted Lip Oil SPF 20',c:'LipSOL Complex™',p:'$34'},
 {id:'bodybrella',n:'BODYBRELLA™',d:'100% Mineral Hydrating Milk SPF 40',c:'BodySOL Complex™',p:'$44'}];
const IMG={"BODYBRELLA": "assets/img/p-bodybrella.webp", "EYEBRELLA-dark": "assets/img/p-eyebrella-dark.webp", "EYEBRELLA-fair": "assets/img/p-eyebrella-fair.webp", "EYEBRELLA-light": "assets/img/p-eyebrella-light.webp", "EYEBRELLA-medium": "assets/img/p-eyebrella-medium.webp", "FACE+LIP": "assets/img/p-face-lip.webp", "FACE+TINTS": "assets/img/p-face-tints.webp", "FACE+TINTS+EYE": "assets/img/p-face-tints-eye.webp", "FACE+TINTS+EYE+LIP": "assets/img/p-face-tints-eye-lip.webp", "FACEBRELLA": "assets/img/p-facebrella.webp", "FULL-LINE": "assets/img/p-full-line.webp", "LIP-DUO": "assets/img/p-lip-duo.webp", "LIPBRELLA-rise": "assets/img/p-lipbrella-rise.webp", "LIPBRELLA-shine": "assets/img/p-lipbrella-shine.webp", "TINT+BRUSH": "assets/img/p-tint-brush.webp", "TINT+EYE": "assets/img/p-tint-eye.webp", "TINT+EYE+BRUSH": "assets/img/p-tint-eye-brush.webp", "TINT+EYE+LIP": "assets/img/p-tint-eye-lip.webp", "TINT+LIP": "assets/img/p-tint-lip.webp", "TINTS-dark": "assets/img/p-tints-dark.webp", "TINTS-fair": "assets/img/p-tints-fair.webp", "TINTS-light": "assets/img/p-tints-light.webp", "TINTS-medium": "assets/img/p-tints-medium.webp"};const PIMG={facebrella:'FACEBRELLA',tints:'TINTS-light',eyebrella:'EYEBRELLA-light',lipbrella:'LIPBRELLA-rise',bodybrella:'BODYBRELLA'};const pimg=(x,ar)=>`<img src="${IMG[PIMG[x.id]]}" alt="${x.n.split(" ")[0]} carton" loading="lazy" style="width:100%;aspect-ratio:${ar};object-fit:cover;background:#f6f3ee;display:block">`;
const _sv=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={facebrella:_sv('<ellipse cx="16" cy="16" rx="8.5" ry="11"/><path d="M12.5 14.5h.01M19.5 14.5h.01M13 20.5c1.8 1.6 4.2 1.6 6 0"/>'),
tints:_sv('<ellipse cx="14" cy="17" rx="8" ry="10.5"/><path d="M11 15.5h.01M17 15.5h.01M11.5 21c1.6 1.3 3.4 1.3 5 0"/><path d="M25 3.5s-3.5 4-3.5 6.2a3.5 3.5 0 007 0C28.5 7.5 25 3.5 25 3.5z" fill="currentColor" stroke="none"/>'),
eyebrella:_sv('<path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z"/><circle cx="16" cy="16" r="4"/><circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none"/>'),
lipbrella:_sv('<path d="M3 16c3.5-5 7-6.5 10-4.5 1.2.8 1.8.8 3 0 1.2.8 1.8.8 3 0 3-2 6.5-.5 10 4.5-3.5 5-8 7.5-13 7.5S6.5 21 3 16z"/><path d="M3 16h26"/>'),
bodybrella:_sv('<circle cx="16" cy="6" r="3"/><path d="M16 9.5v9M10 13l6-1.5 6 1.5M16 18.5l-4 10M16 18.5l4 10"/>')};
const ZON={facebrella:'Face',tints:'Face + glow',eyebrella:'Under-eye',lipbrella:'Lips',bodybrella:'Body'};
const GAL={"facebrella": ["assets/img/p-facebrella.webp", "assets/img/s26-face-light-0665.webp", "assets/img/s26-face-medium-0058.webp", "assets/img/s26-face-dark-1148.webp", "assets/img/s26-face-medium-0144.webp"], "tints": ["assets/img/p-tints-light.webp", "assets/img/s26-eye-medium-1285.webp", "assets/img/s26-face-dark-1174.webp", "assets/img/s26-face-fair-ba.webp", "assets/img/s26-group-face.webp"], "eyebrella": ["assets/img/p-eyebrella-light.webp", "assets/img/s26-eye-light-0918.webp", "assets/img/s26-eye-fair-0633.webp", "assets/img/s26-face-light-ba.webp", "assets/img/s26-group-eye.webp"], "lipbrella": ["assets/img/p-lipbrella-rise.webp", "assets/img/vf-lip004-3.webp", "assets/img/vf-lip001-5.webp", "assets/img/p-lipbrella-shine.webp", "assets/img/vf-lip002-4.webp"], "bodybrella": ["assets/img/p-bodybrella.webp", "assets/img/vf-body003-6.webp", "assets/img/vf-body001-4.webp", "assets/img/vf-body001-20.webp", "assets/img/vf-body003-14.webp"]};const HOV={"facebrella": "assets/img/s26-face-light-0665.webp", "tints": "assets/img/s26-face-dark-1174.webp", "eyebrella": "assets/img/s26-eye-medium-1209.webp", "lipbrella": "assets/img/vf-lip004-3.webp", "bodybrella": "assets/img/vf-body003-6.webp"};const JIMG=["assets/img/s26-face-fair-0465.webp", "assets/img/s26-eye-medium-1259.webp", "assets/img/vf-body001-28.webp", "assets/img/s26-eye-fair-0613.webp", "assets/img/vf-lip005-9.webp", "assets/img/s26-eye-medium-1231.webp", "assets/img/s26-face-medium-0268.webp", "assets/img/vf-body001-4.webp", "assets/img/s26-group-0710.webp", "assets/img/s26-eye-medium-1231.webp", "assets/img/vf-body002-3.webp", "assets/img/s26-face-dark-1117.webp"];
const RC={facebrella:"38 reviews",tints:"2 reviews",eyebrella:"1 review",lipbrella:"12 reviews",bodybrella:"9 reviews"};const gal=x=>`<div class="gal">${GAL[x.id].map((u,i)=>`<img src="${u}" alt="${x.n.split(" ")[0]}${i?" photo":" carton"}" loading="${i?"lazy":"eager"}">`).join("")}</div>`;
const card=x=>`<a class="pcard" href="#${x.id}"><div class="im"><img loading="lazy" decoding="async" src="${GAL[x.id][0]}" alt="${x.n}"><img loading="lazy" decoding="async" src="${HOV[x.id]}" alt=""><span class="zone">${ICO[x.id]}<b>${ZON[x.id]}</b></span></div><div class="tx"><span class="tag">Biological Suncare™</span><h3>${x.n}</h3><p class="d">${x.d}</p><div class="pr">${x.p}<span>${x.c}</span></div></div></a>`;
$('homeProducts').innerHTML=P.map(card).join('');$('shopProducts').innerHTML=P.map(card).join('');

// ingredients: name, INCI, job, products, what, form/why, pubchem
const I=[
 ['Zinc oxide (non-nano)','Zinc Oxide','top',['fb','tint','eye','lip','body'],'Mineral UV filter, the only sunscreen active we use','Non-nano particles chosen so the filter stays on the surface','Zinc-oxide'],
 ['Ectoin','Ectoin','under',['fb','tint'],'Molecule first discovered in microorganisms from extreme environments','Studied for moisturizing benefits and moisture barrier support','Ectoine'],
 ['Green tea extract','Camellia Sinensis Leaf Extract','under',['fb'],'Part of FaceSOL Complex™','Antioxidant-rich botanical that helps defend skin against other environmental stressors',''],
 ['Kakadu plum extract','Terminalia Ferdinandiana Fruit Extract','under',['fb'],'Part of FaceSOL Complex™','Antioxidant-rich botanical',''],
 ['Vitamin C (THD ascorbate)','Tetrahexyldecyl Ascorbate','under',['fb'],'Oil-soluble form of vitamin C','Oil-soluble form chosen to suit an oil-rich mineral formula',''],
 ['Hyaluronic acid','Sodium Hyaluronate','under',['fb'],'Humectant','Helps skin hold on to moisture',''],
 ['Squalane','Squalane','feel',['fb','tint','eye'],'Plant-derived emollient','Silky, weightless feel','Squalane'],
 ['French rose extract','Rosa Gallica Flower Extract','under',['tint'],'Part of FaceSOL Complex II™','Antioxidant-rich botanical',''],
 ['Raspberry extract','Rubus Idaeus Fruit Extract','under',['tint'],'Part of FaceSOL Complex II™','Antioxidant-rich botanical',''],
 ['Alpine rose','Rhododendron Ferrugineum Extract','under',['eye'],'Part of EyeSOL Complex™','Botanical for the delicate under-eye area',''],
 ['Vitamin E','Tocopherol / Tocopheryl Acetate','under',['tint','eye','lip','body'],'Antioxidant','Helps protect the formula and condition skin','Tocopherol'],
 ['Pomegranate seed oil','Punica Granatum Seed Oil','under',['body'],'Part of BodySOL Complex™','Antioxidant-rich botanical oil',''],
 ['Açaí pulp oil','Euterpe Oleracea Pulp Oil','under',['body'],'Part of BodySOL Complex™','Antioxidant-rich botanical oil',''],
 ['Rosehip seed oil','Rosa Canina Seed Oil','under',['body'],'Nourishing plant oil','Supports skin conditioning and the moisture barrier',''],
 ['Tamanu seed oil','Calophyllum Inophyllum Seed Oil','under',['body'],'Nourishing plant oil','Supports skin conditioning and the moisture barrier',''],
 ['Licorice root extract','Glycyrrhiza Glabra Root Extract','under',['body'],'Botanical extract','Studied for antioxidant and skin-soothing properties',''],
 ['Lotus flower extract','Nelumbo Nucifera Flower Extract','under',['body'],'Botanical extract','Studied for antioxidant and skin-soothing properties',''],
 ['Aloe vera','Aloe Barbadensis Leaf Juice','under',['body'],'Plant-derived hydrator','Hydrating and skin-supporting',''],
 ['Niacinamide','Niacinamide','under',['body'],'Form of vitamin B3','Studied for skin-barrier support',''],
 ['Vitamin C','[INCI per label]','under',['body'],'Antioxidant','Listed for BODYBRELLA in the white paper',''],
 ['Glycerin','Glycerin','under',['body'],'Humectant','Draws moisture to the skin','Glycerin'],
 ['Plant oils','[INCI per label]','feel',['lip'],'Part of LipSOL Complex™','Glossy, nourishing finish','']];
const job={top:'Protects on top',under:'Supports underneath',feel:'Feel and finish'};
const icard=x=>`<div class="card ing" data-p="${x[3].join(' ')}" data-j="${x[2]}">
 <span class="tag">${job[x[2]]}</span><h3 style="margin-top:6px;margin-bottom:2px">${x[0]}</h3>${x[1]&&x[1][0]!=='['?`<p class="tiny" style="margin:0 0 8px">INCI: ${x[1]}</p>`:''}
 <p class="small" style="margin:0"><b>What it is:</b> ${x[4]}</p><p class="small"><b>Why this form:</b> ${x[5]}</p>
 <span class="tiny">Evidence: <a href="#white-paper">white paper</a>${x[6]?` &middot; <a href="https://pubchem.ncbi.nlm.nih.gov/#query=${x[6]}">PubChem</a>`:''} &middot; In ${x[3].length} formula${x[3].length>1?'s':''}</span></div>`;
$('ingGrid').innerHTML=I.map(icard).join(''); $('ingCount').textContent=I.length+'+';
$('pdpIng').innerHTML=I.filter(x=>x[3].includes('fb')).slice(0,6).map(icard).join('');
document.querySelectorAll('#pdpIng .ing').forEach(e=>e.classList.add('show'));
let fp='all',fj='all';
function filt(){document.querySelectorAll('#ingGrid .ing').forEach(e=>e.classList.toggle('show',(fp==='all'||e.dataset.p.split(' ').includes(fp))&&(fj==='all'||e.dataset.j===fj)))}
document.querySelectorAll('#ingTabs button').forEach(b=>b.onclick=()=>{fp=b.dataset.f;document.querySelectorAll('#ingTabs button').forEach(x=>x.classList.toggle('on',x===b));filt()});
document.querySelectorAll('#jobTabs button').forEach(b=>b.onclick=()=>{fj=b.dataset.j;document.querySelectorAll('#jobTabs button').forEach(x=>x.classList.toggle('on',x===b));filt()});
filt();

// answers [question, volume, link]
const A={
 'Pregnancy and nursing':[['Is mineral sunscreen safe during pregnancy?','6,600 (“pregnancy safe sunscreen”)','answer-pregnancy'],['Can I use sunscreen while breastfeeding?','40'],['Does sunscreen help with dark spots during pregnancy?','18,100 (“sunscreen for melasma”)']],
 'Mineral sunscreen basics':[['Mineral vs chemical sunscreen: what’s the difference?','6,600'],['What does non-nano zinc oxide mean?','8,100'],['Is zinc oxide safe?','1,000'],['Is there benzene in mineral sunscreen?','260'],['What does PA++++ mean?','n/a'],['Is Mama Sol reef safe?','49,500 (“reef safe sunscreen”)']],
 'Biological Suncare™':[['What is Biological Suncare™?','new term','biological-suncare'],['Do antioxidants in sunscreen boost SPF?','320 (“sunscreen with antioxidants”)'],['How deep do skincare ingredients go?','n/a'],['What is ectoin?','4,400']],
 'Skin needs and routines':[['What’s the best sunscreen for sensitive skin?','18,100'],['Can I wear sunscreen under makeup?','880'],['Do I need sunscreen under my eyes?','1,000'],['Do lips need SPF?','170 (“spf lip oil”)'],['Sunscreen after Botox or laser: what to know','70']]};

const J=[['The Science','Why SPF is necessary, but not the whole story'],['The Science','Four zones of skin, explained simply'],['The Science','Mineral vs chemical vs Biological Suncare™'],['Ingredients','Ectoin: the extreme-environment molecule in your sunscreen'],['Ingredients','Non-nano zinc oxide, explained'],['Pregnancy and Motherhood','Your pregnancy skincare checklist, from a physician'],['Routines','The 2-minute morning: SPF and skincare in one step'],['Routines','How to wear sunscreen under makeup without pilling'],['Sun and Life','Beach day with kids: a no-stress sun plan'],['Sun and Life','Tennis, Pilates and hikes: SPF that keeps up'],['Sun and Life','What “reef safe” really means'],['Ingredients','Benzene in sunscreen: what to know']];

const G=[['Biological Suncare™','A category of proactive suncare that pairs broad-spectrum mineral SPF, which protects the skin’s surface, with carefully selected skincare ingredients designed to support the living layers of the epidermis. Introduced by Mama Sol in 2026.','biological-suncare'],
['Complementary-domain photoprotection','The white paper’s framework: mineral filters and skincare ingredients do different jobs in different places, blocking light at the surface and supporting the skin below.','white-paper'],['Spatial mismatch hypothesis','The idea, proposed in the Mama Sol white paper, that an antioxidant may only help if enough of it reaches the skin layer where free radicals form.','white-paper'],['Reciprocal protection hypothesis','The idea, proposed in the Mama Sol white paper, that a mineral filter may help protect the antioxidants beneath it from breaking down in sunlight. Preliminary.','white-paper'],['Four-compartment model','The white paper’s map of skin into four compartments, from the surface down, used to show where each ingredient has been measured.','white-paper'],['Broad spectrum','A sunscreen that passes the FDA test for protection against both UVA and UVB rays.'],['SPF','Sun Protection Factor. A measure of protection against sunburn, mainly from UVB.'],['PA rating','A UVA protection grade (PA+ to PA++++) used in Asia and on some US labels.'],['Zinc oxide','A mineral UV filter. FDA has proposed it as generally recognized as safe and effective (GRASE).'],['Non-nano zinc oxide','Zinc oxide with particles above the nanoscale, chosen to stay on the skin’s surface.'],['Ectoin','A molecule first found in microorganisms from extreme environments, studied for moisturizing and barrier benefits.'],['Epidermis','The outer layer of skin. Its living layers sit beneath the outer barrier.'],['Stratum corneum','The skin’s outermost barrier layer.'],['Antioxidant','An ingredient that helps defend skin against environmental stressors.'],['GRASE','Generally recognized as safe and effective, FDA’s status for OTC drug ingredients.'],['Drug Facts','The FDA-required label panel on every sunscreen listing actives, uses and warnings.'],['HRIPT','Human repeat insult patch test, the standard skin irritation and sensitization test.'],['FaceSOL Complex™','Mama Sol’s proprietary blend of antioxidant-rich botanicals in FACEBRELLA™.']];
$('glossary').innerHTML=G.map(g=>`<details ${g[2]?'open':''}><summary>${g[0]}</summary><p>${g[1]} ${g[2]?`<a href="#${g[2]}">Learn more</a>`:''}</p></details>`).join('');

const T=[
['1. Biological Suncare™ (core)','/pages/biological-suncare','biological suncare','0 (new term)','Category page','Pillar'],
['','/pages/answers/do-antioxidants-boost-spf','sunscreen with antioxidants','320','Answer',''],
['','/blogs/journal/mineral-vs-chemical-vs-biological-suncare','mineral vs chemical sunscreen','6,600','Article + answer',''],
['','/pages/white-paper + 8 chapter articles','(citations, press, AI)','n/a','Scholarly',''],
['2. Mineral sunscreen science','/collections/biological-suncare','mineral sunscreen','90,500','Collection + guide','Pillar'],
['','/blogs/journal/zinc-oxide-sunscreen-guide','zinc oxide sunscreen','33,100','Guide',''],
['','/products/facebrella-mineral-sunscreen-spf-30','mineral sunscreen for face','9,900','PDP',''],
['','/products/facebrella-tints-tinted-mineral-sunscreen-spf-45','tinted mineral sunscreen','12,100','PDP',''],
['','/pages/answers/non-nano-zinc-oxide','non nano zinc oxide sunscreen','8,100','Answer',''],
['','/pages/answers/is-zinc-oxide-safe','is zinc oxide safe','1,000','Answer',''],
['','/pages/answers/benzene-in-mineral-sunscreen','benzene in sunscreen','260','Answer',''],
['','/blogs/journal/clean-sunscreen','clean sunscreen','3,600','Article',''],
['3. Ingredients, traced','/pages/ingredients','(trust, brand)','n/a','Hub','Pillar'],
['','/pages/ingredients/ectoin','ectoin','4,400','Ingredient page',''],
['','/pages/certificate/[lot]','(trust)','n/a','Certificate',''],
['4. Pregnancy and motherhood','/pages/answers/is-mineral-sunscreen-safe-during-pregnancy','pregnancy safe sunscreen','6,600','Answer (Mo review)','Pillar'],
['','/blogs/journal/best-sunscreen-for-pregnancy','best sunscreen for pregnancy','1,000','Article (Mo review)',''],
['','/pages/answers/sunscreen-dark-spots-pregnancy','sunscreen for melasma','18,100','Answer (educational only)',''],
['','/pages/answers/sunscreen-while-breastfeeding','sunscreen while breastfeeding','40','Answer',''],
['5. Skin needs and routines','/pages/answers/sunscreen-for-sensitive-skin','sunscreen for sensitive skin','18,100','Answer + studies','Pillar'],
['','/products/eyebrella-under-eye-mineral-spf-45','under eye sunscreen','1,000','PDP',''],
['','/pages/answers/sunscreen-under-makeup','sunscreen under makeup','880','Answer',''],
['','/products/lipbrella-mineral-spf-lip-oil','spf lip oil','170','PDP',''],
['','/pages/answers/sunscreen-after-botox-laser','sunscreen after botox / laser','70','Answer',''],
['6. Sun and life','/blogs/journal/what-reef-safe-means','reef safe sunscreen','49,500','Article (claims-careful)','Pillar'],
['','/blogs/journal/beach-day-with-kids','(Joanna lifestyle)','n/a','Article',''],
['Brand','/','mama sol sunscreen','140','Home','']];
$('tmap').innerHTML='<tr><th>Pillar</th><th>URL</th><th>Target query</th><th>US vol/mo</th><th>Page type</th><th></th></tr>'+T.map(r=>`<tr>${r.map((c,i)=>i===1?`<td class="tiny" style="font-family:monospace">${c}</td>`:`<td>${i===0?'<b>'+c+'</b>':c}</td>`).join('')}</tr>`).join('');


$('copyCite').onclick=e=>{try{navigator.clipboard.writeText('Moody A, Rowen S. Biological Suncare: complementary-domain photoprotection, a narrative review. Mama Sol; 2026.');e.target.textContent='Copied'}catch(x){}};

const V={
 category:{e:'The first and only Biological Suncare\u2122 brand',h:'Introducing Biological Suncare\u2122.',s:'The first of its kind.',c:'Shop the collection',u:'/pages/meet-biological-suncare',a:'Ads: Campaign 1 Category creation (01 to 04, 07, 11 to 14, 30). Provocative variant swaps H1 to "Your sunscreen is due for an upgrade."'},
 science:{e:'Biological Suncare\u2122 by Mama Sol',h:"The science doesn't stop at the surface.",s:'Protects on top. Supports underneath.',c:'Discover FACEBRELLA\u2122',u:'/pages/the-science-beneath',a:'Ads: Campaign 2 Mystery, Campaign 4 Science, and the 7 science-led ads.'},
 ritual:{e:'Meet Biological Suncare\u2122',h:'Your SPF routine is about to get interesting.',s:'SPF and skincare. One step.',c:'Find your ritual',u:'/pages/your-new-ritual',a:'Ads: Campaign 5 Luxury and lifestyle (26, 29 and similar).'},
 postcard:{e:'You found the card',h:"Here's the rest of the story.",s:'Your postcard offer is inside.',c:'Use my postcard offer',u:'/sol (QR on each card)',a:'Postcards 1 to 7. Each card gets its own QR so we can see which card sells.',o:'<div class="card f" style="margin-top:12px"><b>Postcard offer:</b> applied at checkout</div>'}};
function lpSet(v){const x=V[v];$('lpEyebrow').textContent=x.e;$('lpH1').textContent=x.h;$('lpSub').textContent=x.s;$('lpCta').textContent=x.c;$('lpUrl').textContent=' URL: '+x.u+' (noindex)';$('lpAds').textContent=x.a;$('lpOffer').innerHTML=x.o||'';
 document.querySelectorAll('#lpTabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
document.querySelectorAll('#lpTabs button').forEach(b=>b.onclick=()=>lpSet(b.dataset.v));lpSet('category');
(function(){const groups={};document.querySelectorAll('#jump optgroup').forEach(g=>{if(g.label==='Internal'||g.label==='Meta + PR landing')return;groups[g.label]=[...g.querySelectorAll('option')].map(o=>`<a href="#${o.value}" style="display:block;margin:4px 0">${o.textContent}</a>`).join('')});
 $('htmlSitemap').innerHTML=Object.entries(groups).map(([k,v])=>`<div><b>${k}</b>${v}</div>`).join('')})();

// ---------- generated pages (PDPs, answers, journal, chapters) ----------
const main=document.querySelector('main');
const slug=s=>s.toLowerCase().replace(/™/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function addPage(id,html){if(window.ROUTE&&id!==ROUTE)return;let d=document.getElementById('p-'+id);if(!d){d=document.createElement('div');d.className='page';d.id='p-'+id;main.appendChild(d)}d.innerHTML=html}
const PD=[
 {id:'tints',n:'FACEBRELLA™ TINTS 100% Mineral Tinted Glow Serum SPF 45 / PA++++',c:'FaceSOL Complex II™',p:'$48',a:'24% non-nano zinc oxide',s:'Fair, Light, Medium, Dark',st:'Clinically tested on 105 people, 50% with self-reported sensitive skin. No clinically significant irritation.',aw:'Featured in Everyday Health',url:'/products/facebrella-tints-tinted-mineral-sunscreen-spf-45'},
 {id:'eyebrella',n:'EYEBRELLA™ 100% Mineral Under-Eye Brightener and Corrector SPF 45 / PA+++',c:'EyeSOL Complex™',p:'$36',a:'Zinc oxide (non-nano)',s:'Fair, Light, Medium, Dark',st:'Clinically tested on 104 people, 50% with self-reported sensitive skin. No clinically significant irritation or reactions.',aw:"Featured in TODAY, Bobbie's Bests",url:'/products/eyebrella-under-eye-mineral-spf-45'},
 {id:'lipbrella',n:'LIPBRELLA™ 100% Mineral Tinted Lip Oil SPF 20',c:'LipSOL Complex™',p:'$34',a:'Zinc oxide (non-nano)',s:'Rise, Shine',st:'Clinically tested on 53 people, 50% with self-reported sensitive skin. No clinically significant irritation or reactions.',aw:'Shop TODAY Beauty Awards 2025 winner &middot; NewBeauty Award &middot; LAFM Beauty Awards 2025',url:'/products/lipbrella-mineral-spf-lip-oil'},
 {id:'bodybrella',n:'BODYBRELLA™ 100% Mineral Hydrating Milk SPF 40',c:'BodySOL Complex™',p:'$44',a:'Zinc oxide (non-nano)',s:'One shade',st:'Clinically tested on 100+ people, 50% with self-reported sensitive skin. No clinically significant irritation or reactions.',aw:'SHAPE Skin Awards 2025',url:'/products/bodybrella-mineral-hydrating-milk-spf-40',bnote:''}];
PD.forEach(x=>addPage(x.id,`<div class="wrap bc"><a href="#home">Home</a> / <a href="#shop">Shop</a> / ${x.n.split(' ').slice(0,x.id==='tints'?2:1).join(' ')}</div>
<section><div class="wrap pdp"><div>${gal(x)}</div>
<div>${x.bnote||''}<span class="tag">Biological Suncare™</span><span class="tag s">${x.c}</span><h1 style="font-size:32px">${x.n}</h1>
<p><b>&#9733;&#9733;&#9733;&#9733;&#9733;</b> ${RC[x.id]} &middot; <span class="small">${x.aw}</span></p>
<p class="small"><b>Active:</b> ${x.a} &middot; <b>Shades:</b> ${x.s}</p>
<p style="font-size:24px;font-weight:800;margin:0">${x.p}</p>
<p><label><input type="radio" name="b${x.id}" checked> One-time purchase</label><br><label><input type="radio" name="b${x.id}"> Subscribe and save 15%</label></p>
<a class="btn" href="https://www.shopmamasol.com/collections/all" data-cart="${x.n.split(' ')[0]}" style="width:100%;text-align:center">Add to bag</a>
<div class="card" style="border:2px solid var(--ink);margin-top:14px"><p class="eyebrow" style="margin:0 0 4px">Try Before You Buy</p><h3 style="margin:0 0 8px">30 days to fall in love with your suncare.</h3><ul class="small" style="margin:0 0 8px;padding-left:18px"><li>Select up to three full-size products.</li><li>Pay only $5.95 shipping today.</li><li>Experience your products for 30 days.</li><li>Love them? Keep them and pay at the end of your trial.</li><li>Not for you? Return them for free.</li></ul><p class="small" style="margin:0 0 8px"><b>No subscription. No commitment. Just better suncare.</b></p><a class="btn o" href="https://www.shopmamasol.com/collections/all" data-cart="Try Before You Buy" style="width:100%;text-align:center">Start my 30-day trial</a><p class="tiny" style="margin-top:6px"><a href="#try-before-you-buy">Terms &amp; Conditions apply.</a></p></div>
<div class="rowen-strip" style="margin-top:14px"><div class="ph  cut"><img src="https://www.shopmamasol.com/cdn/shop/files/upscaled-4x-Sheri-full.png?width=1000" alt="" loading="lazy"><span>Dr. R</span></div><div class="small"><b>Reviewed by Sheri Rowen, MD, FACS.</b> ${x.st}</div></div>
<p class="small" style="margin-top:12px"><a href="#trust">How we test</a> &middot; <a href="#trust">Drug Facts and records</a></p>
</div></div></section>
<section><div class="wrap"><h2>Complete <i>your routine</i></h2><div class="grid g4" style="margin-top:24px">${P.filter(p=>p.id!==x.id).map(card).join("")}</div><p style="margin-top:22px"><a class="btn ol" href="#sets">See every set</a></p></div></section>
<section style="background:var(--fill)"><div class="wrap"><h2>Protects on top. <i>Supports underneath.</i></h2><div class="grid g2" style="margin-top:24px"><div class="card"><span class="tag">On top</span><h3>Non-nano zinc oxide</h3><p class="small">Active: ${x.a}. A mineral UV filter that stays on the surface of your skin.</p><a class="link" href="#a-what-does-non-nano-zinc-oxide-mean">What non-nano means</a></div><div class="card"><span class="tag">Underneath</span><h3>${x.c}</h3><p class="small">Carefully selected skincare ingredients designed to support the living layers of the epidermis.</p><a class="link" href="#ingredients">Every ingredient, traced</a></div></div></div></section>`));

const SA={'Can I use sunscreen while breastfeeding?':'Yes. Daily sun protection remains important while breastfeeding, and mineral sunscreens are a great option for nursing mothers. Mama Sol uses non-nano zinc oxide, a mineral UV filter that the FDA has proposed as generally recognized as safe and effective (GRASE). Founded during pregnancy, Mama Sol was specifically developed with pregnant and nursing mothers and sensitive skin in mind.',
'Does sunscreen help with dark spots during pregnancy?':'Hormone changes in pregnancy can make skin more prone to dark patches, and sun exposure can make them more visible. Daily broad-spectrum sunscreen is part of a routine your doctor may suggest; ask them about your skin.',
"Mineral vs chemical sunscreen: what’s the difference?":'Chemical sunscreens use organic filters that absorb UV. Mineral sunscreens use zinc oxide or titanium dioxide, which sit on the skin’s surface. Biological Suncare™ is mineral SPF plus skincare that supports the skin underneath.',
'What does non-nano zinc oxide mean?':'Non-nano zinc oxide has particles above the nanoscale. It is chosen so the filter stays on the skin’s surface, where it protects against UVA and UVB.',
'Is zinc oxide safe?':'Zinc oxide is one of two mineral sunscreen actives FDA has proposed as generally recognized as safe and effective (GRASE). Human imaging research shows intact particles largely stay on the skin’s surface.',
'Is there benzene in mineral sunscreen?':'Benzene is not a sunscreen ingredient, but it has been found as a contaminant in some sunscreen products. [Add the Mama Sol testing statement only once heavy metals and benzene testing is complete and approved.]',
'What does PA++++ mean?':'PA is a UVA protection grade from PA+ to PA++++, used in Asia and on some US labels. PA++++ is the highest grade.',
'Is Mama Sol reef safe?':'Mama Sol is formulated with both your skin and our oceans in mind. We use exclusively non-nano zinc oxide as our active sunscreen ingredient and formulate without oxybenzone, octinoxate, or other chemical UV filters. While “reef safe” has no universally established regulatory definition, our mineral-only approach reflects our commitment to reef-conscious suncare.',
'Do antioxidants in sunscreen boost SPF?':'No. SPF comes only from the sunscreen active, exactly as the Drug Facts label says. Antioxidants do a separate job: helping defend skin against other environmental stressors.',
'How deep do skincare ingredients go?':'Published research shows certain topical antioxidants can reach the living epidermal layers of the skin. That is where skincare does its work, and it is all the depth skincare needs.',
'What is ectoin?':'Ectoin is a molecule first discovered in microorganisms that thrive in extreme environments. It is studied for its moisturizing benefits and support of skin hydration and the moisture barrier.',
"What’s the best sunscreen for sensitive skin?":'Look for broad-spectrum mineral SPF with a short list of gentle ingredients, and patch test first. FACEBRELLA™ was clinically tested on 104 people, 50% with self-reported sensitive skin, with no clinically significant irritation.',
'Can I wear sunscreen under makeup?':'Yes! Sunscreen should be the last step in your skincare routine and the first step in your makeup routine. FACEBRELLA™ SPF 30 is a 3-in-1 sunscreen, moisturizer, and makeup primer, creating the perfect base for daily sun protection. Apply generously, allow it to set, and follow with FACEBRELLA™ TINTS SPF 45 for buildable coverage, a natural glow, and supplemental sun protection. Remember, makeup with SPF is your bonus, not your base.',
'Do I need sunscreen under my eyes?':'Yes! Sunscreen should be applied both under the eyes and on the eyelids. The skin around the eyes is particularly thin, delicate, and often overlooked when applying SPF. In fact, an estimated 5–10% of all skin cancers occur on the eyelids (Skin Cancer Foundation). Developed with an ophthalmologist, EYEBRELLA™ SPF 45 is specifically formulated for the delicate eye area, combining 100% mineral sun protection with skincare benefits and a brightening effect. Apply carefully, avoiding direct contact with the eyes.',
'Do lips need SPF?':'Yes. Lips can burn like the rest of your face. Use a lip product with SPF and reapply after eating or drinking.',
'Sunscreen after Botox or laser: what to know':'Follow your provider’s aftercare instructions first. Many providers recommend gentle broad-spectrum mineral SPF after treatments; ask yours when you can resume.'};
const skip={'Is mineral sunscreen safe during pregnancy?':'answer-pregnancy','What is Biological Suncare™?':'biological-suncare'};
Object.entries(SA).forEach(([q,a])=>addPage('a-'+slug(q),`<div class="wrap bc"><a href="#home">Home</a> / <a href="#answers">Answers</a></div>
<section><div class="wrap" style="max-width:820px"><h1>${q}</h1>
<div class="byline"><div class="ph  cut"><img src="https://www.shopmamasol.com/cdn/shop/files/upscaled-4x-Sheri-full.png?width=1000" alt="" loading="lazy"><span></span></div>By <b>&nbsp;<a href="#dr-rowen">Sheri Rowen, MD, FACS</a>&nbsp;</b></div>
<div class="answer"><b class="k">Short answer</b>${a}</div>${REL(q)}
<p><a href="#answers">All answers</a> &middot; <a href="#biological-suncare">What is Biological Suncare™?</a></p>
<p class="tiny">For general education, not medical advice.</p></div></section>`));
const qLink=q=>skip[q]||('a-'+slug(q));

const artStub=(id,tag,t,crumb)=>addPage(id,`<div class="wrap bc"><a href="#home">Home</a> / ${crumb}</div>
<section><div class="wrap" style="max-width:820px"><span class="tag">${tag}</span> <span class="seal" style="margin-left:6px"><i></i>By Dr. Rowen</span>
<h1 style="margin-top:14px">${t}</h1><div class="byline"><div class="ph  cut"><img src="https://www.shopmamasol.com/cdn/shop/files/upscaled-4x-Sheri-full.png?width=1000" alt="" loading="lazy"><span></span></div><div>By <b><a href="#dr-rowen">Sheri Rowen, MD, FACS</a></b>, Chief Medical Advisor<br><span class="tiny">Published [date] &middot; Updated [date]</span></div></div>
<div class="answer"><b class="k">Key takeaways</b>[40 to 60 word answer]</div>
<div class="ph  cut" style="height:140px;margin:16px 0"><img src="https://www.shopmamasol.com/cdn/shop/files/upscaled-4x-Sheri-full.png?width=1000" alt="" loading="lazy"><span>Question-led H2 sections, chart with data table, Dr. Rowen's take, FAQ, references</span></div>
<p class="small">Uses the full <a href="#white-paper">article template</a>.</p></div></section>`);
const J2=[['The Science','How much UV does SPF 30 block?','article'],...J.map(x=>[x[0],x[1],'j-'+slug(x[1])])];

const LAY=(on,cap)=>{const L=[['Surface','Where zinc oxide sits',"#f6e3b8"],['Living epidermis','Where skin cells renew',"#f1cdb4"],['Dermis','Collagen and support',"#e6b3a3"],['Bloodstream','The rest of the body',"#c98f8f"]];
 return `<figure class="lay"><svg viewBox="0 0 560 300" role="img" aria-label="${cap}">`+L.map((l,i)=>{const y=20+i*66,o=on.includes(i);return `<g opacity="${o?1:.38}"><rect x="34" y="${y}" width="250" height="56" rx="14" fill="${l[2]}"/>${i===0?'<g fill="#fff" stroke="#c9a65a">'+[62,100,138,176,214,252].map(x=>`<circle cx="${x}" cy="${y+28}" r="9"/>`).join('')+'</g>':''}${i===3?'<path d="M52 '+(y+28)+' C110 '+(y+8)+' 180 '+(y+48)+' 268 '+(y+28)+'" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>':''}<text x="300" y="${y+27}" font-size="27" font-family="Instrument Serif,Georgia,serif" fill="#2a2230">${l[0]}</text><text x="300" y="${y+50}" font-size="17" font-family="Figtree,Arial,sans-serif" fill="#6f6672">${l[1]}</text>${o?`<circle cx="16" cy="${y+28}" r="8" fill="#f2c14e"/>`:''}</g>`}).join('')+`<g class="sunray" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"><path d="M90 0 L110 34"/><path d="M160 0 L160 34"/><path d="M230 0 L210 34"/></g></svg><figcaption>${cap}</figcaption></figure>`};
const CH=[
['Why SPF is necessary, not sufficient','s26-face-light-0665','SPF measures sunburn. It does not measure all of the chemical activity sunlight causes.',
 `<p>SPF tells you how well a sunscreen prevents sunburn. That matters, and it is why sunscreen is non-negotiable. But sunburn is only one of the things sunlight does to skin.</p><p>In laboratory studies, some free-radical activity still occurred under high-factor sunscreen. Part of it came from visible light, which UV filters are not built to block. Part of it came from how sunscreen is applied: rubbing a cream in can thin the protective film.</p>`,
 [0],'Sunlight reaches past the surface. SPF describes the surface.','These were experimental conditions. They do not measure what happens under any specific product.'],
['The layers of skin','s26-eye-medium-1209','Skin is not one surface. It is a stack of layers, and each one does a different job.',
 `<p>The white paper reads skin as a set of layers: the surface, the living epidermis where new cells form, the dermis that holds collagen and support, and the bloodstream beyond.</p><p>Some antioxidants can reach the living layers. In donated human skin, green tea's main antioxidant (EGCG) was measured below the outer layer. In separate studies, applying green-tea antioxidants before UV exposure reduced several markers of skin stress.</p>`,
 [0,1,2],'Four layers, four different jobs.','These were experimental formulas, not Mama Sol products.'],
['Zinc oxide stays on top','s26-face-medium-0144','A mineral filter works by sitting on the surface and blocking light. That is the point.',
 `<p>Several research methods find that intact zinc oxide particles stay on the skin's surface and outer layer. That is exactly where a mineral filter should be. Dissolved zinc can behave differently, especially in damaged skin.</p><p>Some ingredients help at the surface too. Ectoin, first found in microorganisms that live in extreme environments, improved skin hydration and surface measures in a controlled study of 104 women using a 2% preparation. Not every useful ingredient needs to travel deep.</p>`,
 [0],'Protection belongs on top.','The ectoin study used a 2% preparation, not a finished sunscreen.'],
['The spatial mismatch hypothesis','s26-group-0419','If an antioxidant is meant to work in living skin, it may need to reach living skin.',
 `<p>The white paper proposes a simple idea. An antioxidant intended to act in the living layers may only be effective if enough of it actually gets there. A filter that stays on top and an antioxidant that reaches below are working on different steps of the same problem.</p><p>Seen this way, pairing a non-penetrating mineral filter with ingredients that reach the living layers is not a contradiction. It is a design question.</p>`,
 [0,1],'On top and underneath are two different jobs.','This is a hypothesis. It has not been tested in a finished product.'],
['Into the skin is not into the bloodstream','s26-face-dark-1174','Reaching the living layers of skin is different from reaching the body.',
 `<p>In the lab studies reviewed, EGCG was found in the layers of the skin but not in the fluid beneath the skin sample.</p><p>That is encouraging. It is not the same as proving nothing reaches the blood in a living person, and the white paper says so plainly.</p>`,
 [1,2],'Skin layers and the bloodstream are not the same place.','Lab results on donated skin do not prove what happens in a living person.'],
['The complementary-domain framework','s26-face-medium-0268','Skin and the rest of the body may be connected by signals, not ingredients.',
 `<p>In a small study, 33 older adults used a barrier-repair cream twice a day for a month. Their skin barrier improved and two inflammation markers in their blood fell; a third fell but not significantly.</p><p>The white paper also proposes that the filter may help preserve the antioxidant beneath it, by shielding it from the light that would break it down.</p>`,
 [0,1,2,3],'Protection on top, support underneath, signals beyond.','Those studies used moisturisers, not sunscreens. Whether sun protection works the same way is untested.'],
['What we know, what we don’t, and the next study','s26-eye-fair-0613','Biological Suncare™ is a research-informed design. Here is exactly where the evidence stops.',
 `<p>Complementary-domain photoprotection is a coherent, research-informed formulation hypothesis supported by several ingredient-level studies. It is not yet validated as an integrated finished-product mechanism.</p><p>No study has yet measured how antioxidants spread through the skin from a finished mineral sunscreen. The white paper names that as the priority experiment and describes how to run it.</p>`,
 [0,1,2,3],'The next study is already specified.','No finished Mama Sol product has been shown in the cited studies to reproduce the experimental results.']];
CH.forEach((c,i)=>addPage('ch-'+(i+1),`<div class="wrap bc"><a href="#home">Home</a> / <a href="#white-paper">White Paper</a> / Chapter ${i+1}</div>
<section class="chap"><div class="wrap chap-hd"><div><span class="tag">White paper &middot; Chapter ${i+1} of 7</span><h1>${c[0]}</h1><p class="lede">${c[2]}</p><p class="tiny">From <i>Protection on Top, Support Underneath</i>, by Arielle Moody and Sheri Rowen, MD, FACS. Mama Sol Scientific Department, November 2026.</p></div><span class="win chap-win"><img loading="lazy" decoding="async" src="assets/img/${c[1]}.webp" alt=""></span></div></section>
<section style="padding-top:0"><div class="wrap chap-bd"><div class="chap-tx">${c[3]}<div class="limit"><b>What this does not show</b><p>${c[6]}</p></div></div>${LAY(c[4],c[5])}</div>
<div class="wrap chap-nav">${i?`<a class="btn ol" href="#ch-${i}">&larr; Chapter ${i}</a>`:'<a class="btn ol" href="#white-paper">&larr; White paper</a>'}${i<6?`<a class="btn" href="#ch-${i+2}">Chapter ${i+2}: ${CH[i+1][0]} &rarr;</a>`:'<a class="btn" href="assets/biological-suncare-white-paper.pdf" target="_blank" rel="noopener">Read the full white paper (PDF)</a>'}</div></section>`));
document.querySelectorAll('.lay-slot').forEach(s=>s.outerHTML=LAY(s.dataset.on.split(',').map(Number),s.dataset.cap));


const HC={'Orders and shipping':[['Where is my order?','You’ll get a tracking link by email when it ships. Or check your account.'],['How long does shipping take?','See our <a href="#shipping">Shipping Policy</a>.'],['Do you ship internationally?','See our <a href="#shipping">Shipping Policy</a> for where we ship.'],['Can I change or cancel my order?','Email <a href="mailto:support@shopmamasol.com">support@shopmamasol.com</a> as soon as you can and we will do our best to help.']],
'Returns':[['What is your return policy?','See <a href="#returns">Returns and Refunds</a>.'],['How do I start a return?','Email <a href="mailto:support@shopmamasol.com">support@shopmamasol.com</a> with your order number and we will take it from there.']],
'Subscriptions':[['How does Subscribe and Save work?','Save 15% on every order, delivered on your schedule.'],['How do I skip, pause or cancel?','In your account, in a few clicks. No phone call needed.']],
'Using the products':[['How much should I apply?','Follow the Drug Facts directions on your product.'],['Can I wear it under makeup?','Yes. <a href="#a-can-i-wear-sunscreen-under-makeup">Read more</a>.'],['How do I choose my Tints shade?','Use our <a href="https://www.shopmamasol.com/pages/shade-finder-facebrella-tint" target="_blank" rel="noopener">Tints shade finder</a>.'],['How often should I reapply?','Follow the Drug Facts directions on your product.']],
'Product safety':[['I had a reaction. What should I do?','Stop use and <a href="#contact">report it here</a>. Seek medical care for serious reactions.'],['Are your products tested on animals?','No.'],['Where can I find the Drug Facts?','On every product page and carton. See <a href="#trust">Safety, Licenses and Testing</a>.']]};
$('helpGrid').innerHTML=Object.entries(HC).map(([k,v])=>`<div class="card"><h3>${k}</h3>${v.map(q=>`<details><summary>${q[0]}</summary><p class="small">${q[1]}</p></details>`).join('')}</div>`).join('');

$('answerGroups').innerHTML=Object.entries(A).map(([g,qs])=>`<div class="card"><h3>${g}</h3><div class="list-q">${qs.map(q=>`<a href="#${qLink(q[0])}">${q[0]}</a>`).join('')}</div></div>`).join('');
const homeQ=[['What is Biological Suncare™?','biological-suncare'],['Is mineral sunscreen safe during pregnancy?','answer-pregnancy'],['Do antioxidants in sunscreen boost SPF?','a-do-antioxidants-in-sunscreen-boost-spf'],['What does non-nano zinc oxide mean?','a-what-does-non-nano-zinc-oxide-mean'],['Is it good for sensitive skin?','studies']];
if($('homeQs'))$('homeQs').innerHTML=homeQ.map(q=>`<a href="#${q[1]}">${q[0]} <span>&rarr;</span></a>`).join('');
$('rowenReviewed').innerHTML=homeQ.slice(0,4).map(q=>`<a href="#${q[1]}">${q[0]}</a>`).join('')+'<a href="#white-paper">The Biological Suncare™ White Paper <span class="tiny">Co-author</span></a>';
$('journalGrid').innerHTML=CH.map((c,i)=>`<a class="lcard" href="#ch-${i+1}" data-k="The Science"><span class="win lwin"><img src="assets/img/${c[1]}.webp" alt="" loading="lazy"></span><span class="tag s">White paper &middot; Chapter ${i+1}</span><h3>${c[0]}</h3><p class="small">${c[2]}</p></a>`).join('')+Object.entries(A).map(([g,qs])=>qs.map(q=>`<a class="lcard q" href="#${qLink(q[0])}" data-k="${g}"><span class="qi">?</span><span class="tag s">${g}</span><h3>${q[0]}</h3><p class="small">Answered by Sheri Rowen, MD, FACS</p></a>`).join('')).join('');
(()=>{const tb=document.querySelector('#p-journal .tabs');if(!tb)return;tb.innerHTML=['All','The Science',...Object.keys(A)].map((k,i)=>`<button class="${i?'':'on'}" data-k="${k}">${k}</button>`).join('');tb.onclick=e=>{const b=e.target.closest('button');if(!b)return;tb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#journalGrid .lcard').forEach(c=>c.style.display=(b.dataset.k==='All'||c.dataset.k===b.dataset.k)?'':'none')}})();

const pages=window.PAGES||[];
function pageUrl(p){return p==='home'?'./':p}
function route(){const id=window.ROUTE||'home',pg=document.getElementById('p-'+id),h=decodeURIComponent(location.hash.slice(1));
 if(pg)pg.classList.add('on');
 document.querySelectorAll('nav.main a').forEach(a=>a.classList.toggle('on',a.dataset.p===id));
 document.body.classList.toggle('lpmode',!!pg&&pg.classList.contains('lp'));$('nav').classList.remove('open');
 if(h&&pages.includes(h)&&h!==id){location.replace(pageUrl(h));return}
 if(h&&window.ANCH&&ANCH[h]&&ANCH[h]!==id){location.replace(pageUrl(ANCH[h])+'#'+h);return}
 const t=h&&document.getElementById(h);if(t)t.scrollIntoView()}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href').slice(1);if(!h)return;
 const id=window.ROUTE||'home';const p=pages.includes(h)?h:(window.ANCH&&ANCH[h]);if(!p||p===id)return;e.preventDefault();location.href=pageUrl(p)+(pages.includes(h)?'':'#'+h)},true);
addEventListener('hashchange',route);route();
function fixLinks(r){(r||document).querySelectorAll('a[href^="#"]').forEach(a=>{const h=a.getAttribute('href').slice(1);if(!h)return;const id=window.ROUTE||'home';const p=pages.includes(h)?h:(window.ANCH&&ANCH[h]);if(!p||p===id&&!pages.includes(h))return;if(p===id){a.setAttribute('href','#');return}a.setAttribute('href',pageUrl(p)+(pages.includes(h)?'':'#'+h))})}
document.addEventListener('DOMContentLoaded',()=>{fixLinks();new MutationObserver(()=>fixLinks()).observe(document.body,{childList:true,subtree:true})});


const nb=$('noteBtn');nb.onclick=()=>{document.body.classList.toggle('notes');nb.textContent=document.body.classList.contains('notes')?'Hide strategy notes':''};
document.addEventListener('click',e=>{const t=e.target.closest('[data-modal],[data-cart],[data-dl],[data-close]');if(!t)return;e.preventDefault();
 if(t.dataset.close!==undefined){t.closest('.modal').classList.remove('open');return}
 document.querySelectorAll('.modal').forEach(m=>m.classList.remove('open'));
 if(t.dataset.cart){location.href=SHOPURL(t);return}
 else if(t.dataset.dl){$('m-dl').classList.add('open')}
 else $('m-'+t.dataset.modal).classList.add('open')});

document.querySelectorAll('form.gate').forEach(f=>f.onsubmit=e=>{e.preventDefault();const pg=(f.closest('.page')||{}).id||'';if(pg==='p-contact'){const v=[...f.querySelectorAll('input,textarea,select')].map(x=>(x.placeholder||x.name||'')+': '+x.value).join('%0A');location.href='mailto:support@shopmamasol.com?subject=Website%20message&body='+v;return}document.querySelectorAll('.modal').forEach(m=>m.classList.remove('open'));$('okMsg').textContent=pg==='p-home'?'You are on the list. Watch your inbox for news from Mama Sol.':'We received your note and will reply by email.';$('m-ok').classList.add('open')});

;

(function(){
const dr=document.getElementById('drawer');$('burger').onclick=()=>dr.classList.add('open');$('dx').onclick=()=>dr.classList.remove('open');dr.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>dr.classList.remove('open')));
// reviews carousel
const row=document.getElementById('revRow');if(row){const qs=[...row.children];let i=1;const go=()=>{qs.forEach((q,k)=>q.classList.toggle('on',k===i));const q=qs[i];row.style.transform=`translateX(${row.parentElement.clientWidth/2-q.offsetLeft-q.offsetWidth/2}px)`};
$('revNext').onclick=()=>{i=(i+1)%qs.length;go()};$('revPrev').onclick=()=>{i=(i-1+qs.length)%qs.length;go()};go();addEventListener('resize',go);setInterval(()=>{if(document.getElementById('p-home').classList.contains('on')){i=(i+1)%qs.length;go()}},6000)}
// sets rail
const rail=document.getElementById('setRail');if(rail){$('setNext').onclick=()=>rail.scrollBy({left:320,behavior:'smooth'});$('setPrev').onclick=()=>rail.scrollBy({left:-320,behavior:'smooth'})}
// ages hover
const ag=document.getElementById('ages');if(ag){ag.querySelectorAll('a').forEach(a=>a.addEventListener('mouseenter',()=>{if(innerWidth<900)return;ag.querySelectorAll('a').forEach(b=>b.classList.toggle('on',b===a));const i=[...ag.children].indexOf(a);ag.style.gridTemplateColumns=[...ag.children].map((_,k)=>k===i?'2.2fr':'1fr').join(' ')}))}
// advanced tabs
const AD={"facebrella": {"n": "FACEBRELLA\u2122", "img": "assets/img/s26-face-light-0665.webp", "h": "Sunscreen, moisturizer<br>and primer. <i>One step.</i>", "s": [["Protection", "Broad Spectrum SPF 30 with 15% non-nano zinc oxide"], ["Finish", "Blends in clear"], ["Supports underneath", "Ectoin and FaceSOL Complex\u2122"], ["Clinically tested", "104 people, 50% with self-reported sensitive skin"]]}, "tints": {"n": "FACEBRELLA\u2122 TINTS", "img": "assets/img/s26-face-dark-1174.webp", "h": "A tinted glow serum.<br><i>SPF 45.</i>", "s": [["Protection", "SPF 45 / PA++++ with 24% non-nano zinc oxide"], ["Shades", "Fair, Light, Medium and Dark"], ["Supports underneath", "FaceSOL Complex II\u2122"], ["Clinically tested", "105 people, 50% with self-reported sensitive skin"]]}, "eyebrella": {"n": "EYEBRELLA\u2122", "img": "assets/img/s26-eye-medium-1259.webp", "h": "Brighten, correct<br>and protect. <i>Under eyes.</i>", "s": [["Protection", "SPF 45 / PA+++, 100% mineral"], ["Made for", "The delicate eye area"], ["Shades", "Fair, Light, Medium and Dark"], ["Clinically tested", "104 people, 50% with self-reported sensitive skin"]]}};const advT=document.getElementById('advTabs');if(advT){const set=k=>{const d=AD[k];document.getElementById('advImg').src=d.img;$('advH').innerHTML=d.h;const c=document.getElementById('advCta');c.href='#'+k;c.innerHTML='Shop '+d.n;$('advSpecs').innerHTML=d.s.map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('');advT.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};advT.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.k));set('facebrella')}
// quiz
const QZ={"q": [{"h": "What would better suncare <i>mean for you?</i>", "s": "Three quick taps and we&rsquo;ll match you to your Biological Suncare&trade;.", "o": [["No white cast", "I want SPF that blends in clear."], ["Fewer steps", "SPF and skincare in one."], ["Gentle on my skin", "My skin is sensitive."], ["A natural glow", "A little tint, a lot of skin."], ["Made for mamas", "Pregnant, nursing or chasing kids."]]}, {"h": "Where do you need it <i>most?</i>", "s": "Pick the one you reach for every day.", "o": [["Face", "Every morning, every day."], ["Under eyes", "Brighten and protect."], ["Lips", "Color and SPF in one."], ["Body", "Arms, legs, shoulders."]]}, {"h": "Sheer or <i>a little tint?</i>", "s": "Both are 100% mineral.", "o": [["Sheer", "Blends in clear."], ["A little tint", "Four shades, Fair to Dark."]]}], "r": {"facebrella": {"n": "FACEBRELLA\u2122", "img": "assets/img/p-facebrella.webp", "t": "Sunscreen, moisturizer and primer in one step. 100% mineral SPF 30 that blends in clear."}, "tints": {"n": "FACEBRELLA\u2122 TINTS", "img": "assets/img/p-tints-light.webp", "t": "A tinted glow serum with SPF 45 / PA++++, in Fair, Light, Medium and Dark."}, "eyebrella": {"n": "EYEBRELLA\u2122", "img": "assets/img/p-eyebrella-light.webp", "t": "Brightens and corrects under eyes with 100% mineral SPF 45."}, "lipbrella": {"n": "LIPBRELLA\u2122", "img": "assets/img/p-lipbrella-rise.webp", "t": "A tinted lip oil with SPF 20, in Rise and Shine."}, "bodybrella": {"n": "BODYBRELLA\u2122", "img": "assets/img/p-bodybrella.webp", "t": "A 100% mineral hydrating milk with SPF 40."}}};const qb=document.getElementById('qBody');if(qb){let st=0,ans=[];const draw=()=>{const q=QZ.q[st];$('qCt').textContent=(st+1)+' out of '+QZ.q.length;qb.innerHTML=`<h2>${q.h}</h2><p class="small" style="max-width:560px;margin:0 auto">${q.s}</p><div class="opts">${q.o.map((o,k)=>`<button class="opt" data-k="${k}"><i>&rarr;</i><div><b>${o[0]}</b><span>${o[1]}</span></div></button>`).join('')}</div>`;qb.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans.push(+b.dataset.k);if(st===1&&ans[1]!==0){st=3}else st++;if(st>=QZ.q.length)res();else draw()})};
const res=()=>{const where=ans[1],tint=ans[2];let k=['facebrella','eyebrella','lipbrella','bodybrella'][where]||'facebrella';if(where===0&&tint===1)k='tints';const r=QZ.r[k];qb.style.display='none';$('qCt').textContent='Your match';const R=document.getElementById('qRes');R.style.display='flex';R.innerHTML=`<img loading="lazy" decoding="async" src="${r.img}" alt=""><div><span class="eyebrow">Your Biological Suncare&trade; match</span><h2>${r.n}</h2><p class="small">${r.t}</p><a class="btn o" href="#${k}">See ${r.n}</a><button class="btn ol" id="qAgain" style="color:#fff;border-color:rgba(255,255,255,.6)">Start over</button></div>`;$('qAgain').onclick=()=>{st=0;ans=[];qb.style.display='';R.style.display='none';draw()}};draw()}
// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px 80px 0px'});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
// header shadow on scroll & active nav
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'home';document.querySelectorAll('.hdr nav a').forEach(a=>a.classList.toggle('on',a.dataset.p===h))});
})();

;
(()=>{const I={top:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="16" cy="16" r="5"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/></svg>',under:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M16 4s-8 9-8 15a8 8 0 0016 0c0-6-8-15-8-15z"/><path d="M12 19a4 4 0 004 4"/></svg>',feel:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 20c4-8 16-8 20 0"/><path d="M9 24h14"/><circle cx="16" cy="11" r="3"/></svg>'};document.querySelectorAll('.card.ing').forEach(c=>{if(c.querySelector('.ing-ic'))return;const s=document.createElement('span');s.className='ic ing-ic';s.innerHTML=I[c.dataset.j]||I.under;c.prepend(s)})})();
;
(()=>{const G={facebrella:[['s26-face-light-0653','Light'],['s26-face-medium-0058','Medium'],['s26-face-dark-1148','Dark']],tints:[['s26-face-medium-0144','Medium'],['s26-face-fair-0465','Fair'],['s26-face-dark-1117','Dark'],['s26-group-face','All four shades']],eyebrella:[['s26-eye-medium-1231','Medium'],['s26-eye-fair-0633','Fair'],['s26-eye-light-0918','Light'],['s26-group-eye','All four shades']]};
const V={lipbrella:['v-lip-002','v-lip-006','v-lip-004-slow'],bodybrella:['v-body-001','v-body-003','v-body-002']};
Object.keys({...G,...V}).forEach(id=>{const p=document.getElementById('p-'+id);if(!p||p.querySelector('.pdp-real'))return;const have=new Set([...p.querySelectorAll('img,video')].map(e=>((e.getAttribute('data-src')||e.getAttribute('src')||e.getAttribute('poster')||'').split('/').pop().split('.')[0])));if(G[id])G[id]=G[id].filter(x=>!have.has(x[0]));if(V[id])V[id]=V[id].filter(x=>!have.has(x));if((G[id]||V[id]).length<2)return;const sec=document.createElement('section');sec.className='strip pdp-real';
 sec.innerHTML='<div class="wrap"><span class="eyebrow">On real skin</span><h2>See it <i>in real light.</i></h2><div class="strip-row">'+(G[id]?G[id].map(x=>`<figure><img src="assets/img/${x[0]}.webp" alt="${x[1]}" loading="lazy"><figcaption>${x[1]}</figcaption></figure>`).join(''):V[id].map(v=>`<figure class="vid"><video data-io muted loop playsinline preload="none" poster="assets/video/${v}.jpg"><source src="assets/video/${v}.mp4" type="video/mp4"></video></figure>`).join(''))+'</div></div>';
 const first=p.querySelector('section');first&&first.after(sec)})})();
;
(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(v.preload==="none")v.preload="auto";const p=v.play();p&&p.catch(()=>{})}else v.pause()}),{threshold:.25});const scan=()=>document.querySelectorAll("video[data-io]").forEach(v=>{if(!v.__io){v.__io=1;v.muted=true;io.observe(v)}});scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})})();
;
(function(){
var P={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
flask:'<path d="M9 3h6M10 3v6L4 20h16l-6-11V3"/><path d="M7 15h10"/>',
doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/>',
heart:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
truck:'<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
ret:'<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/>',
q:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
lip:'<path d="M3 12c3-4 6-4 9-2 3-2 6-2 9 2-3 5-15 5-18 0z"/><path d="M3 12h18"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
mail:'<path d="M3 5h18v14H3z"/><path d="M3 6l9 7 9-7"/>',
link:'<circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/><path d="M10 12h4"/>'};
var K=[[/sun|uv|light|spf|filter|photo/i,'sun'],[/compartment|layer|domain|deep|skin model|four/i,'layers'],[/protect|shield|mineral|zinc|safe|reef/i,'shield'],[/antioxid|vitamin|free radical|mismatch|ingredient|formula|hypothes|clinic|study|test|lab/i,'flask'],[/hydrat|moist|water|oil|serum|drop/i,'drop'],[/paper|cite|research|evidence|grade|review|read/i,'doc'],[/plant|botan|clean|natural|vegan|leaf/i,'leaf'],[/ship|deliver|order/i,'truck'],[/return|refund|exchange|guarantee/i,'ret'],[/eye/i,'eye'],[/lip/i,'lip'],[/award|rating|review|star|best/i,'star'],[/founder|doctor|physician|md|team|who|mother|community/i,'user'],[/contact|email|press|write/i,'mail'],[/partner|spa|retail|wholesale|stock/i,'link'],[/love|care|feel|gentle|sensitive/i,'heart'],[/\?|how|what|why|when/i,'q']];
function pick(t){for(var i=0;i<K.length;i++)if(K[i][0].test(t))return K[i][1];return 'check'}
function run(){document.querySelectorAll('.grid > .card, .grid > .icard').forEach(function(c){
 if(c.querySelector('img,svg,video,.ic,.aic,.stat,.numwin,input,form,table,.pcard'))return;
 var h=c.querySelector('h3,h4,h5,b,strong');if(!h)return;
 var d=document.createElement('span');d.className='aic';d.setAttribute('aria-hidden','true');
 d.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+P[pick(h.textContent+' '+c.textContent.slice(0,80))]+'</svg>';
 c.insertBefore(d,c.firstChild);c.classList.add('has-aic')})}
if(document.readyState!='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();
;(function(){
var R=window.ROUTE||'';
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
var PX=function(id,w){return 'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+(w||700)};
var SV={
 laurel:'<path d="M12 21c-4-2-7-6-7-11M12 21c4-2 7-6 7-11"/><path d="M5 10c1 0 2-1 2-2M5 14c1.4 0 2.6-.8 3-2M19 10c-1 0-2-1-2-2M19 14c-1.4 0-2.6-.8-3-2"/><circle cx="12" cy="8" r="3"/>',
 pillar:'<path d="M3 21h18M5 21V10M19 21V10M9.5 21V10M14.5 21V10M2 10l10-6 10 6z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 out:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>'};
function svg(n,s){return '<svg viewBox="0 0 24 24" width="'+(s||22)+'" height="'+(s||22)+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+SV[n]+'</svg>'}
function run(){
 // 1. Ingredient photos
 var ING=[['Zinc Oxide',36346846],['Ectoin',7717461],['Camellia',6870854],['Terminalia',12695145],['Ascorbate',5689628],['Hyaluronate',785695],['Squalane',14437061],['Rosa Gallica',5658424],['Rubus',33928758],['Rhododendron',9567693],['Tocopher',7780068],['Punica',6630111],['Euterpe',6741479],['Rosa Canina',36599502],['Calophyllum',8490100],['Glycyrrhiza',29387140],['Nelumbo',33059564],['Aloe',4299556]];
 document.querySelectorAll('.card.ing').forEach(function(c){
  if(c.querySelector('.ing-ph'))return;var t=c.textContent;
  for(var i=0;i<ING.length;i++)if(t.indexOf(ING[i][0])>-1){var h=c.querySelector('h3');
   c.insertBefore(el('<div class="ing-ph"><img loading="lazy" decoding="async" alt="'+(h?h.textContent:'')+'" src="'+PX(ING[i][1])+'"></div>'),c.firstChild);c.classList.add('has-ph');break}});
 // 2. Credentials as real links
 var CR={'NPI Registry':'https://npiregistry.cms.hhs.gov/provider-view/1548203904','Medical Board of California':'https://search.dca.ca.gov/','Maryland Board of Physicians':'https://www.mbp.state.md.us/bpqapp/','PubMed author page':'https://pubmed.ncbi.nlm.nih.gov/?term=Rowen+SL%5BAuthor%5D','The Ophthalmologist Power List 2021':'https://theophthalmologist.com/power-list/2021/honorees/sheri-rowen/','Doximity':'https://www.doximity.com/pub/sheri-rowen-md','AMA Find a Doctor':'https://find-doctor.ama-assn.org/doctor/sheri-lynn-rowen-md/4793785'};
 var SUB={'NPI Registry':'NPI 1548203904','Medical Board of California':'License lookup','Maryland Board of Physicians':'License lookup','PubMed author page':'Published research','The Ophthalmologist Power List 2021':'Honoree profile','Doximity':'Physician profile','AMA Find a Doctor':'AMA physician record'};
 document.querySelectorAll('h3').forEach(function(h){if(!/Verify her credentials/.test(h.textContent))return;var p=h.nextElementSibling;if(!p||p.classList.contains('cred-grid'))return;
  var names=Object.keys(CR);var g='<div class="cred-grid">'+names.map(function(n){return '<a class="cred" href="'+CR[n]+'" target="_blank" rel="noopener"><span class="cred-ic">'+svg(/PubMed|Power/.test(n)?'doc':'shield',20)+'</span><span><b>'+n+'</b><small>'+SUB[n]+'</small></span><span class="cred-go">'+svg('out',16)+'</span></a>'}).join('')+'</div>';
  p.replaceWith(el(g))});
 // 3. Honors and leadership as designed cards
 document.querySelectorAll('ul.badges').forEach(function(u){if(u.classList.contains('bx'))return;u.classList.add('bx');
  var sec=(u.previousElementSibling&&u.previousElementSibling.textContent)||'';var ic=/Leader/i.test(sec)?'pillar':'laurel';
  u.querySelectorAll('li').forEach(function(li){var t=li.innerHTML.trim();var yr='';var m=t.match(/,\s*((?:19|20)\d\d)\s*$/);if(m){yr=m[1];t=t.slice(0,m.index)}
   var i=t.indexOf(',');var a=i>0?t.slice(0,i):t,b=i>0?t.slice(i+1).trim():'';
   li.innerHTML='<span class="bx-ic">'+svg(ic,20)+'</span><span class="bx-tx"><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</span>'+(yr?'<span class="bx-yr">'+yr+'</span>':'')})});
 // 4. Answer pages: topic photo, more answers, science link
 if(/^a-|^answer-/.test(R)&&!document.querySelector('.ans-more')){
  var A={"answer-pregnancy":"Is mineral sunscreen safe during pregnancy?","a-can-i-use-sunscreen-while-breastfeeding":"Can I use sunscreen while breastfeeding?","a-does-sunscreen-help-with-dark-spots-during-pregnancy":"Does sunscreen help with dark spots during pregnancy?","a-mineral-vs-chemical-sunscreen-what-s-the-difference":"Mineral vs chemical sunscreen: what’s the difference?","a-what-does-non-nano-zinc-oxide-mean":"What does non-nano zinc oxide mean?","a-is-zinc-oxide-safe":"Is zinc oxide safe?","a-is-there-benzene-in-mineral-sunscreen":"Is there benzene in mineral sunscreen?","a-what-does-pa-mean":"What does PA++++ mean?","a-is-mama-sol-reef-safe":"Is Mama Sol reef safe?","a-do-antioxidants-in-sunscreen-boost-spf":"Do antioxidants in sunscreen boost SPF?","a-how-deep-do-skincare-ingredients-go":"How deep do skincare ingredients go?","a-what-is-ectoin":"What is ectoin?","a-what-s-the-best-sunscreen-for-sensitive-skin":"What’s the best sunscreen for sensitive skin?","a-can-i-wear-sunscreen-under-makeup":"Can I wear sunscreen under makeup?","a-do-i-need-sunscreen-under-my-eyes":"Do I need sunscreen under my eyes?","a-do-lips-need-spf":"Do lips need SPF?","a-sunscreen-after-botox-or-laser-what-to-know":"Sunscreen after Botox or laser: what to know"};
  function img(id){var s=id;if(/pregnan|breastfeed/.test(s))return 's26-group-0402';if(/lip/.test(s))return 'vf-lip002-4';if(/eye/.test(s))return 's26-eye-light-0888';if(/makeup/.test(s))return 'p-tints-light';if(/sensitive/.test(s))return 's26-face-light-0665';if(/reef/.test(s))return 's26-group-0864';if(/botox|laser/.test(s))return 's26-face-dark-1148';if(/ectoin|antioxid|deep/.test(s))return 's26-face-medium-0058';if(/zinc|nano|benzene|mineral|pa-mean/.test(s))return 'p-facebrella';return 's26-face-fair-0568'}
  var ans=document.querySelector('.page.on .answer');
  if(ans){ans.parentNode.insertBefore(el('<figure class="ans-hero"><img loading="lazy" decoding="async" alt="" decoding="async" src="assets/img/'+img(R)+'.webp"></figure>'),ans)}
  var keys=Object.keys(A).filter(function(k){return k!==R});var start=Math.abs(R.length*7)%keys.length;var pick=[0,1,2].map(function(i){return keys[(start+i*5)%keys.length]});
  var more='<div class="ans-more"><span class="eyebrow">More answers from Dr. Rowen</span><div class="ans-grid">'+pick.map(function(k){return '<a class="ans-card" href="'+k+'"><span class="ans-ph"><img loading="lazy" alt="" src="assets/img/'+img(k)+'.webp"></span><b>'+A[k]+'</b><small>Read the answer →</small></a>'}).join('')+'</div>'+
   '<a class="ans-sci" href="white-paper"><span class="cred-ic">'+svg('doc',20)+'</span><span><b>Go deeper: the Biological Suncare™ white paper</b><small>79 published sources, explained in plain language</small></span><span class="cred-go">'+svg('out',16)+'</span></a></div>';
  var w=document.querySelector('.page.on section .wrap');var last=w&&w.querySelector('p.tiny');if(last)last.parentNode.insertBefore(el(more),last);else if(w)w.appendChild(el(more))}
}
if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();


;(function(){function fix(){document.querySelectorAll('img[data-src],source[data-src]').forEach(function(e){if(e.closest('.hbg'))return;e.src=e.getAttribute('data-src');e.removeAttribute('data-src');var v=e.closest('video');if(v&&e.tagName==='SOURCE')v.load()});
document.querySelectorAll('p.tiny').forEach(function(p){if(/to be confirmed/i.test(p.textContent))p.remove()});
document.querySelectorAll('.cap b').forEach(function(b){if(/Dec 2026/.test(b.textContent))b.textContent=b.textContent.replace('Dec 2026','Now')})}
fix();document.addEventListener('DOMContentLoaded',fix);new MutationObserver(function(){if(document.querySelector('img[data-src]:not(.hbg img)'))fix()}).observe(document.documentElement,{childList:true,subtree:true})})();
