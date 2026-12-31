import { afterEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import AlgorithmFeedGame from '@/components/AlgorithmFeedGame';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('works without a name or storage and restores the exact cards on undo', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw Error('blocked'); });
  const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('blocked'); });
  render(<AlgorithmFeedGame />);
  expect(screen.queryByRole('textbox')).toBeNull();
  fireEvent.click(screen.getByText('추천 실험 시작'));
  const before = screen.getAllByRole('listitem').map(li => li.textContent);
  fireEvent.click(screen.getAllByText('덜 보기')[0]);
  expect(screen.getByRole('status')).toHaveTextContent('1표 → 0표');
  expect(screen.getByRole('status')).toHaveTextContent('지금 추천 · 3가지 주제');
  fireEvent.click(screen.getByText('되돌리기'));
  expect(screen.getAllByRole('listitem').map(li => li.textContent)).toEqual(before);
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByText('좋아요')[0]);
  expect(screen.queryByText('좋아요')).toBeNull();
  expect(screen.getByText('같은 선택, 두 가지 추천')).toHaveFocus();
  fireEvent.click(screen.getByText('골고루'));
  expect(screen.getByRole('status')).toHaveTextContent('지금 추천 · 3가지 주제');
  fireEvent.click(screen.getByText('다시 실험하기'));
  expect(screen.getByText('되돌리기')).toBeDisabled();
  expect(read).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});

it('keeps time optional and waits for the reader to advance after a timeout', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.useFakeTimers();
  render(<AlgorithmFeedGame />);
  fireEvent.click(screen.getByText('주제 찾기 시작'));
  act(() => { vi.advanceTimersByTime(60000); });
  expect(screen.getByText(/시간 제한 없음/)).toBeInTheDocument();
  fireEvent.click(screen.getByText('첫 화면'));
  fireEvent.click(screen.getByText('어려움'));
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByText('주제 찾기 시작'));
  for (let i = 0; i < 5; i++) act(() => { vi.advanceTimersByTime(1000); });
  act(() => { vi.advanceTimersByTime(60000); });
  expect(screen.getByText('시간이 다 됐어요')).toHaveFocus();
  fireEvent.click(screen.getByText('다음 문제'));
  expect(screen.getByText(/2\/10/)).toHaveFocus();
  expect(screen.getByText(/남은 시간 5초/)).toBeInTheDocument();
});
