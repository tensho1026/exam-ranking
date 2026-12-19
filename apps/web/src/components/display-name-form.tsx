import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { useProfileStore } from '@/lib/profile-store';

const schema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, '表示名を入力してください')
    .max(30, '30文字以内で入力してください'),
});
type FormValues = z.infer<typeof schema>;

export function DisplayNameForm() {
  const displayName = useProfileStore((state) => state.displayName);
  const setDisplayName = useProfileStore((state) => state.setDisplayName);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName },
  });
  const error = errors.displayName?.message;

  return (
    <section className="space-y-4 rounded-lg border p-5">
      <h2 className="font-semibold">表示名のプレビュー</h2>
      <form
        className="space-y-3"
        onSubmit={handleSubmit((values) => setDisplayName(values.displayName))}
      >
        <label className="block text-sm font-medium" htmlFor="display-name">
          表示名
        </label>
        <input
          id="display-name"
          className="block w-full rounded-md border border-input px-3 py-2 focus-visible:outline-2 focus-visible:outline-ring"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'display-name-error' : undefined}
          {...register('displayName')}
        />
        {error && (
          <p
            id="display-name-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <Button type="submit">反映</Button>
      </form>
      {displayName && <p role="status">表示名：{displayName}</p>}
    </section>
  );
}
