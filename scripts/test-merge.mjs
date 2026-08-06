// Test dell'aggiornamento incrementale (mergeCurrentYear): aggiorna il solo
// anno in corso su uno snapshot già completo, senza toccare ciò che dipende
// dagli anni completi. È il percorso che tiene fresco il bollettino mensile
// senza riscaricare 86 anni per città, quindi va verificato: un errore qui
// corromperebbe i numeri pubblicati.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeCurrentYear } from "./fetch-history.mjs";

const YEAR = new Date().getUTCFullYear();

const cached = {
  yearly: [
    { year: 2024, mean: 15, max: 20, min: 10, count: 366, hd: 40, ehd: 5, tn: 10 },
    { year: YEAR, mean: 17, max: 22, min: 12, count: 100, hd: 20, ehd: 2, tn: 5 },
  ],
  monthlySeries: [
    { year: 2024, month: 1, mean: 5, count: 31 },
    { year: YEAR, month: 1, mean: 6, count: 31 },
  ],
  records: {
    hottest: { date: "2023-07-18", value: 40.1 },
    coldest: { date: "1956-02-15", value: -12.6 },
  },
  trend: { perDecade: 0.2 },
  decades: [{ decade: 2020 }],
  anomalies: [{ year: 2024, anomaly: 1 }],
  monthly: [{ month: 1, mean: 5 }],
  lastDate: `${YEAR}-04-10`,
};

const mk = (time, mean, max, min) => ({
  daily: {
    time,
    temperature_2m_mean: mean,
    temperature_2m_max: max,
    temperature_2m_min: min,
  },
});

test("aggiorna l'anno in corso senza toccare gli anni completi", () => {
  const j = mk(
    [`${YEAR}-01-01`, `${YEAR}-01-02`, `${YEAR}-07-15`],
    [4, 6, 30],
    [8, 10, 36],
    [1, 2, 22],
  );
  const r = mergeCurrentYear(cached, j);
  assert.ok(r, "deve produrre un risultato");
  assert.equal(r.yearly.find((y) => y.year === 2024).count, 366, "anno completo intatto");
  const cur = r.yearly.find((y) => y.year === YEAR);
  assert.equal(cur.count, 3, "anno in corso ricalcolato sui nuovi giorni");
  assert.equal(cur.hd, 1, "giorni con massima >= 30 (solo il 36°)");
  assert.equal(cur.ehd, 1, "giorni con massima >= 35");
  assert.equal(cur.tn, 1, "notti con minima >= 20");
  assert.deepEqual(r.trend, cached.trend, "trend invariato (usa solo anni completi)");
  assert.deepEqual(r.anomalies, cached.anomalies, "anomalie invariate");
  assert.deepEqual(r.decades, cached.decades, "decenni invariati");
  assert.equal(r.lastDate, `${YEAR}-07-15`, "lastDate avanza");
  assert.equal(
    r.monthlySeries.filter((m) => m.year === 2024).length,
    1,
    "i mesi degli altri anni restano",
  );
  assert.equal(
    r.monthlySeries.filter((m) => m.year === YEAR).length,
    2,
    "i mesi dell'anno in corso sono sostituiti, non duplicati",
  );
});

test("un record si batte, non si abbassa", () => {
  const j = mk([`${YEAR}-01-01`], [4], [30], [0]); // valori dentro i record storici
  const r = mergeCurrentYear(cached, j);
  assert.equal(r.records.hottest.value, 40.1, "record di caldo intatto");
  assert.equal(r.records.coldest.value, -12.6, "record di freddo intatto");
});

test("rinuncia se l'anno è ormai completo (serve il refresh pieno)", () => {
  const days = Array.from({ length: 365 }, (_, i) =>
    new Date(Date.UTC(YEAR, 0, 1 + i)).toISOString().slice(0, 10),
  ).filter((d) => d.startsWith(String(YEAR)));
  const j = mk(days, days.map(() => 15), days.map(() => 20), days.map(() => 10));
  assert.equal(
    mergeCurrentYear(cached, j),
    null,
    "con l'anno completo trend/anomalie andrebbero ricalcolati",
  );
});

test("rinuncia con dati vuoti o snapshot incompleto", () => {
  assert.equal(mergeCurrentYear(cached, { daily: { time: [], temperature_2m_mean: [] } }), null);
  assert.equal(mergeCurrentYear({}, mk([`${YEAR}-01-01`], [4], [8], [1])), null);
  assert.equal(mergeCurrentYear(cached, {}), null);
});
