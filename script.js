(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pages = ['home', 'publications', 'patents', 'books', 'software', 'projects', 'awards'];
  const text = {
    zh: {
      nav: ['主页', '论文成果', '专利', '专著', '软件著作权', '科研项目', '获奖'],
      top: '回到顶部', skip: '跳到正文', main: '主导航', lang: 'English', switch: '切换至英文版',
      theme: '外观', light: '明亮模式', dark: '暗黑模式', auto: '跟随系统', date: '发布时间',
      photo: '教师照片', zoom: '放大查看', close: '关闭', missing: '图片加载失败', empty: '无公开记录',
      invalid: '无法载入配置。请检查 config.json 及其内容。',
      failed: '页面加载失败', retry: '重新加载'
    },
    en: {
      nav: ['Home', 'Publications', 'Patents', 'Books', 'Software Copyrights', 'Research Projects', 'Awards'],
      top: 'Back to top', skip: 'Skip to content', main: 'Main navigation', lang: 'ZH', switch: 'Switch to Chinese',
      theme: 'Appearance', light: 'Light mode', dark: 'Dark mode', auto: 'Use system setting', date: 'Published',
      photo: 'Faculty portrait', zoom: 'Enlarge image', close: 'Close', missing: 'Image unavailable', empty: 'No public records',
      invalid: 'Cannot load the configuration. Check config.json and its contents.',
      failed: 'Unable to load page', retry: 'Reload'
    }
  };

  // Small inline line icons, without a font or network dependency.
  const icons = {
    globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
    light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    dark:'<path d="M21 13.6A9.2 9.2 0 0 1 10.4 3a9.3 9.3 0 1 0 10.6 10.6Z"/>',
    auto:'<rect x="2.5" y="4" width="19" height="13.5" rx="2"/><path d="M12 17.5V21m-4 0h8"/>',
    school:'<path d="M2 9 12 3l10 6H2Zm3 3v6m4.7-6v6m4.6-6v6m4.7-6v6M2.5 21h19"/>',
    pin:'<path d="M19.5 10c0 5.2-7.5 12-7.5 12S4.5 15.2 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    mail:'<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    back:'<path d="M5 4h14M6 14l6-6 6 6m-6-6v13"/>',
    date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3.5h2"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>'
  };
  const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  const make = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value) el.textContent = value;
    return el;
  };
  const label = (el, title) => {
    el.setAttribute('aria-label', title);
    el.title = title;
  };
  const get = key => { try { return localStorage.getItem('faculty.' + key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem('faculty.' + key, value); } catch { /* Private browsing */ } };
  const system = matchMedia('(prefers-color-scheme: dark)');
  const styles = ['light', 'dark', 'auto'];
  let theme = styles.includes(get('theme')) ? get('theme') : 'auto';
  function setTheme() {
    document.documentElement.dataset.bsTheme = theme === 'auto' ? (system.matches ? 'dark' : 'light') : theme;
    for (const b of $('themes').children) b.setAttribute('aria-pressed', String(b.dataset.mode === theme));
  }
  for (const mode of styles) {
    const b = make('button', 'btn');
    b.type = 'button';
    b.dataset.mode = mode;
    b.innerHTML = icon(mode);
    b.onclick = () => { theme = mode; set('theme', mode); setTheme(); };
    $('themes').append(b);
  }
  if (system.addEventListener) system.addEventListener('change', setTheme);
  else system.addListener(setTheme);
  setTheme();

  let site, current, lang, ui;
  const languages = ['zh', 'en'];
  const browserLanguage = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  const route = (l, p) => '#' + l + '/' + p;
  const pick = value => typeof value === 'string' || Array.isArray(value) ? value : value?.[lang] ?? '';
  const plain = value => String(pick(value)).trim();
  // Automatic media loads must stay inside this copy of the site.
  function isPath(path, folder) {
    if (typeof path !== 'string') return false;
    try {
      const p = decodeURIComponent(path).replace(/^\.\//, '');
      return p.startsWith(folder + '/') && !/[\\?#\u0000-\u001f]/.test(p) &&
        p.split('/').every(part => part && part !== '.' && part !== '..');
    } catch { return false; }
  }
  function validate(data) {
    if (!data?.profile || !data.pages) throw Error('profile / pages');
    const field = (value, where, markdown = false) => {
      const valid = x => typeof x === 'string' || (markdown && Array.isArray(x) && x.every(y => typeof y === 'string'));
      if (valid(value)) return;
      if (!value || !languages.every(l => valid(value[l]))) throw Error(where);
    };
    field(data.group, 'group');
    for (const key of ['name','position','photo','intro']) field(data.profile[key], 'profile.' + key, key === 'intro');
    for (const l of languages) {
      const photo = typeof data.profile.photo === 'string' ? data.profile.photo : data.profile.photo[l];
      if (photo.trim() && !isPath(photo.trim(), 'media')) throw Error('profile.photo');
    }
    field(data.home, 'home', true);
    for (const p of pages.slice(1)) {
      for (const key of ['title','published','content']) field(data.pages[p]?.[key], 'pages.' + p + '.' + key, key === 'content');
    }
    return data;
  }
  const md = window.markdownit({ html: false, breaks: true, linkify: false, typographer: false }).use(window.markdownitIns);
  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, i, options, env, self) => {
    const src = tokens[i].attrGet('src');
    if (!isPath(src, 'media')) return md.utils.escapeHtml(tokens[i].content || ui.missing);
    tokens[i].attrSet('loading', 'lazy');
    return defaultImage(tokens, i, options, env, self);
  };
  // Optional local media, downloads and icons. Syntax in README.md.
  md.inline.ruler.before('text', 'local_extension', (state, silent) => {
    const src = state.src.slice(state.pos);
    const marker = /^:(school|pin|mail):/.exec(src);
    const media = marker ? null : /^!(video|download)\[([^\]\n]*)\]\(([^)\n]+)\)/.exec(src);
    if (!marker && !media) return false;
    if (media && !isPath(media[3], media[1] === 'video' ? 'media' : 'resources')) return false;
    if (!silent) state.push('local_extension', '', 0).meta = marker || media;
    state.pos += (marker || media)[0].length;
    return true;
  });
  md.renderer.rules.local_extension = (tokens, i) => {
    const [,type, name, src] = tokens[i].meta;
    if (!src) return icon(type);
    const el = make(type === 'video' ? 'video' : 'a');
    if (type === 'video') {
      el.controls = true;
      el.preload = 'metadata';
      el.playsInline = true;
      el.src = src;
      el.setAttribute('aria-label',name);
    } else {
      el.className = 'download';
      el.href = src;
      el.download = src.split('/').pop();
      el.innerHTML = icon(type);
    }
    el.append(name);
    return el.outerHTML;
  };
  function heading(el) {
    const span = make('span');
    span.append(...el.childNodes);
    el.classList.add('section-heading');
    el.append(span);
  }
  function renderMarkdown(el, value) {
    const source = pick(value);
    const raw = Array.isArray(source) ? source.join('\n\n') : source;
    el.innerHTML = md.render(raw || '');
    if (!el.childElementCount) el.append(make('p', 'muted', ui.empty));
    if (el !== $('intro')) el.querySelectorAll('h1').forEach(heading);
    for (const table of el.querySelectorAll('table')) {
      const wrap = make('div', 'table-responsive');
      table.className = 'table align-middle';
      table.replaceWith(wrap);
      wrap.append(table);
    }
    for (const a of el.querySelectorAll('a')) {
      const href = a.getAttribute('href');
      if (href.startsWith('#') && pages.includes(href.slice(1))) a.hash = route(lang, href.slice(1));
      if (/^https?:\/\//i.test(href)) {
        a.rel = 'noopener noreferrer';
        a.target = '_blank';
      }
    }
    // An ordinary Markdown list whose items all start with pictures becomes a gallery.
    for (const ul of el.querySelectorAll('ul')) {
      if ([...ul.children].every(li => li.querySelector(':scope > img:first-child, :scope > p:first-child > img:first-child'))) ul.className = 'gallery';
    }
    for (const img of el.querySelectorAll('img')) {
      const next = img.nextSibling;
      const opts = next?.nodeType === 3 && /^\{((?:(?:width=\d{1,4}(?:px|%)|align=(?:left|center|right))\s*)+)\}/.exec(next.textContent);
      const toolbar = !img.closest('a');
      const wrapper = make(toolbar ? 'button' : 'span', 'figure-img');
      if (opts) {
        const width = opts[1].match(/width=(\d+(?:px|%))/)?.[1];
        const align = opts[1].match(/align=(left|right|center)/)?.[1];
        if (width) wrapper.style.width = width;
        if (align === 'left') wrapper.style.marginLeft = '0';
        if (align === 'right') wrapper.style.marginRight = '0';
        next.textContent = next.textContent.slice(opts[0].length);
      }
      img.replaceWith(wrapper);
      wrapper.append(img);
      if (toolbar) {
        wrapper.type = 'button';
        wrapper.setAttribute('aria-label', ui.zoom + ' · ' + img.alt);
        wrapper.onclick = () => {
          $('zoom').src = img.src;
          $('zoom').alt = $('caption').textContent = img.alt;
          $('lightbox').showModal();
        };
      }
      img.onerror = () => wrapper.replaceWith(make('span','muted',img.alt || ui.missing));
    }
  }

  function updateShell() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const other = lang === 'zh' ? 'en' : 'zh';
    $('brand').href = route(lang, 'home');
    $('wordmark').replaceChildren(make('span', '', plain(site.group)));
    if (lang === 'zh' && site.group.en) $('wordmark').append(make('small', '', site.group.en));
    $('language').href = route(other, current);
    $('language').hreflang = other;
    $('language').innerHTML = icon('globe');
    $('language').append(make('span', 'wide', ui.lang), make('span', 'compact', other.toUpperCase()));
    label($('language'), ui.switch);
    $('themes').setAttribute('aria-label', ui.theme);
    for (const b of $('themes').children) label(b, ui[b.dataset.mode]);
    $('skip').textContent = ui.skip;
    $('nav').setAttribute('aria-label', ui.main);
    $('links').replaceChildren();
    pages.forEach((p,i) => {
      const a = make('a', 'nav-link', ui.nav[i]);
      a.href = route(lang, p);
      if (p === current) {
        a.setAttribute('aria-current', 'page');
        a.onclick = e => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); toTop(); }
        };
      }
      $('links').append(a);
    });
    $('group').textContent = plain(site.group);
    $('copyright').textContent = 'Copyright © 2025-' + new Date().getFullYear();
    for (const id of ['back-top','dismiss']) {
      const up = id === 'back-top';
      $(id).innerHTML = icon(up ? 'back' : 'close');
      label($(id), up ? ui.top : ui.close);
    }
  }
  function readLocation() {
    const parts = location.hash.slice(1).split('/');
    const requestedLang = languages.includes(parts[0]) ? parts.shift() : '';
    const preferred = requestedLang || get('language') || site?.defaultLanguage;
    lang = languages.includes(preferred) ? preferred : browserLanguage;
    current = pages.includes(parts[0]) ? parts[0] : 'home';
    ui = text[lang];
    if (requestedLang) set('language', lang);
  }
  function render() {
    const previous = current;
    readLocation();
    if (location.hash !== route(lang,current)) {
      try { history.replaceState(null, '', route(lang,current)); } catch { location.replace(route(lang,current)); }
    }
    if ($('lightbox').open) $('lightbox').close();
    $('caption').textContent = $('zoom').alt = '';
    $('zoom').removeAttribute('src');
    updateShell();
    const home = current === 'home';
    const prof = site.profile;
    const page = site.pages[current];
    document.title = [...new Set([home ? '' : plain(page.title), plain(prof.name), plain(site.group)].filter(Boolean))].join(' | ');
    $('hero').hidden = $('homepage').hidden = !home;
    $('detail').hidden = home;
    $(home ? 'small-photo' : 'photo').alt = '';
    const picture = $(home ? 'photo' : 'small-photo');
    const photo = plain(prof.photo);
    const frame = home ? picture.parentElement : picture;
    const showPhoto = visible => {
      frame.hidden = !visible;
      if (home) frame.parentElement.classList.toggle('without-photo', !visible);
    };
    showPhoto(Boolean(photo));
    picture.alt = plain(prof.name) || ui.photo;
    picture.onerror = () => showPhoto(false);
    if (photo) picture.src = photo;
    else picture.removeAttribute('src');
    if (home) {
      renderMarkdown($('intro'), prof.intro);
      renderMarkdown($('homepage'), site.home);
    } else {
      $('name').textContent = plain(prof.name) || plain(site.group);
      $('position').textContent = plain(prof.position);
      $('title').textContent = plain(page.title);
      heading($('title'));
      const published = plain(page.published);
      $('published').hidden = !published;
      $('published').replaceChildren();
      if (published) {
        $('published').innerHTML = icon('date');
        $('published').append(ui.date + (lang === 'zh' ? '：' : ' · ') + published);
      }
      renderMarkdown($('body'), page.content);
    }
    // Remove content belonging to the previous route, including paused media.
    for (const id of home ? ['body','title','published','name','position'] : ['intro','homepage']) $(id).replaceChildren();
    if (!previous || previous !== current) window.scrollTo({top: 0, behavior: 'instant'});
    const active = $('links').querySelector('[aria-current]');
    if ($('links').scrollWidth > $('links').clientWidth) {
      $('links').scrollLeft = active.offsetLeft - ($('links').clientWidth - active.offsetWidth) / 2;
    }
    updateBackButton();
  }

  function updateBackButton() {
    const travel = document.documentElement.scrollHeight - innerHeight;
    $('back-top').hidden = travel > 100 && scrollY < 100;
  }
  window.addEventListener('resize', updateBackButton);
  function toTop() {
    $('top').focus({preventScroll: true});
    scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  $('skip').onclick = e => { e.preventDefault(); $('main').focus(); $('main').scrollIntoView(); };
  $('back-top').onclick = toTop;
  window.addEventListener('scroll', updateBackButton, {passive: true});
  const lightbox = $('lightbox');
  $('dismiss').onclick = () => lightbox.close();
  lightbox.addEventListener('click', e => {
    if (e.target !== lightbox) return;
    const b = lightbox.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) lightbox.close();
  });

  function showError() {
    readLocation();
    $('nav').hidden = true;
    const box = make('section', 'article');
    const button = make('button', 'btn btn-outline-secondary', ui.retry);
    button.onclick = () => location.reload();
    box.append(make('h1', '', ui.failed), make('p', '', ui.invalid), button);
    $('main').append(box);
  }

  async function start() {
    const response = await fetch('./config.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    site = validate(await response.json());
    render();
    window.addEventListener('hashchange', render);
  }

  start().catch(showError);
})();
