(function () {
  'use strict';

  // =========================================================
  // UTILIDADES
  // =========================================================
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function getStatColor(val) {
    if (val >= 80) return '#22c55e';
    if (val >= 60) return '#eab308';
    if (val >= 40) return '#f97316';
    return '#ef4444';
  }

  function getStatBarHtml(val, label) {
    const pct = clamp(Math.round((val / 99) * 100), 0, 100);
    const color = getStatColor(val);
    return `<div class="stat-item">
      <div class="stat-val" style="color:${color};font-weight:700;">${val}</div>
      <div class="stat-label" style="font-size:9px;color:#475569;text-transform:uppercase;">${label}</div>
      <div style="width:100%;height:3px;background:rgba(255,255,255,0.08);border-radius:2px;margin-top:2px;">
        <div style="width:${pct}%;height:100%;background:${color};border-radius:2px;transition:width 0.3s;"></div>
      </div>
    </div>`;
  }

  function showToast(msg, type) {
    // Remove old toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    const bg = type === 'error' ? '#ef4444' : type === 'success' ? '#22c55e' : '#f4c430';
    const fg = type === 'success' ? '#fff' : '#0a0a0f';
    t.style.cssText = `background:${bg};color:${fg};`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0'; t.style.transform = 'translateY(20px)'; t.style.transition = 'all 0.5s';
      setTimeout(() => t.remove(), 500);
    }, 3500);
  }

  function moraleLabel(m) {
    if (m >= 90) return 'Imparable 🔥'; if (m >= 70) return 'Alta ⬆️';
    if (m >= 50) return 'Normal ➡️'; if (m >= 30) return 'Baja ⬇️'; return 'En crisis 💀';
  }
  function moraleColor(m) { return m >= 70 ? '#22c55e' : m >= 40 ? '#eab308' : '#ef4444'; }
  function fitnessColor(f) { return f >= 80 ? '#22c55e' : f >= 50 ? '#eab308' : '#ef4444'; }

  function getPlayer(id) { return window.GD && window.GD.players ? window.GD.players.find(p => p.id == id) : null; }
  function getClub(id) { return window.GD && window.GD.clubs ? window.GD.clubs.find(c => c.id == id) : null; }

  function formatBadge(club, size) {
    if (!club) return '<span style="opacity:0.4">?</span>';
    const sz = size || 36;
    const p = (club.colors && club.colors.primary) ? club.colors.primary : '#333';
    const s = (club.colors && club.colors.secondary) ? club.colors.secondary : '#fff';
    const short = club.shortName || (club.name ? club.name.substring(0, 3).toUpperCase() : '?');
    return `<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:${p};border:2px solid ${s};display:inline-flex;align-items:center;justify-content:center;font-family:Outfit,sans-serif;font-weight:800;font-size:${Math.round(sz*0.3)}px;color:${s};flex-shrink:0;">${short}</div>`;
  }

  function renderPlayerCard(player, size, philosophyId) {
    if (!player) return `<div class="player-card empty" style="opacity:0.25;cursor:default;min-height:80px;display:flex;align-items:center;justify-content:center;color:#475569;font-size:24px;">+</div>`;
    const club = getClub(player.club);
    const pColor = club && club.colors ? club.colors.primary : '#1a1f3a';
    const sColor = club && club.colors ? club.colors.secondary : '#f4c430';
    let compat = 50;
    if (philosophyId && window.Engine && window.Engine.tactics) {
      compat = window.Engine.tactics.getCompatibility(player, philosophyId);
    }
    const starCount = Math.round(compat / 20);
    let stars = '';
    for (let i = 0; i < 5; i++) stars += `<span style="font-size:9px;opacity:${i < starCount ? 1 : 0.15};">⭐</span>`;
    const initials = (player.shortName || player.name).substring(0, 2).toUpperCase();

    if (size === 'mini') {
      return `<div class="player-card mini" data-id="${player.id}" style="border:2px solid ${sColor}25;background:linear-gradient(145deg,#141832,#0d1020);cursor:pointer;border-radius:10px;padding:8px 6px;text-align:center;transition:all 0.2s;position:relative;overflow:hidden;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px;">
          <span style="font-family:Outfit,sans-serif;font-weight:900;font-size:18px;color:#f4c430;line-height:1;">${player.rating}</span>
          <span style="font-size:9px;background:${pColor};color:${sColor};padding:2px 5px;border-radius:4px;font-weight:700;">${player.pos}</span>
        </div>
        <div style="font-size:20px;color:${sColor}30;margin:4px 0;">${initials}</div>
        <div style="font-family:Outfit,sans-serif;font-weight:700;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${player.shortName || player.name}</div>
        <div style="font-size:9px;color:#94a3b8;margin-top:2px;">${club ? club.shortName : ''}</div>
        <div style="margin-top:4px;">${stars}</div>
      </div>`;
    }

    return `<div class="player-card" data-id="${player.id}" style="border:2px solid ${sColor}40;">
      <div class="card-header">
        <div><div class="card-rating" style="color:#f4c430;">${player.rating}</div><div class="card-pos" style="color:#94a3b8;">${player.pos}</div></div>
      </div>
      <div class="card-avatar" style="font-size:2rem;color:${sColor}25;">${initials}</div>
      <div class="card-info">
        <div class="card-name">${player.name}</div>
        <div class="card-club" style="color:#94a3b8;">${club ? club.name : ''}</div>
      </div>
      <div style="text-align:center;padding:4px 0;">${stars}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:8px;">
        ${getStatBarHtml(player.pac || 50, 'PAC')}${getStatBarHtml(player.sho || 50, 'TIR')}${getStatBarHtml(player.pas || 50, 'PAS')}
        ${getStatBarHtml(player.dri || 50, 'REG')}${getStatBarHtml(player.def || 50, 'DEF')}${getStatBarHtml(player.phy || 50, 'FIS')}
      </div>
    </div>`;
  }

  function renderPitch(formationId, starterIds, opts) {
    const options = opts || {};
    let positions = [];
    if (window.Engine && window.Engine.tactics) {
      const f = window.Engine.tactics.getFormation(formationId);
      if (f && f.positions) positions = f.positions;
    }
    if (!positions.length) {
      positions = [
        {slot:0,role:'GK',label:'GK',x:50,y:90},{slot:1,role:'LB',label:'LD',x:15,y:74},
        {slot:2,role:'CB',label:'DC',x:37,y:78},{slot:3,role:'CB',label:'DC',x:63,y:78},
        {slot:4,role:'RB',label:'LD',x:85,y:74},{slot:5,role:'CM',label:'MC',x:30,y:53},
        {slot:6,role:'CM',label:'MC',x:50,y:48},{slot:7,role:'CM',label:'MC',x:70,y:53},
        {slot:8,role:'LW',label:'EI',x:18,y:24},{slot:9,role:'ST',label:'DC',x:50,y:14},
        {slot:10,role:'RW',label:'ED',x:82,y:24}
      ];
    }
    const ids = starterIds || new Array(11).fill(null);

    let chemLines = '';
    if (options.showChemistry && window.Engine && window.GD && window.GD.chemistryBonds) {
      chemLines = '<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;">';
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          if (ids[i] && ids[j]) {
            const bond = window.Engine.chemistry.getBondBetween(ids[i], ids[j]);
            if (bond && bond.val >= 5) {
              const p1 = positions[i], p2 = positions[j];
              if (p1 && p2) {
                const opacity = Math.min(0.8, bond.val / 12);
                const color = bond.val >= 10 ? '#f4c430' : '#22c55e';
                chemLines += `<line x1="${p1.x}%" y1="${p1.y}%" x2="${p2.x}%" y2="${p2.y}%" stroke="${color}" stroke-width="2.5" opacity="${opacity}" stroke-dasharray="${bond.val >= 10 ? '' : '5,4'}"/>`;
              }
            }
          }
        }
      }
      chemLines += '</svg>';
    }

    let dots = '';
    positions.forEach((pos, idx) => {
      const pid = ids[idx];
      const p = pid ? getPlayer(pid) : null;
      const filled = !!p;
      const club = p ? getClub(p.club) : null;
      const pColor = club && club.colors ? club.colors.primary : '#1e3a8a';
      const sColor = club && club.colors ? club.colors.secondary : '#f4c430';
      const name = p ? (p.shortName || p.name).split(' ').pop().substring(0, 8) : '';
      dots += `<div class="pitch-pos ${filled ? 'filled' : 'empty'}"
        data-index="${idx}" data-slot-type="starter"
        style="left:calc(${pos.x}% - 24px);top:calc(${pos.y}% - 24px);z-index:2;${filled ? `background:${pColor};border-color:${sColor};` : ''}">
        <div style="font-size:10px;font-weight:800;line-height:1;text-align:center;padding:0 2px;">${filled ? name : pos.role}</div>
        ${filled ? `<div style="font-size:9px;opacity:0.7;">${p.rating}</div>` : ''}
        ${!options.hideLabels ? `<div class="pos-name">${pos.label || pos.role}</div>` : ''}
      </div>`;
    });

    return `<div class="pitch" style="position:relative;min-height:480px;">${chemLines}${dots}</div>`;
  }

  function renderLeagueTable(table, userClubName) {
    if (!table || !table.length) return '<p style="color:#94a3b8;text-align:center;padding:40px;">Tabla vacía</p>';
    return `<table class="data-table" style="width:100%;">
      <thead><tr><th>#</th><th>Club</th><th>PTS</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GA</th><th>DIF</th></tr></thead>
      <tbody>${table.map((row, i) => {
        const isUser = row.name === userClubName;
        return `<tr class="${isUser ? 'user-team' : ''}">
          <td><b style="color:${i===0?'#f4c430':i<3?'#94a3b8':'#475569'}">${i+1}</b></td>
          <td><b style="${isUser?'color:#f4c430':''}">${row.name || row.shortName}</b></td>
          <td><b style="color:${isUser?'#f4c430':'#f0ebe3'}">${row.points}</b></td>
          <td>${row.played}</td><td>${row.won}</td><td>${row.drawn}</td><td>${row.lost}</td>
          <td>${row.gf}</td><td>${row.ga}</td>
          <td style="color:${row.gd>0?'#22c55e':row.gd<0?'#ef4444':'#94a3b8'}">${row.gd>0?'+':''}${row.gd}</td>
        </tr>`;
      }).join('')}</tbody>
    </table>`;
  }

  // =========================================================
  // APP
  // =========================================================
  window.App = {
    state: {
      currentScreen: 'home',
      gameStarted: false,
      setupComplete: false,
      userClub: { name: '', colors: { primary: '#003DA5', secondary: '#FFD700' }, emblem: '🛡️', stadium: '', dtName: '' },
      philosophy: null,
      formation: '4-3-3',
      personality: { pressure:50, tempo:50, width:50, defensiveLine:50, intensity:50, risk:50, passing:50, crossing:50, pressAfterLoss:true, marking:'zonal' },
      priorities: ['Defender','Contraatacar','Tener la pelota','Presionar','Centros'],
      squad: { starters: new Array(11).fill(null), subs: new Array(7).fill(null), captain:null, freeKickTaker:null, penaltyTaker:null },
      competition: 'liga',
      season: null,
      cupData: null,
      morale: 70,
      chemistry: 0,
      matchHistory: [],
      playerFitness: {},
      achievements: [],
      currentMatchday: 0,
      userClubId: 999,
      userRating: 75
    },
    _currentScreen: null,

    navigate(screenName) {
      const container = document.getElementById('app');
      if (!container) return;
      if (this._currentScreen && window.Screens[this._currentScreen] && window.Screens[this._currentScreen].destroy) {
        try { window.Screens[this._currentScreen].destroy(); } catch(e) {}
      }
      const screen = window.Screens[screenName];
      if (!screen) { console.error('Screen not found:', screenName); return; }
      container.innerHTML = '';
      try { screen.render(container); screen.init(); } catch(e) { console.error('Screen error:', screenName, e); container.innerHTML = `<div style="color:red;padding:40px;font-family:sans-serif;">Error: ${e.message}</div>`; }
      this._currentScreen = screenName;
      this.state.currentScreen = screenName;
      this.saveGame();
    },

    saveGame() {
      try { localStorage.setItem('lagloria_v3', JSON.stringify(this.state)); } catch(e) {}
    },

    loadGame() {
      try {
        const saved = localStorage.getItem('lagloria_v3');
        if (saved) {
          const parsed = JSON.parse(saved);
          this.state = Object.assign({}, this.state, parsed);
          if (!Array.isArray(this.state.squad.starters) || this.state.squad.starters.length !== 11)
            this.state.squad.starters = new Array(11).fill(null);
          if (!Array.isArray(this.state.squad.subs) || this.state.squad.subs.length !== 7)
            this.state.squad.subs = new Array(7).fill(null);
          return true;
        }
      } catch(e) {}
      return false;
    },

    init() {
      this.loadGame();
      if (this.state.setupComplete && this.state.season) {
        this.navigate('career');
      } else {
        this.navigate('home');
      }
    }
  };

  // =========================================================
  // SCREENS
  // =========================================================
  window.Screens = {};

  // ---- HOME ----
  window.Screens.home = {
    render(container) {
      const hasSave = !!localStorage.getItem('lagloria_v3');
      container.innerHTML = `
        <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 20%,rgba(244,196,48,0.08) 0%,transparent 55%),radial-gradient(ellipse at 80% 90%,rgba(30,58,95,0.2) 0%,transparent 50%),#05080f;">
          <div style="text-align:center;max-width:600px;padding:40px 24px;animation:slideUp 0.8s ease-out;">
            <div style="font-size:4rem;margin-bottom:8px;display:inline-block;animation:pulse 2.5s ease-in-out infinite;">⚽</div>
            <h1 style="font-family:Outfit,sans-serif;font-weight:900;font-size:clamp(56px,10vw,96px);background:linear-gradient(135deg,#f8d95c,#f4c430,#daa520);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:6px;margin:0;line-height:1;filter:drop-shadow(0 4px 12px rgba(244,196,48,0.25));">LA GLORIA</h1>
            <div style="font-family:Outfit,sans-serif;font-weight:600;font-size:clamp(12px,2.5vw,17px);color:#94a3b8;letter-spacing:10px;text-transform:uppercase;margin-top:14px;">MÍSTICA HISTÓRICA</div>
            <p style="color:#475569;font-size:13px;margin:18px 0 52px;letter-spacing:2px;">El Manager Histórico del Fútbol Argentino</p>
            <div style="display:flex;flex-direction:column;gap:14px;max-width:280px;margin:0 auto 52px;">
              <button id="btn-new-game" class="btn btn-gold btn-lg" style="width:100%;letter-spacing:2px;">⚡ NUEVA PARTIDA</button>
              ${hasSave ? `<button id="btn-continue" class="btn btn-secondary btn-lg" style="width:100%;">▶ CONTINUAR</button>` : ''}
              <button id="btn-museum" class="btn btn-secondary" style="width:100%;">🏛️ MUSEO</button>
            </div>
            <div style="display:flex;gap:36px;justify-content:center;opacity:0.5;">
              <div style="text-align:center;"><div style="font-family:Outfit,sans-serif;font-weight:800;font-size:24px;color:#f4c430;">120+</div><div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Leyendas</div></div>
              <div style="text-align:center;"><div style="font-family:Outfit,sans-serif;font-weight:800;font-size:24px;color:#f4c430;">8</div><div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Formaciones</div></div>
              <div style="text-align:center;"><div style="font-family:Outfit,sans-serif;font-weight:800;font-size:24px;color:#f4c430;">10</div><div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Filosofías</div></div>
              <div style="text-align:center;"><div style="font-family:Outfit,sans-serif;font-weight:800;font-size:24px;color:#f4c430;">5</div><div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Copas</div></div>
            </div>
          </div>
        </div>`;
    },
    init() {
      document.getElementById('btn-new-game').addEventListener('click', () => {
        App.state.setupComplete = false;
        App.state.squad = { starters: new Array(11).fill(null), subs: new Array(7).fill(null), captain:null, freeKickTaker:null, penaltyTaker:null };
        App.state.philosophy = null; App.state.matchHistory = []; App.state.currentMatchday = 0;
        App.navigate('createClub');
      });
      const cont = document.getElementById('btn-continue');
      if (cont) cont.addEventListener('click', () => App.navigate('career'));
      document.getElementById('btn-museum').addEventListener('click', () => App.navigate('museum'));
    },
    destroy() {}
  };

  // ---- CREATE CLUB ----
  window.Screens.createClub = {
    render(container) {
      const c = App.state.userClub;
      const emblems = ['⚔️','🦅','🔥','⚡','🌟','🏛️','🐉','👑','💎','🎯','🛡️','🏆'];
      container.innerHTML = `
        <div class="screen slide-up" style="max-width:1000px;margin:0 auto;padding:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:20px;border-bottom:1px solid rgba(255,255,255,0.07);">
            <h2 style="font-family:Outfit,sans-serif;font-size:22px;font-weight:800;color:#f4c430;margin:0;">CREAR TU CLUB</h2>
            <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:6px 16px;border-radius:20px;font-size:12px;font-family:Outfit,sans-serif;font-weight:600;">Paso 1 de 6</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px;">
            <div class="panel-glass" style="padding:24px;">
              <div class="input-group"><label>Nombre del Club</label><input type="text" id="cc-name" class="input" value="${c.name}" placeholder="Ej: Atlético del Sur" maxlength="30"></div>
              <div class="input-group"><label>Estadio</label><input type="text" id="cc-stadium" class="input" value="${c.stadium}" placeholder="Ej: El Coloso del Sur" maxlength="40"></div>
              <div class="input-group"><label>Tu Nombre (DT)</label><input type="text" id="cc-dt" class="input" value="${c.dtName}" placeholder="Tu nombre" maxlength="30"></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div class="input-group"><label>Color Principal</label><input type="color" id="cc-color1" class="input" value="${c.colors.primary}" style="height:46px;cursor:pointer;padding:4px;"></div>
                <div class="input-group"><label>Color Secundario</label><input type="color" id="cc-color2" class="input" value="${c.colors.secondary}" style="height:46px;cursor:pointer;padding:4px;"></div>
              </div>
              <div class="input-group">
                <label>Emblema</label>
                <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;">
                  ${emblems.map(e => `<div class="emblem-opt ${c.emblem===e?'emb-sel':''}" data-emblem="${e}" style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:1.6rem;cursor:pointer;border-radius:10px;border:2px solid ${c.emblem===e?'#f4c430':'rgba(255,255,255,0.07)'};background:${c.emblem===e?'rgba(244,196,48,0.1)':'rgba(255,255,255,0.02)'};transition:all 0.2s;">${e}</div>`).join('')}
                </div>
              </div>
            </div>
            <div class="panel-glass" style="padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;">
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:3px;">Vista Previa</div>
              <div id="cc-preview" style="width:150px;height:185px;background:${c.colors.primary};border:8px solid ${c.colors.secondary};border-radius:18px 18px 75px 75px;display:flex;align-items:center;justify-content:center;font-size:4.5rem;box-shadow:0 16px 48px rgba(0,0,0,0.5);transition:all 0.3s;">${c.emblem}</div>
              <div style="text-align:center;">
                <div id="cc-prev-name" style="font-family:Outfit,sans-serif;font-weight:800;font-size:19px;">${c.name||'Tu Club'}</div>
                <div id="cc-prev-stad" style="color:#94a3b8;font-size:12px;margin-top:4px;">${c.stadium||'Tu Estadio'}</div>
                <div id="cc-prev-dt" style="color:#475569;font-size:11px;margin-top:3px;">DT: ${c.dtName||'Tu Nombre'}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
            <button id="cc-back" class="btn btn-secondary">← Volver</button>
            <button id="cc-next" class="btn btn-gold">SIGUIENTE →</button>
          </div>
        </div>`;
    },
    init() {
      const upd = () => {
        const name=document.getElementById('cc-name').value, stad=document.getElementById('cc-stadium').value,
              dt=document.getElementById('cc-dt').value, c1=document.getElementById('cc-color1').value, c2=document.getElementById('cc-color2').value;
        App.state.userClub.name=name; App.state.userClub.stadium=stad; App.state.userClub.dtName=dt;
        App.state.userClub.colors.primary=c1; App.state.userClub.colors.secondary=c2;
        const prev=document.getElementById('cc-preview');
        prev.style.background=c1; prev.style.borderColor=c2;
        document.getElementById('cc-prev-name').textContent=name||'Tu Club';
        document.getElementById('cc-prev-stad').textContent=stad||'Tu Estadio';
        document.getElementById('cc-prev-dt').textContent=`DT: ${dt||'Tu Nombre'}`;
      };
      ['cc-name','cc-stadium','cc-dt','cc-color1','cc-color2'].forEach(id => document.getElementById(id).addEventListener('input', upd));
      document.querySelectorAll('.emblem-opt').forEach(el => {
        el.addEventListener('click', () => {
          document.querySelectorAll('.emblem-opt').forEach(e => { e.style.borderColor='rgba(255,255,255,0.07)'; e.style.background='rgba(255,255,255,0.02)'; });
          el.style.borderColor='#f4c430'; el.style.background='rgba(244,196,48,0.1)';
          App.state.userClub.emblem=el.dataset.emblem;
          document.getElementById('cc-preview').textContent=el.dataset.emblem;
        });
      });
      document.getElementById('cc-back').addEventListener('click', () => App.navigate('home'));
      document.getElementById('cc-next').addEventListener('click', () => {
        if (!App.state.userClub.name.trim()) { showToast('Ingresá el nombre del club','error'); return; }
        if (!App.state.userClub.stadium.trim()) { showToast('Ingresá el nombre del estadio','error'); return; }
        if (!App.state.userClub.dtName.trim()) { showToast('Ingresá tu nombre como DT','error'); return; }
        App.navigate('philosophy');
      });
    },
    destroy() {}
  };

  // ---- PHILOSOPHY ----
  window.Screens.philosophy = {
    render(container) {
      const phils = (window.Engine && window.Engine.tactics) ? window.Engine.tactics.getAllPhilosophies() : [];
      const modBadge = (label, val) => {
        if (val === 0) return '';
        const pos = val > 0;
        return `<span style="padding:2px 7px;border-radius:8px;font-size:10px;font-weight:600;background:rgba(${pos?'34,197,94':'239,68,68'},0.15);color:${pos?'#22c55e':'#ef4444'};">${pos?'+':''}${val} ${label}</span>`;
      };
      const ml = { attack:'ATQ', defense:'DEF', possession:'POS', pressure:'PRE', fatigue:'FAT', mentalBonus:'MEN' };
      container.innerHTML = `
        <div class="screen slide-up" style="max-width:1100px;margin:0 auto;padding:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.07);">
            <div><h2 style="font-family:Outfit,sans-serif;font-size:22px;font-weight:800;color:#f4c430;margin:0;">FILOSOFÍA DEL DT</h2><p style="color:#94a3b8;font-size:12px;margin:5px 0 0;">La táctica es la identidad de tu club. Elegí bien — no podés cambiarla fácilmente.</p></div>
            <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:6px 16px;border-radius:20px;font-size:12px;font-family:Outfit,sans-serif;font-weight:600;">Paso 2 de 6</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;margin-top:20px;">
            ${phils.map(p => `
              <div class="phil-card" data-id="${p.id}" style="padding:20px;border-radius:12px;border:2px solid ${App.state.philosophy===p.id?'#f4c430':'rgba(255,255,255,0.06)'};cursor:pointer;transition:all 0.25s;text-align:center;background:${App.state.philosophy===p.id?'rgba(244,196,48,0.05)':'rgba(10,15,35,0.7)'};backdrop-filter:blur(10px);${App.state.philosophy===p.id?'box-shadow:0 0 20px rgba(244,196,48,0.12);':''}">
                <div style="font-size:2.2rem;margin-bottom:8px;">${p.icon}</div>
                <div style="font-family:Outfit,sans-serif;font-weight:700;font-size:14px;margin-bottom:6px;">${p.name}</div>
                <p style="color:#94a3b8;font-size:11px;line-height:1.5;margin:0 0 10px;">${p.desc}</p>
                <div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;">
                  ${Object.entries(p.modifiers||{}).map(([k,v]) => modBadge(ml[k]||k,v)).join('')}
                </div>
              </div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
            <button id="phil-back" class="btn btn-secondary">← Volver</button>
            <button id="phil-next" class="btn btn-gold">SIGUIENTE →</button>
          </div>
        </div>`;
    },
    init() {
      document.querySelectorAll('.phil-card').forEach(card => {
        card.addEventListener('click', () => {
          App.state.philosophy = card.dataset.id;
          document.querySelectorAll('.phil-card').forEach(c => {
            const sel = c.dataset.id === App.state.philosophy;
            c.style.borderColor = sel ? '#f4c430' : 'rgba(255,255,255,0.06)';
            c.style.background = sel ? 'rgba(244,196,48,0.05)' : 'rgba(10,15,35,0.7)';
            c.style.boxShadow = sel ? '0 0 20px rgba(244,196,48,0.12)' : '';
          });
        });
      });
      document.getElementById('phil-back').addEventListener('click', () => App.navigate('createClub'));
      document.getElementById('phil-next').addEventListener('click', () => {
        if (!App.state.philosophy) { showToast('Seleccioná una filosofía','error'); return; }
        App.navigate('formation');
      });
    },
    destroy() {}
  };

  // ---- FORMATION ----
  window.Screens.formation = {
    render(container) {
      const formations = (window.Engine&&window.Engine.tactics) ? window.Engine.tactics.getAllFormations() : [];
      const cur = App.state.formation || '4-3-3';
      container.innerHTML = `
        <div class="screen slide-up" style="max-width:980px;margin:0 auto;padding:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.07);">
            <h2 style="font-family:Outfit,sans-serif;font-size:22px;font-weight:800;color:#f4c430;margin:0;">ELEGIR FORMACIÓN</h2>
            <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:6px 16px;border-radius:20px;font-size:12px;font-family:Outfit,sans-serif;font-weight:600;">Paso 3 de 6</span>
          </div>
          <div style="display:grid;grid-template-columns:160px 1fr 200px;gap:16px;margin-top:20px;">
            <div class="panel-glass" style="padding:14px;display:flex;flex-direction:column;gap:7px;">
              <div style="font-size:11px;color:#94a3b8;font-family:Outfit,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:6px;">Formaciones</div>
              ${formations.map(f => `<button class="btn ${f.id===cur?'btn-gold':'btn-secondary'} form-btn btn-sm" data-id="${f.id}" style="text-align:left;">${f.name||f.id}</button>`).join('')}
            </div>
            <div class="panel-glass" style="display:flex;align-items:center;justify-content:center;padding:16px;" id="form-pitch-area">
              ${renderPitch(cur,[],{hideLabels:false})}
            </div>
            <div class="panel-glass" style="padding:18px;" id="form-stats-area">
              <div style="font-size:11px;color:#94a3b8;font-family:Outfit,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:14px;">Efectos</div>
              ${this._statsHtml(cur)}
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
            <button id="form-back" class="btn btn-secondary">← Volver</button>
            <button id="form-next" class="btn btn-gold">SIGUIENTE →</button>
          </div>
        </div>`;
    },
    _statsHtml(formId) {
      if (!window.Engine||!window.Engine.tactics) return '';
      const f = window.Engine.tactics.getFormation(formId);
      if (!f) return '';
      const m = f.modifiers||{};
      const bar = (label, val) => {
        const pct = clamp(50+val,0,100);
        const col = val>0?'#22c55e':val<0?'#ef4444':'#eab308';
        return `<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:11px;color:#94a3b8;"><span>${label}</span><span style="color:${col};font-weight:700;">${val>0?'+':''}${val}</span></div><div style="height:5px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:${col};border-radius:3px;transition:width 0.4s;"></div></div></div>`;
      };
      return `${bar('Ataque',m.attack||0)}${bar('Defensa',m.defense||0)}${bar('Anchura',m.width||0)}${bar('Presión',m.pressure||0)}${bar('Posesión',m.possession||0)}`;
    },
    init() {
      const self = this;
      document.querySelectorAll('.form-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          App.state.formation = btn.dataset.id;
          document.querySelectorAll('.form-btn').forEach(b => { b.className = `btn ${b.dataset.id===App.state.formation?'btn-gold':'btn-secondary'} form-btn btn-sm`; b.style.textAlign='left'; });
          document.getElementById('form-pitch-area').innerHTML = renderPitch(App.state.formation,[],{});
          document.getElementById('form-stats-area').innerHTML = `<div style="font-size:11px;color:#94a3b8;font-family:Outfit,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:14px;">Efectos</div>${self._statsHtml(App.state.formation)}`;
        });
      });
      document.getElementById('form-back').addEventListener('click', () => App.navigate('philosophy'));
      document.getElementById('form-next').addEventListener('click', () => App.navigate('personality'));
    },
    destroy() {}
  };

  // ---- PERSONALITY ----
  window.Screens.personality = {
    render(container) {
      const p = App.state.personality;
      const sl = (key, label, minL, maxL) => `
        <div style="margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <label style="font-family:Outfit,sans-serif;font-weight:600;font-size:13px;">${label}</label>
            <span id="val-${key}" style="font-family:Outfit,sans-serif;font-weight:700;color:#f4c430;min-width:28px;text-align:right;">${p[key]!=null?p[key]:50}</span>
          </div>
          <input type="range" id="sl-${key}" class="slider" min="0" max="100" value="${p[key]!=null?p[key]:50}">
          <div style="display:flex;justify-content:space-between;margin-top:3px;font-size:10px;color:#475569;"><span>${minL}</span><span>${maxL}</span></div>
        </div>`;
      container.innerHTML = `
        <div class="screen slide-up" style="max-width:860px;margin:0 auto;padding:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.07);">
            <h2 style="font-family:Outfit,sans-serif;font-size:22px;font-weight:800;color:#f4c430;margin:0;">PERSONALIDAD TÁCTICA</h2>
            <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:6px 16px;border-radius:20px;font-size:12px;font-family:Outfit,sans-serif;font-weight:600;">Paso 4 de 6</span>
          </div>
          <div class="panel-glass" style="padding:26px;margin-top:20px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 40px;">
              ${sl('pressure','Presión','Muy baja','Muy alta')}${sl('tempo','Ritmo','Lento','Muy rápido')}
              ${sl('width','Anchura','Cerrado','Abierto')}${sl('defensiveLine','Línea Defensiva','Muy atrás','Adelantada')}
              ${sl('intensity','Intensidad','Suave','Agresiva')}${sl('risk','Riesgo','Conservador','Arriesgado')}
              ${sl('passing','Pases','Cortos','Largos')}${sl('crossing','Centros','Nunca','Siempre')}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;">
                <input type="checkbox" id="cb-press" ${p.pressAfterLoss?'checked':''} style="width:16px;height:16px;accent-color:#f4c430;">
                <span style="font-size:13px;">Presión tras pérdida de balón</span>
              </label>
              <div><label style="font-size:12px;color:#94a3b8;display:block;margin-bottom:6px;">Tipo de Marcaje</label>
                <select id="sel-marking" class="select">
                  <option value="zonal" ${p.marking==='zonal'?'selected':''}>Zonal</option>
                  <option value="individual" ${p.marking==='individual'?'selected':''}>Individual</option>
                  <option value="mixed" ${p.marking==='mixed'?'selected':''}>Mixto</option>
                </select>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
            <button id="pers-back" class="btn btn-secondary">← Volver</button>
            <button id="pers-next" class="btn btn-gold">SIGUIENTE →</button>
          </div>
        </div>`;
    },
    init() {
      ['pressure','tempo','width','defensiveLine','intensity','risk','passing','crossing'].forEach(key => {
        const sl = document.getElementById(`sl-${key}`);
        const vd = document.getElementById(`val-${key}`);
        if (sl) sl.addEventListener('input', e => { vd.textContent=e.target.value; App.state.personality[key]=parseInt(e.target.value); });
      });
      document.getElementById('cb-press').addEventListener('change', e => { App.state.personality.pressAfterLoss=e.target.checked; });
      document.getElementById('sel-marking').addEventListener('change', e => { App.state.personality.marking=e.target.value; });
      document.getElementById('pers-back').addEventListener('click', () => App.navigate('formation'));
      document.getElementById('pers-next').addEventListener('click', () => App.navigate('priorities'));
    },
    destroy() {}
  };

  // ---- PRIORITIES ----
  window.Screens.priorities = {
    render(container) {
      const icons = {'Defender':'🛡️','Contraatacar':'🚀','Tener la pelota':'⚽','Presionar':'🔥','Centros':'🎯'};
      container.innerHTML = `
        <div class="screen slide-up" style="max-width:640px;margin:0 auto;padding:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.07);">
            <div><h2 style="font-family:Outfit,sans-serif;font-size:22px;font-weight:800;color:#f4c430;margin:0;">PRIORIDADES TÁCTICAS</h2><p style="color:#94a3b8;font-size:12px;margin:5px 0 0;">Arrastrá para ordenar — el N°1 es tu prioridad máxima</p></div>
            <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:6px 16px;border-radius:20px;font-size:12px;font-family:Outfit,sans-serif;font-weight:600;">Paso 5 de 6</span>
          </div>
          <ul id="prio-list" style="list-style:none;padding:0;margin-top:20px;display:flex;flex-direction:column;gap:10px;">
            ${App.state.priorities.map((item,idx) => `
              <li class="panel-glass" draggable="true" data-item="${item}" style="padding:16px 22px;border-radius:12px;display:flex;align-items:center;gap:18px;cursor:grab;border:1px solid rgba(255,255,255,0.07);transition:all 0.2s;user-select:none;">
                <span style="font-family:Outfit,sans-serif;font-weight:900;font-size:26px;color:#f4c430;min-width:32px;">${idx+1}</span>
                <span style="font-size:22px;">${icons[item]||'⭐'}</span>
                <span style="font-family:Outfit,sans-serif;font-weight:700;font-size:15px;">${item}</span>
                <span style="margin-left:auto;color:#475569;">☰</span>
              </li>`).join('')}
          </ul>
          <div style="display:flex;justify-content:space-between;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07);">
            <button id="prio-back" class="btn btn-secondary">← Volver</button>
            <button id="prio-next" class="btn btn-gold">SIGUIENTE →</button>
          </div>
        </div>`;
    },
    init() {
      const list = document.getElementById('prio-list');
      let dragged = null;
      list.addEventListener('dragstart', e => { if(e.target.tagName==='LI'){dragged=e.target;e.target.style.opacity='0.4';} });
      list.addEventListener('dragend', e => {
        if(e.target.tagName==='LI'){
          e.target.style.opacity='1'; dragged=null;
          const items=[]; list.querySelectorAll('li').forEach((li,i) => { items.push(li.dataset.item); li.querySelector('span:first-child').textContent=i+1; });
          App.state.priorities=items;
        }
      });
      list.addEventListener('dragover', e => {
        e.preventDefault();
        const target=e.target.closest('li');
        if(target&&target!==dragged){const r=target.getBoundingClientRect();list.insertBefore(dragged,(e.clientY-r.top)/r.height>0.5?target.nextSibling:target);}
      });
      document.getElementById('prio-back').addEventListener('click', () => App.navigate('personality'));
      document.getElementById('prio-next').addEventListener('click', () => App.navigate('draft'));
    },
    destroy() {}
  };

  // ---- DRAFT (FIXED) ----
  window.Screens.draft = {
    _selectedPlayer: null,   // jugador clickeado del pool
    _selectedSlot: null,     // índice del slot del campo
    _selectedType: 'starter',

    render(container) {
      container.innerHTML = `
        <div style="padding:0;height:100vh;display:flex;flex-direction:column;overflow:hidden;">
          <!-- Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:rgba(5,8,15,0.95);border-bottom:2px solid rgba(244,196,48,0.15);flex-shrink:0;">
            <div>
              <h2 style="font-family:Outfit,sans-serif;font-size:20px;font-weight:800;color:#f4c430;margin:0;">ARMÁ TU EQUIPO</h2>
              <p id="draft-hint" style="color:#94a3b8;font-size:11px;margin:3px 0 0;">1. Hacé click en un jugador del panel derecho &nbsp;→&nbsp; 2. Hacé click en la posición del campo para colocarlo</p>
            </div>
            <div style="display:flex;align-items:center;gap:20px;">
              <div>
                <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Química</div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <div style="width:120px;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;"><div id="chem-fill" style="height:100%;width:0%;background:linear-gradient(90deg,#ef4444,#eab308,#22c55e);border-radius:4px;transition:width 0.5s;"></div></div>
                  <span id="chem-val" style="font-family:Outfit,sans-serif;font-weight:800;font-size:15px;color:#eab308;">0</span>
                </div>
              </div>
              <div style="text-align:center;">
                <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:2px;">Rating</div>
                <span id="team-rating" style="font-family:Outfit,sans-serif;font-weight:800;font-size:18px;color:#f4c430;">-</span>
              </div>
              <span style="background:rgba(244,196,48,0.1);color:#f4c430;padding:5px 14px;border-radius:20px;font-size:11px;font-family:Outfit,sans-serif;font-weight:600;">Paso 6 de 6</span>
            </div>
          </div>

          <!-- Main Content -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;flex:1;overflow:hidden;min-height:0;">

            <!-- LEFT: Campo + Suplentes -->
            <div style="display:flex;flex-direction:column;overflow-y:auto;padding:16px;gap:12px;border-right:1px solid rgba(255,255,255,0.06);background:rgba(8,12,24,0.6);">
              <!-- Jugador seleccionado del pool -->
              <div id="selected-player-preview" style="display:none;padding:12px 16px;border-radius:10px;background:rgba(244,196,48,0.08);border:1px solid rgba(244,196,48,0.3);display:flex;align-items:center;gap:12px;animation:fadeIn 0.3s;">
                <span style="font-size:18px;">👉</span>
                <div id="sel-preview-content" style="flex:1;"></div>
                <button id="btn-cancel-sel" class="btn btn-secondary btn-sm">✕ Cancelar</button>
              </div>
              <!-- Campo -->
              <div id="draft-pitch-wrap" style="flex:0 0 auto;">
                ${renderPitch(App.state.formation, App.state.squad.starters, {showChemistry:true,interactive:true})}
              </div>
              <!-- Suplentes -->
              <div style="padding:12px;background:rgba(255,255,255,0.02);border-radius:10px;border:1px solid rgba(255,255,255,0.05);">
                <div style="font-size:11px;color:#94a3b8;font-family:Outfit,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Suplentes (7)</div>
                <div id="draft-subs" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
              </div>
              <!-- Roles -->
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                ${['role-captain:Capitán','role-fk:Tiro Libre','role-pen:Penales','role-cor:Córners'].map(r => {
                  const [id,label]=r.split(':');
                  return `<div><label style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:4px;">${label}</label><select id="${id}" class="select" style="width:100%;font-size:12px;padding:8px 12px;"><option value="">Seleccionar...</option></select></div>`;
                }).join('')}
              </div>
            </div>

            <!-- RIGHT: Pool de jugadores -->
            <div style="display:flex;flex-direction:column;padding:14px;background:rgba(5,8,15,0.7);">
              <div style="display:flex;gap:8px;margin-bottom:10px;">
                <input type="text" id="draft-search" class="input" placeholder="🔍 Buscar..." style="flex:1;font-size:13px;padding:10px 14px;">
                <select id="draft-pos" class="select" style="width:130px;font-size:12px;">
                  <option value="ALL">Todas</option>
                  <option value="GK">Arqueros</option>
                  <option value="DEF">Defensores</option>
                  <option value="MID">Mediocampistas</option>
                  <option value="ATT">Delanteros</option>
                </select>
              </div>
              <div style="font-size:11px;color:#475569;margin-bottom:8px;">Hacé click en un jugador para seleccionarlo, luego ubicalo en el campo ←</div>
              <div id="draft-pool" style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;align-content:start;padding-right:4px;"></div>
            </div>
          </div>

          <!-- Footer -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:rgba(5,8,15,0.97);border-top:1px solid rgba(244,196,48,0.12);flex-shrink:0;">
            <button id="draft-back" class="btn btn-secondary">← Volver</button>
            <div style="font-size:12px;color:#94a3b8;" id="draft-status">Colocá los 11 titulares para comenzar</div>
            <button id="draft-start" class="btn btn-gold btn-lg" disabled>🏆 EMPEZAR CARRERA</button>
          </div>
        </div>`;
    },

    _renderPool() {
      const search = (document.getElementById('draft-search')||{}).value||'';
      const posFilter = (document.getElementById('draft-pos')||{}).value||'ALL';
      const all = (window.GD&&window.GD.players) ? window.GD.players : [];
      const inUse = new Set([...App.state.squad.starters,...App.state.squad.subs].filter(Boolean).map(String));
      const filtered = all.filter(p => {
        if (inUse.has(String(p.id))) return false;
        if (search) { const s=search.toLowerCase(); if (!p.name.toLowerCase().includes(s)&&!(p.shortName||'').toLowerCase().includes(s)) return false; }
        if (posFilter==='GK') return p.pos==='GK';
        if (posFilter==='DEF') return ['CB','LB','RB','LWB','RWB'].includes(p.pos);
        if (posFilter==='MID') return ['CDM','CM','CAM','LM','RM'].includes(p.pos);
        if (posFilter==='ATT') return ['ST','CF','LW','RW'].includes(p.pos);
        return true;
      }).sort((a,b) => b.rating - a.rating);

      const pool = document.getElementById('draft-pool');
      if (!pool) return;

      pool.innerHTML = filtered.length
        ? filtered.map(p => renderPlayerCard(p,'mini',App.state.philosophy)).join('')
        : `<p style="color:#475569;text-align:center;grid-column:1/-1;padding:30px 0;font-size:13px;">Sin jugadores</p>`;

      const self = this;
      pool.querySelectorAll('.player-card.mini').forEach(card => {
        // Highlight if this player is already selected
        if (this._selectedPlayer && String(card.dataset.id) === String(this._selectedPlayer.id)) {
          card.style.outline = '2px solid #f4c430';
          card.style.background = 'rgba(244,196,48,0.12)';
        }
        card.addEventListener('click', () => {
          const pid = card.dataset.id;
          const player = getPlayer(parseInt(pid)||pid);
          if (!player) return;

          // Toggle selection
          if (self._selectedPlayer && String(self._selectedPlayer.id) === String(pid)) {
            self._clearPlayerSelection();
            return;
          }

          self._selectedPlayer = player;
          // Highlight selected card
          pool.querySelectorAll('.player-card.mini').forEach(c => { c.style.outline=''; c.style.background=''; });
          card.style.outline = '2px solid #f4c430';
          card.style.background = 'rgba(244,196,48,0.12)';
          card.style.transform = 'scale(1.03)';

          // Show preview banner
          const preview = document.getElementById('selected-player-preview');
          const previewContent = document.getElementById('sel-preview-content');
          const club = getClub(player.club);
          previewContent.innerHTML = `<b style="font-family:Outfit,sans-serif;color:#f4c430;font-size:14px;">${player.name}</b> <span style="font-size:12px;color:#94a3b8;">|</span> <span style="font-size:13px;color:#94a3b8;">${player.pos} · ${club?club.shortName:''} · ${player.rating} ⭐</span><br><span style="font-size:11px;color:#f4c430;">Ahora hacé click en un lugar del campo para colocar al jugador</span>`;
          if (preview) { preview.style.display='flex'; }

          // If a slot is already selected, assign immediately
          if (self._selectedSlot !== null) {
            self._assignPlayer(self._selectedSlot, self._selectedType, player);
          }
        });
      });
    },

    _clearPlayerSelection() {
      this._selectedPlayer = null;
      this._selectedSlot = null;
      const preview = document.getElementById('selected-player-preview');
      if (preview) preview.style.display='none';
      document.querySelectorAll('#draft-pool .player-card.mini').forEach(c => { c.style.outline=''; c.style.background=''; c.style.transform=''; });
    },

    _assignPlayer(slotIdx, type, player) {
      if (type === 'starter') {
        App.state.squad.starters[slotIdx] = player.id;
      } else {
        App.state.squad.subs[slotIdx] = player.id;
      }
      this._clearPlayerSelection();
      this._updateView();
      this._renderPool();
    },

    _renderSubSlots() {
      const self = this;
      return App.state.squad.subs.map((sid,i) => {
        const p = sid ? getPlayer(sid) : null;
        const isSelected = this._selectedSlot===i && this._selectedType==='sub';
        return `<div data-type="sub" data-index="${i}" style="width:68px;height:68px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;border:2px ${p?'solid #f4c430':'dashed rgba(255,255,255,0.2)'};background:${p?'rgba(30,58,95,0.9)':isSelected?'rgba(244,196,48,0.1)':'rgba(255,255,255,0.04)'};font-size:10px;text-align:center;transition:all 0.2s;${isSelected?'box-shadow:0 0 14px rgba(244,196,48,0.4);':''}">
          ${p?`<div style="font-weight:700;font-size:9px;line-height:1.1;padding:0 2px;">${(p.shortName||p.name).split(' ').pop().substring(0,7)}</div><div style="font-size:8px;opacity:0.7;">${p.pos}</div>`:
               `<div style="font-size:10px;color:#475569;font-weight:600;">SUB</div><div style="font-size:9px;color:#475569;">${i+1}</div>`}
        </div>`;
      }).join('');
    },

    _updateView() {
      // Re-render pitch
      const pitchWrap = document.getElementById('draft-pitch-wrap');
      if (pitchWrap) pitchWrap.innerHTML = renderPitch(App.state.formation, App.state.squad.starters, {showChemistry:true,interactive:true});

      // Re-render subs
      const subsEl = document.getElementById('draft-subs');
      if (subsEl) subsEl.innerHTML = this._renderSubSlots();

      // Bind pitch slot clicks
      const self = this;
      document.querySelectorAll('#draft-pitch-wrap .pitch-pos').forEach(slot => {
        slot.style.cursor='pointer';
        slot.addEventListener('click', () => {
          const idx = parseInt(slot.dataset.index);
          const isFilled = slot.classList.contains('filled');

          if (isFilled && !self._selectedPlayer) {
            // Remove player from slot
            App.state.squad.starters[idx] = null;
            self._updateView(); self._renderPool();
            return;
          }

          if (self._selectedPlayer) {
            // Place selected player
            self._assignPlayer(idx, 'starter', self._selectedPlayer);
          } else {
            // Select slot (highlight)
            document.querySelectorAll('#draft-pitch-wrap .pitch-pos').forEach(s => s.style.outline='');
            slot.style.outline = '2px solid rgba(244,196,48,0.6)';
            self._selectedSlot = idx;
            self._selectedType = 'starter';
          }
        });
      });

      // Bind sub slot clicks
      if (subsEl) {
        subsEl.querySelectorAll('[data-type="sub"]').forEach(slot => {
          slot.addEventListener('click', () => {
            const idx = parseInt(slot.dataset.index);
            if (App.state.squad.subs[idx] && !self._selectedPlayer) {
              App.state.squad.subs[idx] = null;
              self._updateView(); self._renderPool();
              return;
            }
            if (self._selectedPlayer) {
              self._assignPlayer(idx, 'sub', self._selectedPlayer);
            } else {
              self._selectedSlot = idx;
              self._selectedType = 'sub';
              self._updateView();
            }
          });
        });
      }

      // Chemistry
      let chem = 0;
      if (window.Engine && window.Engine.chemistry) {
        const r = window.Engine.chemistry.calculateTeamChemistry(App.state.squad.starters);
        chem = r ? r.total : 0;
      }
      App.state.chemistry = chem;
      const cf = document.getElementById('chem-fill'), cv = document.getElementById('chem-val');
      if (cf) cf.style.width = chem+'%';
      if (cv) { cv.textContent=chem; cv.style.color=getStatColor(chem); }

      // Rating
      let rating = 0;
      if (window.Engine && window.Engine.squad) rating = window.Engine.squad.calculateTeamRating(App.state.squad.starters);
      App.state.userRating = rating;
      const tr = document.getElementById('team-rating');
      if (tr) tr.textContent = rating || '-';

      // Role dropdowns
      const allPicked = [...App.state.squad.starters,...App.state.squad.subs].filter(Boolean);
      ['role-captain','role-fk','role-pen','role-cor'].forEach(rid => {
        const sel=document.getElementById(rid); if(!sel) return;
        const cur=sel.value;
        sel.innerHTML='<option value="">Seleccionar...</option>'+allPicked.map(pid => {
          const p=getPlayer(pid); return p?`<option value="${pid}" ${String(pid)===String(cur)?'selected':''}>${p.shortName||p.name} (${p.pos})</option>`:'';
        }).join('');
      });

      // Status & start button
      const filled = App.state.squad.starters.filter(Boolean).length;
      const complete = filled === 11;
      const statusEl = document.getElementById('draft-status');
      if (statusEl) statusEl.textContent = complete ? `✅ Equipo completo — Rating: ${rating}` : `${filled}/11 titulares — Seleccioná un jugador y ubicalo en el campo`;
      const startBtn = document.getElementById('draft-start');
      if (startBtn) startBtn.disabled = !complete;
    },

    init() {
      const self = this;
      this._selectedPlayer = null; this._selectedSlot = null; this._selectedType='starter';

      document.getElementById('draft-search').addEventListener('input', () => self._renderPool());
      document.getElementById('draft-pos').addEventListener('change', () => self._renderPool());
      document.getElementById('btn-cancel-sel') && document.getElementById('btn-cancel-sel').addEventListener('click', () => self._clearPlayerSelection());
      document.getElementById('draft-back').addEventListener('click', () => App.navigate('priorities'));
      document.getElementById('draft-start').addEventListener('click', () => {
        App.state.setupComplete = true;
        App.state.userClubId = 999;
        const userEntry = { clubId:999, id:999, name:App.state.userClub.name, shortName:App.state.userClub.name.substring(0,3).toUpperCase(), colors:App.state.userClub.colors, isArgentine:true };
        let aiTeams = [];
        if (window.Engine && window.Engine.ai) aiTeams = window.Engine.ai.getLeagueTeams(999);
        const allTeams = [userEntry, ...aiTeams.slice(0,19)];
        if (window.Engine && window.Engine.league) App.state.season = window.Engine.league.generateSeason(allTeams);
        if (window.Engine && window.Engine.cup) {
          const cupTeams = window.Engine.ai ? window.Engine.ai.getCupTeams('libertadores',999) : [];
          App.state.cupData = window.Engine.cup.generateBracket([userEntry,...cupTeams.slice(0,15)]);
        }
        if (window.Engine && window.Engine.fitness) App.state.playerFitness = window.Engine.fitness.initPlayerFitness([...App.state.squad.starters,...App.state.squad.subs].filter(Boolean));
        App.state.currentMatchday = 0; App.state.morale = 70; App.state.matchHistory = [];
        showToast('¡Carrera iniciada! ¡Mucha suerte DT!','success');
        setTimeout(() => App.navigate('career'), 600);
      });

      this._updateView();
      this._renderPool();
    },
    destroy() { this._selectedPlayer=null; this._selectedSlot=null; }
  };

  // ---- CAREER HUB ----
  window.Screens.career = {
    _tab: 'inicio',
    render(container) {
      const club = App.state.userClub;
      container.innerHTML = `
        <div style="display:flex;flex-direction:column;min-height:100vh;padding:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:rgba(5,8,15,0.97);border-bottom:2px solid rgba(244,196,48,0.18);flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:42px;height:42px;border-radius:50%;background:${club.colors.primary};border:3px solid ${club.colors.secondary};display:flex;align-items:center;justify-content:center;font-size:18px;">${club.emblem||'🛡️'}</div>
              <div><div style="font-family:Outfit,sans-serif;font-weight:800;font-size:17px;">${club.name}</div><div style="font-size:11px;color:#94a3b8;">DT: ${club.dtName}</div></div>
            </div>
            <div style="display:flex;gap:5px;">
              ${['inicio','liga','copa','plantilla','museo'].map(t => `<button class="btn ${t===this._tab?'btn-gold':'btn-secondary'} tab-btn btn-sm" data-tab="${t}" style="text-transform:uppercase;letter-spacing:1px;font-size:11px;">${t}</button>`).join('')}
            </div>
          </div>
          <div id="career-content" style="flex:1;padding:20px;overflow-y:auto;"></div>
        </div>`;
    },

    _renderInicio(el) {
      const md = App.state.currentMatchday || 0;
      const season = App.state.season;
      const totalFixtures = season && season.fixtures ? season.fixtures.length : 38;
      const isSeasonOver = md >= totalFixtures;
      let nextOpp = { name:'Por definir', shortName:'???', colors:{primary:'#333',secondary:'#fff'} };
      let isHome = true;
      if (!isSeasonOver && season && season.fixtures && season.fixtures[md]) {
        const fix = season.fixtures[md].find(m => m.home===App.state.userClubId||m.away===App.state.userClubId);
        if (fix) {
          isHome = fix.home===App.state.userClubId;
          const oppId = isHome ? fix.away : fix.home;
          const oppRow = season.table ? season.table.find(t => t.clubId===oppId) : null;
          if (oppRow) nextOpp=oppRow; else { const oc=getClub(oppId); if(oc) nextOpp=oc; }
        }
      }
      const chem = App.state.chemistry||0;
      const lastResults = (App.state.matchHistory||[]).slice(-6).reverse();
      const tableTop = season&&season.table ? season.table.slice(0,5) : [];
      const userPos = season&&season.table ? season.table.findIndex(r=>r.name===App.state.userClub.name)+1 : '-';

      el.innerHTML = `
        <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:18px;">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <!-- Next match -->
            <div class="panel-glass" style="padding:28px;border:1px solid rgba(244,196,48,0.12);">
              ${isSeasonOver ? `<div style="text-align:center;"><h2 style="font-family:Outfit,sans-serif;color:#f4c430;">🏆 ¡Temporada Finalizada!</h2><p style="color:#94a3b8;margin-top:8px;">Posición final: <b style="color:#f4c430;">${userPos}°</b></p><button class="btn btn-gold btn-lg mt-20" id="btn-new-season">Nueva Temporada</button></div>` : `
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:3px;margin-bottom:16px;">Próximo Partido · Fecha ${md+1}/${totalFixtures}</div>
              <div style="display:flex;align-items:center;justify-content:space-around;margin-bottom:24px;">
                <div style="text-align:center;max-width:120px;">
                  <div style="width:52px;height:52px;border-radius:50%;background:${App.state.userClub.colors.primary};border:3px solid ${App.state.userClub.colors.secondary};display:flex;align-items:center;justify-content:center;font-size:20px;margin:0 auto 8px;">${App.state.userClub.emblem}</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:700;font-size:13px;line-height:1.2;">${App.state.userClub.name}</div>
                  <div style="font-size:10px;color:${isHome?'#22c55e':'#94a3b8'};margin-top:2px;">${isHome?'LOCAL':'VISITANTE'}</div>
                </div>
                <div style="text-align:center;"><div style="font-family:Outfit,sans-serif;font-weight:900;font-size:2.2rem;color:#f4c430;">VS</div></div>
                <div style="text-align:center;max-width:120px;">
                  <div style="width:52px;height:52px;border-radius:50%;background:${nextOpp.colors?nextOpp.colors.primary:'#333'};border:3px solid ${nextOpp.colors?nextOpp.colors.secondary:'#fff'};display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:${nextOpp.colors?nextOpp.colors.secondary:'#fff'};margin:0 auto 8px;">${(nextOpp.shortName||'???').substring(0,3)}</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:700;font-size:13px;line-height:1.2;">${nextOpp.name}</div>
                  <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${isHome?'VISITANTE':'LOCAL'}</div>
                </div>
              </div>
              <button id="btn-play" class="btn btn-gold btn-lg" style="width:100%;font-size:15px;">⚽ JUGAR PARTIDO</button>`}
            </div>
            <!-- Last results -->
            ${lastResults.length ? `<div class="panel-glass" style="padding:18px;">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Últimos ${lastResults.length} Resultados</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${lastResults.map(r => {
                  const w=r.userGoals>r.oppGoals, d=r.userGoals===r.oppGoals;
                  const col=w?'rgba(34,197,94,0.15)':d?'rgba(234,179,8,0.15)':'rgba(239,68,68,0.15)';
                  const textCol=w?'#22c55e':d?'#eab308':'#ef4444';
                  const res=w?'V':d?'E':'D';
                  return `<div title="${r.opponent||''}" style="padding:6px 12px;border-radius:8px;font-family:Outfit,sans-serif;font-weight:700;font-size:12px;background:${col};color:${textCol};cursor:default;" title="${r.userGoals}-${r.oppGoals} vs ${r.opponent||'?'}">${res} ${r.userGoals}-${r.oppGoals}</div>`;
                }).join('')}
              </div>
            </div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="panel-glass" style="padding:18px;">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-bottom:12px;">Estado del Plantel</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border-radius:8px;">
                  <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">Moral</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:800;font-size:22px;color:${moraleColor(App.state.morale)}">${App.state.morale}</div>
                  <div style="font-size:10px;color:${moraleColor(App.state.morale)}">${moraleLabel(App.state.morale)}</div>
                </div>
                <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border-radius:8px;">
                  <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">Química</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:800;font-size:22px;color:${getStatColor(chem)}">${chem}</div>
                  <div style="font-size:10px;color:${getStatColor(chem)}">${chem>=70?'Excelente':chem>=50?'Buena':'Baja'}</div>
                </div>
                <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border-radius:8px;">
                  <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">Posición Liga</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:800;font-size:22px;color:#f4c430;">${userPos}°</div>
                </div>
                <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border-radius:8px;">
                  <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">Partidos</div>
                  <div style="font-family:Outfit,sans-serif;font-weight:800;font-size:22px;color:#94a3b8;">${md}</div>
                </div>
              </div>
            </div>
            ${tableTop.length ? `<div class="panel-glass" style="padding:16px;">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Top 5 Liga</div>
              ${tableTop.map((r,i) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                <span style="font-family:Outfit,sans-serif;font-weight:700;color:${i===0?'#f4c430':i<3?'#94a3b8':'#475569'};min-width:14px;font-size:12px;">${i+1}</span>
                <span style="flex:1;font-size:12px;${r.name===App.state.userClub.name?'color:#f4c430;font-weight:700;':''}">${r.name}</span>
                <span style="font-family:Outfit,sans-serif;font-weight:700;color:#f4c430;font-size:12px;">${r.points}pts</span>
              </div>`).join('')}
            </div>` : ''}
          </div>
        </div>`;

      setTimeout(() => {
        const playBtn = document.getElementById('btn-play');
        if (playBtn) playBtn.addEventListener('click', () => App.navigate('match'));
        const nsBtn = document.getElementById('btn-new-season');
        if (nsBtn) nsBtn.addEventListener('click', () => {
          App.state.currentMatchday=0;
          let aiTeams = window.Engine&&window.Engine.ai ? window.Engine.ai.getLeagueTeams(999) : [];
          const userEntry={clubId:999,id:999,name:App.state.userClub.name,shortName:App.state.userClub.name.substring(0,3).toUpperCase(),colors:App.state.userClub.colors,isArgentine:true};
          const allTeams=[userEntry,...aiTeams.slice(0,19)];
          if(window.Engine&&window.Engine.league) App.state.season=window.Engine.league.generateSeason(allTeams);
          if(window.Engine&&window.Engine.fitness) App.state.playerFitness=window.Engine.fitness.initPlayerFitness([...App.state.squad.starters,...App.state.squad.subs].filter(Boolean));
          showToast('¡Nueva temporada iniciada!','success');
          this._renderInicio(el);
        });
      }, 50);
    },

    _renderLiga(el) {
      const s = App.state.season;
      const md = App.state.currentMatchday||0;
      let fixturesHtml = '';
      if (s && s.fixtures && s.fixtures[md]) {
        fixturesHtml = `<div style="margin-top:20px;"><h3 style="font-family:Outfit,sans-serif;color:#f4c430;margin-bottom:10px;font-size:16px;">Fecha ${md+1}</h3>
          ${s.fixtures[md].map(m => {
            const userMatch = m.home===App.state.userClubId||m.away===App.state.userClubId;
            const hRow=s.table?s.table.find(t=>t.clubId===m.home):null;
            const aRow=s.table?s.table.find(t=>t.clubId===m.away):null;
            const hN=m.home===App.state.userClubId?App.state.userClub.name:(hRow?hRow.name:(getClub(m.home)||{name:'?'}).name);
            const aN=m.away===App.state.userClubId?App.state.userClub.name:(aRow?aRow.name:(getClub(m.away)||{name:'?'}).name);
            const res=m.result?`<b style="color:#f4c430;">${m.result.homeGoals} - ${m.result.awayGoals}</b>`:`<span style="color:#475569;">vs</span>`;
            return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 14px;border-radius:8px;margin-bottom:5px;background:${userMatch?'rgba(244,196,48,0.06)':'rgba(255,255,255,0.02)'};border:1px solid ${userMatch?'rgba(244,196,48,0.15)':'rgba(255,255,255,0.04)'};">
              <span style="font-size:12px;text-align:right;flex:1;${userMatch?'font-weight:700;':''}">${hN}</span>
              <span style="margin:0 14px;font-size:12px;">${res}</span>
              <span style="font-size:12px;flex:1;${userMatch?'font-weight:700;':''}">${aN}</span>
            </div>`;
          }).join('')}
        </div>`;
      }
      el.innerHTML = `<div class="panel-glass" style="padding:20px;">${renderLeagueTable(s?s.table:[],App.state.userClub.name)}${fixturesHtml}</div>`;
    },

    _renderPlantilla(el) {
      el.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
        <div class="panel-glass" style="padding:18px;">${renderPitch(App.state.formation,App.state.squad.starters,{})}</div>
        <div class="panel-glass" style="padding:18px;overflow-y:auto;max-height:70vh;">
          <h3 style="font-family:Outfit,sans-serif;color:#f4c430;margin-bottom:14px;font-size:15px;">Condición Física</h3>
          ${App.state.squad.starters.map(id => {
            if(!id) return '';
            const p=getPlayer(id); if(!p) return '';
            const fitObj=App.state.playerFitness[id];
            const fit=fitObj?fitObj.fitness:100;
            const col=fitnessColor(fit);
            return `<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
              <span style="font-size:10px;background:rgba(255,255,255,0.06);padding:1px 5px;border-radius:3px;color:#94a3b8;min-width:30px;text-align:center;">${p.pos}</span>
              <span style="flex:1;font-size:12px;">${p.shortName||p.name}</span>
              <div style="width:70px;height:5px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden;"><div style="width:${fit}%;height:100%;background:${col};border-radius:3px;"></div></div>
              <span style="font-size:11px;color:${col};min-width:30px;text-align:right;">${Math.round(fit)}%</span>
            </div>`;
          }).join('')}
          ${App.state.squad.subs.filter(Boolean).length ? `
          <h3 style="font-family:Outfit,sans-serif;color:#94a3b8;margin:14px 0 10px;font-size:13px;">Suplentes</h3>
          ${App.state.squad.subs.map(id => {
            if(!id) return '';
            const p=getPlayer(id); if(!p) return '';
            const fitObj=App.state.playerFitness[id];
            const fit=fitObj?fitObj.fitness:100;
            return `<div style="display:flex;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.03);">
              <span style="font-size:10px;background:rgba(255,255,255,0.04);padding:1px 5px;border-radius:3px;color:#475569;min-width:30px;text-align:center;">${p.pos}</span>
              <span style="flex:1;font-size:12px;color:#94a3b8;">${p.shortName||p.name}</span>
              <span style="font-size:11px;color:${fitnessColor(fit)}">${Math.round(fit)}%</span>
            </div>`;
          }).join('')}` : ''}
        </div>
      </div>`;
    },

    init() {
      const content = document.getElementById('career-content');
      const self = this;
      const renderTab = (tab) => {
        self._tab = tab;
        document.querySelectorAll('.tab-btn').forEach(b => {
          const sel = b.dataset.tab===tab;
          b.className = `btn ${sel?'btn-gold':'btn-secondary'} tab-btn btn-sm`;
          b.style.textTransform='uppercase'; b.style.letterSpacing='1px'; b.style.fontSize='11px';
        });
        if (tab==='inicio') self._renderInicio(content);
        else if (tab==='liga') self._renderLiga(content);
        else if (tab==='copa') content.innerHTML=`<div class="panel-glass" style="padding:32px;text-align:center;"><h2 style="color:#f4c430;font-family:Outfit,sans-serif;">🏆 Copa Libertadores</h2><p style="color:#94a3b8;margin-top:12px;">Finalizá la temporada de Liga para clasificar a la Copa.</p></div>`;
        else if (tab==='plantilla') self._renderPlantilla(content);
        else if (tab==='museo') App.navigate('museum');
      };
      document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => renderTab(btn.dataset.tab)));
      renderTab(this._tab);
    },
    destroy() {}
  };

  // ---- MATCH (FIXED + BETTER EVENTS) ----
  window.Screens.match = {
    _interval: null,
    _events: [],
    _evIdx: 0,
    _result: null,
    _homeTeam: null,
    _awayTeam: null,

    render(container) {
      container.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100vh;padding:0;overflow:hidden;">
          <!-- Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 28px;background:rgba(5,8,15,0.98);border-bottom:2px solid rgba(244,196,48,0.18);flex-shrink:0;">
            <div style="flex:1;text-align:right;padding-right:16px;">
              <div id="home-name" style="font-family:Outfit,sans-serif;font-weight:800;font-size:17px;">-</div>
              <div style="font-size:10px;color:#22c55e;text-transform:uppercase;letter-spacing:1px;">Local</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;min-width:160px;">
              <div style="display:flex;align-items:center;gap:14px;">
                <span id="score-home" style="font-family:Outfit,sans-serif;font-weight:900;font-size:52px;color:#f4c430;min-width:36px;text-align:right;">0</span>
                <span style="font-size:28px;color:#475569;">-</span>
                <span id="score-away" style="font-family:Outfit,sans-serif;font-weight:900;font-size:52px;color:#f4c430;min-width:36px;">0</span>
              </div>
              <div id="match-min" style="font-family:Outfit,sans-serif;font-size:13px;color:#94a3b8;">0'</div>
            </div>
            <div style="flex:1;padding-left:16px;">
              <div id="away-name" style="font-family:Outfit,sans-serif;font-weight:800;font-size:17px;">-</div>
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Visitante</div>
            </div>
          </div>

          <!-- Body -->
          <div style="display:grid;grid-template-columns:200px 1fr 200px;flex:1;overflow:hidden;min-height:0;">
            <!-- Left: lineup -->
            <div class="panel-dark" style="padding:14px;overflow-y:auto;border-right:1px solid rgba(255,255,255,0.05);">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Tu Equipo</div>
              <div id="match-lineup"></div>
            </div>
            <!-- Center: events -->
            <div style="display:flex;flex-direction:column;overflow:hidden;">
              <div id="match-events" style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:5px;"></div>
            </div>
            <!-- Right: stats -->
            <div class="panel-dark" style="padding:14px;overflow-y:auto;border-left:1px solid rgba(255,255,255,0.05);">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Estadísticas</div>
              <div id="match-stats"></div>
            </div>
          </div>

          <!-- Controls -->
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 20px;background:rgba(5,8,15,0.98);border-top:1px solid rgba(255,255,255,0.06);flex-shrink:0;">
            <button class="btn btn-secondary speed-btn" data-ms="1000" style="min-width:56px;">x1</button>
            <button class="btn btn-secondary speed-btn" data-ms="500" style="min-width:56px;">x2</button>
            <button class="btn btn-secondary speed-btn" data-ms="200" style="min-width:56px;">x4</button>
            <button class="btn btn-secondary speed-btn" data-ms="80" style="min-width:56px;">x8</button>
            <button class="btn btn-secondary" id="btn-instant">⚡ Simular Todo</button>
            <button class="btn btn-gold btn-lg" id="btn-post-match" style="display:none;">Ver Resultado →</button>
          </div>
        </div>`;
    },

    init() {
      const self = this;
      this._events = []; this._evIdx = 0; this._result = null;
      this._homeTeam = this._buildUserTeam();
      this._awayTeam = this._buildAITeam();

      document.getElementById('home-name').textContent = this._homeTeam.name;
      document.getElementById('away-name').textContent = this._awayTeam.name;

      // Run simulation
      try {
        if (window.Engine && window.Engine.simulation) {
          this._result = window.Engine.simulation.simulateMatch(this._homeTeam, this._awayTeam, {});
          this._events = this._result.events || [];
        }
      } catch(e) {
        console.error('Simulation error:', e);
        this._result = { homeGoals:1, awayGoals:1, events:[], stats:{homePossession:50,awayPossession:50,homeShots:5,awayShots:5,homeShotsOnTarget:2,awayShotsOnTarget:2,homeCorners:3,awayCorners:3,homeFouls:4,awayFouls:4,homeYellows:1,awayYellows:1,homeReds:0,awayReds:0}, playerRatings:{}, manOfTheMatch:null };
        this._events = [
          {minute:45,type:'halftime',team:'system',playerId:null,homeGoals:0,awayGoals:0,description:'Fin del primer tiempo. 0-0'},
          {minute:72,type:'goal',team:'home',playerId:App.state.squad.starters.find(Boolean),homeGoals:1,awayGoals:0,description:`¡¡GOOOL!! ${App.state.userClub.name} abre el marcador!`},
          {minute:83,type:'goal',team:'away',playerId:null,homeGoals:1,awayGoals:1,description:`¡Gol del visitante! Empate 1-1`},
          {minute:90,type:'fulltime',team:'system',playerId:null,homeGoals:1,awayGoals:1,description:`¡Final del partido! ${this._homeTeam.name} 1 - 1 ${this._awayTeam.name}`}
        ];
      }

      // Lineup
      document.getElementById('match-lineup').innerHTML = App.state.squad.starters.map(id => {
        const p=getPlayer(id); if(!p) return '';
        const fit=App.state.playerFitness[id]?App.state.playerFitness[id].fitness:100;
        return `<div style="display:flex;align-items:center;gap:7px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
          <span style="font-size:9px;background:rgba(255,255,255,0.05);padding:1px 4px;border-radius:3px;color:#94a3b8;">${p.pos}</span>
          <span style="flex:1;font-size:11px;">${p.shortName||p.name}</span>
          <span style="font-size:10px;color:${fitnessColor(fit)};">${Math.round(fit)}%</span>
        </div>`;
      }).join('');

      // Stats helper
      const updateStats = () => {
        const s=self._result?self._result.stats:{};
        document.getElementById('match-stats').innerHTML = `
          <div style="margin-bottom:12px;">
            <div style="font-size:10px;color:#94a3b8;margin-bottom:5px;">Posesión</div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:11px;font-weight:700;color:#f4c430;min-width:32px;">${s.homePossession||50}%</span>
              <div style="flex:1;height:7px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;"><div style="width:${s.homePossession||50}%;height:100%;background:#f4c430;border-radius:4px;"></div></div>
              <span style="font-size:11px;color:#94a3b8;min-width:32px;text-align:right;">${s.awayPossession||50}%</span>
            </div>
          </div>
          ${[['Tiros',s.homeShots||0,s.awayShots||0],['Al arco',s.homeShotsOnTarget||0,s.awayShotsOnTarget||0],['Córners',s.homeCorners||0,s.awayCorners||0],['Faltas',s.homeFouls||0,s.awayFouls||0],['Amarillas',s.homeYellows||0,s.awayYellows||0],['Rojas',s.homeReds||0,s.awayReds||0]].map(([label,h,a]) =>
            `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
              <span style="font-weight:700;color:#f0ebe3;font-size:12px;">${h}</span>
              <span style="color:#475569;font-size:11px;">${label}</span>
              <span style="color:#94a3b8;font-size:12px;">${a}</span>
            </div>`).join('')}`;
      };

      const eventsEl = document.getElementById('match-events');
      const scoreHomeEl = document.getElementById('score-home');
      const scoreAwayEl = document.getElementById('score-away');
      const minEl = document.getElementById('match-min');

      const addEvent = (ev) => {
        const el = document.createElement('div');
        const isGoal=ev.type==='goal', isHalf=ev.type==='halftime', isFull=ev.type==='fulltime';
        const isCard=ev.type==='yellowCard'||ev.type==='redCard';
        const border=isGoal?'#f4c430':ev.type==='redCard'?'#ef4444':ev.type==='yellowCard'?'#eab308':ev.type==='substitution'?'#3b82f6':ev.type==='injury'?'#f97316':'transparent';
        const bg=isGoal?'rgba(244,196,48,0.1)':isHalf||isFull?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.02)';
        const icon=isGoal?'⚽':ev.type==='yellowCard'?'🟨':ev.type==='redCard'?'🟥':ev.type==='injury'?'🏥':ev.type==='substitution'?'🔄':ev.type==='save'?'🧤':ev.type==='corner'?'⚑':isHalf?'⏸️':isFull?'🏁':'➡️';
        el.style.cssText=`padding:8px 12px;border-radius:7px;font-size:12px;line-height:1.5;display:flex;gap:8px;align-items:flex-start;background:${bg};border-left:3px solid ${border};animation:slideIn 0.3s ease;`;
        el.innerHTML=`<span style="font-family:Outfit,sans-serif;font-weight:700;color:#f4c430;min-width:28px;font-size:11px;">${ev.minute}'</span><span style="font-size:13px;flex-shrink:0;">${icon}</span><span style="flex:1;">${ev.description||ev.type}</span>`;
        eventsEl.appendChild(el);
        eventsEl.scrollTop=eventsEl.scrollHeight;
        if (ev.homeGoals!=null) { scoreHomeEl.textContent=ev.homeGoals; scoreAwayEl.textContent=ev.awayGoals; }
        minEl.textContent=ev.minute+"'";
        if (isGoal) { scoreHomeEl.style.transform='scale(1.3)'; setTimeout(()=>scoreHomeEl.style.transform='',300); }
      };

      const finish = () => {
        clearInterval(self._interval); self._interval=null;
        updateStats();
        document.querySelectorAll('.speed-btn,#btn-instant').forEach(b=>{b.disabled=true;b.style.opacity='0.4';});
        document.getElementById('btn-post-match').style.display='block';
        if (self._result) {
          scoreHomeEl.textContent = self._result.homeGoals;
          scoreAwayEl.textContent = self._result.awayGoals;
          minEl.textContent = "90' - FIN";
        }
      };

      const tick = () => {
        if (self._evIdx >= self._events.length) { finish(); return; }
        const ev = self._events[self._evIdx++];
        addEvent(ev);
        if (ev.type==='fulltime') { finish(); return; }
      };

      let currentSpeed = 500;
      const startAt = (ms) => {
        clearInterval(self._interval);
        currentSpeed = ms;
        self._interval = setInterval(tick, ms);
        document.querySelectorAll('.speed-btn').forEach(b => {
          b.className=`btn ${parseInt(b.dataset.ms)===ms?'btn-gold':'btn-secondary'} speed-btn`;
          b.style.minWidth='56px';
        });
      };

      document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.addEventListener('click', () => startAt(parseInt(btn.dataset.ms)));
      });

      document.getElementById('btn-instant').addEventListener('click', () => {
        clearInterval(self._interval); self._interval=null;
        while(self._evIdx<self._events.length) addEvent(self._events[self._evIdx++]);
        finish();
      });

      // POST MATCH — fixed to always work
      document.getElementById('btn-post-match').addEventListener('click', () => {
        const r = self._result;
        const userGoals = r ? r.homeGoals : 0;
        const oppGoals = r ? r.awayGoals : 0;

        // Update morale
        if (window.Engine && window.Engine.morale) {
          App.state.morale = window.Engine.morale.updateMorale(App.state.morale, {homeGoals:userGoals, awayGoals:oppGoals}, true);
        } else {
          const diff = userGoals - oppGoals;
          App.state.morale = clamp(App.state.morale + (diff>0?8:diff===0?-2:-10), 0, 100);
        }

        // Update fitness
        if (window.Engine && window.Engine.fitness) {
          App.state.playerFitness = window.Engine.fitness.updateAfterMatch(App.state.playerFitness, r||{}, App.state.philosophy);
        }

        // Record in history
        App.state.matchHistory.push({ userGoals, oppGoals, opponent: self._awayTeam ? self._awayTeam.name : 'Rival' });

        // Update league table
        const md = App.state.currentMatchday || 0;
        if (App.state.season && App.state.season.fixtures && App.state.season.fixtures[md]) {
          const fix = App.state.season.fixtures[md].find(m => m.home===App.state.userClubId||m.away===App.state.userClubId);
          if (fix) {
            const isHome = fix.home===App.state.userClubId;
            fix.result = { homeGoals: isHome?userGoals:oppGoals, awayGoals: isHome?oppGoals:userGoals };
            // Simulate other matches
            const results = [];
            const toSim = App.state.season.fixtures[md].filter(m => m!==fix && !m.result);
            toSim.forEach(m => {
              let simRes = { homeGoals:Math.floor(Math.random()*3), awayGoals:Math.floor(Math.random()*3) };
              try {
                if (window.Engine && window.Engine.ai && window.Engine.simulation) {
                  const h=window.Engine.ai.generateAITeam(m.home);
                  const a=window.Engine.ai.generateAITeam(m.away);
                  simRes = window.Engine.simulation.simulateMatchFast(h,a);
                }
              } catch(e) {}
              m.result = simRes;
              results.push({ homeId:m.home, awayId:m.away, ...simRes });
            });
            results.push({ homeId:fix.home, awayId:fix.away, homeGoals:fix.result.homeGoals, awayGoals:fix.result.awayGoals });
            try {
              if (window.Engine && window.Engine.league) window.Engine.league.updateTable(App.state.season, results);
            } catch(e) { console.error('Table update error:', e); }
          }
        }

        // Recover fitness and advance matchday
        if (window.Engine && window.Engine.fitness) App.state.playerFitness = window.Engine.fitness.recoverBetweenMatches(App.state.playerFitness);
        const totalFixtures = App.state.season && App.state.season.fixtures ? App.state.season.fixtures.length : 38;
        App.state.currentMatchday = Math.min(md+1, totalFixtures);

        // Result message
        const w=userGoals>oppGoals, d=userGoals===oppGoals;
        const msg = w?`¡VICTORIA! ${userGoals}-${oppGoals} 🏆`:d?`Empate ${userGoals}-${oppGoals}`:`Derrota ${userGoals}-${oppGoals}`;
        showToast(msg, w?'success':d?'info':'error');

        App.state.saveGame && App.saveGame ? App.saveGame() : App.state;
        setTimeout(() => App.navigate('career'), 300);
      });

      updateStats();
      startAt(500);
    },

    _buildUserTeam() {
      const phils = window.Engine&&window.Engine.tactics?window.Engine.tactics.getAllPhilosophies():[];
      const philObj = phils.find(p=>p.id===App.state.philosophy)||{id:'equilibrado',modifiers:{attack:0,defense:0,possession:0,pressure:0,fatigue:0,mentalBonus:0}};
      const formObj = window.Engine&&window.Engine.tactics?window.Engine.tactics.getFormation(App.state.formation):null;
      return {
        clubId:App.state.userClubId, name:App.state.userClub.name,
        shortName:App.state.userClub.name.substring(0,3).toUpperCase(),
        colors:App.state.userClub.colors,
        formation:formObj||{id:App.state.formation,positions:[],modifiers:{}},
        philosophy:philObj,
        playerIds:App.state.squad.starters.filter(Boolean),
        subIds:App.state.squad.subs.filter(Boolean),
        morale:App.state.morale||70, chemistry:App.state.chemistry||50,
        playerFitness:App.state.playerFitness||{}, isUser:true
      };
    },

    _buildAITeam() {
      const md = App.state.currentMatchday||0;
      const season = App.state.season;
      let oppId = null;
      if (season&&season.fixtures&&season.fixtures[md]) {
        const fix=season.fixtures[md].find(m=>m.home===App.state.userClubId||m.away===App.state.userClubId);
        if (fix) oppId=fix.home===App.state.userClubId?fix.away:fix.home;
      }
      if (oppId && window.Engine && window.Engine.ai) {
        try { return window.Engine.ai.generateAITeam(oppId); } catch(e) {}
      }
      // Fallback
      const clubs=window.GD&&window.GD.clubs?window.GD.clubs.filter(c=>c.isArgentine&&c.id!==App.state.userClubId):[];
      const opp=clubs[Math.floor(Math.random()*clubs.length)]||{id:1,name:'Boca Juniors',shortName:'BOC',colors:{primary:'#003DA5',secondary:'#FFD700'}};
      const players=window.GD&&window.GD.players?window.GD.players.filter(p=>p.club===opp.id).slice(0,11).map(p=>p.id):[];
      return {clubId:opp.id,name:opp.name,shortName:opp.shortName,colors:opp.colors,formation:{id:'4-4-2',positions:[],modifiers:{}},philosophy:{id:'equilibrado',modifiers:{attack:0,defense:0,possession:0,pressure:0,fatigue:0}},playerIds:players,subIds:[],morale:65,chemistry:55,playerFitness:{},isUser:false};
    },

    destroy() {
      if (this._interval) { clearInterval(this._interval); this._interval=null; }
    }
  };

  // ---- MUSEUM ----
  window.Screens.museum = {
    render(container) {
      const competitions = window.GD&&window.GD.competitions?window.GD.competitions:[];
      const lib = competitions.find(c=>c.id==='libertadores');
      const liga = competitions.find(c=>c.id==='liga');
      const legends = window.GD&&window.GD.players?window.GD.players.filter(p=>p.rating>=88).sort((a,b)=>b.rating-a.rating).slice(0,20):[];
      container.innerHTML = `
        <div style="display:flex;flex-direction:column;min-height:100vh;padding:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 22px;background:rgba(5,8,15,0.96);border-bottom:2px solid rgba(244,196,48,0.18);">
            <h2 style="font-family:Outfit,sans-serif;font-size:20px;font-weight:800;color:#f4c430;margin:0;">🏛️ MUSEO HISTÓRICO</h2>
            <button id="mus-back" class="btn btn-secondary btn-sm">← Volver</button>
          </div>
          <div style="padding:20px;overflow-y:auto;flex:1;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;">
              <div class="panel-glass" style="padding:20px;">
                <h3 style="font-family:Outfit,sans-serif;color:#f4c430;margin-bottom:14px;font-size:15px;">⭐ Leyendas Históricas</h3>
                ${legends.map(p => {
                  const club=getClub(p.club);
                  return `<div class="legend-row" data-id="${p.id}" style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.04);cursor:pointer;transition:background 0.2s;border-radius:4px;">
                    <span style="font-family:Outfit,sans-serif;font-weight:900;font-size:18px;color:#f4c430;min-width:36px;">${p.rating}</span>
                    <div style="width:32px;height:32px;border-radius:50%;background:${club?club.colors.primary:'#333'};border:2px solid ${club?club.colors.secondary:'#fff'};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:${club?club.colors.secondary:'#fff'};flex-shrink:0;">${(p.shortName||p.name).substring(0,2)}</div>
                    <div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</div><div style="font-size:10px;color:#94a3b8;">${p.pos} · ${club?club.name:''}</div></div>
                  </div>`;
                }).join('')}
              </div>
              <div class="panel-glass" style="padding:20px;overflow-y:auto;max-height:500px;">
                <h3 style="font-family:Outfit,sans-serif;color:#f4c430;margin-bottom:14px;font-size:15px;">🏆 Campeones de América</h3>
                ${lib&&lib.editions?lib.editions.slice().reverse().map(e=>{const ch=getClub(e.champion);return `<div style="display:flex;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.04);"><span style="font-family:Outfit,sans-serif;font-weight:700;color:#f4c430;min-width:38px;font-size:12px;">${e.year}</span>${ch?formatBadge(ch,22):''}<span style="font-size:12px;">${ch?ch.name:e.champion}</span></div>`;}).join(''):'<p style="color:#475569">Sin datos</p>'}
              </div>
            </div>
            <div class="panel-glass" style="padding:20px;">
              <h3 style="font-family:Outfit,sans-serif;color:#f4c430;margin-bottom:14px;font-size:15px;">🇦🇷 Campeones Liga Argentina</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;">
                ${liga&&liga.editions?liga.editions.slice().reverse().slice(0,32).map(e=>{const ch=getClub(e.champion);return `<div style="padding:8px 12px;border-radius:7px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);display:flex;align-items:center;gap:8px;"><span style="font-family:Outfit,sans-serif;font-weight:700;color:#f4c430;font-size:12px;min-width:36px;">${e.year}</span><span style="font-size:12px;">${ch?ch.name:e.champion}</span></div>`;}).join(''):''}
              </div>
            </div>
          </div>
          <div id="player-modal-overlay" class="modal-overlay hidden">
            <div class="modal" style="max-width:360px;"></div>
          </div>
        </div>`;
    },
    init() {
      document.getElementById('mus-back').addEventListener('click', () => App.state.setupComplete?App.navigate('career'):App.navigate('home'));
      document.querySelectorAll('.legend-row').forEach(row => {
        row.addEventListener('mouseenter', () => row.style.background='rgba(255,255,255,0.03)');
        row.addEventListener('mouseleave', () => row.style.background='');
        row.addEventListener('click', () => {
          const p=getPlayer(parseInt(row.dataset.id)); if(!p) return;
          const overlay=document.getElementById('player-modal-overlay');
          overlay.querySelector('.modal').innerHTML=`<button id="close-pm" style="position:absolute;top:12px;right:12px;background:none;border:none;color:#94a3b8;font-size:20px;cursor:pointer;z-index:1;">✕</button>${renderPlayerCard(p,'normal',App.state.philosophy)}`;
          overlay.classList.remove('hidden');
          document.getElementById('close-pm').addEventListener('click',()=>overlay.classList.add('hidden'));
          overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.add('hidden');});
        });
      });
    },
    destroy() {}
  };

  // Init when DOM ready
  window.addEventListener('DOMContentLoaded', () => { /* handled by index.html */ });

})();
