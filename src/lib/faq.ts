// FAQ / AEO condivise: risposte secche e machine-readable alle domande
// fattuali sul riscaldamento (nazionale e regionale), usate insieme come
// FAQPage JSON-LD e come sezione "Domande e risposte" visibile su più pagine
// (home, regioni, clima). Numeri sempre in °C canonico — risposta stabile e
// citabile, non un racconto. La scheda città ha il proprio builder analogo.

export type Faq = { q: string; a: string };
type Lang = "it" | "en";

export function fmtSignedC(n: number, lang: Lang): string {
  const s = (n >= 0 ? "+" : "") + n.toFixed(1);
  return lang === "it" ? s.replace(".", ",") : s;
}

// Oggetto FAQPage (schema.org) da innestare nel @graph JSON-LD di una pagina.
export function faqPageJsonLd(faq: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export type NationalFaqCtx = {
  warming: number; // media città, normale 1991-2020 vs 1961-1990
  startYear: number;
  citiesCount: number;
  fastestName?: string;
  fastestWarming?: number;
  // Riscaldamento stimato sull'INTERA serie (pendenza × durata): risponde a
  // "dal 1940", che il confronto fra i due trentenni sottostima perché non
  // contiene né il pre-1961 né il post-2020. Quando c'è, la risposta dà
  // entrambi i numeri e dice cosa misurano — vedi getNationalTrend().
  totalChange?: number;
};

export function nationalFaq(lang: Lang, c: NationalFaqCtx): Faq[] {
  if (lang === "en") {
    const f: Faq[] = [
      {
        q: "How much has Italy warmed since 1940?",
        a:
          c.totalChange != null
            ? `Two figures, both from the same data and measuring different things. ${fmtSignedC(c.totalChange, "en")}°C is the linear trend over the whole series, from ${c.startYear} to today — this is the answer to "since ${c.startYear}". ${fmtSignedC(c.warming, "en")}°C is the gap between the two 30-year climate normals (1991–2020 minus 1961–1990), the WMO standard used across this site because it is the most robust to year-to-year noise; being a comparison between those two windows, it does not include the warming before 1961 or after 2020. Neither figure is the warming since the pre-industrial era (1850–1900), which this series does not cover and which is larger still. Source: ERA5 reanalysis (ECMWF/Copernicus), ${c.citiesCount} cities.`
            : `The Italian cities monitored here have warmed by ${fmtSignedC(c.warming, "en")}°C on average: the 1991–2020 climate normal is ${fmtSignedC(c.warming, "en")}°C higher than the 1961–1990 one. That gap is not the warming since the pre-industrial era (1850–1900), which this series does not cover and which is larger. Source: ERA5 reanalysis (ECMWF/Copernicus), ${c.citiesCount} cities, series since ${c.startYear}.`,
      },
      {
        q: "Is Italy getting warmer?",
        a: `Yes. Comparing the 1961–1990 and 1991–2020 climate normals, the average temperature of the monitored Italian cities rose by ${fmtSignedC(c.warming, "en")}°C — measured data, not a projection.`,
      },
    ];
    if (c.fastestName && c.fastestWarming != null) {
      f.push({
        q: "Which Italian city is warming the fastest?",
        a: `Among the monitored cities, ${c.fastestName}, with ${fmtSignedC(c.fastestWarming, "en")}°C between the same two 30-year normals.`,
      });
    }
    return f;
  }
  const f: Faq[] = [
    {
      q: "Di quanto si è scaldata l'Italia dal 1940?",
      a:
        c.totalChange != null
          ? `Due numeri, entrambi dagli stessi dati, che misurano cose diverse. ${fmtSignedC(c.totalChange, "it")}°C è la tendenza lineare sull'intera serie, dal ${c.startYear} a oggi: è questa la risposta alla domanda "dal ${c.startYear}". ${fmtSignedC(c.warming, "it")}°C è invece lo scarto tra le due normali climatiche trentennali (1991–2020 meno 1961–1990), lo standard OMM usato in tutto il sito perché è il più robusto al rumore anno per anno; essendo un confronto tra quelle due finestre, non contiene il riscaldamento precedente al 1961 né quello successivo al 2020. Nessuno dei due è il riscaldamento rispetto all'epoca preindustriale (1850–1900), che questa serie non copre e che è ancora maggiore. Fonte: rianalisi ERA5 (ECMWF/Copernicus), ${c.citiesCount} città.`
          : `Le città italiane monitorate si sono scaldate in media di ${fmtSignedC(c.warming, "it")}°C: la normale climatica 1991–2020 è più alta di ${fmtSignedC(c.warming, "it")}°C rispetto a quella 1961–1990. Quello scarto non è il riscaldamento rispetto all'epoca preindustriale (1850–1900), che questa serie non copre e che è maggiore. Fonte: rianalisi ERA5 (ECMWF/Copernicus), ${c.citiesCount} città, serie dal ${c.startYear}.`,
    },
    {
      q: "L'Italia si sta scaldando?",
      a: `Sì. Confrontando le normali climatiche 1961–1990 e 1991–2020, la temperatura media delle città italiane monitorate è aumentata di ${fmtSignedC(c.warming, "it")}°C — dati misurati, non una proiezione.`,
    },
  ];
  if (c.fastestName && c.fastestWarming != null) {
    f.push({
      q: "Quale città italiana si scalda più in fretta?",
      a: `Tra quelle monitorate, ${c.fastestName}, con ${fmtSignedC(c.fastestWarming, "it")}°C tra le stesse due normali trentennali.`,
    });
  }
  return f;
}

export type RegionFaqCtx = {
  region: string;
  warming: number; // media regione
  fastestName?: string;
  fastestWarming?: number;
};

export function regionFaq(lang: Lang, c: RegionFaqCtx): Faq[] {
  if (lang === "en") {
    const f: Faq[] = [
      {
        q: `How much has ${c.region} warmed since 1940?`,
        a: `On average across its monitored cities, ${c.region} has warmed by ${fmtSignedC(c.warming, "en")}°C (1991–2020 climate normal vs 1961–1990). Source: ERA5 reanalysis (ECMWF/Copernicus).`,
      },
    ];
    if (c.fastestName && c.fastestWarming != null) {
      f.push({
        q: `Which city warms the most in ${c.region}?`,
        a: `${c.fastestName}, with ${fmtSignedC(c.fastestWarming, "en")}°C between the two 30-year normals.`,
      });
    }
    return f;
  }
  const f: Faq[] = [
    {
      q: `Di quanto si è scaldata ${c.region} dal 1940?`,
      a: `In media tra le sue città monitorate, ${c.region} si è scaldata di ${fmtSignedC(c.warming, "it")}°C (normale climatica 1991–2020 rispetto alla 1961–1990). Fonte: rianalisi ERA5 (ECMWF/Copernicus).`,
    },
  ];
  if (c.fastestName && c.fastestWarming != null) {
    f.push({
      q: `Quale città si scalda di più in ${c.region}?`,
      a: `${c.fastestName}, con ${fmtSignedC(c.fastestWarming, "it")}°C tra le due normali trentennali.`,
    });
  }
  return f;
}
