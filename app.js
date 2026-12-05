// La compra — lista compartida por hogares con Firebase (Auth con Google + Firestore)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, getDoc, setDoc, updateDoc, onSnapshot, writeBatch,
  increment, arrayUnion, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, CORREOS_PERMITIDOS } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Caché local: la lista funciona aunque no haya cobertura en el súper y se sincroniza después
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = v => String(v).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const PAL = ["#1f8a4c", "#e08a00", "#2266cc", "#c2185b", "#7b5bd6", "#0e8f8f", "#8d6e63", "#d84315"];
const TIENDAS = ["Mercadona", "Lidl", "Carrefour", "Dia", "Frutería"];
const BASICOS = ["Leche", "Pan", "Huevos", "Tomates", "Plátanos", "Manzanas", "Patatas", "Cebollas", "Yogures", "Queso", "Jamón", "Pollo", "Arroz", "Pasta", "Aceite de oliva", "Café", "Agua", "Papel higiénico", "Detergente", "Lavavajillas"];

const CATS={
fruta:['Fruta','#d9452f','<path d="M12 7c-2-1.5-6-1-6 4 0 4 2.5 8 4.5 8 .8 0 1-.4 1.5-.4s.7.4 1.5.4c2 0 4.5-4 4.5-8 0-5-4-5.5-6-4z"/><path d="M12 7c0-2 1-3.5 3-4"/>'],
verdura:['Verdura','#2e9b4f','<path d="M16 8c-2-2-5-1-6 1L4 20l11-6c2-1 3-4 1-6z"/><path d="M16 8l3-3M17 9.5l3-1M14.5 7l1-3"/>'],
carne:['Carne','#b5485d','<path d="M15.5 3.5a5 5 0 0 1 0 7c-1.5 1.5-3.5 2-5 1.5L8 14.5a2 2 0 1 1-2.5 2.5 2 2 0 1 1-2.5-2.5 2 2 0 0 1 2.5-.5L8 11.5c-.5-1.5 0-3.5 1.5-5a5 5 0 0 1 6-3z"/>'],
pescado:['Pescado','#2a7fc1','<path d="M3 12c3-4 8-5 12-2l4-3v10l-4-3c-4 3-9 2-12-2z"/><path d="M8 11.2v.1"/>'],
lacteos:['Lácteos y huevos','#4f6fd6','<path d="M8 3h8v3l2 3v12H6V9l2-3z"/><path d="M6 9h12M8 6h8"/>'],
pan:['Pan y bollería','#c0811f','<path d="M5 10a4 4 0 0 1 2-7h10a4 4 0 0 1 2 7v10H5z"/><path d="M9 7l1 2M13 7l1 2"/>'],
despensa:['Despensa','#8a6a52','<path d="M7 3.5h10v3H7z"/><path d="M6 6.5h12V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 12h6"/>'],
bebidas:['Bebidas','#0e8f8f','<path d="M10 2h4v4l2 3v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3z"/><path d="M8 13h8"/>'],
congelados:['Congelados','#3d98cf','<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10"/><path d="M9 3.5 12 6l3-2.5M9 20.5 12 18l3 2.5"/>'],
limpieza:['Limpieza','#7b5bd6','<path d="M8 9h6l1 3v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8z"/><path d="M9 9V5h4l3 2M11 5V3"/><path d="M19 5h1M19 8.5h1"/>'],
higiene:['Higiene','#cc5a94','<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>'],
otros:['Otros','#6f8276','<path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>']};
const KW=[['higiene','papel higienico,gel,champu,pasta de dientes,cepillo de dientes,desodorante,compresa,tampon,panal,toallita,crema,jabon,colonia,maquinilla,cuchilla,algodon,bastoncillo,suero'],
['limpieza','detergente,lavavajillas,friegasuelos,lejia,suavizante,bayeta,estropajo,bolsa de basura,bolsas de basura,limpia,desatascador,papel de cocina,servilleta,papel aluminio,papel de aluminio,film,fregona,amoniaco,quitagrasas,pastilla'],
['congelados','congelad,helado,pizza,croqueta,hielo,guisante,nugget,empanadilla,lasana'],
['pescado','pescado,merluza,salmon,atun,bacalao,gamba,langostino,sardina,dorada,lubina,calamar,mejillon,boqueron,pulpo,sepia,surimi,palito'],
['carne','pollo,pechuga,ternera,cerdo,carne,jamon,chorizo,salchicha,hamburguesa,lomo,pavo,bacon,beicon,embutido,fuet,salchichon,costilla,filete,muslo,albondiga,cordero,morcilla'],
['lacteos','leche,yogur,queso,huevo,mantequilla,nata,kefir,batido,cuajada,flan,natilla,margarina'],
['pan','pan,baguette,barra,tortilla de trigo,tortillas de trigo,bolleria,galleta,magdalena,croissant,tostada,picos,colines,bizcocho,donut'],
['despensa','tomate frito,tomate triturado,arroz,pasta,macarron,espagueti,fideo,aceite,sal,azucar,harina,legumbre,garbanzo,lenteja,alubia,cafe,infusion,cacao,cereal,conserva,ketchup,keptchup,mayonesa,mostaza,humus,hummus,especia,vinagre,miel,mermelada,nocilla,colacao,caldo,sopa,frutos secos,almendra,nuez,pipas,patatas fritas,chocolate,levadura,pimenton,oregano,aceituna,crema de cacahuete,avena,quinoa,cuscus'],
['fruta','platano,manzana,pera,naranja,mandarina,limon,fresa,uva,melon,sandia,kiwi,pina,melocoton,mango,aguacate,cereza,fruta,arandano,frambuesa,ciruela,higo,papaya,granada,lima,nectarina,albaricoque'],
['verdura','tomate,patata,cebolla,ajo,lechuga,zanahoria,pimiento,calabacin,berenjena,pepino,espinaca,brocoli,coliflor,judia,puerro,champinon,seta,verdura,ensalada,calabaza,acelga,apio,gazpacho,salmorejo,canonigo,rucula,boniato,alcachofa,esparrago,col,repollo,remolacha,maiz'],
['bebidas','agua,zumo,refresco,cerveza,vino,coca,fanta,bebida,tonica,cava,sidra,kombucha,isotonica']];
const guess=n=>{const t=' '+String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ');for(const[k,w]of KW)for(const x of w.split(','))if(t.includes(' '+x))return k;return 'otros'};
const ck=p=>CATS[p.k]?p.k:guess(p.n);
const icon=(p,small)=>{const c=CATS[ck(p)];return`<span class="ic${small?' s':''}" style="background:${c[1]}1f;color:${c[1]}" title="${esc(c[0])}"><svg viewBox="0 0 24 24" aria-hidden="true">${c[2]}</svg></span>`};
let grp = localStorage.getItem("compra-grp") || "tienda", justAdded = null;
let user = null, hid = null, H = null, cat = [], list = [], unsubs = [];
let tab = localStorage.getItem("compra-tab") || "add", flt = "", pendingNew = null, undo = null, ed = null;

const col = s => { const i = H.stores.indexOf(s); let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[(i >= 0 ? i : h) % PAL.length]; };
const tag = s => s ? `<span class="tag" style="background:${col(s)}22;color:${col(s)}">${esc(s)}</span>` : "";
const P = id => cat.find(p => p.id === id);
const inList = id => list.some(i => i.p === id);
const permitido = email => CORREOS_PERMITIDOS.map(e => e.toLowerCase()).includes(String(email).toLowerCase());
const ref = (...path) => doc(db, "hogares", hid, ...path);
const fail = e => { console.error(e); toast("No se pudo guardar. Revisa la conexión.", false); };

function show(id) {
  for (const s of ["login", "denied", "loading", "wel", "app"]) $("#" + s).hidden = s !== id;
  $("#bar").hidden = id !== "app" || tab !== "shop";
}

// ---------- Sesión ----------
$("#gIn").addEventListener("click", async () => {
  const p = new GoogleAuthProvider();
  try { await signInWithPopup(auth, p); }
  catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(auth, p);
    $("#lerr").textContent = "No se pudo entrar: " + e.code; $("#lerr").hidden = false;
  }
});
$("#gOut2").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async u => {
  unsubs.forEach(f => f()); unsubs = []; user = u; H = null; hid = null;
  if (!u) return show("login");
  if (!permitido(u.email)) { $("#dmsg").textContent = `${u.email} no está autorizado para usar la lista.`; return show("denied"); }
  show("loading");
  try {
    const us = await getDoc(doc(db, "usuarios", u.uid));
    const h = us.exists() ? us.data().hogar : null;
    h ? abrir(h) : show("wel");
  } catch (e) { console.error(e); show("wel"); }
});

