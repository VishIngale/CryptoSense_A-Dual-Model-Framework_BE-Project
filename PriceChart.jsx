import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

function PriceChart({ data }) {
  return (
    <>
      {/* Price Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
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
            formatter={(value, name) => {
              if (name === "price") return [`$${value.toFixed(2)}`, "Price"];
              if (name === "volume")
                return [`$${value.toLocaleString()}`, "Volume"];
            }}
          />

          <Line
            type="monotone"
            dataKey="price"
            stroke="#f97316"
            strokeWidth={3}
            dot={false}
            isAnimationActive={true}
            animationDuration={800}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Volume Chart */}
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={data}>
          <XAxis dataKey="time" stroke="#94a3b8" hide />
          <YAxis stroke="#94a3b8" hide />
          <Tooltip />
          <Bar dataKey="volume" fill="#0ea5e9" />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

export default PriceChart;
