import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import App from './App';

jest.mock('./components/GameBoard', () => ({ customImages }) => <div data-testid="images">{customImages ? customImages.length : 'original'}</div>);
jest.mock('./components/Timer', () => () => <span>5:00</span>);

beforeEach(() => {
  localStorage.clear();
  URL.createObjectURL = jest.fn(() => 'blob:test');
  URL.revokeObjectURL = jest.fn();
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: jest.fn() });
  jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,dGVzdA==');
  global.Image = class {
    width = 40;
    height = 40;
    set src(value) { this.onload(); }
  };
});
afterEach(() => { cleanup(); jest.restoreAllMocks(); });

const photo = i => new File([`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="${i % 18 + 1}" /></svg>`], `animal-${i}.svg`, { type: 'image/svg+xml' });

test('accepts six images and restores them after reopening', async () => {
  const view = render(<App />);
  fireEvent.change(screen.getByLabelText('Choose your photos'), { target: { files: Array.from({ length: 6 }, (_, i) => photo(i)) } });
  await screen.findByText('Photos saved in this browser.');
  expect(screen.getByTestId('images')).toHaveTextContent('6');
  view.unmount();
  render(<App />);
  expect(screen.getByTestId('images')).toHaveTextContent('6');
  fireEvent.click(screen.getByText('Remove saved photos'));
  expect(localStorage.getItem('linlink-photos')).toBeNull();
  expect(screen.getByTestId('images')).toHaveTextContent('original');
});

test('accepts 18 images and rejects 19', async () => {
  render(<App />);
  const input = screen.getByLabelText('Choose your photos');
  fireEvent.change(input, { target: { files: Array.from({ length: 18 }, (_, i) => photo(i)) } });
  await waitFor(() => expect(screen.getByTestId('images')).toHaveTextContent('18'));
  fireEvent.change(input, { target: { files: Array.from({ length: 19 }, (_, i) => photo(i)) } });
  expect(screen.getByRole('status')).toHaveTextContent('Please choose between 6 and 18 image files.');
  expect(screen.getByTestId('images')).toHaveTextContent('18');
});

test('offers the built-in animal set', () => {
  render(<App />);
  fireEvent.click(screen.getByText('Cute animals'));
  expect(screen.getByTestId('images')).toHaveTextContent('12');
});

test('rejects fewer than six images', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Choose your photos'), { target: { files: [photo(1)] } });
  expect(screen.getByRole('status')).toHaveTextContent('Please choose between 6 and 18 image files.');
  expect(screen.getByTestId('images')).toHaveTextContent('original');
});
