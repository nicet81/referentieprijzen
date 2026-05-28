import React, { useState, useMemo } from "react";

// Risicopercentage per onbeschermd gebruiksjaar, afhankelijk van het toesteltype
// (10% van de aankoopprijs voor nieuw, 15% voor refurbished)
const RISICO_PCT = { nieuw: 0.10, refurbished: 0.15 };

// Standaardwaarden zodat de gebruiker meteen een voorbeeld ziet
const DEFAULTS = {
  type: "nieuw", // keuze bovenaan: "nieuw" of "refurbished"
  prijs: 650,
  garantie: 3,
};

// Voorbeeldwaarden per toesteltype, zodat het keuzemenu meteen iets zinvols toont
const VOORBEELD = {
  nieuw: { prijs: 650, garantie: 3 },
  refurbished: { prijs: 420, garantie: 1 },
};

// Hulpfunctie: forceer een geldig, niet-negatief getal
function num(v) {
  const n = parseFloat(v);
  return isNaN(n) || n < 0 ? 0 : n;
}

const euro = (n) =>
  n.toLocaleString("nl-BE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function RefurbishedCalculator() {
  const [v, setV] = useState(DEFAULTS);
  const [tab, setTab] = useState("bereken"); // "bereken" of "uitleg"

  const isRefurb = v.type === "refurbished";

  const set = (key) => (e) => {
    const val = e.target.value;
    // Negatieve bedragen worden niet toegelaten
    if (val !== "" && parseFloat(val) < 0) return;
    setV((s) => ({ ...s, [key]: val }));
  };

  // Keuzemenu bovenaan: wissel van toesteltype en vul passende voorbeeldwaarden in
  const setType = (e) => {
    const type = e.target.value;
    setV((s) => ({ ...s, type, ...VOORBEELD[type] }));
  };

  const r = useMemo(() => {
    const prijs = num(v.prijs);
    const garantie = num(v.garantie);

    // Levensduur nieuw = vast 4 jaar, refurbished = vast 3 jaar (marktondergrens)
    const levensduur = isRefurb ? 3 : 4;

    // Onbeschermde jaren = levensduur min garantiejaren, minimaal 0.
    // Elk garantiejaar dekt namelijk één gebruiksjaar af tegen risico.
    // Garantie telt nooit verder dan de levensduur zelf.
    const gedekteJaren = Math.min(garantie, levensduur);
    const risicoJaren = Math.max(levensduur - gedekteJaren, 0);

    // Risicokost = percentage van de aankoopprijs per onbeschermd gebruiksjaar
    // (10% voor nieuw, 15% voor refurbished)
    const pct = isRefurb ? RISICO_PCT.refurbished : RISICO_PCT.nieuw;
    const risicoPerJaar = prijs * pct;
    const risicokost = risicoPerJaar * risicoJaren;

    // Totale kost = aankoopprijs + opgebouwde risicokost
    const totaal = prijs + risicokost;

    // Kost per bruikbaar jaar = totale kost / levensduur
    const perJaar = levensduur > 0 ? totaal / levensduur : 0;

    return { levensduur, gedekteJaren, risicoJaren, risicoPerJaar, risicokost, totaal, perJaar };
  }, [v, isRefurb]);

  const reset = () => setV({ ...DEFAULTS, type: v.type, ...VOORBEELD[v.type] });

  const styles = {
    wrap: {
      minHeight: "100vh",
      background: "#f4f5f7",
      fontFamily: "'Source Sans 3', 'Segoe UI', system-ui, sans-serif",
      color: "#1c2733",
      padding: "32px 16px",
      boxSizing: "border-box",
    },
    inner: { maxWidth: 760, margin: "0 auto" },
    header: { marginBottom: 24 },
    h1: { fontSize: 26, fontWeight: 700, margin: "0 0 8px", letterSpacing: "-0.01em" },
    lead: { fontSize: 15, lineHeight: 1.55, color: "#52606d", margin: 0, maxWidth: 660 },
    card: {
      background: "#fff",
      border: "1px solid #dfe3e8",
      borderRadius: 12,
      padding: 24,
      marginBottom: 20,
    },
    cardTitle: {
      fontSize: 13,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.06em",
      color: "#0a5c8a",
      margin: "0 0 18px",
      paddingBottom: 10,
      borderBottom: "1px solid #eceef0",
    },
    field: { marginBottom: 16 },
    label: { display: "block", fontSize: 14, fontWeight: 600, marginBottom: 6 },
    hint: { fontSize: 12.5, color: "#6b7682", marginTop: 4, lineHeight: 1.45 },
    input: {
      width: "100%",
      padding: "10px 12px",
      fontSize: 15,
      border: "1px solid #c6ccd2",
      borderRadius: 8,
      boxSizing: "border-box",
      background: "#fff",
      color: "#1c2733",
    },
    typeSelect: {
      width: "100%",
      padding: "12px 14px",
      fontSize: 16,
      fontWeight: 600,
      border: "1px solid #0a5c8a",
      borderRadius: 8,
      boxSizing: "border-box",
      background: "#fff",
      color: "#0a5c8a",
    },
    table: { width: "100%", borderCollapse: "collapse", fontSize: 14.5 },
    td: { padding: "11px 14px", borderBottom: "1px solid #eceef0" },
    tdNum: { textAlign: "right", fontVariantNumeric: "tabular-nums" },
    btn: {
      padding: "10px 18px",
      fontSize: 14,
      fontWeight: 600,
      border: "1px solid #c6ccd2",
      borderRadius: 8,
      background: "#fff",
      color: "#1c2733",
      cursor: "pointer",
    },
    riskBox: {
      background: "#f7f9fb",
      border: "1px solid #dbe3ea",
      borderRadius: 10,
      padding: "16px 18px",
      marginTop: 14,
    },
    riskTitle: { fontSize: 14, fontWeight: 700, margin: "0 0 8px", color: "#1c2733" },
    riskP: { fontSize: 13.5, lineHeight: 1.6, color: "#42505c", margin: "0 0 10px" },
    riskList: { fontSize: 13.5, lineHeight: 1.6, color: "#42505c", margin: "0 0 10px", paddingLeft: 20 },
    tabBar: {
      display: "flex",
      gap: 4,
      marginBottom: 20,
      borderBottom: "1px solid #dfe3e8",
    },
    tab: {
      padding: "11px 20px",
      fontSize: 15,
      fontWeight: 600,
      background: "transparent",
      border: "none",
      borderBottom: "3px solid transparent",
      color: "#6b7682",
      cursor: "pointer",
      marginBottom: -1,
    },
    tabActive: {
      color: "#0a5c8a",
      borderBottom: "3px solid #0a5c8a",
    },
    uitlegP: { fontSize: 15, lineHeight: 1.65, color: "#36424e", margin: "0 0 14px" },
    uitlegH: { fontSize: 16, fontWeight: 700, color: "#1c2733", margin: "22px 0 10px" },
    formuleBox: {
      background: "#f7f9fb",
      border: "1px solid #dbe3ea",
      borderRadius: 8,
      padding: "12px 16px",
      fontSize: 14.5,
      fontWeight: 600,
      color: "#0a5c8a",
      margin: "0 0 14px",
      fontVariantNumeric: "tabular-nums",
    },
  };

  const typeLabel = isRefurb ? "Refurbished toestel" : "Nieuw toestel";

  return (
    <div style={styles.wrap}>
      <div style={styles.inner}>
        <header style={styles.header}>
          <h1 style={styles.h1}>Kost per bruikbaar jaar — toestelsimulatie</h1>
          <p style={styles.lead}>
            Bereken wat een toestel werkelijk kost per bruikbaar jaar, niet enkel de
            aankoopprijs. Kies bovenaan of u een nieuw of een refurbished toestel doorrekent.
            Bedoeld voor directies, ICT-coördinatoren en aankoopverantwoordelijken.
          </p>
        </header>

        {/* TABBLADEN */}
        <div style={styles.tabBar}>
          <button
            style={{ ...styles.tab, ...(tab === "bereken" ? styles.tabActive : {}) }}
            onClick={() => setTab("bereken")}
          >
            Berekening
          </button>
          <button
            style={{ ...styles.tab, ...(tab === "uitleg" ? styles.tabActive : {}) }}
            onClick={() => setTab("uitleg")}
          >
            Hoe werkt de berekening?
          </button>
        </div>

        {tab === "bereken" && (
        <>
        {/* KEUZEMENU BOVENAAN */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Welk toestel rekent u door?</h2>
          <select style={styles.typeSelect} value={v.type} onChange={setType}>
            <option value="nieuw">Nieuw toestel</option>
            <option value="refurbished">Refurbished toestel</option>
          </select>
          <div style={styles.hint}>
            Beide toesteltypes volgen dezelfde regel: een risicokost per gebruiksjaar (10% van
            de aankoopprijs bij nieuw, 15% bij refurbished), waarbij elk garantiejaar één jaar
            afdekt.
          </div>
        </section>

        {/* INVOER */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>{typeLabel} — gegevens</h2>
          <div style={styles.field}>
            <label style={styles.label}>Aankoopprijs (€)</label>
            <input type="number" min="0" step="1" style={styles.input}
              value={v.prijs} onChange={set("prijs")} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Garantie (jaren)</label>
            <input type="number" min="0" step="1" style={styles.input}
              value={v.garantie} onChange={set("garantie")} />
            <div style={styles.hint}>
              {isRefurb
                ? "Levensduur refurbished = vast 3 jaar. Elk garantiejaar dekt één jaar risicokost af."
                : "Levensduur nieuw = vast 4 jaar. Elk garantiejaar dekt één jaar risicokost af."}
            </div>
          </div>

          {/* Uitleg over de risicokost, voor beide toesteltypes */}
          <div style={styles.riskBox}>
            <p style={styles.riskTitle}>Wat is de risicokost en hoe werkt de garantie?</p>
            <p style={styles.riskP}>
              Elk gebruiksjaar brengt een risico op extra uitgaven met zich mee: batterijslijtage,
              herstellingen, extra ICT-ondersteuning, uitval of versnelde veroudering. We schatten
              dat risico op een percentage van de aankoopprijs per jaar: 10% bij een nieuw
              toestel, 15% bij een refurbished toestel, omdat een gebruikt toestel een hogere kans
              op extra kosten heeft. Zolang het toestel onder garantie
              valt, draagt de school dat risico niet zelf, want de leverancier dekt het. Daarom
              telt enkel het risico van de jaren <strong>na</strong> de garantie mee.
            </p>
            <p style={styles.riskP}>
              Concreet: een nieuw toestel gaat 4 jaar mee. Met 3 jaar garantie blijft er één
              onbeschermd jaar over, en dus één jaar risicokost. Hoe langer de garantie, hoe minder
              risicokost de school draagt. Een langere garantie maakt een toestel in deze
              berekening dus aantrekkelijker.
            </p>
          </div>
        </section>

        {/* RESULTAAT */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Resultaat — {typeLabel}</h2>
          <table style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.td}>Berekende levensduur</td>
                <td style={{ ...styles.td, ...styles.tdNum }}>{r.levensduur} jaar</td>
              </tr>
              <tr>
                <td style={styles.td}>Door garantie gedekte jaren</td>
                <td style={{ ...styles.td, ...styles.tdNum }}>{r.gedekteJaren} jaar</td>
              </tr>
              <tr>
                <td style={styles.td}>Onbeschermde jaren (met risicokost)</td>
                <td style={{ ...styles.td, ...styles.tdNum }}>{r.risicoJaren} jaar</td>
              </tr>
              <tr>
                <td style={styles.td}>Risicokost per onbeschermd jaar ({isRefurb ? "15" : "10"}%)</td>
                <td style={{ ...styles.td, ...styles.tdNum }}>€ {euro(r.risicoPerJaar)}</td>
              </tr>
              <tr>
                <td style={styles.td}>Totale risicokost</td>
                <td style={{ ...styles.td, ...styles.tdNum }}>€ {euro(r.risicokost)}</td>
              </tr>
              <tr>
                <td style={styles.td}>Totale kost (prijs + risicokost)</td>
                <td style={{ ...styles.td, ...styles.tdNum, fontWeight: 700 }}>€ {euro(r.totaal)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* CONCLUSIEKAART */}
        <section
          style={{
            background: "#eef4f8",
            border: "1px solid #0a5c8a",
            borderLeft: "5px solid #0a5c8a",
            borderRadius: 12,
            padding: 24,
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase",
            letterSpacing: "0.06em", color: "#0a5c8a", marginBottom: 10 }}>
            Kost per bruikbaar jaar
          </div>
          <p style={{ fontSize: 30, fontWeight: 700, margin: "0 0 10px", color: "#1c2733" }}>
            € {euro(r.perJaar)} <span style={{ fontSize: 16, fontWeight: 600, color: "#52606d" }}>per jaar</span>
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0, color: "#36424e" }}>
            Dit {isRefurb ? "refurbished" : "nieuwe"} toestel kost over zijn volledige
            gebruiksduur van {r.levensduur} jaar gemiddeld € {euro(r.perJaar)} per jaar. Daarin zit
            {r.risicoJaren === 0
              ? " geen risicokost, omdat de garantie de volledige levensduur dekt."
              : ` ${r.risicoJaren} jaar risicokost verrekend, namelijk de jaren die niet meer onder garantie vallen.`}
          </p>
        </section>

        <button style={styles.btn} onClick={reset}>
          Herstel voorbeeldwaarden
        </button>
        </>
        )}

        {tab === "uitleg" && (
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Hoe werkt de berekening?</h2>

          <p style={styles.uitlegP}>
            Deze rekenhulp helpt scholen om verder te kijken dan de aankoopprijs. Een toestel dat
            goedkoop is in aankoop, maar snel vervangen moet worden of veel onderhoud vraagt, kan
            op termijn duurder uitvallen. Daarom rekenen we niet met de prijs alleen, maar met de
            <strong> kost per bruikbaar jaar</strong>. Zo vergelijkt u appels met appels.
          </p>

          <h3 style={styles.uitlegH}>Stap 1 — de levensduur</h3>
          <p style={styles.uitlegP}>
            We rekenen met een vaste, voorzichtige levensduur: 4 jaar voor een nieuw toestel en 3
            jaar voor een refurbished toestel. Zo gebruikt elke school dezelfde basis en is de
            uitkomst goed vergelijkbaar.
          </p>
          <div style={styles.formuleBox}>Nieuw: levensduur = vast 4 jaar</div>
          <div style={styles.formuleBox}>Refurbished: levensduur = vast 3 jaar</div>

          <h3 style={styles.uitlegH}>Waarom 4 jaar en 3 jaar?</h3>
          <p style={styles.uitlegP}>
            Dit zijn volgens de markt de <strong>minimale</strong> jaren die u redelijkerwijs van
            zo'n toestel mag verwachten. Door met die ondergrens te rekenen, maakt u de
            vergelijking eerlijk en vermijdt u dat een toestel op papier goedkoper lijkt dan het in
            werkelijkheid is.
          </p>
          <p style={styles.uitlegP}>
            Het is goed mogelijk dat de toestellen in de praktijk <strong>langer</strong> meegaan.
            Nieuwe toestellen blijven vaak 4 tot 6 jaar bruikbaar, refurbished toestellen 3 tot 5
            jaar. Gaan ze langer mee, dan valt de werkelijke kost per jaar gunstiger uit dan deze
            simulatie toont. De rekenhulp geeft dus een veilige bovengrens van de kost, geen
            verrassing achteraf.
          </p>

          <h3 style={styles.uitlegH}>Stap 2 — de risicokost en de rol van garantie</h3>
          <p style={styles.uitlegP}>
            Elk gebruiksjaar brengt een risico op extra uitgaven mee: een nieuwe batterij, een
            herstelling, extra ICT-ondersteuning, tijdelijke uitval of versnelde veroudering. We
            schatten dat risico op een percentage van de aankoopprijs per jaar: 10% bij een nieuw
            toestel en 15% bij een refurbished toestel, dat doorgaans gevoeliger is voor extra
            kosten. Maar zolang het toestel onder
            garantie valt, draagt de school dat risico niet, want de leverancier vangt het op.
            Daarom telt enkel het risico van de jaren <strong>na</strong> de garantie mee.
          </p>
          <p style={styles.uitlegP}>
            Het aantal onbeschermde jaren is dus de levensduur min het aantal garantiejaren. Drie
            jaar garantie op een nieuw toestel van 4 jaar laat één onbeschermd jaar over, en dus
            één jaar risicokost. Een langere garantie verlaagt de risicokost en maakt het toestel
            in deze beoordeling aantrekkelijker.
          </p>
          <div style={styles.formuleBox}>Onbeschermde jaren = levensduur − garantiejaren (minimaal 0)</div>
          <div style={styles.formuleBox}>Risicokost = risicopercentage × aankoopprijs × onbeschermde jaren</div>
          <div style={styles.formuleBox}>Risicopercentage: 10% bij nieuw, 15% bij refurbished</div>

          <h3 style={styles.uitlegH}>Stap 3 — de totale kost</h3>
          <p style={styles.uitlegP}>
            De totale kost is de aankoopprijs plus de opgebouwde risicokost. Zo verwerkt u het
            verwachte onderhoud eerlijk in de prijs.
          </p>
          <div style={styles.formuleBox}>Totale kost = aankoopprijs + risicokost</div>

          <h3 style={styles.uitlegH}>Stap 4 — de kost per bruikbaar jaar</h3>
          <p style={styles.uitlegP}>
            Tot slot delen we de totale kost door het aantal bruikbare jaren. Het resultaat is wat
            het toestel u gemiddeld per jaar kost. Dat ene cijfer maakt toestellen met een
            verschillende prijs, garantie en levensduur onderling vergelijkbaar.
          </p>
          <div style={styles.formuleBox}>Kost per bruikbaar jaar = totale kost ÷ levensduur</div>

          <h3 style={styles.uitlegH}>Een voorbeeld</h3>
          <p style={styles.uitlegP}>
            Een nieuw toestel van € 650 met 3 jaar garantie gaat 4 jaar mee. Eén jaar valt buiten
            de garantie, dus de risicokost is 10% × € 650 × 1 = € 65. De totale kost wordt € 715,
            gedeeld door 4 jaar, ofwel € 178,75 per jaar.
          </p>
          <p style={styles.uitlegP}>
            Een refurbished toestel van € 420 met 1 jaar garantie gaat 3 jaar mee. Twee jaar vallen
            buiten de garantie, dus de risicokost is 15% × € 420 × 2 = € 126. De totale kost wordt
            € 546, gedeeld door 3 jaar, ofwel € 182,00 per jaar. In dit voorbeeld is het nieuwe
            toestel per bruikbaar jaar dus net de goedkopere keuze, ondanks de hogere aankoopprijs.
          </p>
        </section>
        )}
      </div>
    </div>
  );
}
