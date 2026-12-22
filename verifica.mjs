// Verifica del pacchetto plugin TripMaster (Codex + Claude Code). Nessuna dipendenza.
// Uso: node plugins/verifica.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = dirname(fileURLToPath(import.meta.url)); // .../plugins
const SCHEMA_API = join(RADICE, '..', 'mcp', 'tests', 'api-v1.json');
const COMPOSE_MCP = join(RADICE, '..', 'deploy', 'mcp', 'docker-compose.yml');
const REGISTRY_MCP = join(RADICE, '..', 'mcp', 'registry', 'server.json');
const SERVER_MCP = join(RADICE, '..', 'mcp', 'server', 'Program.cs');
const README_MCP = join(RADICE, '..', 'mcp', 'README.md');
const P = 'plugins/tripmaster/';
const URL_MCP = 'https://www.tripmaster.cloud/mcp';
const SCRITTURE = ['ordini_crea', 'ordini_anteprima_stato', 'ordini_cambia_stato', 'pagamenti_registra', 'posta_anteprima_invio', 'posta_invia',
  'portale_crea_categoria', 'portale_modifica_categoria'];
const MAX_LOGO = 200 * 1024;

/** Elenca ricorsivamente i file di una cartella come { percorso relativo con "/": Buffer }. */
function leggiCartella(dir) {
  const out = {};
  const giro = (d) => {
    for (const nome of readdirSync(d)) {
      if (nome === 'node_modules' || nome === '.git') continue;
      const p = join(d, nome);
      if (statSync(p).isDirectory()) giro(p);
      else out[relative(dir, p).split(sep).join('/')] = readFileSync(p);
    }
  };
  giro(dir);
  return out;
}

/** Nomi degli strumenti (operationId) dello schema dell'API. */
function nomiStrumenti(schema) {
  const nomi = new Set();
  for (const metodi of Object.values(schema.paths ?? {}))
    for (const op of Object.values(metodi)) if (op && op.operationId) nomi.add(op.operationId);
  return nomi;
}

/**
 * Le scritture ammesse in produzione (righe Scritture__N del compose del server MCP): ognuna e' uno strumento dello schema,
 * i numeri vanno da 0 in su senza buchi ne' doppioni, e sono quante ne conta mcp/README.md. Sta qui e non nei test di mcp/:
 * girano in un'immagine senza deploy/.
 */
function controllaScritture(compose, strumenti, readme) {
  const righe = compose.split(/\r?\n/).filter((r) => /^\s*Scritture__/.test(r));
  if (!righe.length) return ['compose MCP: nessuna riga Scritture__N'];
  const err = [];
  const numeri = [];
  const nomi = new Set();
  for (const riga of righe) {
    const m = /^\s*Scritture__(\d+):\s*(\w+)\s*$/.exec(riga);
    if (!m) { err.push(`compose MCP: riga non valida "${riga.trim()}"`); continue; }
    const [, n, nome] = m;
    if (!strumenti.has(nome)) err.push(`compose MCP: Scritture__${n}: ${nome} non esiste in api-v1.json`);
    if (nomi.has(nome)) err.push(`compose MCP: Scritture__${n}: ${nome} c'è già`);
    if (numeri.includes(Number(n))) err.push(`compose MCP: Scritture__${n} è ripetuta`);
    nomi.add(nome);
    numeri.push(Number(n));
  }
  for (let n = 0; n < Math.max(...numeri); n++) if (!numeri.includes(n)) err.push(`compose MCP: manca Scritture__${n}`);
  const contate = /In produzione sono (\d+):/.exec(readme)?.[1];
  if (Number(contate) !== nomi.size) err.push(`compose MCP: ${nomi.size} scritture, mcp/README.md dice ${contate}`);
  return err;
}

/** Le regole ([regola, parole]) che nessuna riga del testo dice: una riga le dice se porta tutte le parole. */
function senzaRiga(nome, testo, regole) {
  const righe = testo.split('\n');
  return regole.filter(([, parole]) => !righe.some((r) => parole.every((s) => r.includes(s)))).map(([regola]) => `${nome}: manca la regola: ${regola}`);
}

