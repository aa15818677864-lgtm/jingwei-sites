/* Optional, first-party consent control for the public Jingwei site. */
(function () {
  'use strict';
  const id = 'G-F8HMKTLC7X';
  const host = 'www.jingwei-law.com';
  const path = location.pathname;
  if (location.hostname !== host || location.protocol !== 'https:' || window.self !== window.top) return;
  if (path !== '/' && path !== '/index.html' && !/^\/articles\/(?:[a-z0-9_-]+\/)*(?:[a-z0-9_-]+\.html)?$/i.test(path)) return;
  if (document.getElementById('jw-site-stats') || !document.body || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const storageKey = 'jw-stats-v1';
  const maxAge = 180 * 86400;
  const lang = document.documentElement.lang.toLowerCase();
  const words = lang.startsWith('en') ? [
    'Allow Google Analytics cookies for visit statistics?', 'Allow', 'Decline', 'Statistics settings',
    'Google receives page paths and referring sites. We exclude URL parameters and form fields. Your choice lasts up to 180 days. You can change it here.', 'Off', 'On'
  ] : /hans|zh-cn/.test(lang) ? [
    '允许使用 Google Analytics Cookie 统计访问量吗？', '允许', '拒绝', '统计设置',
    '向 Google 发送页面路径和来源网站，不包含网址参数或表单内容。选择最多保留 180 天，可在此更改。', '已关闭', '已开启'
  ] : [
    '允許使用 Google Analytics Cookie 統計瀏覽量嗎？', '允許', '拒絕', '統計設定',
    '向 Google 傳送頁面路徑和來源網站，不包含網址參數或表單內容。選擇最多保留 180 天，可在此更改。', '已關閉', '已開啟'
  ];
  let choice = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && saved.until > Date.now() && typeof saved.allowed === 'boolean') choice = saved.allowed;
  } catch (_) { /* Session-only choice when storage is blocked. */ }
  let started = false;
  function measure() {
    if (choice !== true) return;
    window['ga-disable-' + id] = false;
    if (started) return;
    started = true;
    let referrer = '';
    try {
      const from = new URL(document.referrer);
      if (/^https?:$/.test(from.protocol)) referrer = from.origin + '/';
    } catch (_) { /* No referrer. */ }
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    if (!document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
      tag('js', new Date());
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'origin';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(script);
    }
    tag('config', id, {
      page_location: location.origin + (path === '/index.html' ? '/' : path),
      page_referrer: referrer,
      page_title: document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: 'jwstats', cookie_domain: 'none', cookie_expires: maxAge,
      cookie_update: false, cookie_flags: 'SameSite=Lax;Secure'
    });
  }
  const panel = document.createElement('details');
  panel.id = 'jw-site-stats';
  panel.style.cssText = 'box-sizing:border-box;width:100%;margin:0 auto;padding:8px 14px;background:#f7f7f5;color:#34434b;text-align:center;font:14px/1.65 system-ui,sans-serif;overflow-wrap:anywhere';
  const summary = document.createElement('summary');
  summary.style.cssText = 'cursor:pointer;font:inherit;color:inherit;padding:2px 0';
  const notice = document.createElement('div');
  notice.style.cssText = 'max-width:680px;margin:6px auto';
  notice.textContent = words[4];
  panel.append(summary, notice);
  function label() {
    summary.textContent = choice === null ? words[0] : words[3] + ' · ' + words[choice ? 6 : 5];
  }
  [true, false].forEach(function (allow) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = words[allow ? 1 : 2];
    button.style.cssText = 'display:inline-block;width:auto;min-height:40px;margin:4px;padding:6px 20px;background:white;color:#243d50;border:1px solid #74828a;border-radius:5px;cursor:pointer;font:inherit';
    button.addEventListener('click', function () {
      choice = allow;
      try { localStorage.setItem(storageKey, JSON.stringify({allowed: allow, until: Date.now() + maxAge * 1000})); } catch (_) {}
      if (allow) measure();
      else {
        window['ga-disable-' + id] = true;
        document.cookie.split(';').forEach(function (part) {
          const name = part.trim().split('=')[0];
          if (/^jwstats[_a-zA-Z0-9]*$/.test(name)) document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        });
      }
      label();
      panel.open = false;
      summary.focus();
    });
    panel.appendChild(button);
  });
  label();
  const cta = document.querySelector('.v24-bottom-cta, .v25-bottom-cta');
  if (cta) cta.before(panel);
  else document.body.appendChild(panel);
  measure();
})();
