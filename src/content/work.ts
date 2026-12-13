const github = "https://github.com/PalashKulkarni";
const restaurant = github + "/AI-Assited-Restaurant-Co-Pilot";
const rescue = github + "/Rescuel";
const quantum = github + "/quantumtrade";

export const projectNames = {
  restaurant: "AI-Assisted Restaurant Co-Pilot",
  rescuel: "Rescuel",
  quantumtrade: "QuantumTrade",
  illustrated: "The Illustrated Engineer",
} as const;

export type ExhibitId = keyof typeof projectNames;
export const exhibitOrder = ["restaurant","rescuel","quantumtrade","illustrated"] as const satisfies readonly ExhibitId[];

export const exhibitionIntro = {
  lead: "An exhibition of experiments, applications and ideas brought to life through engineering.",
  context: "From understanding how restaurants operate to exploring road safety, financial markets and more human ways of experiencing the web, each project began with a different question. Together, they represent how I turn curiosity into something tangible.",
} as const;

export const exhibits = {
  restaurant: {
    caption: "Exploring how intelligent software can simplify restaurant operations.",
    name: projectNames.restaurant, index: "01", medium: "Hospitality / AI",
    context: "Collaborative · 48-hour hackathon",
    heading: "From the counter to the kitchen.",
    description: "Our team explored restaurant operations from two perspectives. A staff-facing tool turns an order into a kitchen ticket, and a separate owner app examines menu sales.",
    stack: "React, Node.js tooling, Transformers.js, WebGPU · Python, Streamlit, pandas, NumPy",
    source: restaurant,
    architecture: ["Order → browser worker → menu validation → kitchen ticket", "Menu and sales CSVs → Streamlit → menu analysis"],
    notes: [
      "The React application sends order text to a Web Worker for WebGPU inference. Structured item and quantity pairs are checked against the menu before entering the cart. A confirmed order produces a kitchen ticket that can be exported as JSON.",
      "The Streamlit app computes popularity, contribution margin and co-purchases from sales rows. The React suggestions use a separate set of association rules. The source shows two standalone modules and a local ticket queue.",
      "The exhibit uses simulated parses and a synthetic menu. It reproduces the ticket arithmetic and the source price model, whose elasticity is an assumption. The source regression fits and predicts on the same item table.",
    ],
    evidence: [{label:"Staff application",href:restaurant+"/tree/main/Module%202%20Node.js%20%2B%20React"},{label:"Owner analytics source",href:restaurant+"/blob/main/Module%201%20Streamlit/app.py"}],
  },
  rescuel: {
    caption: "Exploring technology that could make emergency response more accessible.",
    name: projectNames.rescuel, index: "02", medium: "Mobility / Safety",
    context: "Collaborative · IIT Madras hackathon",
    heading: "A decision after impact.",
    description: "A road-safety prototype for motorcyclists. The ride interface explores how a suspected impact can become a clear decision while the rider still has a way to cancel.",
    stack: "React Native, Expo, TypeScript · Flask and Twilio integration",
    source: rescue,
    architecture: ["Native ride sensors → heuristic check → countdown → rider decision", "Separate web app → Flask → configured dispatch providers"],
    notes: [
      "The native project tracks motion and location, combines threshold checks with GPS context, and supports manual SOS. Local events can queue for retry when connectivity returns. Native SMS and dialer fallbacks depend on device and service availability.",
      "The separate web client uses Leaflet and route services. The Flask backend contains a Twilio integration. The exhibit uses fictional telemetry and re-creates the decision flow locally. Crash accuracy and emergency delivery have not been independently verified.",
      "Palash’s public commit records changes to the speed gauge, home screen, SOS interfaces and project documentation. Rescuel is a team project.",
    ],
    evidence: [{label:"Palash’s UI and documentation changes",href:rescue+"/commit/449197c"},{label:"Native crash detector",href:rescue+"/blob/main/src/services/crashDetection.service.ts"}],
  },
  quantumtrade: {
    caption: "An experiment in financial markets, machine learning and decision-making.",
    name: projectNames.quantumtrade, index: "03", medium: "Markets / Research",
    context: "Independent · Experimental prototype",
    heading: "Anatomy of a signal.",
    description: "A research terminal for financial markets and paper trading. The exhibit traces how its browser rules weigh two contrasting synthetic histories.",
    stack: "Next.js, TypeScript · FastAPI, pandas, NumPy",
    source: quantum,
    architecture: ["Synthetic candles → TypeScript indicators → eight weighted rules → illustrative signal", "Separate Python service → market pipeline → six-rule ensemble, backtests and paper fills"],
    notes: [
      "The browser engine computes indicator proxies and combines eight rule votes. Each vote contributes its rule weight multiplied by its score to the selected action. The exhibit divides the winning points by all points to show score share. The RSI proxy adds 1,800 times the last single-session return to 50 and caps the result at 15 and 85. VWAP accumulates close times volume from session one. The chart shows up to 48 recent candles.",
      "The FastAPI backend has a separate six-rule Python engine, a market-data pipeline, portfolio analytics, chronological backtests and simulated paper fills. Those paths use different rules from this exhibit.",
      "The exhibit runs the browser engine on a fixed synthetic history. Its warm-up gate requires 61 bars for the 60-period comparison. There is no evidence here of predictive accuracy or profitable execution.",
    ],
    evidence: [{label:"Original browser engine",href:quantum+"/blob/c1d8699a55a190f9f7dd27e10869f64df1a934f1/frontend/lib/quant-engine.ts"},{label:"MIT notice",href:"/illustrated/notices/quantumtrade.txt"}],
  },
  illustrated: {
    caption: "An exploration of how engineering and storytelling can share the same canvas.",
    name: projectNames.illustrated, index: "04", medium: "Design / Engineering",
    context: "Ongoing · Creative portfolio",
    heading: "The portfolio, layer by layer.",
    description: "Editorial typography, illustrated performances and timed dialogue come together in the website you’re exploring.",
    stack: "Next.js App Router, React, TypeScript · Transparent WebM and timed dialogue",
    architecture: ["Flow take → colour key → transparent video and stills → media-clock dialogue", "Chapter visibility → one active decoder → held resting frame"],
    notes: [
      "Server-rendered chapters keep editorial content, links and stage summaries in HTML. A passive scroll listener advances the visible exhibit.",
      "Complete takes carry the character motion. The media clock selects dialogue, and a chosen endpoint hands off to a matching still.",
      "Separate chapter and exhibit visits control replay and share one active player. Reduced motion uses still images and readable dialogue.",
    ],
    evidence: [],
  },
} as const;

