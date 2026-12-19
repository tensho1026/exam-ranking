import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { DisplayNameForm } from './display-name-form';
import { useProfileStore } from '@/lib/profile-store';

afterEach(() => {
  cleanup();
  useProfileStore.getState().setDisplayName('');
});

test('validates the display name and stores the trimmed value', async () => {
  render(<DisplayNameForm />);
  const submit = screen.getByRole('button', { name: '反映' });
  fireEvent.click(submit);
  expect((await screen.findByRole('alert')).textContent).toBe(
    '表示名を入力してください',
  );

  fireEvent.change(screen.getByLabelText('表示名'), {
    target: { value: '  受験生  ' },
  });
  fireEvent.click(submit);
  expect((await screen.findByRole('status')).textContent).toBe(
    '表示名：受験生',
  );
  expect(useProfileStore.getState().displayName).toBe('受験生');
});
