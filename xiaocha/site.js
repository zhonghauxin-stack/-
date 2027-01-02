const get = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const modal = get('modal');
const content = get('content');
const film = get('motion');
const pad = get('padDemo');
const links = all('#nav a');
const products = {classic:'肩扛投影款', pineapple:'菠萝腹摄款'};
const cache = new Map();

// The portable edition lazily decodes the stereo transition and the standalone studios.
function asset(file) {
    if (!window.mediaPack?.[file]) return file;
    if (!cache.has(file)) {
        const [type,encoded] = window.mediaPack[file];
        const bytes = atob(encoded);
        const array = new Uint8Array(bytes.length);
        for (let i=0; i<bytes.length; i++) array[i]=bytes.charCodeAt(i);
        cache.set(file,URL.createObjectURL(new Blob([array],{type})));
    }
    return cache.get(file);
}

function press(key,choice) {
    for (const el of all(`button[data-${key}]`)) {
        el.setAttribute('aria-pressed', String(el.dataset[key]===String(choice)));
    }
}

function menu(open) {
    get('nav').classList.toggle('open',open);
    get('menu').setAttribute('aria-expanded',String(open));
    get('menu').setAttribute('aria-label',open?'收起导航':'展开导航');
}

get('menu').onclick = () => menu(!get('nav').classList.contains('open'));
document.addEventListener('click',event=>{
    if (!event.target.closest('#menu')) menu(false);
});
function highlight() {
    const current = links.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<innerHeight*.35).at(-1);
    for (const link of links) {
        if (link===current) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
    }
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
highlight();

let sku='classic';
function choose(key) {
    if (sku===key) return;
    sku=key;
    get('home').dataset.sku=key;
    get('sculpt').src=asset(`media/${key}.webp`);
    get('sculpt').alt=products[key];
    press('sku',key);
    if (!reduced.matches) get('sculpt').animate([{opacity:.4,transform:'translateY(8px) scale(.95)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
}
for (const b of all('button[data-sku]')) b.onclick=()=>choose(b.dataset.sku);

let wearing=false,playId=0;
function rest() {
    get('view').className='rest';
    get('replay').hidden=false;
}
async function wear(on,replay=false) {
    const id = ++playId;
    wearing=on;
    get('stage').toggleAttribute('data-worn',on);
    get('view').setAttribute('aria-pressed',String(on));
    film.pause();
    get('wear').setAttribute('aria-pressed',String(on));
    get('action').textContent=on?'摘眼镜':'戴眼镜';
    get('view').setAttribute('aria-label',get('action').textContent);
    get('stereoText').textContent=on?'海鸥从眼前掠过，棋局在脚下展开。':'点击「戴眼镜」或画面，体验同一局的立体视角。';
    get('replay').hidden=true;
    if (!on) {
        get('view').className='';
        return;
    }
    if (reduced.matches && !replay) return rest();
    if (!film.getAttribute('src')) film.src=asset('media/reveal.mp4');
    const start = replay ? 2.9 : 0;
    if (film.readyState) film.currentTime = start;
    else film.addEventListener('loadedmetadata', () => {
        if (id === playId) film.currentTime = start;
    }, {once:true});
    try {
        await film.play();
        if (id===playId) get('view').className='moving';
    } catch {
        if (id===playId) rest();
    }
}
get('view').onclick=get('wear').onclick=()=>wear(!wearing);
get('replay').onclick=()=>wear(true,true);
film.onended=()=>{if (wearing) rest()};
const stage = get('stage');
const expandButton = get('expandView');

function syncFullscreenLabel() {
    const active = document.fullscreenElement === stage || stage.classList.contains('expanded');
    expandButton.setAttribute('aria-label', active ? '退出全屏' : '切换全屏');
    expandButton.querySelector('use').setAttribute('href', active ? '#cancel' : '#expand');
}

expandButton.onclick = async () => {
    if (document.fullscreenElement === stage) return document.exitFullscreen();
    if (!stage.classList.contains('expanded') && stage.requestFullscreen) {
        try {
            await stage.requestFullscreen();
            return;
        } catch {
            // Embedded browsers may only allow the in-page view.
        }
    }
    stage.classList.toggle('expanded');
    syncFullscreenLabel();
};
document.addEventListener('fullscreenchange',syncFullscreenLabel);
document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && stage.classList.contains('expanded')) {
        stage.classList.remove('expanded');
        syncFullscreenLabel();
        expandButton.focus({preventScroll:true});
    }
});


