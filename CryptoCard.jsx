function CryptoCard({ name, price, change }) {
  const isPositive = change >= 0;

  return (
    <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl w-64 transition transform hover:scale-105 hover:shadow-2xl">
      <h3 className="text-xl font-semibold mb-2 text-slate-200">{name}</h3>

      <p className="text-2xl font-bold mb-2">${price}</p>

      <p
        className={`font-semibold ${
          isPositive ? "text-green-400" : "text-red-400"
        }`}
      >
        {change}%
      </p>
    </div>
  );
}

export default CryptoCard;
