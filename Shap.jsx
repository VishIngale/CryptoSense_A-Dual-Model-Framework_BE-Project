import { useState, useEffect } from "react";
import { getShapExplanation, askShapQuestion } from "../services/cryptoApi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";

const Shap = () => {
  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [shapData, setShapData] = useState(null);
  const [loadingShap, setLoadingShap] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  // Fetch SHAP explanation when coin changes
  useEffect(() => {
    const fetchShap = async () => {
      setLoadingShap(true);
      setShapData(null);
      setAnswer("");
      try {
        const data = await getShapExplanation(selectedCoin);
        setShapData(data);
      } catch (error) {
        console.error("SHAP fetch error:", error);
      } finally {
        setLoadingShap(false);
      }
    };
    fetchShap();
  }, [selectedCoin]);

  // Handle question submission
  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoadingAnswer(true);
    setAnswer("");
    try {
      const result = await askShapQuestion(selectedCoin, question);
      setAnswer(result.answer);
    } catch (error) {
      console.error("Ask SHAP error:", error);
      setAnswer("Sorry, could not get an answer. Please try again.");
    } finally {
      setLoadingAnswer(false);
    }
  };

  // Prepare chart data from shap_features
  const chartData = shapData
    ? shapData.shap_features.map((f) => ({
        name: f.feature,
        value: f.shap_value,
        importance: f.importance,
        current: f.current_value,
      }))
    : [];

  // Overall signal
  const totalShap = chartData.reduce((sum, d) => sum + d.value, 0);
  const isBullish = totalShap > 0;

  return (
    <div className="min-h-screen bg-slate-900 text-white p-10">
      <h2 className="text-3xl font-bold mb-2">🧠 SHAP AI Explainability</h2>
      <p className="text-gray-400 mb-8">
        Understand what factors are driving cryptocurrency price movements using
        AI explainability.
      </p>

      {/* Coin Selector */}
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

      {/* Loading */}
      {loadingShap && (
        <p className="text-yellow-400 animate-pulse mb-6">
          Running SHAP analysis...
        </p>
      )}

      {shapData && !loadingShap && (
        <>
          {/* Overall Signal Badge */}
          <div className="mb-6">
            <span
              className={`px-5 py-2 rounded-full font-bold text-lg ${
                isBullish ? "bg-green-600 text-white" : "bg-red-600 text-white"
              }`}
            >
              {isBullish ? "📈 BULLISH Signal" : "📉 BEARISH Signal"} —{" "}
              {selectedCoin.toUpperCase()}
            </span>
          </div>

          {/* SHAP Bar Chart */}
          <div className="bg-slate-800 p-6 rounded-xl shadow-lg mb-8">
            <h3 className="text-xl font-semibold mb-1">
              📊 Feature Influence Chart
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Positive bars push price UP — Negative bars push price DOWN
            </p>

            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 140, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  tickFormatter={(v) => v.toFixed(2)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#94a3b8"
                  width={135}
                  tick={{ fontSize: 13 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                  }}
                  formatter={(value, name) => [
                    value.toFixed(4),
                    "SHAP Influence",
                  ]}
                />
                <ReferenceLine x={0} stroke="#64748b" strokeWidth={2} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.value >= 0 ? "#22c55e" : "#ef4444"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Feature Details Table */}
          <div className="bg-slate-800 p-6 rounded-xl shadow-lg mb-8">
            <h3 className="text-xl font-semibold mb-4">📋 Feature Details</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-slate-700">
                    <th className="text-left py-2 pr-6">Feature</th>
                    <th className="text-left py-2 pr-6">Current Value</th>
                    <th className="text-left py-2 pr-6">SHAP Influence</th>
                    <th className="text-left py-2">Direction</th>
                  </tr>
                </thead>
                <tbody>
                  {shapData.shap_features.map((f, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-700 hover:bg-slate-700 transition"
                    >
                      <td className="py-3 pr-6 font-medium">{f.feature}</td>
                      <td className="py-3 pr-6 text-gray-300">
                        {f.current_value}
                      </td>
                      <td
                        className={`py-3 pr-6 font-semibold ${
                          f.shap_value >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {f.shap_value >= 0 ? "+" : ""}
                        {f.shap_value}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            f.shap_value >= 0
                              ? "bg-green-900 text-green-300"
                              : "bg-red-900 text-red-300"
                          }`}
                        >
                          {f.shap_value >= 0 ? "▲ UP" : "▼ DOWN"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Plain English Explanation */}
          <div className="bg-slate-800 p-6 rounded-xl shadow-lg mb-8">
            <h3 className="text-xl font-semibold mb-3">
              💬 Plain English Explanation
            </h3>
            <p className="text-gray-300 leading-relaxed text-base">
              {shapData.explanation}
            </p>
          </div>

          {/* Ask a Question */}
          <div className="bg-slate-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold mb-2">
              ❓ Ask About {selectedCoin.toUpperCase()}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Ask anything about what is driving this coin's price. Example:
              "Why is Bitcoin going up?", "What is the sentiment?", "Is it
              bullish?"
            </p>

            <div className="flex gap-4 mb-4">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                placeholder="Type your question here..."
                className="flex-1 bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-600 focus:outline-none focus:border-orange-400"
              />
              <button
                onClick={handleAsk}
                disabled={loadingAnswer}
                className="bg-orange-400 px-6 py-2 rounded-lg font-semibold hover:bg-orange-500 transition disabled:opacity-50"
              >
                {loadingAnswer ? "Thinking..." : "Ask"}
              </button>
            </div>

            {/* Suggested Questions */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                "Why is price moving?",
                "What is the sentiment?",
                "Is it bullish or bearish?",
                "What is the fear greed index?",
                "What is the top factor?",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setQuestion(q)}
                  className="bg-slate-700 text-gray-300 px-3 py-1 rounded-full text-sm hover:bg-slate-600 transition"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Answer */}
            {answer && (
              <div className="bg-slate-700 p-4 rounded-xl mt-2">
                <p className="text-gray-200 leading-relaxed">{answer}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Shap;
