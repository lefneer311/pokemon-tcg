// Translation lookup. The strings live in one file per language: i18n/en.js, tr.js, ja.js and es.js.
// Templates use {param}; special params ($card, $pl, …) are resolved here in t().
// Card, attack, Ability and deck names stay as printed on the (English) card images in every language.

import * as en from './i18n/en.js';
import * as tr from './i18n/tr.js';
import * as ja from './i18n/ja.js';
import * as es from './i18n/es.js';

const EN = en.STRINGS;
export const LANGS = ['en', 'tr', 'ja', 'es'];
export const CARD_TEXT_TR = tr.CARD_TEXT;
export const RULES_HTML = { en: en.RULES, tr: tr.RULES, ja: ja.RULES, es: es.RULES };

const DICT = { en: EN, tr: tr.STRINGS, ja: ja.STRINGS, es: es.STRINGS };
// The saved choice, else the system language when we have it, else English.
let lang = 'en';
try {
  const saved = localStorage.getItem('lang');
  lang = LANGS.includes(saved) ? saved : LANGS.find((l) => navigator.language?.toLowerCase().startsWith(l)) || 'en';
} catch { /* storage unavailable */ }

export const getLang = () => lang;
export function setLang(l) {
  lang = l;
  try { localStorage.setItem('lang', l); } catch { /* storage unavailable */ }
}

export function cardName(c) {
  if (c.kind === 'energy' && !c.special) return t('energy', { t: t('type.' + c.energyType) });
  return c.name;
}

function resolve(v) {
  if (v == null) return '';
  if (typeof v !== 'object') return v;
  if (v.$t) return t(v.$t.key, v.$t.params);
  if (v.$card) return cardName(v.$card);
  if ('$pl' in v) return t('pl.' + v.$pl);
  if (v.$st) return t('st.' + v.$st);
  if ('$coin' in v) return t(v.$coin ? 'coin.h' : 'coin.t');
  if (v.$type) return t('type.' + v.$type);
  if (v.$slot) return t('slot.' + v.$slot[0], { n: v.$slot[1] });
  if (v.$hidden) return t('hidden');
  if (Array.isArray(v)) return v.length ? ` (${v.map((n) => t('note.' + n.$note)).join(', ')})` : '';
  return String(v);
}

// Spanish Energy names agree with "Energía" (feminine), unlike the type names on their own ("tipo Psíquico").
const ENERGY_ES = [[/Energía Psíquico/g, 'Energía Psíquica'], [/Energía Oscuridad/g, 'Energía Oscura'], [/Energía Metal\b/g, 'Energía Metálica'], [/Energía Incoloro/g, 'Energía Incolora']];

let multiplayer = false;
export function setMultiplayer(active) { multiplayer = active; }

export function t(key, params = {}) {
  if (multiplayer) {
    if (key === 'pl.1' || key === 'rps.gary') key = 'mp.other';
    if (key === 'ui.oppWins') key = 'mp.loss';
    if (key === 'ui.oppTurn') key = 'mp.turn';
    if (key === 'coin.o.first.opp') key = 'mp.first';
  }
  let template = DICT[lang][key] ?? EN[key] ?? key;
  // Only adapt opponent references in play instructions, never a card name.
  if (multiplayer && /^(tip|why|now|rps)\./.test(key)) {
    template = template.replaceAll('Gary’nin', 'Rakibin').replaceAll('Gary’ye', 'rakibe')
      .replaceAll(DICT[lang]['pl.1'], DICT[lang]['mp.other']);
  }
  const s = template.replace(/\{(\w+)\}/g, (_, k) => resolve(params[k]));
  return lang === 'es' ? ENERGY_ES.reduce((x, [re, to]) => x.replace(re, to), s) : s;
}
