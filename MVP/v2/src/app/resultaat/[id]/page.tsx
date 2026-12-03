'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CategoryScores, RiskLevel } from '@/types';

interface AnalysisData {
  analysisId: string;
  score: number;
  riskLevel: RiskLevel;
  categories: CategoryScores;
  aiMotivation: string[];
  email: string;
}

export default function ResultaatPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(`analysis_${id}`);
    if (stored) {
      setData(JSON.parse(stored));
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <p className="text-gray-600">Laden...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Resultaten niet gevonden</h1>
            <p className="text-gray-600 mb-8">De analyse kon niet worden geladen.</p>
            <Link href="/vragenlijst" className="text-blue-600 hover:text-blue-700 font-medium">
              ← Start nieuwe analyse
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getRiskColor = (level: RiskLevel) => {
    if (level === 'high') return 'bg-red-500';
    if (level === 'medium') return 'bg-orange-500';
    return 'bg-green-500';
  };

  const getRiskLabel = (level: RiskLevel) => {
    if (level === 'high') return 'HOOG RISICO';
    if (level === 'medium') return 'MIDDEN RISICO';
    return 'LAAG RISICO';
  };

  const getCategoryLabel = (key: string) => {
    const labels: Record<string, string> = {
      gezag: 'Gezag',
      persoonlijkeArbeid: 'Persoonlijke arbeid',
      loon: 'Loon',
      ondernemerschap: 'Ondernemerschap'
    };
    return labels[key] || key;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Je Risico Analyse
            </h1>
            
            <div className="flex items-center justify-center gap-6 mb-6">
              <div className="text-center">
                <div className="text-6xl font-bold text-gray-900 mb-2">{data.score}%</div>
                <div className={`inline-block px-4 py-2 rounded-full text-white font-bold text-sm ${getRiskColor(data.riskLevel)}`}>
                  {getRiskLabel(data.riskLevel)}
                </div>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-4 mb-8">
              <div 
                className={`h-4 rounded-full transition-all ${getRiskColor(data.riskLevel)}`}
                style={{ width: `${data.score}%` }}
              />
            </div>
          </div>

          <div className="space-y-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Breakdown per Categorie</h2>
            
            {Object.entries(data.categories).map(([key, category]) => (
              <div key={key} className="border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {getCategoryLabel(key)}
                  </h3>
                  <span className="text-2xl font-bold text-gray-700">{category.score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div 
                    className={`h-2 rounded-full ${
                      category.score >= 70 ? 'bg-red-500' :
                      category.score >= 30 ? 'bg-orange-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${category.score}%` }}
                  />
                </div>
                <ul className="space-y-2">
                  {category.points.map((point: string, i: number) => (
                    <li key={i} className="text-sm text-gray-600">• {point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {data.aiMotivation && data.aiMotivation.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span>🤖</span> AI Motivatie
              </h2>
              <ul className="space-y-3">
                {data.aiMotivation.map((point: string, i: number) => (
                  <li key={i} className="text-gray-700 flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t border-gray-200 pt-6 mt-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              <Link 
                href="/vragenlijst"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                ← Nieuwe analyse
              </Link>
              <Link 
                href="/"
                className="text-gray-600 hover:text-gray-700 font-medium"
              >
                Terug naar home
              </Link>
            </div>
          </div>

          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 text-center">
              ⚠️ Dit is geen juridisch advies. Raadpleeg altijd een specialist bij twijfel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
