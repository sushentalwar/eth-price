export default async function handler(req, res) {
  const { symbol = "ETH-USD" } = req.query;

  // Allow CORS for local dev
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      return res.status(502).json({ error: `Yahoo Finance returned ${response.status}` });
    }

    const data   = await response.json();
    const meta   = data?.chart?.result?.[0]?.meta;

    if (!meta) {
      return res.status(502).json({ error: "No data in response" });
    }

    const price        = meta.regularMarketPrice;
    const prevClose    = meta.chartPreviousClose || meta.previousClose;
    const change       = price - prevClose;
    const changePct    = (change / prevClose) * 100;

    return res.status(200).json({ price, change, changePct, symbol });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