// ---------- Hogares ----------
function abrir(id) {
  unsubs.forEach(f => f()); unsubs = []; hid = id; cat = []; list = [];
  unsubs.push(onSnapshot(doc(db, "hogares", id), s => {
    if (!s.exists()) { show("wel"); return; }
    H = { id, ...s.data() }; show("app"); render();
  }, () => { H = null; show("wel"); }));
  unsubs.push(onSnapshot(collection(db, "hogares", id, "productos"), s => {
    cat = s.docs.map(d => ({ id: d.id, ...d.data() })); render();
  }, e => console.warn(e)));
  unsubs.push(onSnapshot(collection(db, "hogares", id, "lista"), { includeMetadataChanges: true }, s => {
    list = s.docs.map(d => ({ p: d.id, ...d.data() })).sort((a, b) => (a.ts?.seconds ?? 9e12) - (b.ts?.seconds ?? 9e12));
    $("#sync").textContent = s.metadata.hasPendingWrites ? "Guardando… (se sincroniza al recuperar conexión)" : "Sincronizado con tu hogar.";
    render();
  }, e => console.warn(e)));
}

function makeCode(name) {
  const b = norm(name).replace(/[^a-z]/g, "").toUpperCase().slice(0, 6) || "HOGAR";
  return b + "-" + (1000 + Math.floor(Math.random() * 9000));
}

