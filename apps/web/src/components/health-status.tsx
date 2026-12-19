import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

export function HealthStatus() {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: async ({ signal }) => {
      const { data, error } = await api.GET('/api/health', { signal });
      const health = data ?? error;
      if (health?.app !== 'up' || !['up', 'down'].includes(health.database)) {
        throw new Error('No health response received');
      }
      return health;
    },
    retry: false,
    staleTime: 30_000,
  });

  return (
    <section className="space-y-4 rounded-lg border p-5">
      <h2 className="font-semibold">接続状態</h2>
      <div role="status">
        {isPending && <p>確認中…</p>}
        {isError && <p>API に接続できません。DB の状態は不明です。</p>}
        {!isError && data && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            <dt>API</dt>
            <dd>稼働中</dd>
            <dt>データベース</dt>
            <dd>{data.database === 'up' ? '接続済み' : '接続できません'}</dd>
          </dl>
        )}
      </div>
      <Button
        variant="outline"
        disabled={isFetching}
        onClick={() => void refetch()}
      >
        再確認
      </Button>
    </section>
  );
}
