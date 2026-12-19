import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/rankings')({ component: Rankings });

function Rankings() {
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">ランキング</h1>
      <p className="text-muted-foreground">
        表示できるランキングはまだありません。
      </p>
    </div>
  );
}