$("#newF").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("#hname").value.trim(); if (!name) return;
  const id = doc(collection(db, "hogares")).id;
  for (let intento = 0; intento < 3; intento++) {
    const code = makeCode(name);
    const b = writeBatch(db);
    b.set(doc(db, "hogares", id), { name, code, members: [user.uid], stores: TIENDAS, creado: serverTimestamp() });
    b.set(doc(db, "codigos", code), { hogar: id });
    b.set(doc(db, "usuarios", user.uid), { hogar: id });
    BASICOS.forEach(n => b.set(doc(collection(db, "hogares", id, "productos")), { n, s: "", c: 0, k: guess(n) }));
    try { await b.commit(); abrir(id); setTimeout(() => showHome(true), 400); return; }
    catch (err) { console.warn("Código ocupado o error, reintento", err); }
  }
  toast("No se pudo crear el hogar.", false);
});

$("#joinF").addEventListener("submit", async e => {
  e.preventDefault();
  const code = $("#code").value.trim().toUpperCase().replace(/\s/g, "");
  $("#jerr").hidden = true;
  try {
    const c = await getDoc(doc(db, "codigos", code));
    if (!c.exists()) { $("#jerr").hidden = false; return; }
    const id = c.data().hogar;
    await updateDoc(doc(db, "hogares", id), { members: arrayUnion(user.uid) });
    await setDoc(doc(db, "usuarios", user.uid), { hogar: id });
    abrir(id);
  } catch (err) { console.error(err); $("#jerr").hidden = false; }
});

// ---------- Acciones sobre la lista ----------
function add(pid) {
  const it = list.find(i => i.p === pid), b = writeBatch(db);
  if (it) b.update(ref("lista", pid), { q: increment(1), d: false });
  else b.set(ref("lista", pid), { q: 1, d: false, t: "", ts: serverTimestamp() });
  b.update(ref("productos", pid), { c: increment(1) });
  b.commit().catch(fail);
  justAdded = pid;
  $("#q").value = ""; pendingNew = null; renderSearch(); $("#q").focus();
}

