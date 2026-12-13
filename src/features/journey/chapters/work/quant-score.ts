/* Scoring and indicators adapted from QuantumTrade at c1d8699.
MIT License

Copyright (c) 2026 PalashKulkarni

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

export type MarketBar = {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
  sma50?: number;
  vwap?: number;
  bbUpper?: number;
  bbLower?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
};

export type AgentDecision = {
  agent: string;
  action: "BUY" | "SELL" | "HOLD";
  confidence: number;
  probabilities: Record<string, number>;
  explanation: string;
};

type Action = "BUY" | "SELL" | "HOLD";

export function scoreMarket(symbol: string, rawBars: MarketBar[]) {
  const bars = enrichBars(rawBars);
  const latest = bars.at(-1);
  const previous = bars.at(-2);
  if (!latest || !previous) {
    throw new Error("Not enough market data to analyze");
  }

  const returns = pctReturns(bars);
  const trend20 = latest.close / bars[Math.max(0, bars.length - 21)].close - 1;
  const trend60 = latest.close / bars[Math.max(0, bars.length - 61)].close - 1;
  const realizedVol = stddev(returns.slice(-30)) * Math.sqrt(252);
  const volumeRatio = latest.volume / Math.max(1, average(bars.slice(-30).map((bar) => bar.volume)));
  const rsi = latest.rsi ?? 50;
  const macdSpread = (latest.macd ?? 0) - (latest.macdSignal ?? 0);
  const vwapDistance = latest.vwap ? latest.close / latest.vwap - 1 : 0;
  const bollingerPosition = latest.bbUpper && latest.bbLower ? (latest.close - latest.bbLower) / Math.max(0.001, latest.bbUpper - latest.bbLower) : 0.5;
  const sentimentScore = inferSentimentFromTape({ trend20, trend60, volumeRatio, rsi, macdSpread });
  const regime = detectRegime(trend60, realizedVol);
  const agents = buildAgentDecisions({ trend20, trend60, realizedVol, volumeRatio, rsi, macdSpread, vwapDistance, bollingerPosition, sentimentScore, regime });
  const actionScores = aggregateAgents(agents);
  const action = Object.entries(actionScores).sort((a, b) => b[1] - a[1])[0][0] as Action;
  const confidence = clamp(actionScores[action] / Math.max(0.001, Object.values(actionScores).reduce((sum, score) => sum + score, 0)), 0.34, 0.94);
  return {latest, agents, action, confidence, actionScores, regime, realizedVol,
    explanation: explainDecision({ action, confidence, symbol, rsi, trend20, realizedVol, volumeRatio, sentimentScore, regime, vwapDistance })};
}

function buildAgentDecisions(input: {
  trend20: number;
  trend60: number;
  realizedVol: number;
  volumeRatio: number;
  rsi: number;
  macdSpread: number;
  vwapDistance: number;
  bollingerPosition: number;
  sentimentScore: number;
  regime: string;
}): AgentDecision[] {
  return [
    agent("momentum", input.trend20 > 0.015 && input.macdSpread > 0 ? "BUY" : input.trend20 < -0.015 && input.macdSpread < 0 ? "SELL" : "HOLD", clamp(0.48 + Math.abs(input.trend20) * 8 + Math.abs(input.macdSpread) * 0.08, 0.45, 0.88), `20-period trend is ${(input.trend20 * 100).toFixed(2)}% and MACD spread is ${input.macdSpread.toFixed(3)}.`),
    agent("mean_reversion", input.rsi < 35 || input.bollingerPosition < 0.18 ? "BUY" : input.rsi > 68 || input.bollingerPosition > 0.88 ? "SELL" : "HOLD", clamp(0.42 + Math.abs(input.rsi - 50) / 55, 0.42, 0.82), `RSI is ${input.rsi.toFixed(1)} and Bollinger location is ${(input.bollingerPosition * 100).toFixed(0)}%.`),
    agent("volatility", input.realizedVol > 0.38 ? "HOLD" : input.trend20 > 0 ? "BUY" : "HOLD", clamp(0.46 + input.realizedVol, 0.46, 0.86), `Realized volatility is ${(input.realizedVol * 100).toFixed(1)}%.`),
    agent("sentiment", input.sentimentScore > 0.18 ? "BUY" : input.sentimentScore < -0.18 ? "SELL" : "HOLD", clamp(0.5 + Math.abs(input.sentimentScore) * 0.35, 0.5, 0.84), `Tape-implied sentiment score is ${(input.sentimentScore * 100).toFixed(0)}.`),
    agent("risk_manager", input.realizedVol > 0.45 || input.regime === "high_volatility" ? "HOLD" : "HOLD", clamp(0.52 + input.realizedVol * 0.55, 0.52, 0.88), `Risk model sees ${input.regime.replace("_", " ")} with volume ratio ${input.volumeRatio.toFixed(2)}x.`),
    agent("portfolio_allocation", input.regime === "bull_market" ? "BUY" : input.regime === "bear_market" ? "SELL" : "HOLD", 0.58, `Allocation model adapts to ${input.regime.replace("_", " ")}.`),
    agent("macro", input.realizedVol > 0.35 ? "HOLD" : "HOLD", 0.55, "Macro proxy remains neutral because no external macro feed is configured."),
    agent("forecasting", input.trend60 > 0 && input.vwapDistance > 0 ? "BUY" : input.trend60 < 0 && input.vwapDistance < 0 ? "SELL" : "HOLD", clamp(0.5 + Math.abs(input.trend60) * 4, 0.5, 0.82), `Sequence proxy uses 60-period trend ${(input.trend60 * 100).toFixed(2)}% and VWAP distance ${(input.vwapDistance * 100).toFixed(2)}%.`)
  ];
}

function agent(name: string, action: Action, confidence: number, explanation: string): AgentDecision {
  const remaining = 1 - confidence;
  return {
    agent: name,
    action,
    confidence,
    probabilities: {
      BUY: action === "BUY" ? confidence : remaining / 2,
      SELL: action === "SELL" ? confidence : remaining / 2,
      HOLD: action === "HOLD" ? confidence : remaining / 2
    },
    explanation
  };
}

export const ruleWeights: Readonly<Record<string, number>> = { momentum: 1.2, mean_reversion: 0.95, volatility: 1.05, sentiment: 0.85, risk_manager: 1.25, portfolio_allocation: 0.9, macro: 0.7, forecasting: 1.1 };

function aggregateAgents(agents: AgentDecision[]): Record<Action, number> {
  return agents.reduce(
    (scores, item) => {
      scores[item.action] += item.confidence * (ruleWeights[item.agent] ?? 1);
      return scores;
    },
    { BUY: 0, SELL: 0, HOLD: 0 } as Record<Action, number>
  );
}

function detectRegime(trend60: number, vol: number): string {
  if (vol > 0.42) return "high_volatility";
  if (trend60 > 0.045) return "bull_market";
  if (trend60 < -0.045) return "bear_market";
  return "sideways_market";
}

function inferSentimentFromTape(input: { trend20: number; trend60: number; volumeRatio: number; rsi: number; macdSpread: number }): number {
  return clamp(input.trend20 * 4 + input.trend60 * 2 + (input.volumeRatio - 1) * 0.12 + (input.rsi - 50) / 120 + Math.sign(input.macdSpread) * 0.08, -0.9, 0.9);
}

function explainDecision(input: { action: Action; confidence: number; symbol: string; rsi: number; trend20: number; realizedVol: number; volumeRatio: number; sentimentScore: number; regime: string; vwapDistance: number }): string {
  return `${input.action} selected for ${input.symbol} with ${(input.confidence * 100).toFixed(0)}% ensemble confidence because 20-period momentum is ${(input.trend20 * 100).toFixed(2)}%, RSI is ${input.rsi.toFixed(1)}, tape-implied sentiment contributes ${(input.sentimentScore * 100).toFixed(0)}%, and VWAP distance is ${(input.vwapDistance * 100).toFixed(2)}%. Regime is ${input.regime.replace("_", " ")} with realized volatility at ${(input.realizedVol * 100).toFixed(1)}% and volume running ${input.volumeRatio.toFixed(2)}x recent average.`;
}

function pctReturns(bars: MarketBar[]): number[] {
  return bars.slice(1).map((bar, index) => bar.close / bars[index].close - 1);
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
}

function stddev(values: number[]): number {
  const mean = average(values);
  return Math.sqrt(average(values.map((value) => (value - mean) ** 2)));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function enrichBars(bars: MarketBar[]): MarketBar[] {
  let cumulativePv = 0;
  let cumulativeVolume = 0;
  return bars.map((bar, index) => {
    const closeSlice = bars.slice(Math.max(0, index - 49), index + 1).map((item) => item.close);
    const ema20 = emaAt(bars, index, 20);
    const sma50 = average(closeSlice);
    const basisSlice = bars.slice(Math.max(0, index - 19), index + 1).map((item) => item.close);
    const basis = average(basisSlice);
    const sigma = stddev(basisSlice);
    cumulativePv += bar.close * bar.volume;
    cumulativeVolume += bar.volume;
    const prev = bars[index - 1]?.close ?? bar.close;
    const momentum = bar.close - prev;
    return {
      ...bar,
      ema20,
      sma50,
      vwap: cumulativePv / Math.max(1, cumulativeVolume),
      bbUpper: basis + sigma * 2,
      bbLower: basis - sigma * 2,
      rsi: 50 + Math.max(-35, Math.min(35, momentum / Math.max(1, prev) * 1800)),
      macd: emaAt(bars, index, 12) - emaAt(bars, index, 26),
      macdSignal: emaAt(bars, index, 9) - emaAt(bars, index, 18)
    };
  });
}

function emaAt(bars: MarketBar[], index: number, span: number): number {
  const alpha = 2 / (span + 1);
  let ema = bars[0]?.close ?? 0;
  for (let i = 1; i <= index; i += 1) {
    ema = bars[i].close * alpha + ema * (1 - alpha);
  }
  return ema;
}
