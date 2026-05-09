import OpenAI from 'openai';
import { toFile } from 'openai/uploads';

const PROMPT_PREFIX = '360 equirectangular panorama, ';
const PROMPT_SUFFIX =
  ', seamless wraparound left and right edges, no seam distortion, 2:1 aspect, full 360x180 spherical projection';

type GenerateArgs = {
  mode: 'prompt' | 'image';
  prompt?: string;
  imageDataUrl?: string;
};

export async function generatePanorama({ mode, prompt, imageDataUrl }: GenerateArgs): Promise<string> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_IMAGE_MODEL ?? 'gpt-image-2';

  const userText =
    (prompt && prompt.trim().length > 0)
      ? prompt.trim()
      : (mode === 'image' ? 'convert this scene into a 360 environment' : '');

  const augmented = `${PROMPT_PREFIX}${userText}${PROMPT_SUFFIX}`;

  if (mode === 'prompt') {
    const response = await client.images.generate({
      model,
      prompt: augmented,
      size: '2048x1024',
      output_format: 'png',
      quality: 'high',
      n: 1,
    });
    return response.data![0].b64_json as string;
  }

  if (!imageDataUrl) {
    throw new Error('imageDataUrl is required for image mode');
  }

  const base64 = imageDataUrl.includes(',') ? imageDataUrl.split(',')[1] : imageDataUrl;
  const buffer = Buffer.from(base64, 'base64');
  const image = await toFile(buffer, 'input.png', { type: 'image/png' });

  const response = await client.images.edit({
    model,
    image,
    prompt: augmented,
    size: '2048x1024',
    output_format: 'png',
    quality: 'high',
  });
  return response.data![0].b64_json as string;
}