function createNew(name, store) {
  const n = name.trim(); if (!n) return;
  const pid = doc(collection(db, "hogares", hid, "productos")).id, b = writeBatch(db);
  b.set(ref("productos", pid), { n: n.charAt(0).toUpperCase() + n.slice(1), s: store || "", c: 1, k: guess(n) });
  b.set(ref("lista", pid), { q: 1, d: false, t: "", ts: serverTimestamp() });
  if (store && !H.stores.includes(store)) b.update(doc(db, "hogares", hid), { stores: arrayUnion(store) });
  b.commit().catch(fail);
  justAdded = null;
  $("#q").value = ""; pendingNew = null; renderSearch(); $("#q").focus();
}

function restore(items) {
  const b = writeBatch(db);
  items.forEach(({ p, ...rest }) => b.set(ref("lista", p), rest));
  b.commit().catch(fail);
}

// ---------- Pintado ----------
function renderJust() {
  const el = $("#just"), p = justAdded && !$("#q").value.trim() && P(justAdded);
  if (!p) { el.innerHTML = ""; return; }
  el.innerHTML = `<div class="just"><p class="hint">✓ <b>${esc(p.n)}</b> en la lista. ¿Dónde se compra?</p><div class="pick"><button class="chip" data-js="" aria-pressed="${!p.s}">Da igual</button>${H.stores.map(s => `<button class="chip" data-js="${esc(s)}" aria-pressed="${p.s === s}"><span class="dot" style="background:${col(s)}"></span>${esc(s)}</button>`).join("")}<button class="chip" data-js="__otra">+ Otra tienda</button><button class="chip" data-js="__ok">Listo</button><button class="chip" id="stEdit">✎ Editar tiendas</button></div></div>`;
}
function renderSearch() {
  renderJust();
  const q = norm($("#q").value), r = $("#res"), h = $("#habit");
  if (!q) {
    r.innerHTML = "";
    const hab = cat.filter(p => !inList(p.id) && p.c > 0).sort((a, b) => b.c - a.c).slice(0, 8);
    h.innerHTML = hab.length ? `<p class="hint">Lo que sueles comprar</p><div class="pick">${hab.map(p => `<button class="chip" data-add="${esc(p.id)}">${icon(p, 1)}${esc(p.n)}</button>`).join("")}</div>` : "";
    return;
  }
  h.innerHTML = "";
  const m = cat.filter(p => norm(p.n).includes(q)).sort((a, b) => norm(a.n).indexOf(q) - norm(b.n).indexOf(q) || (b.c || 0) - (a.c || 0)).slice(0, 7);
  const exact = cat.some(p => norm(p.n) === q);
  let html = m.map(p => `<li><button data-add="${esc(p.id)}">${icon(p)}<span class="nm">${esc(p.n)}</span>${tag(p.s)}<span class="in">${inList(p.id) ? "en la lista · +1" : "añadir"}</span></button></li>`).join("");
  if (!exact) {
    const raw = $("#q").value.trim();
    html += pendingNew === raw
      ? `<li><p class="hint">¿Dónde se compra «${esc(raw)}»?</p><div class="pick"><button class="chip" data-mk="">Da igual</button>${H.stores.map(s => `<button class="chip" data-mk="${esc(s)}"><span class="dot" style="background:${col(s)}"></span>${esc(s)}</button>`).join("")}<button class="chip" data-mk="__otra">+ Otra tienda</button><button class="chip" id="stEdit">✎ Editar tiendas</button></div></li>`
      : `<li><button data-new="1"><span class="nm new">+ Añadir «${esc(raw)}» como nuevo</span></button></li>`;
  }
  r.innerHTML = html;
}

