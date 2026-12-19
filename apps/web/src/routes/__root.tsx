import { createRootRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">ページが見つかりません</h1>
      <Link to="/" className="underline">
        トップへ戻る
      </Link>
    </div>
  ),
});

const pages = [
  { to: '/', label: 'トップ' },
  { to: '/exams', label: '模試一覧' },
  { to: '/rankings', label: 'ランキング' },
] as const;

function RootLayout() {
  return (
    <>
      <header className="border-b">
        <nav
          aria-label="メインナビゲーション"
          className="mx-auto flex max-w-3xl flex-wrap gap-5 px-6 py-4 text-sm"
        >
          {pages.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="text-muted-foreground hover:underline [&.active]:font-semibold [&.active]:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Outlet />
      </main>
    </>
  );
}
