import { useEffect, useState } from "react";
import {
  getCryptoNews,
  getBatchSentimentPrediction,
  getHybridAnalysis,
} from "../services/cryptoApi";
import SentimentChart from "../components/dashboard/SentimentChart";
import SentimentOverview from "../components/dashboard/SentimentOverview";

function Sentiment() {
  // ✅ Coin selector state
  const [selectedCoin, setSelectedCoin] = useState("bitcoin");

  const [news, setNews] = useState([]);
  const [score, setScore] = useState(0);
  const [trendData, setTrendData] = useState([]);
  const [positiveCount, setPositiveCount] = useState(0);
  const [negativeCount, setNegativeCount] = useState(0);
  const [hybridData, setHybridData] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ===============================
     ML SENTIMENT CALCULATION
  =============================== */
  const calculateSentiment = async (articles) => {
    try {
      if (!articles || articles.length === 0) return;

      const titles = articles.map((article) => article.title);
      const predictions = await getBatchSentimentPrediction(titles);

      let weightedScore = 0;
      let positive = 0;
      let negative = 0;

      const trend = predictions.map((result, index) => {
        const confidenceWeight = result.confidence / 100;

        if (result.sentiment === "positive") {
          weightedScore += confidenceWeight;
          positive++;
        } else if (result.sentiment === "negative") {
          weightedScore -= confidenceWeight;
          negative++;
        }

        return {
          time: `News ${index + 1}`,
          sentiment:
            result.sentiment === "positive"
              ? confidenceWeight
              : result.sentiment === "negative"
                ? -confidenceWeight
                : 0,
        };
      });

      const normalizedScore =
        predictions.length > 0 ? (weightedScore / predictions.length) * 100 : 0;

      setScore(Number(normalizedScore.toFixed(2)));
      setTrendData(trend);
      setPositiveCount(positive);
      setNegativeCount(negative);
    } catch (error) {
      console.error("Batch sentiment error:", error);
    }
  };

  /* ===============================
     FETCH ALL DATA — re-runs on coin change
  =============================== */
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      setScore(0);
      setTrendData([]);
      setPositiveCount(0);
      setNegativeCount(0);
      setHybridData(null);

      try {
        // ✅ Fetch coin-specific news
        const [newsData, hybrid] = await Promise.all([
          getCryptoNews(selectedCoin),
          getHybridAnalysis(selectedCoin),
        ]);

        setNews(newsData);
        setHybridData(hybrid);
        await calculateSentiment(newsData);
      } catch (error) {
        console.error("Data fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [selectedCoin]); // ✅ re-runs when coin changes

  /* ===============================
     ✅ FIXED RECOMMENDATION LOGIC
  =============================== */
  const getRecommendation = () => {
    if (score >= 50) return "STRONG BUY 🚀🚀";
    if (score >= 20) return "BUY 📈";
    if (score > -20 && score < 20) return "NEUTRAL ⚖️";
    if (score <= -50) return "STRONG SELL 🚨";
    if (score <= -20) return "SELL 🔻";
    return "HOLD ⏳";
  };

  const coinLabels = {
    bitcoin: "Bitcoin",
    ethereum: "Ethereum",
    solana: "Solana",
  };

  return (
    <div className="p-8 text-white bg-slate-900 min-h-screen">
      <h2 className="text-3xl font-bold mb-2">Market Sentiment Analysis</h2>
      <p className="text-gray-400 mb-6">
        Real-time sentiment analysis powered by ML model on latest crypto news.
      </p>

      {/* ✅ Coin Selector */}
      <div className="mb-6">
        <label className="mr-4 font-semibold">Select Coin:</label>
        <select
          value={selectedCoin}
          onChange={(e) => setSelectedCoin(e.target.value)}
          className="bg-slate-800 text-white px-4 py-2 rounded-lg border border-slate-600"
        >
          <option value="bitcoin">Bitcoin</option>
          <option value="ethereum">Ethereum</option>
          <option value="solana">Solana</option>
        </select>
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-yellow-400 animate-pulse mb-6">
          Analyzing {coinLabels[selectedCoin]} sentiment...
        </p>
      )}

      {!loading && (
        <>
          {/* ✅ Hybrid AI Box — now coin specific */}
          {hybridData && (
            <div className="bg-purple-900 p-5 rounded-xl mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">
                  🤖 AI Hybrid Market Signal — {coinLabels[selectedCoin]}
                </h3>
                <p className="text-3xl font-bold text-purple-200">
                  {hybridData.signal}
                </p>
                <p className="text-gray-300 text-sm mt-1">
                  Hybrid Score: {hybridData.hybrid_score}
                </p>
              </div>
              <div className="text-right text-sm text-gray-400 space-y-1">
                <p>Social: {hybridData.avg_social_sentiment}</p>
                <p>News: {hybridData.avg_news_sentiment}</p>
                <p>Fear/Greed: {hybridData.avg_fear_greed}</p>
                <p>RSI: {hybridData.avg_rsi}</p>
              </div>
            </div>
          )}

          {/* ✅ Sentiment Score + Progress Bar */}
          <div className="bg-slate-800 p-5 rounded-xl mb-5">
            <h3 className="text-lg font-semibold mb-3">
              📊 Sentiment Score — {coinLabels[selectedCoin]} News
            </h3>

            <div className="flex items-center gap-6 mb-3">
              <p className="text-4xl font-bold">{score}%</p>
              <span
                className={`px-4 py-1 rounded-full font-semibold text-sm ${
                  score >= 20
                    ? "bg-green-600"
                    : score <= -20
                      ? "bg-red-600"
                      : "bg-yellow-600"
                }`}
              >
                {getRecommendation()}
              </span>
            </div>

            <p className="text-sm text-gray-400 mb-2">
              Sentiment Strength: {Math.abs(score)}%
            </p>

            <div className="w-full bg-slate-700 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${
                  score >= 0 ? "bg-green-500" : "bg-red-500"
                }`}
                style={{ width: `${Math.min(Math.abs(score), 100)}%` }}
              />
            </div>

            {/* AI Insight */}
            <div className="mt-3 p-3 bg-slate-700 rounded-lg text-sm text-gray-300">
              {positiveCount > negativeCount && (
                <p>
                  📊 {coinLabels[selectedCoin]} news sentiment is driven by
                  positive momentum. ({positiveCount} positive / {negativeCount}{" "}
                  negative)
                </p>
              )}
              {negativeCount > positiveCount && (
                <p>
                  ⚠️ Negative news dominance detected for{" "}
                  {coinLabels[selectedCoin]}. ({positiveCount} positive /{" "}
                  {negativeCount} negative)
                </p>
              )}
              {positiveCount === negativeCount && (
                <p>
                  ⚖️ {coinLabels[selectedCoin]} sentiment is balanced. No
                  dominant signal detected.
                </p>
              )}
            </div>
          </div>

          {/* ✅ Charts side by side — compact */}
          <div className="grid grid-cols-2 gap-5 mb-5">
            <div className="bg-slate-800 p-4 rounded-xl">
              <h3 className="text-base font-semibold mb-3">
                🥧 Sentiment Overview
              </h3>
              <SentimentOverview
                positive={positiveCount}
                negative={negativeCount}
              />
            </div>

            <div className="bg-slate-800 p-4 rounded-xl">
              <h3 className="text-base font-semibold mb-3">
                📈 Sentiment Trend
              </h3>
              <SentimentChart data={trendData} />
            </div>
          </div>

          {/* ✅ News — coin specific */}
          <div className="bg-slate-800 p-5 rounded-xl">
            <h3 className="text-lg font-semibold mb-4">
              📰 Latest {coinLabels[selectedCoin]} News
            </h3>

            {news.length === 0 && (
              <p className="text-gray-400">No news found.</p>
            )}

            {news.map((item, index) => (
              <div
                key={index}
                className="mb-3 border-b border-slate-700 pb-3 flex items-start gap-3"
              >
                <span className="text-orange-400 font-bold text-sm mt-0.5">
                  {index + 1}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-orange-400 text-sm leading-relaxed transition"
                >
                  {item.title}
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Sentiment;