function renderMini() {
  $("#mini").innerHTML = list.length
    ? `<p class="ph"><span>En la lista · ${list.length}</span><button data-tab="shop">Ir a comprar →</button></p>` + list.map(i => {
        const p = P(i.p); if (!p) return "";
        return `<div class="mini${i.d ? " done" : ""}"><button class="nm" data-e="${esc(p.id)}">${icon(p)}${esc(p.n)}${i.q > 1 ? ` <b style="color:var(--acct)">×${i.q}</b>` : ""}${tag(p.s)}</button><button class="x" data-rm="${esc(p.id)}" aria-label="Quitar ${esc(p.n)}">×</button></div>`;
      }).join("")
    : '<div class="empty"><b>Aún no hay nada</b>Busca arriba lo que necesites.</div>';
}

function renderShop() {
  const pend = list.filter(i => !i.d), done = list.filter(i => i.d);
  const f = $("#fin"); f.disabled = !list.length; f.textContent = done.length ? `Terminar compra (${done.length} ✓)` : "Terminar compra";
  const used = [...new Set(list.map(i => P(i.p)?.s || ""))];
  if (flt && !used.includes(flt)) flt = "";
  const stores = used.filter(Boolean);
  $("#chips").innerHTML = stores.length ? `<button class="chip" data-f="" aria-pressed="${!flt}">Todo</button>` + stores.map(s => `<button class="chip" data-f="${esc(s)}" aria-pressed="${flt === s}"><span class="dot" style="background:${col(s)}"></span>${esc(s)} ${list.filter(i => P(i.p)?.s === s && !i.d).length}</button>`).join("") : "";
  $("#chips").hidden = !stores.length;
  if (!list.length) { $("#list").innerHTML = '<div class="empty"><b>La lista está vacía</b>Añade lo que necesites.<br><button class="btn sec" data-tab="add">Añadir productos</button></div>'; return; }
  const row = i => {
    const p = P(i.p); if (!p) return "";
    return `<div class="row${i.d ? " done" : ""}"><button class="tick" data-t="${esc(p.id)}" aria-pressed="${!!i.d}"><span class="box"></span>${icon(p)}<span class="lbl">${esc(p.n)}${i.t ? `<small>${esc(i.t)}</small>` : ""}</span>${i.q > 1 ? `<span class="qty">×${i.q}</span>` : ""}</button><button class="more" data-e="${esc(p.id)}" aria-label="Editar ${esc(p.n)}">⋯</button></div>`;
  };
  const vis = pend.filter(i => !flt || (P(i.p)?.s || "") === flt);
  $("#grpby").innerHTML = `Agrupar por <button class="chip" data-g="tienda" aria-pressed="${grp === "tienda"}">Tienda</button><button class="chip" data-g="tipo" aria-pressed="${grp === "tipo"}">Tipo</button><button class="chip" id="stEdit" style="margin-left:auto">✎ Tiendas</button>`;
  let h = grp === "tipo"
    ? Object.keys(CATS).map(k => {
        const its = vis.filter(i => P(i.p) && ck(P(i.p)) === k); if (!its.length) return "";
        return `<div class="grp"><h2><span class="dot" style="background:${CATS[k][1]}"></span>${esc(CATS[k][0])}</h2>${its.map(row).join("")}</div>`;
      }).join("")
    : [""].concat(H.stores.filter(s => used.includes(s)), used.filter(s => s && !H.stores.includes(s))).map(g => {
    const its = vis.filter(i => (P(i.p)?.s || "") === g); if (!its.length) return "";
    return `<div class="grp">${g ? `<h2><span class="dot" style="background:${col(g)}"></span>${esc(g)}</h2>` : ""}${its.map(row).join("")}</div>`;
  }).join("");
  if (!vis.length) h = '<div class="empty"><b>Nada pendiente aquí</b>Todo está en el carro.</div>';
  if (done.length) h += `<div class="grp cart"><h2>En el carro</h2>${done.map(row).join("")}</div>`;
  $("#list").innerHTML = h;
}

function render() {
  if (!H) return;
  $("#homeBtn").textContent = H.name;
  $("#cnt").textContent = list.filter(i => !i.d).length;
  $("#tA").setAttribute("aria-selected", tab === "add"); $("#tB").setAttribute("aria-selected", tab === "shop");
  $("#pA").hidden = tab !== "add"; $("#pB").hidden = tab !== "shop"; $("#bar").hidden = tab !== "shop";
  if (tab === "add") { renderSearch(); renderMini(); } else renderShop();
}

