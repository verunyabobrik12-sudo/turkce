'use strict';
/* Разминки турецкого курса: повторение грамматики, а не только слов (слова повторяют карточки).
   Первое занятие темы начинается с заданий прошлой темы, второе и третье — с заданий прошлого занятия.
   Где разминка уже есть (темы 1–4), её не трогаем. Постоянный номер ix: 'w' — прогресс прежних шагов не сдвигается (kurs-tr6.js). */
if (window.KURS) (() => {
const K = window.KURS, ids = Object.keys(K.themes);
const core = L => [...new Set(L.s.filter(s => s.k === 'drill' && !s.opt && s.gens).flatMap(s => s.gens).filter(g => !/\.(ist|iph)\d/.test(g)))];
ids.forEach((id, ti) => K.themes[id].les.forEach((L, l) => {
  if (L.s.some(s => s.k === 'test' || s.k === 'warm')) return;
  const src = l === 0 ? (ti ? K.themes[ids[ti - 1]].les.filter(x => !x.s.some(s => s.k === 'test')) : []) : [K.themes[id].les[l - 1]];
  const gens = [...new Set(src.flatMap(core))]; if (!gens.length) return;
  L.s.unshift({ k: 'warm', t: l === 0 ? 'Разминка: прошлая тема' : 'Разминка', n: 8, gens, ix: 'w' });
}));
})();
