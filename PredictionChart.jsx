import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function PredictionChart({ historicalData, prediction, selectedDays }) {
  if (!prediction || historicalData.length === 0) return null;

  const lastPoint = historicalData[historicalData.length - 1];

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + selectedDays);

  const chartData = [
    {
      time: lastPoint.time,
      price: lastPoint.price,
    },
    {
      time: futureDate.toLocaleDateString(),
      price: prediction.predicted_price,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="time" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />

        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            borderRadius: "10px",
            border: "none",
          }}
          labelStyle={{ color: "#f97316" }}
          formatter={(value) => [`$${value.toFixed(2)}`, "Price"]}
        />

        {/* Line connecting last real price to predicted */}
        <Line
          type="monotone"
          dataKey="price"
          stroke="#eab308"
          strokeWidth={3}
          strokeDasharray="6 6"
          dot={{ r: 6 }}
          isAnimationActive={true}
          animationDuration={800}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default PredictionChart;