// ---------- Hojas y avisos ----------
let rnI = -1;
function storesSheet() {
  sheet(`<h3>Tiendas</h3><p>Borra las que no uses: sus productos pasan a «Da igual».</p><div>${H.stores.map((s, i) => `<div class="mini"><span class="nm"><span class="dot" style="background:${col(s)}"></span>${esc(s)}</span>${i ? `<button class="x" data-sup="${i}" aria-label="Subir ${esc(s)}">↑</button>` : ""}<button class="x" data-srn="${i}" aria-label="Renombrar ${esc(s)}">✎</button><button class="x" data-sdel="${i}" aria-label="Borrar ${esc(s)}">×</button></div>`).join("") || "<p>No hay tiendas.</p>"}</div><label for="nst">Añadir tienda</label><div class="f"><input type="text" id="nst" placeholder="Ej. Alcampo"><button class="btn pri" id="nstok" style="flex:none">Añadir</button></div><div class="acts"><button class="btn sec" id="cx">Hecho</button></div>`);
}
// Guarda la lista de tiendas y, si hace falta, cambia la tienda de los productos afectados
function saveStores(stores, from, to) {
  const bt = writeBatch(db);
  bt.update(doc(db, "hogares", hid), { stores });
  if (from !== undefined) cat.filter(p => p.s === from).forEach(p => bt.update(ref("productos", p.id), { s: to }));
  H.stores = stores; if (from !== undefined) cat.forEach(p => { if (p.s === from) p.s = to; });
  bt.commit().catch(fail);
}
function sheet(html) { $("#sheet").innerHTML = html; $("#ov").hidden = false; $("#sheet").querySelector("input,button")?.focus(); }
function close() { $("#ov").hidden = true; }
function toast(m, canUndo = true) {
  $("#tmsg").textContent = m; $("#tundo").hidden = !canUndo; $("#toast").hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => $("#toast").hidden = true, 6000);
}
function showHome(isNew) {
  sheet(`<h3>${isNew ? "Hogar creado" : esc(H.name)}</h3><p>Comparte este código con quien vaya a usar esta misma lista:</p>
  <div class="big">${esc(H.code)}</div>
  <p style="font-size:13px">Has entrado como ${esc(user.email)}</p>
  <div class="acts"><button class="btn pri" id="cpy">Copiar código</button>
  <button class="btn sec" id="stEdit">Editar tiendas</button>
  <button class="btn sec" id="leave">Cambiar de hogar</button><button class="lnk" id="gOut">Cerrar sesión</button><button class="lnk" id="cx">Cerrar</button></div>`);
}
function edit(id) {
  const p = P(id), it = list.find(i => i.p === id); if (!p) return;
  ed = { id, s: p.s, q: it?.q || 1, k: ck(p) };
  const cats = () => Object.entries(CATS).map(([k, c]) => `<button data-ck="${k}" aria-pressed="${ed.k === k}"><span class="ic" style="background:${c[1]}1f;color:${c[1]}"><svg viewBox="0 0 24 24" aria-hidden="true">${c[2]}</svg></span>${esc(c[0])}</button>`).join("");
  const stores = () => `<button class="chip" data-st="" aria-pressed="${!ed.s}">Da igual</button>` + H.stores.map(s => `<button class="chip" data-st="${esc(s)}" aria-pressed="${ed.s === s}"><span class="dot" style="background:${col(s)}"></span>${esc(s)}</button>`).join("");
  sheet(`<h3>${esc(p.n)}</h3><p>Se guarda para la próxima vez.</p>
  <label for="en">Nombre</label><input type="text" id="en" value="${esc(p.n)}">
  <label>Tipo</label><div class="cats" id="eck">${cats()}</div>
  <label>Dónde se compra</label><div class="pick" id="est">${stores()}</div>
  <input type="text" id="ens" placeholder="…o escribe otra tienda" style="margin-top:8px">
  ${it ? `<label>Cantidad</label><div class="step"><button data-q="-1" aria-label="Menos">−</button><b id="eq">${ed.q}</b><button data-q="1" aria-label="Más">+</button></div>
  <label for="et">Nota</label><input type="text" id="et" value="${esc(it.t || "")}" placeholder="marca, tamaño…">` : ""}
  <div class="acts"><button class="btn pri" id="eok">Guardar</button>
  ${it ? '<button class="btn sec" id="erm">Quitar de la lista</button>' : ""}
  <button class="lnk" id="stEdit">Editar tiendas</button>
  <button class="lnk" id="edel">Borrar del catálogo</button></div>`);
  ed.redraw = () => { $("#est").innerHTML = stores(); $("#eck").innerHTML = cats(); };
}

