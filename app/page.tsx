import Stage from "@/components/Stage/Stage";

export default function Home() {
  return (
    <main>
      <Stage />
      {/* Everything after the story goes in here (see app/globals.css). */}
      <div data-after-story />
    </main>
  );
}
