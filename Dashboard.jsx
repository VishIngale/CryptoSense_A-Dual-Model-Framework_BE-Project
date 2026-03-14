import { useContext, useState, useEffect, useCallback } from "react";

import { CryptoContext } from "../context/CryptoContext";

import CryptoCard from "../components/dashboard/CryptoCard";
import PriceChart from "../components/dashboard/PriceChart";
import SentimentChart from "../components/dashboard/SentimentChart";
import { getHistoricalData } from "../services/cryptoApi";
import { getPricePrediction } from "../services/cryptoApi";
import PredictionChart from "../components/dashboard/PredictionChart";

function Dashboard() {
  const { prices, loading, selectedCoin, setSelectedCoin } =
    useContext(CryptoContext);

  //for historical data
  const [historicalData, setHistoricalData] = useState([]);
  const [timeRange, setTimeRange] = useState(7);
  const [historyLoading, setHistoryLoading] = useState(false);

  // separate state for prediction coin
  const [predictionCoin, setPredictionCoin] = useState("bitcoin");

  //model dashboard
  const [selectedDays, setSelectedDays] = useState(1);
  const [prediction, setPrediction] = useState(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);

  const handlePrediction = useCallback(
    async (days) => {
      try {
        setLoadingPrediction(true);
        setSelectedDays(days);
        const result = await getPricePrediction(days, predictionCoin);
        setPrediction(result);
        setLoadingPrediction(false);
      } catch (error) {
        console.error("Prediction error:", error);
        setLoadingPrediction(false);
      }
    },
    [predictionCoin],
  );

  // Auto re-run prediction when predictionCoin changes
  useEffect(() => {
    handlePrediction(selectedDays);
  }, [predictionCoin]);

  //Growth Calculation
  const calculateGrowth = () => {
    if (historicalData.length < 2) return { percent: 0, usd: 0 };
    const first = historicalData[0].price;
    const last = historicalData[historicalData.length - 1].price;
    const percent = (((last - first) / first) * 100).toFixed(2);
    const usd = (last - first).toFixed(2);
    return { percent, usd };
  };

  const { percent, usd } = calculateGrowth();

  // Fetch Historical Data when selectedCoin or timeRange changes
  useEffect(() => {
    const fetchHistory = async () => {
      setHistoryLoading(true);
      const data = await getHistoricalData(selectedCoin, timeRange);
      const formatted = data.prices.map((item, index) => {
        const date = new Date(item[0]);
        return {
          time: date.toLocaleDateString(),
          price: item[1],
          volume: data.volumes[index][1],
        };
      });
      setHistoricalData(formatted);
      setHistoryLoading(false);
    };
    fetchHistory();
  }, [selectedCoin, timeRange]);

  // Full page loading — only on very first load
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <h3 className="text-xl animate-pulse">Loading crypto data...</h3>
      </div>
    );
  }

  // Safe access
  const coinPrice = prices?.[selectedCoin]?.usd;
  const coinChange = prices?.[selectedCoin]?.usd_24h_change;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* HERO SECTION */}
      <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-5xl font-bold mb-6">
            THE MOST SECURE{" "}
            <span className="text-orange-400">CRYPTO ANALYTICS</span>
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl">
            Real-time cryptocurrency price tracking, sentiment analysis, and
            AI-powered future price prediction.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold mb-8 tracking-wide">
          🚀 CryptoSense Dashboard
        </h1>

        {/* Coin Selector — controls CryptoCard + Historical Chart */}
        <div className="mb-8">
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

        {/* Crypto Card */}
        <div className="mb-12">
          <CryptoCard
            name={selectedCoin.toUpperCase()}
            price={coinPrice ? `$${coinPrice}` : "Fetching..."}
            change={coinChange ? coinChange.toFixed(2) : "0"}
          />
        </div>

        {/* PRICE CHART */}
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg mb-12">
          <h3 className="text-xl font-semibold mb-4">📈 Price Trend</h3>

          <div className="mb-4">
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                percent >= 0 ? "bg-green-600" : "bg-red-600"
              }`}
            >
              {percent >= 0 ? "▲" : "▼"} {percent}% (${usd})
            </span>
          </div>

          <div className="mb-4 flex gap-4">
            {[7, 30, 90].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg transition ${
                  timeRange === range
                    ? "bg-orange-500 text-white"
                    : "bg-slate-700 text-gray-300"
                }`}
              >
                {range}D
              </button>
            ))}
          </div>

          {historyLoading ? (
            <p className="text-gray-400 animate-pulse py-8 text-center">
              Loading chart data...
            </p>
          ) : (
            <PriceChart data={historicalData} />
          )}
        </div>

        {/* 🔮 AI PRICE PREDICTION PANEL */}
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg mb-12">
          <h3 className="text-xl font-semibold mb-6">
            🔮 AI Future Price Prediction
          </h3>

          {/* Coin Selector for prediction only */}
          <div className="mb-6">
            <label className="mr-4 font-semibold text-gray-300">
              Predict for Coin:
            </label>
            <select
              value={predictionCoin}
              onChange={(e) => setPredictionCoin(e.target.value)}
              className="bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-500"
            >
              <option value="bitcoin">Bitcoin</option>
              <option value="ethereum">Ethereum</option>
              <option value="solana">Solana</option>
            </select>
          </div>

          {/* Prediction Day Buttons */}
          <div className="flex gap-4 mb-6">
            {[1, 7, 30].map((days) => (
              <button
                key={days}
                onClick={() => handlePrediction(days)}
                className={`px-4 py-2 rounded-lg transition ${
                  selectedDays === days
                    ? "bg-orange-500 text-white"
                    : "bg-slate-700 text-gray-300"
                }`}
              >
                {days} Day
              </button>
            ))}
          </div>

          {/* Loading */}
          {loadingPrediction && (
            <p className="text-yellow-400 animate-pulse">
              Running Deep Learning Model...
            </p>
          )}

          {/* Prediction Result */}
          {prediction && !loadingPrediction && (
            <div className="bg-slate-700 p-6 rounded-xl">
              <p className="text-gray-400 text-sm mb-3">
                Prediction for:{" "}
                <span className="text-orange-400 font-semibold">
                  {predictionCoin.toUpperCase()}
                </span>
              </p>

              <h4 className="text-lg font-semibold mb-2">
                Predicted Price: ${prediction.predicted_price}
              </h4>

              <p
                className={`text-lg font-bold mb-2 ${
                  prediction.trend.includes("UP")
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                Trend: {prediction.trend}
              </p>

              <p className="text-blue-400 font-semibold mb-4">
                Confidence: {prediction.confidence}%
              </p>

              <PredictionChart
                historicalData={historicalData}
                prediction={prediction}
                selectedDays={selectedDays}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
