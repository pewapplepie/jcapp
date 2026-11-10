import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

jest.mock('./components/GridBackground', () => () => null);
jest.mock('./config/firebase', () => ({ db: null, auth: null }));
jest.mock('./pages/GamePage', () => () => <main>Game of Life demo</main>);

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  localStorage.clear();
  window.scrollTo = jest.fn();
});

test('public portfolio works without Firebase and navigation opens projects', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /hi! i'm jeffrey/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Projects' }));
  expect(screen.getByRole('heading', { name: 'Projects'  })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Rusty Game of Life' })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Sort by:'), { target: { value: 'title' } });
  expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Conways Game of Life');
});

test('starts in dark mode even when a previous light preference exists', () => {
  localStorage.setItem('jc-theme', 'light');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));
  expect(screen.getByRole('button', { name: /switch to dark mode/i })).toBeInTheDocument();
});

test.each([['/blogs', 'Projects'], ['/cv', 'About']])('legacy route %s redirects correctly', (path, heading) => {
  window.history.replaceState({}, '', path);
  render(<App />);
  expect(window.location.pathname).toBe(heading === 'Projects' ? '/projects' : '/about');
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});

test('production routes open directly from a GitHub Pages hash URL', () => {
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  window.history.replaceState({}, '', '/jcapp/#/projects');
  try {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Read More' })[1]).toHaveAttribute('href', '#/rust_gameoflife');
  } finally {
    process.env.NODE_ENV = previousEnv;
  }
});
