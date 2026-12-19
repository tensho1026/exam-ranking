import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { DisplayNameForm } from './display-name-form';
import { useProfileStore } from '@/lib/profile-store';

afterEach(() => {
  cleanup();
  useProfileStore.getState().setDisplayName('');
});

test('validates the display name and stores the trimmed value', async () => {
  const user = userEvent.setup();
  render(<DisplayNameForm />);
  const submit = screen.getByRole('button', { name: '反映' });
  await user.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '表示名を入力してください',
  );

  await user.type(
    screen.getByRole('textbox', { name: '表示名' }),
    '  受験生  ',
  );
  await user.click(submit);
  expect(await screen.findByRole('status')).toHaveTextContent('表示名：受験生');
  expect(useProfileStore.getState().displayName).toBe('受験生');
});
