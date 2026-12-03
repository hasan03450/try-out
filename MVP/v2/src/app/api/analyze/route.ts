import { NextRequest, NextResponse } from 'next/server';
import { computeRisk } from '@/lib/riskEngine';
import { generateAIMotivation } from '@/lib/ai';
import { QuestionnaireAnswers, ContractData } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, answers, contractData }: { 
      email: string; 
      answers: QuestionnaireAnswers; 
      contractData: ContractData | null 
    } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    if (!answers) {
      return NextResponse.json(
        { error: 'Answers are required' },
        { status: 400 }
      );
    }

    try {
      const result = computeRisk(answers, contractData || null);
      
      let aiMotivation: string[] = [];
      try {
        aiMotivation = await generateAIMotivation(
          answers,
          result.score,
          result.level
        );
      } catch (aiError) {
        console.error('AI generation error:', aiError);
        aiMotivation = [
          'AI analyse kon niet worden gegenereerd',
          'Je risicoscore is gebaseerd op de Wet DBA criteria'
        ];
      }

      const analysisId = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return NextResponse.json({
        analysisId,
        score: result.score,
        riskLevel: result.level,
        categories: result.categories,
        aiMotivation,
        email
      });
    } catch (calculationError) {
      console.error('Risk calculation error:', calculationError);
      return NextResponse.json(
        { error: 'Risk calculation failed', details: calculationError instanceof Error ? calculationError.message : 'Unknown error' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { 
        error: 'Analysis failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.stack : undefined) : undefined
      },
      { status: 500 }
    );
  }
}