// ---------- Clics ----------
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !H) return; const d = b.dataset;
  if (d.tab) { tab = d.tab; localStorage.setItem("compra-tab", tab); render(); scrollTo(0, 0); return; }
  if (b.id === "homeBtn") return showHome(false);
  if (b.id === "cpy") { try { navigator.clipboard.writeText(H.code).then(() => b.textContent = "¡Copiado!", () => b.textContent = H.code); } catch { b.textContent = H.code; } return; }
  if (b.id === "leave") { close(); setDoc(doc(db, "usuarios", user.uid), { hogar: null }).catch(fail); unsubs.forEach(f => f()); unsubs = []; H = null; show("wel"); return; }
  if (b.id === "gOut") { close(); signOut(auth); return; }
  if (b.id === "stEdit") return storesSheet();
  if (d.sup) { const s = H.stores.slice(), i = +d.sup; [s[i - 1], s[i]] = [s[i], s[i - 1]]; saveStores(s); storesSheet(); return; }
  if (d.sdel) { const i = +d.sdel, n = H.stores[i]; saveStores(H.stores.filter((_, j) => j !== i), n, ""); if (flt === n) flt = ""; storesSheet(); render(); return; }
  if (d.srn) { rnI = +d.srn; sheet(`<h3>Renombrar tienda</h3><input type="text" id="rn" value="${esc(H.stores[rnI])}"><div class="acts"><button class="btn pri" id="rnok">Guardar</button><button class="lnk" id="stEdit">Cancelar</button></div>`); return; }
  if (b.id === "rnok") { const v = $("#rn").value.trim(), o = H.stores[rnI]; if (v && v !== o && !H.stores.includes(v)) { const s = H.stores.slice(); s[rnI] = v; saveStores(s, o, v); if (flt === o) flt = v; render(); } storesSheet(); return; }
  if (b.id === "nstok") { const v = $("#nst").value.trim(); if (v && !H.stores.includes(v)) saveStores([...H.stores, v]); storesSheet(); return; }
  if ("js" in d) {
    const p = P(justAdded); if (!p) return;
    if (d.js === "__ok") { justAdded = null; renderJust(); return; }
    if (d.js === "__otra") { sheet(`<h3>Nueva tienda</h3><p>Para «${esc(p.n)}»</p><input type="text" id="ns" placeholder="Ej. Alcampo"><div class="acts"><button class="btn pri" id="jsok">Añadir</button><button class="lnk" id="cx">Cancelar</button></div>`); return; }
    updateDoc(ref("productos", p.id), { s: d.js }).catch(fail); justAdded = null; renderJust(); return;
  }
  if (b.id === "jsok") {
    const p = P(justAdded), v = $("#ns").value.trim(); if (!p || !v) return;
    const bt = writeBatch(db);
    if (!H.stores.includes(v)) bt.update(doc(db, "hogares", hid), { stores: arrayUnion(v) });
    bt.update(ref("productos", p.id), { s: v }); bt.commit().catch(fail);
    justAdded = null; close(); renderJust(); return;
  }
  if (d.ck) { ed.k = d.ck; ed.redraw(); return; }
  if (d.g) { grp = d.g; localStorage.setItem("compra-grp", grp); render(); return; }
  if (d.add) return add(d.add);
  if (d.new) { pendingNew = $("#q").value.trim(); renderSearch(); return; }
  if ("mk" in d) {
    if (d.mk === "__otra") { sheet(`<h3>Nueva tienda</h3><p>Para «${esc(pendingNew)}»</p><input type="text" id="ns" placeholder="Ej. Alcampo"><div class="acts"><button class="btn pri" id="nsok">Añadir</button><button class="lnk" id="cx">Cancelar</button></div>`); return; }
    return createNew(pendingNew, d.mk);
  }
  if (b.id === "nsok") { const v = $("#ns").value.trim(); if (v) { close(); createNew(pendingNew, v); } return; }
  if ("f" in d) { flt = d.f; render(); return; }
  if (d.t) { const it = list.find(i => i.p === d.t); updateDoc(ref("lista", d.t), { d: !it.d }).catch(fail); return; }
  if (d.rm) { undo = list.filter(i => i.p === d.rm); const b2 = writeBatch(db); b2.delete(ref("lista", d.rm)); b2.commit().catch(fail); toast("Quitado de la lista"); return; }
  if (d.e) return edit(d.e);
  if ("st" in d) { ed.s = d.st; $("#ens").value = ""; ed.redraw(); return; }
  if (d.q) { ed.q = Math.max(1, ed.q + +d.q); $("#eq").textContent = ed.q; return; }
  if (b.id === "eok") {
    const it = list.find(i => i.p === ed.id), ns = $("#ens").value.trim(), bt = writeBatch(db);
    if (ns) ed.s = ns;
    if (ed.s && !H.stores.includes(ed.s)) bt.update(doc(db, "hogares", hid), { stores: arrayUnion(ed.s) });
    bt.update(ref("productos", ed.id), { n: $("#en").value.trim() || P(ed.id).n, s: ed.s, k: ed.k });
    if (it) bt.update(ref("lista", ed.id), { q: ed.q, t: $("#et").value.trim() });
    bt.commit().catch(fail); close(); return;
  }
  if (b.id === "erm") { const bt = writeBatch(db); bt.delete(ref("lista", ed.id)); bt.commit().catch(fail); close(); return; }
  if (b.id === "edel") { const bt = writeBatch(db); bt.delete(ref("lista", ed.id)); bt.delete(ref("productos", ed.id)); bt.commit().catch(fail); close(); return; }
  if (b.id === "fin") {
    const done = list.filter(i => i.d).length, left = list.length - done;
    sheet(`<h3>¿Terminamos la compra?</h3><p>${done} comprado${done === 1 ? "" : "s"}${left ? ` · ${left} sin comprar` : ""}.</p><div class="acts">
    ${left && done ? `<button class="btn pri" id="f1">Quitar lo comprado y dejar lo pendiente</button><button class="btn sec" id="f2">Vaciar toda la lista</button>` : `<button class="btn pri" id="f2">Vaciar la lista</button>`}
    <button class="lnk" id="cx">Seguir comprando</button></div>`);
    return;
  }
  if (b.id === "f1" || b.id === "f2") {
    const quitar = b.id === "f1" ? list.filter(i => i.d) : list.slice();
    undo = quitar.map(i => ({ ...i }));
    const bt = writeBatch(db); quitar.forEach(i => bt.delete(ref("lista", i.p))); bt.commit().catch(fail);
    flt = ""; close(); toast("Compra terminada"); return;
  }
  if (b.id === "tundo") { if (undo) { restore(undo); undo = null; } $("#toast").hidden = true; return; }
  if (b.id === "cx") return close();
});
$("#ov").addEventListener("click", e => { if (e.target.id === "ov") close(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
$("#q").addEventListener("input", () => { pendingNew = null; justAdded = null; renderSearch(); });
$("#q").addEventListener("keydown", e => {
  if (e.key !== "Enter") return; e.preventDefault();
  const f = $("#res button[data-add]");
  if (f) add(f.dataset.add); else if ($("#q").value.trim()) { pendingNew = $("#q").value.trim(); renderSearch(); }
});
