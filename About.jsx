const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-8 py-16">
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <h1 className="text-4xl font-bold mb-10 text-center">
          About CryptoSense
        </h1>

        {/* Project Overview */}
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold mb-4 text-orange-400">
            📌 Project Overview
          </h2>

          <p className="text-gray-300 leading-relaxed">
            CryptoSense is a cryptocurrency analytics platform designed to
            provide real-time price tracking, market sentiment analysis, and
            intelligent alert systems. This project helps users understand
            crypto market trends and make informed decisions using data
            visualization and sentiment insights.
          </p>
        </div>

        {/* Features */}
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold mb-4 text-orange-400">
            🚀 Key Features
          </h2>

          <ul className="list-disc list-inside space-y-3 text-gray-300">
            <li>Real-time cryptocurrency price tracking</li>
            <li>Interactive price trend charts</li>
            <li>Market sentiment analysis visualization</li>
            <li>Smart price & sentiment alerts</li>
            <li>Responsive modern UI design</li>
          </ul>
        </div>

        {/* Tech Stack */}
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg mb-10">
          <h2 className="text-2xl font-semibold mb-4 text-orange-400">
            🛠 Tech Stack
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-300">
            <div>
              <h3 className="font-semibold mb-2">Frontend</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>React.js</li>
                <li>Tailwind CSS</li>
                <li>Recharts / Chart Library</li>
                <li>React Router</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Backend (Planned)</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>Node.js</li>
                <li>Express.js</li>
                <li>MongoDB</li>
                <li>Crypto API Integration</li>
                <li>Sentiment Analysis (NLP)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Future Scope */}
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-orange-400">
            🔮 Future Enhancements
          </h2>

          <ul className="list-disc list-inside space-y-3 text-gray-300">
            <li>AI-based price prediction model</li>
            <li>Email & SMS alert notifications</li>
            <li>User authentication & portfolio tracking</li>
            <li>Advanced sentiment NLP model</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;
