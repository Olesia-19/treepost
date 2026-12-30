import { Suspense } from "react";

import Stage from "@/components/Stage/Stage";
import type { SceneId } from "@/lib/scenes";

export default function Home(props: PageProps<"/">) {
  // TEMPORARY scene switch (?scene=1..6). Step 2 replaces this with scroll:
  // delete SceneFromQuery and render <Stage /> directly.
  return (
    <main>
      <Suspense fallback={<Stage scene={1} />}>
        <SceneFromQuery searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function SceneFromQuery({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const raw = Number((await searchParams).scene);
  const scene = (Number.isInteger(raw) && raw >= 1 && raw <= 6 ? raw : 1) as SceneId;
  return <Stage scene={scene} />;
}