function show(kind,title,element) {
    if (!film.paused) {
        film.pause();
        playId++;
        if (wearing) rest();
    }
    modal.dataset.kind=kind;
    get('tryTouch').hidden=kind!=='short';
    get('dialogName').textContent=title;
    get('models').hidden=kind!=='studio';
    get('pager').hidden=kind!=='skin';
    content.replaceChildren(element);
    if (!modal.open) modal.showModal();
}
get('close').onclick=()=>modal.close();
modal.onclose=()=>{
    content.querySelector('video')?.pause();
    content.replaceChildren();
};
modal.onclick=e=>{
    if(e.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
};
function showroom(key,focus='') {
    const variant=key==='current'?sku:key;
    choose(variant);
    press('switch',variant);
    const iframe=document.createElement('iframe');
    iframe.allowFullscreen=true;
    iframe.title=products[variant];
    iframe.src=asset(`studio/${variant}.html`)+(focus?'#'+focus:'');
    show('studio','3D 展厅',iframe);
}
for(const b of all('[data-studio]')) b.onclick=()=>showroom(b.dataset.studio,b.dataset.focus);
for(const b of all('[data-switch]')) b.onclick=()=>showroom(b.dataset.switch);

const chapters = [
    ['铲宝，开把福星。阿哲在线吗？','阿哲刚打完，正在大厅。要叫他一起吗？'],
    ['叫上他。JKLink 开了，帮我开立体。','投影已开启，手机连上了。阿哲也进来了，戴上眼镜吧。'],
    ['刚才那波，录到了吗？','吃鸡那段？立体回放存进游戏相册了。发给阿哲吗？'],
    ['那必须发啊。累了，接着看昨晚那集吧。','发过去了。腾讯视频，接着上次停的地方播。']
];
let step=0;
function talk(n) {
    step=n;
    press('step',step);
    const [question,answer]=chapters[step];
    get('assistant').dataset.step=step;
    get('lines').innerHTML=`<div class="say"><p>${question}</p></div><div class="say bot"><img alt="" src="${asset('media/chanbao.svg')}"><p><b>铲宝</b>${answer}</p></div>`;
    get('nextLine').innerHTML=step===3?`再看一次 ${icon('refresh')}`:`下一段 ${icon('arrow')}`;
    if(!reduced.matches) {
        for (const [i,line] of all('.say').entries()) line.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,delay:i*260,fill:'both'});
    }
}
for(const b of all('[data-step]')) b.onclick=()=>talk(Number(b.dataset.step));
get('nextLine').onclick=()=>talk((step+1)%chapters.length);
talk(0);

function padCommand(command) {pad.contentWindow.postMessage({pad:command},'*')}
document.addEventListener('fullscreenchange',()=>padCommand(document.fullscreenElement===pad?'wide':'small'));
get('seat').onclick=()=>padCommand('switch');
get('resetPad').onclick=()=>padCommand('reset');
document.querySelector('[data-pad]').onclick=async()=>{
    if (pad.requestFullscreen) {
        try {await pad.requestFullscreen();return} catch {}
    }
    const demo=document.createElement('iframe');
    demo.title='JKLink 触控演示';
    demo.src=asset('studio/mini.html')+'#full';
    demo.allowFullscreen=true;
    show('pad','JKLink 触控演示',demo);
};
window.addEventListener('message',event=>{
    if(event.source===pad.contentWindow && event.data==='close-xc-view' && document.fullscreenElement===pad) {
        document.exitFullscreen();
    }
    if(event.source===pad.contentWindow && event.data?.type==='jklink') {
        const b=event.data.seat==='B';
        get('seatName').textContent=b?'B 席':'A 席';
        get('seat').setAttribute('aria-pressed',String(b));
        get('seat').innerHTML=`切换到 ${b?'A':'B'} 席 ${icon('arrow')}`;
        get('feedback').textContent=event.data.log||'从下排拖一枚棋子到亮格';
    }
    if(event.source===content.querySelector('iframe')?.contentWindow && event.data==='close-xc-view') modal.close();
});
if (!pad.getAttribute('src')) pad.src=asset('studio/mini.html');