/**
 * Controlla i file (mappa percorso -> Buffer) e restituisce l'elenco degli errori. fuori = versioni scritte fuori dal
 * pacchetto (percorso -> versione): registry e server MCP escono con la stessa versione del plugin.
 */
function controlla(file, strumenti, fuori) {
  const err = [];
  const testo = (p) => (file[p] ? file[p].toString('utf8') : undefined);
  const json = (p) => {
    const t = testo(p);
    if (t === undefined) { err.push(`manca ${p}`); return undefined; }
    try { return JSON.parse(t); } catch (e) { err.push(`${p}: JSON non valido (${e.message})`); return undefined; }
  };

  const mktCodex = json('.agents/plugins/marketplace.json');
  const mktClaude = json('.claude-plugin/marketplace.json');
  const codex = json(P + '.codex-plugin/plugin.json');
  const mcpCodex = json(P + '.codex-plugin/mcp.json');
  const claude = json(P + '.claude-plugin/plugin.json');

  // Nomi, versione e URL coerenti fra le due app.
  if (codex && codex.name !== 'tripmaster') err.push('codex plugin.json: name deve essere tripmaster');
  if (claude && claude.name !== 'tripmaster') err.push('claude plugin.json: name deve essere tripmaster');
  if (codex && !codex.version) err.push('codex plugin.json: manca version');
  if (codex && claude && codex.version !== claude.version) err.push('versione diversa fra Codex e Claude');
  if (claude)
    for (const [p, v] of Object.entries(fuori)) if (v !== claude.version) err.push(`${p}: versione ${v}, il plugin ha ${claude.version}`);
  const srvCodex = mcpCodex?.mcpServers?.tripmaster;
  const srvClaude = claude?.mcpServers?.tripmaster;
  if (mcpCodex && !srvCodex) err.push('codex mcp.json: manca mcpServers.tripmaster');
  if (claude && !srvClaude) err.push('claude plugin.json: manca mcpServers.tripmaster');
  if (srvCodex && srvCodex.url !== URL_MCP) err.push(`codex mcp.json: url deve essere ${URL_MCP}`);
  if (srvClaude && srvClaude.url !== URL_MCP) err.push(`claude plugin.json: url deve essere ${URL_MCP}`);
  if (srvCodex && srvClaude && srvCodex.url !== srvClaude.url) err.push('URL diverso fra Codex e Claude');

  // Codex: valori esatti.
  if (srvCodex) {
    if (srvCodex.type !== 'http') err.push('codex mcp.json: type deve essere http');
    if (srvCodex.bearer_token_env_var !== 'TRIPMASTER_API_KEY') err.push('codex mcp.json: bearer_token_env_var deve essere TRIPMASTER_API_KEY');
    if (srvCodex.default_tools_approval_mode !== 'writes') err.push('codex mcp.json: default_tools_approval_mode deve essere writes');
  }
  if (codex) {
    if (codex.skills !== './skills/') err.push('codex plugin.json: skills deve essere ./skills/');
    if (codex.mcpServers !== './.codex-plugin/mcp.json') err.push('codex plugin.json: mcpServers deve essere ./.codex-plugin/mcp.json');
    const i = codex.interface;
    if (!i) err.push('codex plugin.json: manca interface');
    else {
      for (const k of ['displayName', 'shortDescription', 'longDescription', 'logo'])
        if (typeof i[k] !== 'string' || !i[k]) err.push(`codex plugin.json: interface.${k} mancante`);
      if (i.logo && !file[P + i.logo.replace(/^\.\//, '')]) err.push(`codex plugin.json: logo ${i.logo} non esiste`);
    }
  }
  // Claude: chiave chiesta all'installazione, passata come Bearer.
  if (claude) {
    const k = claude.userConfig?.api_key;
    if (!k) err.push('claude plugin.json: manca userConfig.api_key');
    else {
      if (k.type !== 'string') err.push('userConfig.api_key: type deve essere string');
      if (k.sensitive !== true) err.push('userConfig.api_key: sensitive deve essere true');
      if (k.required !== true) err.push('userConfig.api_key: required deve essere true');
    }
    if (srvClaude) {
      if (srvClaude.type !== 'http') err.push('claude plugin.json: type deve essere http');
      if (srvClaude.headers?.Authorization !== 'Bearer ${user_config.api_key}') err.push('claude plugin.json: header Authorization deve essere Bearer ${user_config.api_key}');
      // Solo Authorization: Claude sul sito rifiuta gli header personalizzati non approvati da Anthropic. Claude Code il
      // server lo riconosce dallo User-Agent (Accesso.RiceveFile).
      const altri = Object.keys(srvClaude.headers ?? {}).filter((h) => h !== 'Authorization');
      if (altri.length) err.push('claude plugin.json: header in più (' + altri.join(', ') + '), Claude sul sito li rifiuta');
    }
  }

  // Marketplace: puntano al plugin.
  const vocCodex = mktCodex?.plugins?.find?.((p) => p.name === 'tripmaster');
  if (mktCodex && !vocCodex) err.push('marketplace Codex: manca la voce tripmaster');
  if (vocCodex && vocCodex.source?.path !== './plugins/tripmaster') err.push('marketplace Codex: source.path deve essere ./plugins/tripmaster');
  const vocClaude = mktClaude?.plugins?.find?.((p) => p.name === 'tripmaster');
  if (mktClaude && !vocClaude) err.push('marketplace Claude: manca la voce tripmaster');
  if (vocClaude && claude && vocClaude.version !== claude.version) err.push('marketplace Claude: versione diversa da quella del plugin');
  if (vocClaude && vocClaude.source !== './plugins/tripmaster') err.push('marketplace Claude: source deve essere ./plugins/tripmaster');
  if (mktClaude && mktClaude.name !== 'tripmaster') err.push('marketplace Claude: name deve essere tripmaster');
  if (mktCodex && mktCodex.name !== 'tripmaster') err.push('marketplace Codex: name deve essere tripmaster');

  // Nessun .mcp.json alla radice (lo leggerebbero entrambe le app).
  for (const p of Object.keys(file))
    if (p === '.mcp.json' || p === P + '.mcp.json') err.push(`${p}: non deve esistere`);

  // Nessuna chiave in chiaro in tutta la cartella.
  const chiave = /tm_live_[A-Za-z0-9]{8}/;
  for (const [p, b] of Object.entries(file))
    if (chiave.test(b.toString('latin1'))) err.push(`${p}: contiene una chiave tm_live_`);

  // Logo.
  const logo = file[P + 'assets/logo.png'];
  if (!logo) err.push('manca assets/logo.png');
  else {
    if (logo.length > MAX_LOGO) err.push('logo.png supera 200 KB');
    if (logo.subarray(1, 4).toString('latin1') !== 'PNG') err.push("logo.png non e' un PNG");
  }

  // File di testo: UTF-8 senza BOM, LF.
  for (const [p, b] of Object.entries(file)) {
    if (!/\.(md|json)$/.test(p)) continue;
    if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) err.push(`${p}: BOM`);
    if (b.includes(0x0d)) err.push(`${p}: contiene CR (serve LF)`);
  }

  // Skill.
  const skill = testo(P + 'skills/tripmaster/SKILL.md');
  if (skill === undefined) err.push('manca skills/tripmaster/SKILL.md');
  else {
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(skill);
    if (!fm) err.push('SKILL.md: manca il frontmatter');
    else {
      if (!/^name:\s*\S+/m.test(fm[1])) err.push('SKILL.md: manca name nel frontmatter');
      const descr = /^description:\s*(.*)$/m.exec(fm[1]);
      if (!descr || !descr[1].trim()) err.push('SKILL.md: manca description nel frontmatter');
      // Standard Agent Skills: al massimo 1024 caratteri, Codex scarta la skill che lo supera.
      else if ([...descr[1]].length > 1024) err.push(`SKILL.md: description di ${[...descr[1]].length} caratteri, massimo 1024`);
    }
    const citati = new Set();
    for (const m of skill.matchAll(/`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`/g)) citati.add(m[1]);
    for (const n of citati) {
      if (!strumenti.has(n)) err.push(`SKILL.md: strumento ${n} non esiste in api-v1.json`);
    }
    for (const n of ['me_get', 'quotazione_avvia', 'quotazione_stato', ...SCRITTURE])
      if (!citati.has(n)) err.push(`SKILL.md: non cita ${n}`);
    if (!/Idempotency-Key/.test(skill)) err.push('SKILL.md: non cita Idempotency-Key');
    if (!/confermaToken/.test(skill)) err.push('SKILL.md: non cita confermaToken');
    if (!/esito è incerto/i.test(skill)) err.push("SKILL.md: non tratta l'esito incerto");
    err.push(...senzaRiga('SKILL.md', skill, [
      // Un template collegato a un'offerta diventa pubblico, e i dati di esempio non hanno un fornitore: provato con quelli, un
      // template che stampa il suo IBAN sembra pulito.
      ['provare il template di idTemplateStampa con un listino vero', ['`idTemplateStampa`', '`idRecord`', '`listini_lista`', 'dati di esempio']],
      // Delle offerte non c'e' uno storico, e l'email agli Admin porta solo la prima modifica di un'ora.
      ['scrivere in chat i valori di prima', ['`portale_dettaglio_categoria`', '**per intero**', "l'unica copia"]],
      // L'elenco non mostra descrizione, tipi pacchetto ne' template: dopo una modifica incerta sembrerebbe non fatta.
      ["rileggere il dettaglio dopo una modifica dall'esito incerto", ['esito è incerto', '`tutte: true`', '`portale_dettaglio_categoria`']],
      ['VERSIONE_CAMBIATA e GIA_PRESENTE possono venire dal proprio tentativo', ['esito incerto', '`VERSIONE_CAMBIATA`', '`GIA_PRESENTE`', 'tuo primo tentativo']],
      ['dove trovare gli id dei template senza il pacchetto Template di stampa', ['`template_stampa_lista`', 'pacchetto Template di stampa', '`listini_stampe`']],
    ]));
  }
  const readme = testo(P + 'README.md');
  if (readme === undefined) err.push('manca README.md');
  else {
    for (const s of ['TRIPMASTER_API_KEY', 'codex plugin marketplace add', 'codex plugin add', 'Chiavi API', 'listino vero'])
      if (!readme.includes(s)) err.push(`README.md: manca "${s}"`);
    err.push(...senzaRiga('README.md', readme, [
      // I template delle offerte si scelgono uno per uno: disattivare il vecchio toglierebbe il PDF a un'altra offerta.
      ["non disattivare gli altri template delle offerte, dove dice di disattivare il vecchio", ['disattivando il vecchio dello stesso tipo, tranne']],
      ["l'email agli Admin porta solo la prima modifica dell'ora", ["una all'ora per offerta", 'solo la prima']],
      ['per scegliere i template serve il pacchetto Template di stampa', ['pacchetto Portale', '`portale:write`', 'pacchetto Template di stampa']],
    ]));
  }
  return err;
}

const strumenti = nomiStrumenti(JSON.parse(readFileSync(SCHEMA_API, 'utf8')));
const file = leggiCartella(RADICE);
delete file['verifica.mjs'];
const versioniFuori = {
  'mcp/registry/server.json': JSON.parse(readFileSync(REGISTRY_MCP, 'utf8')).version,
  'mcp/server/Program.cs': /\bVersion = "([^"]+)"/.exec(readFileSync(SERVER_MCP, 'utf8'))?.[1],
};
const errori = [...controlla(file, strumenti, versioniFuori),
  ...controllaScritture(readFileSync(COMPOSE_MCP, 'utf8'), strumenti, readFileSync(README_MCP, 'utf8'))];
if (errori.length) {
  for (const e of errori) console.error('ERRORE: ' + e);
  process.exit(1);
}
console.log('plugin valido');
