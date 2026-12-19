import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

export function HealthStatus() {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: async ({ signal }) => {
      const { data, error, response } = await api.GET('/api/health', {
        signal,
      });
      if (response.status === 429) {
        throw new Error('Health check rate limit exceeded', { cause: 429 });
      }
      const health = data ?? error;
      if (
        !health ||
        !('app' in health) ||
        health.app !== 'up' ||
        !['up', 'down'].includes(health.database)
      ) {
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
        {error && (
          <p>
            {error.cause === 429
              ? '確認回数の上限に達しました。時間をおいて再確認してください。'
              : 'API に接続できません。DB の状態は不明です。'}
          </p>
        )}
        {!error && data && (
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
        <RefreshCw aria-hidden="true" />
        再確認
      </Button>
    </section>
  );
}
