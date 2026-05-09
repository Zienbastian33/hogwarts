import GeneratorForm from './components/GeneratorForm';

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-12 sm:py-16">
      <div className="max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Pano3D — Prompt to 360 Scene
        </h1>
        <p className="mt-2 text-neutral-400">
          Generate an equirectangular panorama from a text prompt or an image, then explore it as an interactive 3D scene.
        </p>
      </div>
      <GeneratorForm />
    </main>
  );
}
