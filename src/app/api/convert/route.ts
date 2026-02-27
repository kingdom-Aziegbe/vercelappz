import { NextResponse } from 'next/server';
import { ConversionEngine } from '@/lib/engine';

const engine = new ConversionEngine();

export async function POST(req: Request) {
  try {
    const { sourceProvider, targetProvider, content } = await req.json();

    if (!sourceProvider || !targetProvider || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const convertedData = engine.process({
      sourceProvider,
      targetProvider,
      content,
    });

    return NextResponse.json({ result: convertedData });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
