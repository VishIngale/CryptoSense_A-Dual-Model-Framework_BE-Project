import { useContext, useState } from "react";
import { CryptoContext } from "../context/CryptoContext";

const Alerts = () => {
  const {
    alerts,
    addAlert,
    removeAlert,
    triggeredAlert,
    setTriggeredAlert,
    prices,
    toggleEmailNotify, // ✅ new
  } = useContext(CryptoContext);

  const [coin, setCoin] = useState("bitcoin");
  const [value, setValue] = useState("");

  const handleAdd = () => {
    if (!value) return;
    addAlert(coin, value);
    setValue("");
  };

  // Summary counts
  const totalAlerts = alerts.length;
  const aboveCount = alerts.filter((a) => a.status === "ABOVE").length;
  const belowCount = alerts.filter((a) => a.status === "BELOW").length;
  const watchingCount = alerts.filter((a) => a.status === "Active").length;

  return (
    <div className="min-h-screen bg-slate-900 text-white p-10">
      {/* Popup Notification */}
      {triggeredAlert && (
        <div
          className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-xl z-50 flex items-center justify-between gap-4 ${
            triggeredAlert.status === "ABOVE" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          <span className="font-semibold">{triggeredAlert.message}</span>
          <button
            onClick={() => setTriggeredAlert(null)}
            className="text-white font-bold text-lg hover:scale-110 transition"
          >
            ×
          </button>
        </div>
      )}

      <h2 className="text-3xl font-bold mb-6">Smart Alerts</h2>

      {/* Summary Row */}
      {totalAlerts > 0 && (
        <div className="flex gap-4 mb-6">
          <div className="bg-slate-700 px-5 py-3 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{totalAlerts}</p>
            <p className="text-xs text-gray-400 mt-1">Total</p>
          </div>
          <div className="bg-slate-700 px-5 py-3 rounded-xl text-center">
            <p className="text-2xl font-bold text-yellow-400">
              {watchingCount}
            </p>
            <p className="text-xs text-gray-400 mt-1">Watching</p>
          </div>
          <div className="bg-slate-700 px-5 py-3 rounded-xl text-center">
            <p className="text-2xl font-bold text-green-400">{aboveCount}</p>
            <p className="text-xs text-gray-400 mt-1">Above</p>
          </div>
          <div className="bg-slate-700 px-5 py-3 rounded-xl text-center">
            <p className="text-2xl font-bold text-red-400">{belowCount}</p>
            <p className="text-xs text-gray-400 mt-1">Below</p>
          </div>
        </div>
      )}

      {/* Add Alert Form */}
      <div className="bg-slate-800 p-6 rounded-lg mb-6">
        <select
          className="mr-4 bg-slate-700 p-2 rounded"
          value={coin}
          onChange={(e) => setCoin(e.target.value)}
        >
          <option value="bitcoin">Bitcoin</option>
          <option value="ethereum">Ethereum</option>
          <option value="solana">Solana</option>
        </select>

        <input
          type="number"
          placeholder="Enter target price"
          className="bg-slate-700 p-2 rounded mr-4"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />

        <button onClick={handleAdd} className="bg-orange-400 px-4 py-2 rounded">
          Add Alert
        </button>
      </div>

      {/* Alert List */}
      <div className="space-y-4">
        {alerts.length === 0 && (
          <p className="text-gray-400">No alerts added yet.</p>
        )}

        {alerts.map((alert, index) => {
          const currentPrice = prices?.[alert.coin]?.usd;
          const target = Number(alert.value);

          const percentAway = currentPrice
            ? (((currentPrice - target) / target) * 100).toFixed(2)
            : null;

          const progressPercent = currentPrice
            ? Math.min(100, Math.max(0, (currentPrice / target) * 100))
            : 0;

          const isAbove = alert.status === "ABOVE";
          const isBelow = alert.status === "BELOW";

          return (
            <div
              key={index}
              className="bg-slate-800 p-5 rounded-xl flex flex-col gap-3"
            >
              {/* Top row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-lg">
                    {alert.coin.toUpperCase()}
                  </span>

                  {/* Status Badge */}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isAbove
                        ? "bg-green-600 text-white"
                        : isBelow
                          ? "bg-red-600 text-white"
                          : "bg-slate-600 text-gray-300"
                    }`}
                  >
                    {isAbove
                      ? "🚀 ABOVE"
                      : isBelow
                        ? "📉 BELOW"
                        : "⏳ Watching"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* ✅ Email Notification Bell Toggle */}
                  <button
                    onClick={() => toggleEmailNotify(index)}
                    title={
                      alert.emailNotify
                        ? "Email notification ON — click to turn OFF"
                        : "Email notification OFF — click to turn ON"
                    }
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition ${
                      alert.emailNotify
                        ? "bg-orange-500 text-white"
                        : "bg-slate-600 text-gray-400 hover:bg-slate-500"
                    }`}
                  >
                    {alert.emailNotify ? "🔔 Email ON" : "🔕 Email OFF"}
                  </button>

                  <button
                    onClick={() => removeAlert(index)}
                    className="text-red-400 hover:text-red-300 text-sm transition"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Price info row */}
              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-gray-400">Target</p>
                  <p className="font-semibold text-white">
                    ${target.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400">Current</p>
                  <p className="font-semibold text-white">
                    {currentPrice ? `$${currentPrice.toLocaleString()}` : "..."}
                  </p>
                </div>

                {percentAway !== null && (
                  <div>
                    <p className="text-gray-400">Distance</p>
                    <p
                      className={`font-semibold ${
                        parseFloat(percentAway) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {parseFloat(percentAway) >= 0 ? "+" : ""}
                      {percentAway}%
                    </p>
                  </div>
                )}

                {alert.triggeredAt && (
                  <div>
                    <p className="text-gray-400">Triggered</p>
                    <p className="font-semibold text-yellow-400">
                      {alert.triggeredAt}
                    </p>
                  </div>
                )}

                {/* ✅ Email sent indicator */}
                {alert.emailNotify && alert.status !== "Active" && (
                  <div>
                    <p className="text-gray-400">Email</p>
                    <p className="font-semibold text-orange-400 text-xs">
                      ✉️ Sent
                    </p>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>$0</span>
                  <span>Target: ${target.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      isAbove
                        ? "bg-green-500"
                        : isBelow
                          ? "bg-red-500"
                          : "bg-orange-400"
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {progressPercent.toFixed(1)}% of target
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Alerts;
