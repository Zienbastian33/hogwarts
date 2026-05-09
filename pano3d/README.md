# Pano3D

Generate a 360 equirectangular panorama from a text prompt or an uploaded image using OpenAI's `gpt-image-2`, then explore it as an interactive 3D scene rendered by Three.js / React Three Fiber.

## Setup

```bash
cd pano3d
npm install
cp .env.local.example .env.local
```

Then edit `.env.local` and set `OPENAI_API_KEY` to your key.

## Development

```bash
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm start
```

## Notes

- The image model is configurable via the `OPENAI_IMAGE_MODEL` env var. Default is `gpt-image-2`.
- Panoramas are generated at 2048x1024 (2:1 aspect, full equirectangular) and returned as base64 PNGs.
- The viewer renders the panorama on the inside of a sphere with `OrbitControls` for mouse-drag look-around.
