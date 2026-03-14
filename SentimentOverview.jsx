import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

function SentimentOverview({ positive, negative }) {
  const data = [
    { name: "Positive", value: positive },
    { name: "Negative", value: negative },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie data={data} dataKey="value" outerRadius={80} label>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default SentimentOverview;
