/* vor_zaa portfolio: renders content.json, then refreshes Roblox stats live.
   Loaded by the Carrd embed and by index.html. Edit content.json, not this file. */
(function () {
  var script = document.currentScript;
  var base = new URL('.', script ? script.src : location.href).href;
  var bust = '?v=' + Math.floor(Date.now() / 300000); // refresh every 5 min

  var css = [
    /* Carrd shell: full width, hide the old home elements */
    'html,body{background:#0d0d0f!important}body::before{display:none!important}',
    '.site-wrapper{padding:0!important}',
    '.site-main{width:100%!important;max-width:none!important;background:transparent!important;box-shadow:none!important;border-radius:0!important}',
    '.site-main>.inner{padding:0!important;max-width:none!important;width:100%!important}',
    '#home-section{padding:0!important}#home-section>*{margin:0!important;max-width:none!important;width:100%!important}',
    '#text01,#divider11,#text07,#buttons02,#buttons11,#divider12,#buttons07,#divider08,#text10,#buttons08,#buttons10{display:none!important}',
    /* page */
    '#vz{--tx:#ececee;--mu:#8c8c94;--ln:#222226;--bg:#0d0d0f;font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--tx);background:var(--bg);text-align:left;-webkit-font-smoothing:antialiased;min-height:100vh}',
    '#vz *{box-sizing:border-box}#vz a{color:inherit;text-decoration:none}#vz p{margin:0}',
    '#vz .w{max-width:720px;margin:0 auto;padding:56px 24px 40px}',
    '#vz .top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}',
    '#vz .me{display:flex;align-items:center;gap:10px}',
    '#vz .av{width:40px;height:40px;border-radius:8px;background:#1b1b1f;object-fit:contain;display:block;flex:none}',
    '#vz h1{font-size:20px;font-weight:600;margin:0;letter-spacing:-.01em}',
    '#vz .links{display:flex;gap:18px;font-size:14px;color:var(--mu)}',
    '#vz .links a:hover{color:var(--tx);text-decoration:underline;text-underline-offset:3px}',
    '#vz .intro,#vz .about{color:#c4c4ca;max-width:60ch}#vz .intro{margin-top:18px}',
    '#vz h2{font-size:13px;font-weight:600;color:var(--mu);margin:44px 0 6px;letter-spacing:.02em}',
    '#vz .list{border-top:1px solid var(--ln)}#vz .row{border-bottom:1px solid var(--ln)}',
    '#vz .row>a{display:flex;gap:14px;align-items:center;padding:12px 0}',
    '#vz .row>a:hover .t{text-decoration:underline;text-underline-offset:3px}',
    '#vz .th{flex:none;width:44px;height:44px;border-radius:8px;object-fit:cover;background:var(--ln);display:block}',
    '#vz .vid{width:112px;height:63px;border-radius:6px;position:relative;overflow:hidden;flex:none;background:#000;display:block}',
    '#vz .vid img{width:100%;height:100%;object-fit:cover;display:block;opacity:.92}',
    '#vz .vid::after{content:"";position:absolute;left:50%;top:50%;margin:-7px 0 0 -4px;border-left:11px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}',
    '#vz .b{flex:1;min-width:0}#vz .t{font-weight:600;font-size:15px}',
    '#vz .d{color:var(--mu);font-size:14px;margin-top:1px}',
    '#vz .s{flex:none;text-align:right;font-size:13px;color:var(--mu);line-height:1.4;font-variant-numeric:tabular-nums}',
    '#vz .s b{display:block;color:var(--tx);font-weight:500}',
    '#vz .live{display:inline-block;width:6px;height:6px;border-radius:50%;background:#3ccf6e;margin-right:5px;vertical-align:1px}',
    '#vz .foot{margin-top:48px;padding-top:18px;border-top:1px solid var(--ln);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:14px;color:var(--mu)}',
    '#vz .foot a{color:var(--tx);text-decoration:underline;text-underline-offset:3px}',
    '@media (max-width:560px){#vz .w{padding:36px 18px 32px}#vz .vid{width:96px;height:54px}#vz .row>a{align-items:flex-start}#vz .s{display:none}#vz .sm{display:block!important}}',
    '#vz .sm{display:none;font-size:13px;color:var(--tx);margin-top:3px;font-variant-numeric:tabular-nums}'
  ].join('\n');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.getElementById('vz-root');
  if (!root) { root = document.createElement('div'); script.parentNode.insertBefore(root, script); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) {
    if (n == null) return '';
    if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(n);
  }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  var ext = ' target="_blank" rel="noopener"';

  function statsHTML(visitsLabel, big, small) {
    if (big == null) return { side: '', mobile: '' };
    var side = '<div class="s"><b>' + esc(num(big)) + ' ' + visitsLabel + '</b>' + (small ? '<span class="live"></span>' + esc(num(small)) + ' playing' : '') + '</div>';
    var mobile = '<div class="sm">' + esc(num(big)) + ' ' + visitsLabel + (small ? ' · <span class="live"></span>' + esc(num(small)) + ' playing' : '') + '</div>';
    return { side: side, mobile: mobile };
  }

  function gameRow(g, s) {
    s = s || {};
    var st = statsHTML('visits', s.visits, s.playing);
    var desc = [g.role, g.note].filter(Boolean).join(' · ');
    return '<div class="row" data-place="' + g.placeId + '"><a href="https://www.roblox.com/games/' + g.placeId + '"' + ext + '>' +
      '<img class="th" src="' + esc(g.icon || s.icon || '') + '" alt="" loading="lazy">' +
      '<div class="b"><div class="t">' + esc(g.title || s.name || 'Game') + '</div><div class="d">' + esc(desc) + '</div>' + st.mobile + '</div>' +
      st.side + '</a></div>';
  }
  function groupRow(g, s) {
    s = s || {};
    var st = statsHTML('members', s.members, null);
    var desc = [g.role, g.note].filter(Boolean).join(' · ');
    return '<div class="row" data-group="' + g.groupId + '"><a href="https://www.roblox.com/communities/' + g.groupId + '"' + ext + '>' +
      '<img class="th" src="' + esc(s.icon || '') + '" alt="" loading="lazy">' +
      '<div class="b"><div class="t">' + esc(g.title || s.name || 'Group') + '</div><div class="d">' + esc(desc) + '</div>' + st.mobile + '</div>' +
      st.side + '</a></div>';
  }
  function systemRow(x) {
    var href = x.youtube ? 'https://www.youtube.com/watch?v=' + x.youtube : x.video;
    var thumb = x.thumb || (x.youtube ? 'https://i.ytimg.com/vi/' + x.youtube + '/mqdefault.jpg' : '');
    return '<div class="row"><a href="' + esc(href) + '"' + ext + '><span class="vid"><img src="' + esc(thumb) + '" alt="" loading="lazy"></span>' +
      '<div class="b"><div class="t">' + esc(x.title) + '</div><div class="d">' + esc(x.desc) + '</div></div></a></div>';
  }

  function render(c, snap) {
    snap = snap || { games: {}, groups: {} };
    var h = '<div id="vz"><div class="w"><div class="top"><div class="me">' +
      '<img id="vz-av" class="av" src="' + esc(snap.avatar || '') + '" alt="' + esc(c.name) + ' avatar" width="40" height="40"><h1>' + esc(c.name) + '</h1></div>' +
      '<div class="links">' + c.links.map(function (l) { return '<a href="' + esc(l.url) + '"' + ext + '>' + esc(l.label) + '</a>'; }).join('') + '</div></div>' +
      '<p class="intro">' + esc(c.intro) + '</p>';
    if (c.games && c.games.length) h += '<h2>Games</h2><div class="list" id="vz-games">' + c.games.map(function (g) { return gameRow(g, snap.games[g.placeId]); }).join('') + '</div>';
    if (c.groups && c.groups.length) h += '<h2>Groups</h2><div class="list" id="vz-groups">' + c.groups.map(function (g) { return groupRow(g, snap.groups[g.groupId]); }).join('') + '</div>';
    if (c.systems && c.systems.length) h += '<h2>Systems</h2><div class="list">' + c.systems.map(systemRow).join('') + '</div>';
    if (c.about) h += '<h2>About</h2><p class="about">' + esc(c.about) + '</p>';
    h += '<div class="foot"><span>' + esc(c.contact.text) + ' <a href="' + esc(c.contact.url) + '"' + ext + '>' + esc(c.contact.label) + '</a></span><span>© ' + esc(c.name) + '</span></div></div></div>';
    root.innerHTML = h;
    var av = document.getElementById('vz-av');
    if (av) av.onerror = function () { av.style.display = 'none'; };
  }

  // Live refresh through roproxy (Roblox's own APIs block other sites).
  function live(c, snap) {
    var P = 'roproxy.com';
    var games = c.games || [], groups = c.groups || [];
    var gs = {}; Object.keys(snap.games || {}).forEach(function (k) { gs[k] = Object.assign({}, snap.games[k]); });

    // Resolve universe IDs for any game not in the snapshot yet.
    var missing = games.filter(function (g) { return !(gs[g.placeId] && gs[g.placeId].universeId); });
    var resolve = Promise.all(missing.map(function (g) {
      return getJSON('https://apis.' + P + '/universes/v1/places/' + g.placeId + '/universe').then(function (j) {
        gs[g.placeId] = Object.assign(gs[g.placeId] || {}, { universeId: j.universeId });
      }).catch(function () {});
    }));

    var gamesDone = resolve.then(function () {
      var ids = games.map(function (g) { return gs[g.placeId] && gs[g.placeId].universeId; }).filter(Boolean);
      if (!ids.length) return;
      return Promise.all([
        getJSON('https://games.' + P + '/v1/games?universeIds=' + ids.join(',')),
        getJSON('https://thumbnails.' + P + '/v1/games/icons?universeIds=' + ids.join(',') + '&size=150x150&format=Png&isCircular=false').catch(function () { return { data: [] }; })
      ]).then(function (r) {
        games.forEach(function (g) {
          var s = gs[g.placeId]; if (!s) return;
          var d = r[0].data.filter(function (x) { return x.id === s.universeId; })[0];
          var ic = r[1].data.filter(function (x) { return x.targetId === s.universeId; })[0];
          if (d) { s.visits = d.visits; s.playing = d.playing; s.name = d.name; }
          if (ic && ic.imageUrl) s.icon = ic.imageUrl;
          var el = root.querySelector('[data-place="' + g.placeId + '"]');
          if (el) el.outerHTML = gameRow(g, s);
        });
      });
    }).catch(function () {});

    var groupsDone = Promise.all(groups.map(function (g) {
      return getJSON('https://groups.' + P + '/v1/groups/' + g.groupId).then(function (d) {
        return { id: g.groupId, name: d.name, members: d.memberCount };
      }).catch(function () { return null; });
    })).then(function (list) {
      var ids = groups.map(function (g) { return g.groupId; });
      var icons = ids.length ? getJSON('https://thumbnails.' + P + '/v1/groups/icons?groupIds=' + ids.join(',') + '&size=150x150&format=Png&isCircular=false').catch(function () { return { data: [] }; }) : Promise.resolve({ data: [] });
      return icons.then(function (ic) {
        groups.forEach(function (g, i) {
          var s = Object.assign({}, (snap.groups || {})[g.groupId] || {}, list[i] || {});
          var icon = ic.data.filter(function (x) { return x.targetId === g.groupId; })[0];
          if (icon && icon.imageUrl) s.icon = icon.imageUrl;
          var el = root.querySelector('[data-group="' + g.groupId + '"]');
          if (el) el.outerHTML = groupRow(g, s);
        });
      });
    }).catch(function () {});

    getJSON('https://thumbnails.' + P + '/v1/users/avatar?userIds=' + c.robloxUserId + '&size=420x420&format=Png&isCircular=false').then(function (j) {
      var u = j.data && j.data[0] && j.data[0].imageUrl, av = document.getElementById('vz-av');
      if (u && av && av.src !== u) { av.style.display = ''; av.src = u; }
    }).catch(function () {});

    return Promise.all([gamesDone, groupsDone]);
  }

  Promise.all([
    getJSON(base + 'content.json' + bust),
    getJSON(base + 'snapshot.json' + bust).catch(function () { return { games: {}, groups: {} }; })
  ]).then(function (r) {
    render(r[0], r[1]);
    live(r[0], r[1]);
  }).catch(function (e) {
    root.innerHTML = '<p style="color:#8c8c94;padding:40px;text-align:center">Couldn’t load the portfolio. Try refreshing.</p>';
    console.error('[vz]', e);
  });
})();
