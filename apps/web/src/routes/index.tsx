import { createFileRoute } from '@tanstack/react-router';
import { DisplayNameForm } from '@/components/display-name-form';
import { HealthStatus } from '@/components/health-status';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">模試成績管理</h1>
      <HealthStatus />
      <DisplayNameForm />
    </div>
  );
}
