import { NextResponse } from 'next/server';
import { generatePanorama } from '@/lib/openai';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mode, prompt, imageDataUrl } = body ?? {};

    if (mode !== 'prompt' && mode !== 'image') {
      return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });
    }
    if (mode === 'prompt' && (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0)) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }
    if (mode === 'image' && (!imageDataUrl || typeof imageDataUrl !== 'string')) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const imageBase64 = await generatePanorama({ mode, prompt, imageDataUrl });
    return NextResponse.json({ imageBase64 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('generate route error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