const skins = [
    { title: '熊猫版', file: 'skin_ppl_panda.jpg' },
    { title: '赛博电子版', file: 'skin_ppl_digital.jpg' },
    { title: '藏金版', file: 'skin_ppl_gold.jpg' },
    { title: '格温 · 蓝发', file: 'skin_gwen_01.jpg' },
    { title: '格温 · 红发', file: 'skin_gwen_02.jpg' },
    { title: '神秘隐藏款', file: 'skin_secret.webp', reveal: 'skin_ultimate.webp' }
];
let current = 0;

function secretView(item) {
    const panel = document.createElement('div');
    panel.className = 'secret-view';
    const picture = new Image();
    picture.alt = '';
    picture.className = 'secret-colour';
    const cover = new Image();
    cover.src = asset('media/' + item.file);
    cover.alt = '';
    cover.className = 'secret-cover';
    const status = document.createElement('span');
    status.className = 'secret-status';
    status.textContent = '正在揭晓…';
    const detail = document.createElement('button');
    detail.className = 'detail-control';
    detail.hidden = true;
    detail.textContent = '放大细看';
    const viewport = document.createElement('div');
    viewport.className = 'secret-viewport';
    viewport.append(picture);
    panel.append(viewport,cover,status,detail);

    picture.onload = () => {
        if (!modal.open || !content.contains(panel)) return;
        get('dialogName').textContent = '大大格温 · 终极经典款';
        picture.alt = '大大格温 · 终极经典款，白金和暗紫双人造型坐在水晶投影底座上';
        status.hidden = true;
        detail.hidden = false;
        panel.classList.add('revealed');
    };
    picture.onerror = () => {
        status.textContent = '大图加载失败，请重试';
        detail.textContent = '重试';
        detail.hidden = false;
    };
    detail.onclick = () => {
        if (!picture.naturalWidth) {
            detail.hidden = true;
            status.textContent = '正在揭晓…';
            picture.src = asset('media/' + item.reveal);
            return;
        }
        const zoom = viewport.classList.toggle('magnified');
        detail.textContent = zoom ? '查看全图' : '放大细看';
        viewport.scrollLeft = (viewport.scrollWidth-viewport.clientWidth)/2;
        viewport.scrollTop = (viewport.scrollHeight-viewport.clientHeight)*.16;
    };
    picture.src = asset('media/' + item.reveal);
    return panel;
}

function gallery(n, reveal=false) {
    current = (n+skins.length)%skins.length;
    const item = skins[current];
    get('position').textContent = `${current+1} / ${skins.length}`;
    if (item.reveal && reveal) {
        show('skin',item.title,secretView(item));
        return;
    }
    const image = new Image();
    image.src = asset('media/' + item.file);
    image.alt = item.title;
    if (!item.reveal) {
        show('skin',item.title,image);
        return;
    }
    // Browsing past the neighbouring skins also keeps the surprise intact.
    const gate = document.createElement('button');
    const label = document.createElement('span');
    label.textContent = '点击揭晓';
    gate.className = 'secret-gate';
    gate.append(image,label);
    gate.onclick = () => gallery(current,true);
    show('skin',item.title,gate);
    gate.focus({preventScroll:true});
}

skins.forEach((item,i) => {
    const button = document.createElement('button');
    button.className = item.reveal ? 'skin mystery' : 'skin';
    button.setAttribute('aria-haspopup','dialog');
    if (item.reveal) button.setAttribute('aria-label','神秘隐藏款，点击揭晓');
    const image = new Image();
    image.loading = 'lazy';
    image.src = asset('media/' + item.file);
    image.alt = '';
    const title = document.createElement('span');
    title.textContent = item.title;
    title.insertAdjacentHTML('beforeend',icon(item.reveal ? 'spark' : 'corner'));
    button.append(image,title);
    button.onclick = () => gallery(i,true);
    get('skins').append(button);
});

