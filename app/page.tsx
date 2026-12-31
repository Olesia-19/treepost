import Order from "@/components/Order/Order";
import Stage from "@/components/Stage/Stage";

export default function Home() {
  return (
    <main>
      <Stage />
      {/* Everything after the story goes in here (see app/globals.css). */}
      <div data-after-story>
        <Order />
        {/* Phones: the end of the page is a resting place too. */}
        <div aria-hidden data-snap-end />
      </div>
    </main>
  );
}
