(function() {
    const Engine = {
        tactics: {},
        chemistry: {},
        squad: {},
        simulation: {},
        matchEvents: {},
        fitness: {},
        morale: {},
        league: {},
        cup: {},
        ai: {}
    };

    // ==========================================
    // 1. TACTICS
    // ==========================================
    Engine.tactics = (function() {
        const philosophies = {
            'gegenpress': {id:'gegenpress', name:'Gegenpress', icon:'🔥', desc:'Presión alta tras pérdida, recuperación rápida, mucho desgaste', modifiers:{attack:15, defense:-5, possession:5, pressure:30, fatigue:35, mentalBonus:5}},
            'tikitaka': {id:'tikitaka', name:'Tiki-Taka', icon:'⚽', desc:'Posesión, pases cortos, paciencia, precisión', modifiers:{attack:5, defense:0, possession:25, pressure:10, fatigue:10, mentalBonus:10}},
            'contraataque': {id:'contraataque', name:'Contraataque', icon:'🚀', desc:'Esperar atrás y salidas rápidas con velocidad', modifiers:{attack:10, defense:10, possession:-15, pressure:-10, fatigue:5, mentalBonus:0}},
            'catenaccio': {id:'catenaccio', name:'Catenaccio', icon:'🛡️', desc:'Defensa ultra sólida, difícil de vulnerar', modifiers:{attack:-15, defense:25, possession:-5, pressure:-5, fatigue:5, mentalBonus:5}},
            'equilibrado': {id:'equilibrado', name:'Equilibrado', icon:'⚔️', desc:'Sin ventajas ni desventajas marcadas', modifiers:{attack:0, defense:0, possession:0, pressure:0, fatigue:0, mentalBonus:0}},
            'bandas': {id:'bandas', name:'Juego por Bandas', icon:'🎯', desc:'Centros constantes y desbordes laterales', modifiers:{attack:10, defense:-5, possession:-5, pressure:5, fatigue:15, mentalBonus:0}},
            'enganche': {id:'enganche', name:'Enganche Clásico', icon:'🎩', desc:'Todo gira alrededor del 10, juego creativo', modifiers:{attack:10, defense:-10, possession:15, pressure:-5, fatigue:5, mentalBonus:15}},
            'vertical': {id:'vertical', name:'Vertical', icon:'⚡', desc:'Ataques directos y rápidos al arco', modifiers:{attack:20, defense:-10, possession:-10, pressure:15, fatigue:20, mentalBonus:-5}},
            'pelotaParada': {id:'pelotaParada', name:'Pelota Parada', icon:'🧱', desc:'Especialista en córners y tiros libres', modifiers:{attack:5, defense:15, possession:-5, pressure:0, fatigue:5, mentalBonus:5}},
            'personalizado': {id:'personalizado', name:'Personalizado', icon:'🌟', desc:'Vos decidís todos los parámetros', modifiers:{attack:0, defense:0, possession:0, pressure:0, fatigue:0, mentalBonus:0}}
        };

        const formations = {
            '4-3-3': {
                id: '4-3-3',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Lat. Izquierdo', x:15, y:75},
                    {slot:2, role:'CB', label:'Def. Central', x:37, y:78},
                    {slot:3, role:'CB', label:'Def. Central', x:63, y:78},
                    {slot:4, role:'RB', label:'Lat. Derecho', x:85, y:75},
                    {slot:5, role:'CM', label:'Medio Izquierdo', x:30, y:55},
                    {slot:6, role:'CM', label:'Medio Centro', x:50, y:48},
                    {slot:7, role:'CM', label:'Medio Derecho', x:70, y:55},
                    {slot:8, role:'LW', label:'Ext. Izquierdo', x:18, y:25},
                    {slot:9, role:'ST', label:'Centrodelantero', x:50, y:15},
                    {slot:10, role:'RW', label:'Ext. Derecho', x:82, y:25}
                ],
                modifiers: {attack:10, defense:0, width:15, pressure:5, possession:5}
            },
            '4-4-2': {
                id: '4-4-2',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Lat. Izquierdo', x:15, y:75},
                    {slot:2, role:'CB', label:'Def. Central', x:37, y:78},
                    {slot:3, role:'CB', label:'Def. Central', x:63, y:78},
                    {slot:4, role:'RB', label:'Lat. Derecho', x:85, y:75},
                    {slot:5, role:'LM', label:'Vol. Izquierdo', x:15, y:50},
                    {slot:6, role:'CM', label:'Medio Centro', x:35, y:50},
                    {slot:7, role:'CM', label:'Medio Centro', x:65, y:50},
                    {slot:8, role:'RM', label:'Vol. Derecho', x:85, y:50},
                    {slot:9, role:'ST', label:'Delantero', x:35, y:15},
                    {slot:10, role:'ST', label:'Delantero', x:65, y:15}
                ],
                modifiers: {attack:5, defense:5, width:10, pressure:0, possession:0}
            },
            '4-2-3-1': {
                id: '4-2-3-1',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Lat. Izquierdo', x:15, y:75},
                    {slot:2, role:'CB', label:'Def. Central', x:37, y:78},
                    {slot:3, role:'CB', label:'Def. Central', x:63, y:78},
                    {slot:4, role:'RB', label:'Lat. Derecho', x:85, y:75},
                    {slot:5, role:'CDM', label:'Vol. Contención', x:35, y:62},
                    {slot:6, role:'CDM', label:'Vol. Contención', x:65, y:62},
                    {slot:7, role:'LM', label:'Vol. Ofensivo Izq', x:20, y:35},
                    {slot:8, role:'CAM', label:'Enganche', x:50, y:35},
                    {slot:9, role:'RM', label:'Vol. Ofensivo Der', x:80, y:35},
                    {slot:10, role:'ST', label:'Centrodelantero', x:50, y:15}
                ],
                modifiers: {attack:5, defense:10, width:5, pressure:5, possession:10}
            },
            '4-3-1-2': {
                id: '4-3-1-2',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Lat. Izquierdo', x:15, y:75},
                    {slot:2, role:'CB', label:'Def. Central', x:37, y:78},
                    {slot:3, role:'CB', label:'Def. Central', x:63, y:78},
                    {slot:4, role:'RB', label:'Lat. Derecho', x:85, y:75},
                    {slot:5, role:'CM', label:'Interior Izq', x:30, y:55},
                    {slot:6, role:'CM', label:'Medio Centro', x:50, y:60},
                    {slot:7, role:'CM', label:'Interior Der', x:70, y:55},
                    {slot:8, role:'CAM', label:'Enganche', x:50, y:35},
                    {slot:9, role:'ST', label:'Delantero', x:35, y:15},
                    {slot:10, role:'ST', label:'Delantero', x:65, y:15}
                ],
                modifiers: {attack:10, defense:5, width:-10, pressure:5, possession:10}
            },
            '3-5-2': {
                id: '3-5-2',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'CB', label:'Def. Central', x:25, y:78},
                    {slot:2, role:'CB', label:'Líbero', x:50, y:82},
                    {slot:3, role:'CB', label:'Def. Central', x:75, y:78},
                    {slot:4, role:'CDM', label:'Vol. Central', x:50, y:65},
                    {slot:5, role:'LM', label:'Carrilero Izq', x:15, y:50},
                    {slot:6, role:'CM', label:'Interior Izq', x:35, y:50},
                    {slot:7, role:'CM', label:'Interior Der', x:65, y:50},
                    {slot:8, role:'RM', label:'Carrilero Der', x:85, y:50},
                    {slot:9, role:'ST', label:'Delantero', x:35, y:15},
                    {slot:10, role:'ST', label:'Delantero', x:65, y:15}
                ],
                modifiers: {attack:10, defense:-5, width:10, pressure:5, possession:5}
            },
            '3-4-3': {
                id: '3-4-3',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'CB', label:'Def. Central', x:25, y:78},
                    {slot:2, role:'CB', label:'Líbero', x:50, y:82},
                    {slot:3, role:'CB', label:'Def. Central', x:75, y:78},
                    {slot:4, role:'LM', label:'Vol. Izquierdo', x:15, y:50},
                    {slot:5, role:'CM', label:'Medio Centro', x:35, y:50},
                    {slot:6, role:'CM', label:'Medio Centro', x:65, y:50},
                    {slot:7, role:'RM', label:'Vol. Derecho', x:85, y:50},
                    {slot:8, role:'LW', label:'Ext. Izquierdo', x:20, y:20},
                    {slot:9, role:'ST', label:'Centrodelantero', x:50, y:15},
                    {slot:10, role:'RW', label:'Ext. Derecho', x:80, y:20}
                ],
                modifiers: {attack:15, defense:-10, width:15, pressure:10, possession:0}
            },
            '5-3-2': {
                id: '5-3-2',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Carrilero Izq', x:15, y:70},
                    {slot:2, role:'CB', label:'Def. Central', x:30, y:80},
                    {slot:3, role:'CB', label:'Líbero', x:50, y:85},
                    {slot:4, role:'CB', label:'Def. Central', x:70, y:80},
                    {slot:5, role:'RB', label:'Carrilero Der', x:85, y:70},
                    {slot:6, role:'CM', label:'Interior Izq', x:30, y:50},
                    {slot:7, role:'CM', label:'Medio Centro', x:50, y:55},
                    {slot:8, role:'CM', label:'Interior Der', x:70, y:50},
                    {slot:9, role:'ST', label:'Delantero', x:35, y:15},
                    {slot:10, role:'ST', label:'Delantero', x:65, y:15}
                ],
                modifiers: {attack:-5, defense:15, width:5, pressure:-5, possession:5}
            },
            '5-4-1': {
                id: '5-4-1',
                positions: [
                    {slot:0, role:'GK', label:'Arquero', x:50, y:92},
                    {slot:1, role:'LB', label:'Lat. Izquierdo', x:15, y:75},
                    {slot:2, role:'CB', label:'Def. Central', x:30, y:80},
                    {slot:3, role:'CB', label:'Líbero', x:50, y:85},
                    {slot:4, role:'CB', label:'Def. Central', x:70, y:80},
                    {slot:5, role:'RB', label:'Lat. Derecho', x:85, y:75},
                    {slot:6, role:'LM', label:'Vol. Izquierdo', x:20, y:50},
                    {slot:7, role:'CM', label:'Medio Centro', x:40, y:55},
                    {slot:8, role:'CM', label:'Medio Centro', x:60, y:55},
                    {slot:9, role:'RM', label:'Vol. Derecho', x:80, y:50},
                    {slot:10, role:'ST', label:'Centrodelantero', x:50, y:15}
                ],
                modifiers: {attack:-10, defense:20, width:10, pressure:-10, possession:5}
            }
        };

        const styleKeys = {
            'gegenpress': 'geg',
            'tikitaka': 'tik',
            'contraataque': 'con',
            'catenaccio': 'cat',
            'equilibrado': 'equ',
            'bandas': 'ban',
            'enganche': 'eng',
            'vertical': 'ver',
            'pelotaParada': 'pel'
        };

        return {
            getPhilosophy: (id) => philosophies[id],
            getFormation: (id) => formations[id],
            getAllPhilosophies: () => Object.values(philosophies),
            getAllFormations: () => Object.values(formations),
            getCompatibility: (player, philosophyId) => {
                if (philosophyId === 'personalizado') return 50;
                const key = styleKeys[philosophyId];
                return player.style && player.style[key] !== undefined ? player.style[key] : 50;
            }
        };
    })();

    // ==========================================
    // 2. CHEMISTRY
    // ==========================================
    Engine.chemistry = (function() {
        return {
            calculateTeamChemistry: (playerIds) => {
                let validIds = playerIds.filter(id => id != null);
                let totalChem = 40; // base
                let maxPossible = (validIds.length * (validIds.length - 1)) / 2;
                let activeBonds = [];
                let posBonds = 0;
                let negBonds = 0;

                if (window.GD && window.GD.chemistryBonds) {
                    for (let i = 0; i < validIds.length; i++) {
                        for (let j = i + 1; j < validIds.length; j++) {
                            const pA = validIds[i];
                            const pB = validIds[j];
                            const bond = Engine.chemistry.getBondBetween(pA, pB);
                            if (bond) {
                                activeBonds.push(bond);
                                if (bond.val > 0) posBonds += bond.val;
                                else negBonds += bond.val;
                            }
                        }
                    }
                }
                
                if (maxPossible > 0) {
                    totalChem += (posBonds / maxPossible) * 40;
                    totalChem += negBonds; // negBonds is negative
                }
                
                totalChem = Math.max(0, Math.min(100, totalChem));
                return {
                    total: Math.round(totalChem),
                    bonds: activeBonds,
                    avgChemistry: Math.round(totalChem)
                };
            },
            getChemistryEffects: (chemValue) => {
                let norm = (chemValue - 50) / 50; // -1 to 1
                if (chemValue >= 50) {
                    return {
                        passingBonus: norm * 15,
                        shootingBonus: norm * 12,
                        defendingBonus: norm * 10,
                        speedBonus: norm * 8,
                        errorReduction: norm * 20
                    };
                } else {
                    let failNorm = (50 - chemValue) / 50; // 0 to 1
                    return {
                        passingBonus: -failNorm * 10,
                        shootingBonus: -failNorm * 8,
                        defendingBonus: -failNorm * 8,
                        speedBonus: -failNorm * 5,
                        errorReduction: -failNorm * 25
                    };
                }
            },
            getBondBetween: (playerIdA, playerIdB) => {
                if (!window.GD || !window.GD.chemistryBonds) return null;
                const b = window.GD.chemistryBonds.find(b => (b.a === playerIdA && b.b === playerIdB) || (b.a === playerIdB && b.b === playerIdA));
                if (b) {
                    const playerA = window.GD.players.find(p => p.id === b.a);
                    const playerB = window.GD.players.find(p => p.id === b.b);
                    return { ...b, aName: playerA?.name || '?', bName: playerB?.name || '?' };
                }
                return null;
            }
        };
    })();

    // ==========================================
    // 3. SQUAD
    // ==========================================
    Engine.squad = (function() {
        const zoneMap = {
            'GK': 'GK',
            'CB': 'DEF', 'LB': 'DEF', 'RB': 'DEF',
            'CDM': 'MID', 'CM': 'MID', 'CAM': 'MID', 'LM': 'MID', 'RM': 'MID',
            'LW': 'ATT', 'RW': 'ATT', 'ST': 'ATT', 'CF': 'ATT'
        };

        return {
            getPositionsForFormation: (formationId) => {
                const f = Engine.tactics.getFormation(formationId);
                return f ? f.positions : [];
            },
            calculateTeamRating: (playerIds) => {
                let validIds = playerIds.filter(id => id != null);
                if (validIds.length === 0) return 0;
                let sum = 0;
                validIds.forEach(id => {
                    const p = window.GD.players.find(pl => pl.id === id);
                    if (p) sum += p.rating;
                });
                return Math.round(sum / validIds.length);
            },
            validateSquad: (starters, subs, formation) => {
                let errors = [];
                let warnings = [];
                if (starters.includes(null) || starters.includes(undefined) || starters.length !== 11) {
                    errors.push('Debe haber 11 jugadores titulares.');
                }
                const fPos = Engine.squad.getPositionsForFormation(formation);
                for(let i=0; i<11; i++) {
                    if (fPos[i] && fPos[i].role === 'GK') {
                        const gk = window.GD.players.find(p => p.id === starters[i]);
                        if (gk && gk.pos !== 'GK') errors.push('Debe haber un Arquero (GK) en la posición de arco.');
                    }
                }
                const subGKs = subs.filter(id => {
                    if(!id) return false;
                    const p = window.GD.players.find(pl => pl.id === id);
                    return p && p.pos === 'GK';
                });
                if (subGKs.length === 0) warnings.push('No hay arquero suplente.');
                return { valid: errors.length === 0, errors, warnings };
            },
            getPositionFit: (player, slotRole) => {
                if (player.pos === slotRole) return 100;
                if (player.altPos && player.altPos.includes(slotRole)) return 80;
                if (zoneMap[player.pos] === zoneMap[slotRole]) return 50;
                return 20;
            }
        };
    })();

    // ==========================================
    // 4. SIMULATION & 5. MATCH EVENTS
    // ==========================================
    
    Engine.matchEvents = (function() {
        const phrases = [
            '¡La rompió!', '¡Qué jugada!', '¡Mirá lo que hizo!', 
            '¡Estás loco, {player}!', '¡Gigante {player}!', 
            '¡Partidazo en {stadium}!', '¡No lo podés creer!', 
            '¡Se viene el gol!', '¡Qué pared!', '¡Golazo de {player}!'
        ];
        
        return {
            generateNarrative: (event, homeTeam, awayTeam) => {
                let text = '';
                const hName = homeTeam.shortName || homeTeam.name;
                const aName = awayTeam.shortName || awayTeam.name;
                
                const getPlayerName = (id) => {
                    if (!window.GD || !window.GD.players) return 'Un jugador';
                    const p = window.GD.players.find(pl => pl.id === id);
                    return p ? p.shortName || p.name : 'Un jugador';
                };
                
                let p1 = event.playerId ? getPlayerName(event.playerId) : '';
                let p2 = event.assistId ? getPlayerName(event.assistId) : '';
                let tName = event.team === 'home' ? hName : aName;
                
                switch(event.type) {
                    case 'goal':
                        text = p2 ? `¡¡¡GOOOOL!!! ${p1} recibe de ${p2}, define con clase y es gol de ${tName}! ${hName} ${event.homeGoals} - ${event.awayGoals} ${aName}` : `¡¡¡GOOOOL!!! ${p1} marca para ${tName}! ${hName} ${event.homeGoals} - ${event.awayGoals} ${aName}`;
                        if (Math.random() > 0.7) text = `¡¡¡GOOOOL DE CABEZA!!! ${p1} conecta el centro y clava el cabezazo! ¡Qué golazo! ${hName} ${event.homeGoals} - ${event.awayGoals} ${aName}`;
                        break;
                    case 'save':
                        text = `${p1} vuela y saca el remate! ¡Atajadón para salvar a ${tName}!`;
                        break;
                    case 'foul':
                        text = `Falta de ${p1}. Tiro libre para el rival.`;
                        break;
                    case 'yellowCard':
                        text = `Tarjeta amarilla para ${p1}. Infracción cerca del área.`;
                        break;
                    case 'redCard':
                        text = `¡ROJA DIRECTA! ${p1} se va expulsado. Su equipo queda con un jugador menos.`;
                        break;
                    case 'injury':
                        text = `${p1} queda tendido en el campo. El cuerpo médico ingresa al terreno de juego.`;
                        break;
                    case 'substitution':
                        text = `Cambio en ${tName}: sale ${p2}, ingresa ${p1}.`;
                        break;
                    case 'miss':
                        text = `Remate de ${p1}... ¡Se fue arriba! Cerca del gol.`;
                        break;
                    case 'corner':
                        text = `Córner para ${tName}.`;
                        break;
                    case 'halftime':
                        text = `Fin del primer tiempo. ${hName} ${event.homeGoals} - ${event.awayGoals} ${aName}.`;
                        break;
                    case 'fulltime':
                        text = `¡Final del partido! ${hName} ${event.homeGoals} - ${event.awayGoals} ${aName}.`;
                        break;
                    default:
                        text = `Acción en el mediocampo...`;
                }

                if (Math.random() < 0.2 && event.type !== 'halftime' && event.type !== 'fulltime') {
                    let phrase = phrases[Math.floor(Math.random() * phrases.length)];
                    let stadium = 'el estadio';
                    if (window.GD && window.GD.clubs && homeTeam.clubId) {
                        stadium = window.GD.clubs.find(c=>c.id===homeTeam.clubId)?.stadium || stadium;
                    }
                    phrase = phrase.replace('{player}', p1).replace('{stadium}', stadium);
                    text += ' ' + phrase;
                }
                
                return text;
            }
        };
    })();

    Engine.simulation = (function() {
        return {
            simulateMatchFast: (homeTeam, awayTeam) => {
                let hStr = homeTeam.rating || Engine.squad.calculateTeamRating(homeTeam.playerIds);
                let aStr = awayTeam.rating || Engine.squad.calculateTeamRating(awayTeam.playerIds);
                let hGoals = 0; let aGoals = 0;
                
                hStr += 5; // home adv
                
                for(let i=0; i<90; i+=10) {
                    if (Math.random() * 100 < (hStr/10) && Math.random() > 0.5) hGoals++;
                    if (Math.random() * 100 < (aStr/10) && Math.random() > 0.6) aGoals++;
                }
                return { homeGoals: hGoals, awayGoals: aGoals };
            },
            
            simulateMatch: (homeTeam, awayTeam, config) => {
                let res = {
                    homeGoals: 0, awayGoals: 0,
                    events: [],
                    stats: {
                        homePossession: 50, awayPossession: 50,
                        homeShots: 0, awayShots: 0,
                        homeShotsOnTarget: 0, awayShotsOnTarget: 0,
                        homeCorners: 0, awayCorners: 0,
                        homeFouls: 0, awayFouls: 0,
                        homeYellows: 0, awayYellows: 0,
                        homeReds: 0, awayReds: 0
                    },
                    playerRatings: {},
                    manOfTheMatch: null,
                    updatedFitness: {}
                };
                
                // Fetch players
                const getPlayers = (team) => {
                    if (!window.GD || !window.GD.players) return [];
                    return team.playerIds.map(id => window.GD.players.find(p => p.id === id)).filter(p=>p);
                };
                
                let hPlayers = getPlayers(homeTeam);
                let aPlayers = getPlayers(awayTeam);
                
                let hChemInfo = Engine.chemistry.calculateTeamChemistry(homeTeam.playerIds);
                let aChemInfo = Engine.chemistry.calculateTeamChemistry(awayTeam.playerIds);
                let hChemEff = Engine.chemistry.getChemistryEffects(hChemInfo.total);
                let aChemEff = Engine.chemistry.getChemistryEffects(aChemInfo.total);
                
                let hPhil = Engine.tactics.getPhilosophy(homeTeam.philosophy?.id || 'equilibrado');
                let aPhil = Engine.tactics.getPhilosophy(awayTeam.philosophy?.id || 'equilibrado');
                let hForm = Engine.tactics.getFormation(homeTeam.formation?.id || '4-4-2');
                let aForm = Engine.tactics.getFormation(awayTeam.formation?.id || '4-4-2');
                
                const calcStr = (players, form, phil, chemEff, morale) => {
                    let avgAtt = 0, avgDef = 0, avgMid = 0;
                    players.forEach(p => {
                        avgAtt += ((p.sho||50) + (p.dri||50) + (p.pac||50)) / 3;
                        avgDef += ((p.def||50) + (p.phy||50)) / 2;
                        avgMid += ((p.pas||50) + (p.vis||50) + (p.dri||50)) / 3;
                    });
                    if(players.length>0) {
                        avgAtt /= players.length; avgDef /= players.length; avgMid /= players.length;
                    }
                    
                    let morMod = ((morale || 50) - 50) / 500; // -0.1 to +0.1
                    
                    return {
                        attack: (avgAtt + (form?.modifiers?.attack||0) + (phil?.modifiers?.attack||0)) * (1 + chemEff.shootingBonus/100) * (1 + morMod),
                        defense: (avgDef + (form?.modifiers?.defense||0) + (phil?.modifiers?.defense||0)) * (1 + chemEff.defendingBonus/100) * (1 + morMod),
                        midfield: (avgMid + (phil?.modifiers?.possession||0)) * (1 + chemEff.passingBonus/100) * (1 + morMod)
                    };
                };
                
                let hStr = calcStr(hPlayers, hForm, hPhil, hChemEff, homeTeam.morale);
                let aStr = calcStr(aPlayers, aForm, aPhil, aChemEff, awayTeam.morale);
                
                // Home advantage
                hStr.attack *= 1.08;
                hStr.defense *= 1.08;
                
                let totalMid = hStr.midfield + aStr.midfield;
                let hPoss = totalMid > 0 ? (hStr.midfield / totalMid) * 100 : 50;
                res.stats.homePossession = Math.round(hPoss);
                res.stats.awayPossession = 100 - res.stats.homePossession;

                let hFatigue = {}; hPlayers.forEach(p => hFatigue[p.id] = 0);
                let aFatigue = {}; aPlayers.forEach(p => aFatigue[p.id] = 0);
                
                const addEvent = (min, type, team, pId, aId=null) => {
                    let ev = { minute: min, type, team, playerId: pId, assistId: aId, homeGoals: res.homeGoals, awayGoals: res.awayGoals };
                    ev.description = Engine.matchEvents.generateNarrative(ev, homeTeam, awayTeam);
                    res.events.push(ev);
                    if(config && config.userCallbacks && config.userCallbacks.onEvent) config.userCallbacks.onEvent(ev);
                };

                for (let minute = 1; minute <= 90; minute++) {
                    if (config && config.userCallbacks && config.userCallbacks.onMinute) config.userCallbacks.onMinute(minute);
                    
                    // Fatigue update
                    hPlayers.forEach(p => hFatigue[p.id] += 0.8 + ((hPhil?.modifiers?.fatigue||0) / 100));
                    aPlayers.forEach(p => aFatigue[p.id] += 0.8 + ((aPhil?.modifiers?.fatigue||0) / 100));
                    
                    let rnd = Math.random();
                    if (rnd < 0.08) {
                        let isHomeAtk = Math.random() * 100 < hPoss;
                        let atkTeam = isHomeAtk ? homeTeam : awayTeam;
                        let defTeam = isHomeAtk ? awayTeam : homeTeam;
                        let atkStr = isHomeAtk ? hStr.attack : aStr.attack;
                        let defStr = isHomeAtk ? aStr.defense : hStr.defense;
                        
                        let atkQ = atkStr * (0.7 + Math.random() * 0.6);
                        let defQ = defStr * (0.7 + Math.random() * 0.6);
                        
                        if (atkQ > defQ) {
                            if(isHomeAtk) res.stats.homeShots++; else res.stats.awayShots++;
                            
                            let shooters = isHomeAtk ? hPlayers : aPlayers;
                            if (shooters.length > 0) {
                                let shooter = shooters[Math.floor(Math.random()*shooters.length)];
                                let gks = (isHomeAtk ? aPlayers : hPlayers).filter(p => p.pos === 'GK');
                                let gk = gks.length > 0 ? gks[0] : (isHomeAtk ? aPlayers : hPlayers)[0];
                                
                                let shotQ = (shooter.sho||50) * (0.8 + Math.random() * 0.4);
                                let saveQ = gk ? (gk.rating||50) * (0.7 + Math.random() * 0.6) : 0;
                                
                                if (shotQ > saveQ) {
                                    if(isHomeAtk) { res.stats.homeShotsOnTarget++; res.homeGoals++; }
                                    else { res.stats.awayShotsOnTarget++; res.awayGoals++; }
                                    
                                    let assister = shooters.find(p => p.id !== shooter.id);
                                    addEvent(minute, 'goal', isHomeAtk ? 'home' : 'away', shooter.id, assister ? assister.id : null);
                                } else {
                                    if(isHomeAtk) res.stats.homeShotsOnTarget++; else res.stats.awayShotsOnTarget++;
                                    if (Math.random() > 0.5 && gk) addEvent(minute, 'save', isHomeAtk ? 'away' : 'home', gk.id);
                                    else addEvent(minute, 'miss', isHomeAtk ? 'home' : 'away', shooter.id);
                                }
                            }
                        } else if (defQ > atkQ * 1.2) {
                            if (Math.random() < 0.3) {
                                if(isHomeAtk) res.stats.homeCorners++; else res.stats.awayCorners++;
                                addEvent(minute, 'corner', isHomeAtk ? 'home' : 'away', null);
                            }
                        }
                    }
                    
                    if (Math.random() < 0.02) {
                        let isHomeFoul = Math.random() > 0.5;
                        if(isHomeFoul) res.stats.homeFouls++; else res.stats.awayFouls++;
                        let foulers = isHomeFoul ? hPlayers : aPlayers;
                        if (foulers.length > 0) {
                            let fouler = foulers[Math.floor(Math.random()*foulers.length)];
                            addEvent(minute, 'foul', isHomeFoul ? 'home' : 'away', fouler.id);
                            
                            if (Math.random() < 0.3) {
                                if(isHomeFoul) res.stats.homeYellows++; else res.stats.awayYellows++;
                                addEvent(minute, 'yellowCard', isHomeFoul ? 'home' : 'away', fouler.id);
                            } else if (Math.random() < 0.03) {
                                if(isHomeFoul) res.stats.homeReds++; else res.stats.awayReds++;
                                addEvent(minute, 'redCard', isHomeFoul ? 'home' : 'away', fouler.id);
                            }
                        }
                    }
                    
                    if (Math.random() < 0.003) {
                        let injTeam = Math.random() > 0.5 ? hPlayers : aPlayers;
                        if (injTeam.length > 0) {
                            let pIn = injTeam[Math.floor(Math.random()*injTeam.length)];
                            addEvent(minute, 'injury', Math.random()>0.5 ? 'home' : 'away', pIn.id);
                        }
                    }
                    
                    if (minute === 45) addEvent(minute, 'halftime', 'system', null);
                }
                
                addEvent(90, 'fulltime', 'system', null);
                
                hPlayers.forEach(p => res.playerRatings[p.id] = (6 + Math.random()*3).toFixed(1));
                aPlayers.forEach(p => res.playerRatings[p.id] = (6 + Math.random()*3).toFixed(1));
                
                res.manOfTheMatch = hPlayers[0]?.id; // simplified MOTM
                
                hPlayers.forEach(p => res.updatedFitness[p.id] = Math.max(0, 100 - (hFatigue[p.id] || 0)));
                aPlayers.forEach(p => res.updatedFitness[p.id] = Math.max(0, 100 - (aFatigue[p.id] || 0)));

                return res;
            }
        };
    })();

    // ==========================================
    // 6. FITNESS
    // ==========================================
    Engine.fitness = (function() {
        return {
            initPlayerFitness: (playerIds) => {
                let f = {};
                playerIds.forEach(id => {
                    if(id) f[id] = { fitness: 100, injured: false, injuryWeeks: 0, minutesPlayed: 0 };
                });
                return f;
            },
            updateAfterMatch: (playerFitness, matchResult, philosophy) => {
                let uf = { ...playerFitness };
                let phil = Engine.tactics.getPhilosophy(philosophy);
                let fatMod = phil ? phil.modifiers.fatigue / 100 : 0;
                for(const [id, fit] of Object.entries(uf)) {
                    fit.minutesPlayed = 90;
                    fit.fitness = Math.max(0, fit.fitness - (15 * (1 + fatMod)));
                }
                return uf;
            },
            recoverBetweenMatches: (playerFitness) => {
                let uf = { ...playerFitness };
                for(const [id, fit] of Object.entries(uf)) {
                    fit.fitness = Math.min(100, fit.fitness + 15);
                    if (fit.injuryWeeks > 0) fit.injuryWeeks--;
                    if (fit.injuryWeeks === 0) fit.injured = false;
                }
                return uf;
            },
            getConditionLabel: (fitness) => {
                if(fitness>=90) return 'Excelente';
                if(fitness>=70) return 'Bueno';
                if(fitness>=50) return 'Normal';
                if(fitness>=30) return 'Cansado';
                return 'Agotado';
            },
            getConditionColor: (fitness) => {
                if(fitness>=70) return '#22c55e';
                if(fitness>=50) return '#eab308';
                return '#ef4444';
            }
        };
    })();

    // ==========================================
    // 7. MORALE
    // ==========================================
    Engine.morale = (function() {
        return {
            updateMorale: (currentMorale, matchResult, isUserTeam) => {
                let userGoals = isUserTeam ? matchResult.homeGoals : matchResult.awayGoals;
                let oppGoals = isUserTeam ? matchResult.awayGoals : matchResult.homeGoals;
                
                let diff = userGoals - oppGoals;
                let newMorale = currentMorale;
                if (diff > 0) newMorale += 8 + (diff * 2);
                else if (diff === 0) newMorale -= 2;
                else newMorale -= 10 + (Math.abs(diff) * 2);
                
                return Math.max(0, Math.min(100, newMorale));
            },
            getMoraleEffect: (morale) => {
                let norm = (morale - 50) / 50;
                if (morale >= 50) {
                    return { attackMod: norm * 10, defenseMod: norm * 8, mentalMod: norm * 15 };
                } else {
                    return { attackMod: norm * 15, defenseMod: norm * 12, mentalMod: norm * 20 };
                }
            },
            getMoraleLabel: (morale) => {
                if(morale>=90) return 'Imparable';
                if(morale>=70) return 'Alta';
                if(morale>=50) return 'Normal';
                if(morale>=30) return 'Baja';
                return 'En crisis';
            }
        };
    })();

    // ==========================================
    // 8. LEAGUE
    // ==========================================
    Engine.league = (function() {
        return {
            generateSeason: (teams) => {
                let table = teams.map(t => ({
                    clubId: t.clubId || t.id, name: t.name, shortName: t.shortName, colors: t.colors,
                    played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0
                }));
                let fixtures = [];
                // Simple round robin generator
                let teamIds = teams.map(t => t.clubId || t.id);
                if (teamIds.length % 2 !== 0) teamIds.push(null);
                const n = teamIds.length;
                for (let round = 0; round < n - 1; round++) {
                    let matchday = [];
                    for (let i = 0; i < n / 2; i++) {
                        let h = teamIds[i]; let a = teamIds[n - 1 - i];
                        if (h && a) matchday.push({ home: h, away: a, result: null });
                    }
                    fixtures.push(matchday);
                    teamIds.splice(1, 0, teamIds.pop());
                }
                // Second half
                const secondHalf = fixtures.map(md => md.map(m => ({ home: m.away, away: m.home, result: null })));
                fixtures = fixtures.concat(secondHalf);

                return { table, fixtures, matchday: 0, scorers: [] };
            },
            simulateMatchday: (season, matchdayIdx, userTeamId) => {
                let md = season.fixtures[matchdayIdx];
                let results = [];
                let userMatch = null;
                
                md.forEach(m => {
                    if (m.home === userTeamId || m.away === userTeamId) {
                        userMatch = { homeId: m.home, awayId: m.away };
                    } else {
                        let hTeam = Engine.ai.generateAITeam(m.home);
                        let aTeam = Engine.ai.generateAITeam(m.away);
                        let res = Engine.simulation.simulateMatchFast(hTeam, aTeam);
                        m.result = res;
                        results.push({ homeId: m.home, awayId: m.away, ...res });
                    }
                });
                return { results, userMatch };
            },
            updateTable: (season, results) => {
                results.forEach(r => {
                    let hRow = season.table.find(t => t.clubId === r.homeId);
                    let aRow = season.table.find(t => t.clubId === r.awayId);
                    if(hRow && aRow) {
                        hRow.played++; aRow.played++;
                        hRow.gf += r.homeGoals; hRow.ga += r.awayGoals;
                        aRow.gf += r.awayGoals; aRow.ga += r.homeGoals;
                        hRow.gd = hRow.gf - hRow.ga; aRow.gd = aRow.gf - aRow.ga;
                        
                        if(r.homeGoals > r.awayGoals) { hRow.won++; hRow.points+=3; aRow.lost++; }
                        else if(r.homeGoals < r.awayGoals) { aRow.won++; aRow.points+=3; hRow.lost++; }
                        else { hRow.drawn++; aRow.drawn++; hRow.points+=1; aRow.points+=1; }
                    }
                });
                season.table.sort((a, b) => {
                    if(b.points !== a.points) return b.points - a.points;
                    if(b.gd !== a.gd) return b.gd - a.gd;
                    return b.gf - a.gf;
                });
            },
            getTopScorers: (season, limit=10) => {
                return (season.scorers||[]).sort((a,b)=>b.goals-a.goals).slice(0,limit);
            }
        };
    })();

    // ==========================================
    // 9. CUP
    // ==========================================
    Engine.cup = (function() {
        return {
            generateBracket: (teams, format) => {
                let rounds = [{ name: "Octavos", matches: [] }, { name: "Cuartos", matches: [] }, { name: "Semifinal", matches: [] }, { name: "Final", matches: [] }];
                for(let i=0; i<teams.length; i+=2) {
                    if(teams[i] && teams[i+1]) {
                        rounds[0].matches.push({ home: teams[i].clubId||teams[i].id, away: teams[i+1].clubId||teams[i+1].id, homeGoals: null, awayGoals: null, winner: null });
                    }
                }
                return { rounds, currentRound: 0 };
            },
            simulateRound: (bracket, roundIdx, userTeamId) => {
                let round = bracket.rounds[roundIdx];
                let nextOpponent = null;
                round.matches.forEach(m => {
                    if (m.home !== userTeamId && m.away !== userTeamId) {
                        let h = Engine.ai.generateAITeam(m.home);
                        let a = Engine.ai.generateAITeam(m.away);
                        let res = Engine.simulation.simulateMatchFast(h, a);
                        m.homeGoals = res.homeGoals; m.awayGoals = res.awayGoals;
                        if(res.homeGoals === res.awayGoals) {
                            // Penalties pseudo
                            m.winner = Math.random() > 0.5 ? m.home : m.away;
                        } else {
                            m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
                        }
                    } else {
                        // User match must be played manually
                    }
                });
                return bracket;
            },
            advanceWinners: (bracket, roundIdx) => {
                if(roundIdx >= bracket.rounds.length - 1) return;
                let curRound = bracket.rounds[roundIdx];
                let nextRound = bracket.rounds[roundIdx+1];
                for(let i=0; i<curRound.matches.length; i+=2) {
                    if(curRound.matches[i] && curRound.matches[i+1]) {
                        nextRound.matches.push({
                            home: curRound.matches[i].winner,
                            away: curRound.matches[i+1].winner,
                            homeGoals: null, awayGoals: null, winner: null
                        });
                    }
                }
                bracket.currentRound++;
            }
        };
    })();

    // ==========================================
    // 10. AI
    // ==========================================
    Engine.ai = (function() {
        return {
            generateAITeam: (clubId, competition) => {
                let club = null;
                let players = [];
                if (window.GD && window.GD.clubs) {
                    club = window.GD.clubs.find(c => c.id === clubId);
                }
                if (window.GD && window.GD.players) {
                    players = window.GD.players.filter(p => p.club === clubId) || [];
                }
                
                if(!club) club = { id: clubId, name: "AI FC", shortName: "AI", colors: {primary:"#fff", secondary:"#000"} };
                if(players.length < 11) {
                    players = Engine.ai.generateSyntheticPlayers(clubId, 70);
                }
                
                return {
                    clubId: club.id,
                    name: club.name,
                    shortName: club.shortName,
                    colors: club.colors,
                    formation: Engine.tactics.getFormation('4-4-2'),
                    philosophy: Engine.tactics.getPhilosophy('equilibrado'),
                    rating: Engine.squad.calculateTeamRating(players.map(p=>p.id)),
                    playerIds: players.slice(0,11).map(p=>p.id),
                    subIds: players.slice(11,18).map(p=>p.id),
                    chemistry: 60,
                    morale: 50,
                    playerFitness: Engine.fitness.initPlayerFitness(players.map(p=>p.id))
                };
            },
            getLeagueTeams: (userClubId) => {
                if(!window.GD || !window.GD.clubs) return [];
                let argClubs = window.GD.clubs.filter(c => c.isArgentine && c.id !== userClubId);
                let teams = argClubs.map(c => ({ clubId: c.id, name: c.name, shortName: c.shortName, colors: c.colors }));
                // Ensure user is included if necessary, per specs usually you'd pad with user team in caller
                return teams;
            },
            getCupTeams: (competitionType, userClubId) => {
                // Return 16 teams pseudo implementation
                return (window.GD?.clubs || []).slice(0,16);
            },
            generateSyntheticPlayers: (clubId, clubRating) => {
                let pl = [];
                for(let i=0; i<18; i++) {
                    pl.push({
                        id: 'synth_'+clubId+'_'+i,
                        name: 'Player ' + i,
                        shortName: 'P' + i,
                        club: clubId,
                        pos: i===0||i===11 ? 'GK' : (i<5?'CB':(i<9?'CM':'ST')),
                        rating: clubRating + Math.floor(Math.random()*10 - 5),
                        pac: clubRating, sho: clubRating, pas: clubRating, dri: clubRating, def: clubRating, phy: clubRating, vis: clubRating
                    });
                }
                return pl;
            }
        };
    })();

    window.Engine = Engine;
})();
