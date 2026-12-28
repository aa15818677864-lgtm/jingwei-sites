// Filter the existing article links in the browser. No query logging or network requests.
(function () {
  'use strict';
  const root = document.getElementById('published');
  if (!root || document.getElementById('jw-directory-filter')) return;
  const rows = Array.from(root.querySelectorAll('.v24-table > a[href^="/articles/"],.v25-main > article.v25-pillar-card,.v25-main > a[href^="/articles/"]'));
  if (rows.length < 15) return;
  const lang = document.documentElement.lang.toLowerCase();
  const words = lang.startsWith('en') ? ['Search this list', 'Filter by title or summary', 'Show all', 'Show fewer', 'No results. Try another term.', 'Clear'] : /hans|zh-cn/.test(lang) ? ['查找本列表文章', '输入标题或摘要关键词', '查看全部', '收起列表', '没有匹配的文章，请换个关键词。', '清空'] : ['查找本列表文章', '輸入標題或摘要關鍵詞', '查看全部', '收起列表', '沒有相符的文章，請換個關鍵詞。', '清空'];
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const entries = rows.map(el => ({el, display: el.style.display, text: clean(Array.from(el.children, child => child.textContent).join(' '))}));
  const box = document.createElement('div');
  box.id = 'jw-directory-filter';
  box.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0 18px;grid-column:1/-1;color:#203c50;font:15px/1.6 system-ui,sans-serif';
  const field = document.createElement('input');
  field.type = 'search';
  field.setAttribute('aria-label', words[0]);
  field.placeholder = words[1];
  field.autocomplete = 'off';
  field.maxLength = 100;
  field.style.cssText = 'box-sizing:border-box;min-width:0;max-width:100%;flex:1 1 200px;color:#193750;background:white;border:1px solid #9baeb7;border-radius:6px;padding:10px 12px;font:16px/1.45 system-ui,sans-serif';
  const count = document.createElement('span');
  count.setAttribute('role','status');
  const more = document.createElement('button');
  more.type = 'button';
  more.style.cssText = 'display:block;grid-column:1/-1;width:100%;cursor:pointer;padding:13px;margin:12px 0;border:1px solid #d8c8aa;border-radius:6px;color:#173754;background:#faf7f1;font:600 16px/1.5 system-ui,sans-serif';
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.style.cssText = 'padding:7px 8px;border:none;cursor:pointer;background:transparent;color:#214961;text-decoration:underline;font:inherit';
  clear.textContent = words[5];
  box.append(field, clear, count);
  const header = root.querySelector('.v24-table-head');
  if (header && header.compareDocumentPosition(rows[0]) & Node.DOCUMENT_POSITION_FOLLOWING) header.before(box);
  else rows[0].before(box);
  rows[rows.length - 1].after(more);
  const limit = 10;
  let expanded = false;
  function paint() {
    const q = clean(field.value);
    const terms = q.split(' ');
    let shown = 0;
    entries.forEach(({el,display,text},i) => {
      const visible = q ? terms.every(term => text.includes(term)) : expanded || i < limit;
      el.style.display = visible ? display : 'none';
      if (visible) shown++;
    });
    count.textContent = shown ? shown + ' / ' + rows.length : words[4];
    more.style.display = q ? 'none' : 'block';
    clear.style.display = q ? 'inline-block' : 'none';
    more.textContent = expanded ? words[3] : words[2] + ' (' + rows.length + ')';
    more.setAttribute('aria-expanded', String(expanded));
  }
  field.addEventListener('input', paint);
  clear.addEventListener('click', function () { field.value = ''; paint(); field.focus(); });
  more.addEventListener('click', function () {
    expanded = !expanded;
    paint();
    if (!expanded) field.focus();
    else (rows[limit].matches('a') ? rows[limit] : rows[limit].querySelector('a'))?.focus();
  });
  paint();
})();
