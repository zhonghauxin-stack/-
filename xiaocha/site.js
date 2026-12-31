const $=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const glyph=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const bundled=window.xcMedia||{};
const pageSource=window.xcPages||{};
const objectURLs=new Map();
function asset(file){
    if(!bundled[file])return file;
    if(!objectURLs.has(file)){
        const [mime,encoded]=bundled[file];
        const text=atob(encoded);
        const bytes=new Uint8Array(text.length);
        for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
        objectURLs.set(file,URL.createObjectURL(new Blob([bytes],{type:mime})));
    }
    return objectURLs.get(file);
}
const media=name=>asset('media/'+name);
for(const image of all('[data-asset]'))image.src=asset(image.dataset.asset);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function press(group,key){
    all(`[data-${group}]`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===String(key))));
}
function menu(open){
    $('navigation').classList.toggle('open',open);
    $('hamburger').setAttribute('aria-expanded',String(open));
    $('hamburger').setAttribute('aria-label',open?'收起导航':'展开导航');
}
$('hamburger').onclick=()=>menu(!$('navigation').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))menu(false)});
const links=all('#navigation a');
const sections=links.map(a=>$(a.hash.substring(1)));
function markSection(){
    const end=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-8;
    let index=0;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=window.innerHeight*.34)index=i});
    if(end)index=links.length-1;
    links.forEach((a,i)=>{if(index===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
let fixing=false;
function schedule(){
    if(fixing)return;
    fixing=true;
    requestAnimationFrame(()=>{markSection();fixing=false});
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
markSection();

const products={
    pineapple:{number:'02',name:'菠萝腹摄款',hero:'pineapple_front',
        copy:'金黄的小菠萝托在掌心，蓝紫色镜头嵌进圆肚皮。转到背后，还能看见小皮包、金铲和一面蓝旗。',
        details:[['掌心菠萝','palm','palm'],['腹部镜头','iris','iris'],['随身背包','bag','bag']]},
    classic:{number:'01',name:'肩扛投影款',hero:'classic',
        copy:'白色投影机架在肩上，双脚稳稳踩在转盘上。试着挪动镜头、切换夜景，或者提起整颗计算头，看颈座如何连接。',
        details:[['肩部光机','optic','night'],['可拔弈芯','lift','lift'],['机身透视','inside','xray']]}
};
let current='pineapple';
function choose(key){
    current=key;
    const product=products[key];
    press('version',key);
    $('modelCard').dataset.choice=key;
    $('productShot').src=media(product.hero+'.webp');$('productShot').alt=product.name+'全貌';
    $('number').textContent='PRODUCT　'+product.number;$('modelTitle').textContent=product.name;
    $('modelText').textContent=product.copy;
    $('featureLinks').innerHTML=product.details.map(([label,img,view])=>
        `<button data-studio="${key}" data-focus="${view}">${label}${glyph('expand')}</button>`).join('');
    $('closeups').innerHTML=product.details.map(([label,img,view])=>
        `<button class="closeup" data-studio="${key}" data-focus="${view}"><img loading="lazy" alt="" src="${media(img+'.webp')}"><span>${label}${glyph('expand')}</span></button>`).join('');
    if(!reduced)$('productShot').animate([{opacity:.25,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'});
}
all('[data-version]').forEach(b=>b.onclick=()=>choose(b.dataset.version));
choose(current);

const room=$('roomFilm');
let roomActive=false,manualPause=reduced;
function updateRoom(){
    const play=roomActive&&!manualPause&&!document.hidden&&!document.querySelector('dialog[open]');
    if(play){room.play().catch(updatePlayButton)}else room.pause();
}
function showDialog(dialog){
    menu(false);
    room.pause();
    if(!dialog.open)dialog.showModal();
    document.body.classList.add('locked');
}
for(const btn of all('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
for(const dialog of all('dialog')){
    dialog.addEventListener('close',()=>{
        if(dialog===$('viewer'))$('studioFrame').src='about:blank';
        if(dialog===$('player')){$('movie').pause();$('movie').removeAttribute('src');$('movie').load()}
        document.body.classList.toggle('locked',!!document.querySelector('dialog[open]'));
        updateRoom();
    });
    dialog.addEventListener('click',e=>{
        if(e.target!==dialog)return;
        const box=dialog.getBoundingClientRect();
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
    });
}
let activeStudio='';
function showroom(key,focus=''){
    if(key==='current')key=current;
    if(!Object.hasOwn(products,key))return;
    if($('viewer').open&&activeStudio===key&&!focus)return;
    activeStudio=key;
    press('switch',key);
    const url=asset(`studio/${key}.html`)+(focus?'#'+focus:'');
    $('ownPage').href=url;
    $('studioFrame').title=products[key].name+' · 三维互动';
    showDialog($('viewer'));
    if(Object.hasOwn(pageSource,`studio/${key}.html`)){
        let document=pageSource[`studio/${key}.html`];
        if(focus)document=document.replace('</head>','<script>window.xcFocus='+JSON.stringify(focus)+';</'+'script></head>');
        $('studioFrame').srcdoc=document;
        $('studioFrame').removeAttribute('src');
    }else $('studioFrame').src=url;
}
all('[data-switch]').forEach(b=>b.onclick=()=>showroom(b.dataset.switch));
window.addEventListener('message',e=>{
    if(e.source===$('studioFrame').contentWindow&&e.data==='close-xc-view'&&$('viewer').open)$('viewer').close();
});
document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-studio]');
    if(btn)showroom(btn.dataset.studio,btn.dataset.focus||'');
    const film=e.target.closest('[data-film]');
    if(film)openFilm(film.dataset.film,film.dataset.title);
});
function openFilm(name,title){
    const video=$('movie');
    $('clipName').textContent=title;
    video.poster=media(name+'.jpg');video.src=media(name+'.mp4');
    showDialog($('player'));video.play().catch(()=>{});
}

const scenes=[
    ['01_wall_wake','宿舍投墙','把一面白墙，<br>变成你的棋盘。','熄灯后唤醒肩上的投影机。打开手机上的铲铲 Link，手指留在触控区，抬眼就能看见战局。'],
    ['06_login_duo','客厅双人','两部手机，<br>各坐一席。','一人扫一次码，电视上展开左右两个席位。各自在手机上调整站位，一起看这一回合。'],
    ['09_calibrate','四点校准','拖动四个角，<br>让落点对齐。','第一次投到墙上，按手机提示依次对齐四个角。投影位置改变后，再校准一次。']
];
let chosenScene=0;
function scene(index){
    chosenScene=index;press('scene',index);
    room.parentElement.dataset.scene=index;
    const [name,alt,title,copy]=scenes[index];
    room.pause();room.poster=media(name+'.jpg');room.src=media(name+'.mp4');room.setAttribute('aria-label',alt+'概念演示');
    $('sceneId').textContent='SCENE　0'+(index+1);$('sceneTitle').innerHTML=title;$('sceneText').textContent=copy;
    updateRoom();
}
function updatePlayButton(){
    $('sceneToggle').setAttribute('aria-label',room.paused?'播放短片':'暂停短片');
    $('sceneToggle').innerHTML=room.paused?glyph('play'):'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" style="stroke-width:3"/></svg>';
}
room.onpause=room.onplay=updatePlayButton;
room.ontimeupdate=()=>{document.querySelector('.progress i').style.width=(room.duration?100*room.currentTime/room.duration:0)+'%'};
$('sceneToggle').onclick=()=>{manualPause=!room.paused;roomActive=true;updateRoom()};
$('scenePlay').onclick=()=>openFilm(scenes[chosenScene][0],scenes[chosenScene][1]+' · 概念演示');
all('[data-scene]').forEach(b=>b.onclick=()=>{manualPause=false;scene(+b.dataset.scene)});
scene(0);
new IntersectionObserver(([entry])=>{roomActive=entry.isIntersecting;updateRoom()},{threshold:.12}).observe(room);
document.addEventListener('visibilitychange',updateRoom);
$('depthSlide').oninput=e=>{
    const v=+e.target.value;
    $('compare').style.setProperty('--split',v+'%');
    document.querySelector('.flatLabel').hidden=v<16;
    document.querySelector('.depthLabel').hidden=v>84;
};

const skins=[['ppl_original','胖胖龙 · 原版'],['ppl_digital','赛博电子版'],['ppl_gold','藏金版'],['ppl_panda','熊猫版'],['gwen_01','格温 · 蓝发'],['gwen_02','格温 · 红发']];
let skinIndex=0;
function gallery(index){
    skinIndex=(index+skins.length)%skins.length;
    const [file,title]=skins[skinIndex];
    $('skinImage').src=media(`skin_${file}.jpg`);$('skinImage').alt=title;$('skinName').textContent=title;
    $('skinCount').textContent=(skinIndex+1)+' / '+skins.length;
    showDialog($('lightbox'));
}
$('skinGrid').innerHTML=skins.map(([file,title],i)=>`<button class="skinCard" data-skin="${i}"><div><img loading="lazy" src="${media('skin_'+file+'.jpg')}" alt=""></div><span>${title}${glyph('expand')}</span></button>`).join('');
all('[data-skin]').forEach(b=>b.onclick=()=>gallery(+b.dataset.skin));
$('prevSkin').onclick=()=>gallery(skinIndex-1);
$('nextSkin').onclick=()=>gallery(skinIndex+1);
document.addEventListener('keydown',e=>{
    if(e.key==='Escape')menu(false);
    if(!$('lightbox').open)return;
    if(e.key==='ArrowLeft')gallery(skinIndex-1);
    if(e.key==='ArrowRight')gallery(skinIndex+1);
});
const legacyRoutes={light:'models',body:'models',cores:'models','3d':'stereo',duo:'room',near:'room',ai:'spec',film:'stereo'};
function oldLink(){
    const anchor=location.hash.slice(1);
    if(anchor==='duo'||anchor==='near')scene(1);
    if(anchor==='ai')document.querySelector('.facts details:last-child').open=true;
    if(Object.hasOwn(legacyRoutes,anchor))$(legacyRoutes[anchor]).scrollIntoView();
    if(anchor==='classic'||anchor==='pineapple')showroom(anchor);
}
window.addEventListener('hashchange',oldLink);oldLink();