get('prev').onclick=()=>gallery(current-1);
get('next').onclick=()=>gallery(current+1);
document.addEventListener('keydown',e=>{
    if(e.key==='Escape') menu(false);
    if(!modal.open||modal.dataset.kind!=='skin') return;
    if(e.key==='ArrowLeft') gallery(current-1);
    if(e.key==='ArrowRight') gallery(current+1);
});


for (const button of all('[data-carry]')) {
    button.onclick = () => {
        const id = button.dataset.carry;
        if (!get(id).hidden) return;
        press('carry', id);
        for (const photo of all('#carry .pull img')) photo.hidden = photo.id !== id;
        if (!reduced.matches) get(id).animate([{opacity:.3}, {opacity:1}], {duration:240});
    };
}

const tryTouch = get('tryTouch');
function watchShort() {
    const movie = document.createElement('video');
    movie.controls = true;
    movie.playsInline = true;
    movie.poster = document.querySelector('.dorm-shot img').src;
    movie.setAttribute('aria-label', '小铲概念短片：上铺，开一把！');
    movie.src = asset('media/dorm.mp4');
    show('short', '上铺，开一把！', movie);
    // Keep the native play controls accessible when embedded playback is restricted.
    movie.play().catch(() => movie.focus());
}
for (const button of all('[data-short]')) button.addEventListener('click', watchShort);
tryTouch.addEventListener('click', event => {
    event.preventDefault();
    modal.close();
    get('touch').scrollIntoView({block:'start'});
    get('seat').focus({preventScroll:true});
});

const fan = document.querySelector('.fan');
const branches = all('.branch');
const rays = fan.querySelector('.rays g');
const featureNote = document.querySelector('.feature-notes');
const svgNS = 'http://www.w3.org/2000/svg';

function layoutRays() {
    const frame = fan.getBoundingClientRect();
    const center = fan.querySelector('.fan-body').getBoundingClientRect();
    const x = center.x + center.width/2 - frame.x;
    const y = center.y + center.height*.48 - frame.y;
    const links = branches.map((item, index) => {
        const image = item.querySelector('img').getBoundingClientRect();
        const toX = image.x + image.width/2 - frame.x;
        const toY = image.y + image.height/2 - frame.y;
        const dx = toX-x, dy = toY-y;
        const gap = image.height*.66 / Math.hypot(dx,dy);
        const endX = toX-dx*gap, endY = toY-dy*gap;
        const path = document.createElementNS(svgNS,'path');
        const bend = Math.abs(index-2)===2 ? .68 : .43;
        path.setAttribute('d',`M${x} ${y} Q ${x+dx*bend} ${y+dy*.24} ${endX} ${endY}`);
        const point = document.createElementNS(svgNS,'circle');
        point.setAttribute('cx',endX);
        point.setAttribute('cy',endY);
        point.setAttribute('r',frame.width<550 ? 3.4 : 4.6);
        const group = document.createElementNS(svgNS,'g');
        group.classList.toggle('chosen',item.getAttribute('aria-pressed')==='true');
        group.append(path,point);
        return group;
    });
    rays.replaceChildren(...links);
}
branches.forEach((button,index)=>{
    button.addEventListener('click',()=>{
        press('info',button.dataset.info);
        branches.forEach((item,j)=>{
            get(item.dataset.info).hidden=j!==index;
            rays.children[j].classList.toggle('chosen',j===index);
        });
        if (!reduced.matches) featureNote.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220});
        if (featureNote.getBoundingClientRect().bottom>innerHeight) {
            featureNote.scrollIntoView({block:'nearest'});
        }
    });
});
layoutRays();
const resizeFan = new ResizeObserver(layoutRays);
resizeFan.observe(fan);
for (const item of branches) resizeFan.observe(item);
