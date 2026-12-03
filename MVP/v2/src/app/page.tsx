import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Check je <span className="text-blue-600">Schijnzelfstandigheid</span> in 3 minuten
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              AI-powered risico analyse volgens de Wet DBA. 
              Krijg direct concrete actiepunten en verbeterpunten.
            </p>
            <Link 
              href="/vragenlijst"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Start Gratis Check →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-xl font-bold mb-3">AI Analyse</h3>
              <p className="text-gray-600">
                Geavanceerde AI analyseert je situatie volgens de laatste DBA criteria
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-3">Risicoscore</h3>
              <p className="text-gray-600">
                Krijg een duidelijke score van 0-100% met breakdown per categorie
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-xl font-bold mb-3">Actieplan</h3>
              <p className="text-gray-600">
                Concrete stappen en contract templates om je risico te verlagen
              </p>
            </div>
          </div>

          <div className="mt-16 p-8 bg-blue-50 rounded-2xl">
            <p className="text-sm text-gray-600 mb-4">Vertrouwd door ZZP'ers</p>
            <div className="flex justify-center items-center gap-8 flex-wrap">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">500+</div>
                <div className="text-sm text-gray-600">Checks uitgevoerd</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">4.8★</div>
                <div className="text-sm text-gray-600">Gemiddelde score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">100%</div>
                <div className="text-sm text-gray-600">Gratis</div>
              </div>
            </div>
          </div>

          <div className="mt-12 text-sm text-gray-500">
            <p>⚠️ Dit is geen juridisch advies. Raadpleeg altijd een specialist bij twijfel.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
