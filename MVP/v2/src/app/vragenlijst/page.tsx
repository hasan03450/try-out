'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QuestionnaireAnswers } from '@/types';

export default function VragenlijstPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({
    gezag: {},
    persoonlijkeArbeid: {},
    loon: {},
    ondernemerschap: {}
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const updateAnswer = (category: keyof QuestionnaireAnswers, field: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];
    
    if (!email.includes('@')) {
      newErrors.push('Voer een geldig emailadres in');
    }
    
    if (!answers.gezag?.wieBepaaltWerktijden) newErrors.push('Beantwoord: Wie bepaalt je werktijden?');
    if (!answers.gezag?.kunJeOpdrachtenWeigeren) newErrors.push('Beantwoord: Kun je opdrachten weigeren?');
    if (!answers.gezag?.moetJeRapporteren) newErrors.push('Beantwoord: Moet je rapporteren aan leidinggevende?');
    
    if (!answers.persoonlijkeArbeid?.magUitbesteden) newErrors.push('Beantwoord: Mag je het werk uitbesteden?');
    if (!answers.persoonlijkeArbeid?.eigenTools) newErrors.push('Beantwoord: Heb je eigen tools/apparatuur?');
    if (!answers.persoonlijkeArbeid?.werkLocatie) newErrors.push('Beantwoord: Werk je op locatie van opdrachtgever?');
    
    if (!answers.loon?.betalingBasis) newErrors.push('Beantwoord: Betaling per...');
    if (!answers.loon?.eigenPrijzen) newErrors.push('Beantwoord: Eigen prijzen onderhandeld?');
    if (!answers.loon?.factuurBTW) newErrors.push('Beantwoord: Factuur met BTW?');
    
    if (!answers.ondernemerschap?.meerdereOpdrachtgevers) newErrors.push('Beantwoord: Meerdere opdrachtgevers?');
    if (!answers.ondernemerschap?.eigenWebsiteMarketing) newErrors.push('Beantwoord: Eigen website/marketing?');
    if (!answers.ondernemerschap?.kvk) newErrors.push('Beantwoord: KVK ingeschreven?');
    if (!answers.ondernemerschap?.btwNummer) newErrors.push('Beantwoord: BTW nummer?');
    
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email,
          answers,
          contractData: null
        })
      });

      const data = await response.json();
      
      if (data.error) {
        setErrors([data.error]);
        setLoading(false);
        return;
      }
      
      if (data.analysisId) {
        localStorage.setItem(`analysis_${data.analysisId}`, JSON.stringify(data));
        router.push(`/resultaat/${data.analysisId}`);
      } else {
        setErrors(['Er ging iets mis. Probeer het opnieuw.']);
      }
    } catch (error) {
      console.error('Error:', error);
      setErrors(['Er ging iets mis. Probeer het opnieuw.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Praktijk Vragenlijst
          </h1>
          <p className="text-gray-600 mb-8">
            Beantwoord deze vragen om je risicoscore te berekenen volgens de Wet DBA criteria.
          </p>

          {errors.length > 0 && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm font-medium text-orange-800 mb-2">Vul alle velden in:</p>
              <ul className="list-disc list-inside text-sm text-orange-700">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email adres
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jouw@email.nl"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <fieldset className="border border-gray-200 rounded-lg p-6">
              <legend className="px-2 text-lg font-semibold text-gray-700">Gezag</legend>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Wie bepaalt je werktijden?
                  </label>
                  <select
                    value={answers.gezag?.wieBepaaltWerktijden || ''}
                    onChange={(e) => updateAnswer('gezag', 'wieBepaaltWerktijden', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="opdrachtgever">Opdrachtgever</option>
                    <option value="samen">In overleg</option>
                    <option value="zelf">Ik zelf</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kun je opdrachten weigeren?
                  </label>
                  <select
                    value={answers.gezag?.kunJeOpdrachtenWeigeren || ''}
                    onChange={(e) => updateAnswer('gezag', 'kunJeOpdrachtenWeigeren', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Moet je rapporteren aan een leidinggevende?
                  </label>
                  <select
                    value={answers.gezag?.moetJeRapporteren || ''}
                    onChange={(e) => updateAnswer('gezag', 'moetJeRapporteren', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="border border-gray-200 rounded-lg p-6">
              <legend className="px-2 text-lg font-semibold text-gray-700">Persoonlijke arbeid</legend>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mag je het werk uitbesteden?
                  </label>
                  <select
                    value={answers.persoonlijkeArbeid?.magUitbesteden || ''}
                    onChange={(e) => updateAnswer('persoonlijkeArbeid', 'magUitbesteden', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heb je eigen tools/apparatuur?
                  </label>
                  <select
                    value={answers.persoonlijkeArbeid?.eigenTools || ''}
                    onChange={(e) => updateAnswer('persoonlijkeArbeid', 'eigenTools', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Werk je op locatie van opdrachtgever?
                  </label>
                  <select
                    value={answers.persoonlijkeArbeid?.werkLocatie || ''}
                    onChange={(e) => updateAnswer('persoonlijkeArbeid', 'werkLocatie', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="bij_opdrachtgever">Ja, meestal</option>
                    <option value="hybride">Hybride</option>
                    <option value="remote">Nee, remote</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="border border-gray-200 rounded-lg p-6">
              <legend className="px-2 text-lg font-semibold text-gray-700">Loon</legend>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Betaling per...
                  </label>
                  <select
                    value={answers.loon?.betalingBasis || ''}
                    onChange={(e) => updateAnswer('loon', 'betalingBasis', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="uur">Uur</option>
                    <option value="dag">Dag</option>
                    <option value="resultaat">Resultaat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Eigen prijzen onderhandeld?
                  </label>
                  <select
                    value={answers.loon?.eigenPrijzen || ''}
                    onChange={(e) => updateAnswer('loon', 'eigenPrijzen', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Factuur met BTW?
                  </label>
                  <select
                    value={answers.loon?.factuurBTW || ''}
                    onChange={(e) => updateAnswer('loon', 'factuurBTW', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="border border-gray-200 rounded-lg p-6">
              <legend className="px-2 text-lg font-semibold text-gray-700">Ondernemerschap</legend>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meerdere opdrachtgevers?
                  </label>
                  <select
                    value={answers.ondernemerschap?.meerdereOpdrachtgevers || ''}
                    onChange={(e) => updateAnswer('ondernemerschap', 'meerdereOpdrachtgevers', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Eigen website/marketing?
                  </label>
                  <select
                    value={answers.ondernemerschap?.eigenWebsiteMarketing || ''}
                    onChange={(e) => updateAnswer('ondernemerschap', 'eigenWebsiteMarketing', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    KVK ingeschreven?
                  </label>
                  <select
                    value={answers.ondernemerschap?.kvk || ''}
                    onChange={(e) => updateAnswer('ondernemerschap', 'kvk', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    BTW nummer?
                  </label>
                  <select
                    value={answers.ondernemerschap?.btwNummer || ''}
                    onChange={(e) => updateAnswer('ondernemerschap', 'btwNummer', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Kies...</option>
                    <option value="ja">Ja</option>
                    <option value="nee">Nee</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Bezig met analyseren...' : 'Analyseer Risico →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
