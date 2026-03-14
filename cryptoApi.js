// ===============================
// Crypto API Service File
// ===============================

// -------- Historical Chart Data (CoinGecko) --------
export const getHistoricalData = async (coin, days = 7) => {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${coin}/market_chart?vs_currency=usd&days=${days}`,
    );
    if (!response.ok) throw new Error("Failed to fetch historical data");
    const data = await response.json();
    return {
      prices: data.prices || [],
      volumes: data.total_volumes || [],
    };
  } catch (error) {
    console.error("Error fetching historical data:", error);
    return { prices: [], volumes: [] };
  }
};

// -------- Crypto News (NewsAPI) — coin specific --------
export const getCryptoNews = async (coin = "cryptocurrency") => {
  const coinKeywords = {
    bitcoin: "Bitcoin",
    ethereum: "Ethereum",
    solana: "Solana",
  };
  const keyword = coinKeywords[coin] || "cryptocurrency";
  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&sortBy=publishedAt&apiKey=a318d30cba35401a8b49f1dcdae4ce95`,
    );
    if (!response.ok) throw new Error("Failed to fetch news");
    const data = await response.json();
    return data.articles ? data.articles.slice(0, 5) : [];
  } catch (error) {
    console.error("Error fetching crypto news:", error);
    return [];
  }
};

// -------- Single Sentiment Prediction --------
export const getSentimentPrediction = async (text) => {
  const response = await fetch("http://127.0.0.1:8000/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) throw new Error("Sentiment prediction failed");
  return await response.json();
};

// -------- Batch Sentiment Prediction --------
export const getBatchSentimentPrediction = async (texts) => {
  const response = await fetch("http://127.0.0.1:8000/predict-batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts }),
  });
  if (!response.ok) throw new Error("Batch sentiment prediction failed");
  return await response.json();
};

// -------- Hybrid Sentiment Analysis — coin specific --------
export const getHybridAnalysis = async (coin = "bitcoin") => {
  const response = await fetch(
    `http://127.0.0.1:8000/hybrid-analysis?coin=${coin}`,
  );
  if (!response.ok) throw new Error("Hybrid analysis failed");
  return await response.json();
};

// -------- Price Prediction --------
export const getPricePrediction = async (days, coin = "bitcoin") => {
  const response = await fetch("http://127.0.0.1:8000/predict-price", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ days, coin }),
  });
  if (!response.ok) throw new Error("Price prediction failed");
  return await response.json();
};

// -------- Real-Time Crypto Prices (via Backend) --------
export const getCryptoPrices = async () => {
  const response = await fetch("http://127.0.0.1:8000/crypto-prices");
  if (!response.ok) throw new Error("Failed to fetch crypto prices");
  return await response.json();
};

// -------- SHAP Explanation for selected coin --------
export const getShapExplanation = async (coin = "bitcoin") => {
  const response = await fetch(
    `http://127.0.0.1:8000/shap-explanation?coin=${coin}`,
  );
  if (!response.ok) throw new Error("SHAP explanation failed");
  return await response.json();
};

// -------- Ask SHAP a question --------
export const askShapQuestion = async (coin, question) => {
  const response = await fetch("http://127.0.0.1:8000/ask-shap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coin, question }),
  });
  if (!response.ok) throw new Error("Ask SHAP failed");
  return await response.json();
};

// ✅ -------- Send Alert Email --------
export const sendAlertEmail = async (
  toEmail,
  coin,
  target,
  current,
  status,
) => {
  const response = await fetch("http://127.0.0.1:8000/send-alert-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to_email: toEmail,
      coin,
      target,
      current,
      status,
    }),
  });
  if (!response.ok) throw new Error("Email send failed");
  return await response.json();
};
