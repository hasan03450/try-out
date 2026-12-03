import OpenAI from 'openai';
import { QuestionnaireAnswers, RiskLevel } from '@/types';

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'sk-placeholder') {
    return null;
  }
  return new OpenAI({ apiKey });
}

export async function generateAIMotivation(
  answers: QuestionnaireAnswers,
  score: number,
  riskLevel: RiskLevel
): Promise<string[]> {
  const openai = getOpenAIClient();
  
  if (!openai) {
    return [
      'AI analyse is momenteel niet beschikbaar. Configureer OPENAI_API_KEY in Vercel environment variables',
      'Je risicoscore is gebaseerd op de Wet DBA criteria',
      'Raadpleeg een specialist voor juridisch advies'
    ];
  }

  try {
    const prompt = `Je bent een expert in Nederlandse arbeidsrecht en de Wet DBA (Wet Deregulering Beoordeling Arbeidsrelatie).

Een ZZP'er heeft een risicoscore van ${score}% (${riskLevel === 'high' ? 'HOOG' : riskLevel === 'medium' ? 'MIDDEN' : 'LAAG'} risico) op schijnzelfstandigheid.

Hun antwoorden:
- Gezag: ${JSON.stringify(answers.gezag || {})}
- Persoonlijke arbeid: ${JSON.stringify(answers.persoonlijkeArbeid || {})}
- Loon: ${JSON.stringify(answers.loon || {})}
- Ondernemerschap: ${JSON.stringify(answers.ondernemerschap || {})}

Geef 4-6 concrete bullet points die uitleggen waarom deze score zo is. 
Wees specifiek en verwijs naar de Wet DBA criteria.
Focus op de grootste risicopunten en geef praktische context.

Format: Alleen de bullet points, één per regel, zonder nummers of bullets. In het Nederlands.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 500
    });

    const content = response.choices[0].message.content || '';
    const points = content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && !line.match(/^[-•\d\.]/))
      .map(line => line.replace(/^[-•\d\.\s]+/, '').trim())
      .filter(line => line.length > 0);

    return points.length > 0 ? points : [
      'Je risicoscore is gebaseerd op de Wet DBA criteria',
      'Hogere scores betekenen meer risico op schijnzelfstandigheid',
      'Raadpleeg een specialist voor juridisch advies'
    ];
  } catch (error) {
    console.error('AI error:', error);
    return [
      'AI analyse kon niet worden gegenereerd',
      'Je risicoscore is gebaseerd op de Wet DBA criteria',
      'Raadpleeg een specialist voor juridisch advies'
    ];
  }
}
