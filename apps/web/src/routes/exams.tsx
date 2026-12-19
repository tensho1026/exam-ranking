import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/exams')({ component: Exams });

function Exams() {
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-semibold">模試一覧</h1>
      <p className="text-muted-foreground">表示できる模試はまだありません。</p>
    </div>
  );
}
