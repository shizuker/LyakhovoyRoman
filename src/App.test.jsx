import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import App from './App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Генератор градиентов', () => {
  it('показывает заголовок и кнопку генерации', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Генератор градиентов' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Новый градиент' })).toBeTruthy();
  });

  it('показывает начальные цвета и готовый CSS', () => {
    render(<App />);

    expect(screen.getByTestId('color-1').textContent).toBe('#ff6b6b');
    expect(screen.getByTestId('color-2').textContent).toBe('#4ecdc4');
    expect(screen.getByTestId('gradient-css').textContent).toBe(
      'linear-gradient(135deg, #ff6b6b, #4ecdc4)',
    );
  });

  it('обновляет оба цвета и угол после нажатия кнопки', () => {
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.25);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Новый градиент' }));

    expect(screen.getByTestId('color-1').textContent).toBe('#000000');
    expect(screen.getByTestId('color-2').textContent).toBe('#7fffff');
    expect(screen.getByTestId('gradient-css').textContent).toBe(
      'linear-gradient(90deg, #000000, #7fffff)',
    );
  });

  it('применяет показанный CSS к превью и фону страницы', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    const expectMatchingBackgrounds = () => {
      const css = screen.getByTestId('gradient-css').textContent;
      // DOM нормализует hex-цвета в rgb(), поэтому сравниваем CSS после разбора.
      const expected = document.createElement('div');
      expected.style.background = css;
      expect(expected.style.background).not.toBe('');
      expect(screen.getByTestId('preview').style.background).toBe(expected.style.background);
      expect(screen.getByRole('main').style.background).toBe(expected.style.background);
    };

    expectMatchingBackgrounds();
    fireEvent.click(screen.getByRole('button', { name: 'Новый градиент' }));
    expectMatchingBackgrounds();
  });

  it('сохраняет шесть hex-цифр у тёмных цветов и допускает угол 0', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Новый градиент' }));

    expect(screen.getByTestId('gradient-css').textContent).toBe(
      'linear-gradient(0deg, #000000, #000000)',
    );
  });

  it('генерирует новый результат при каждом нажатии и ограничивает угол 359', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);
    const button = screen.getByRole('button', { name: 'Новый градиент' });

    fireEvent.click(button);
    const previousCss = screen.getByTestId('gradient-css').textContent;
    random.mockReturnValue(0.999999);
    fireEvent.click(button);

    const css = screen.getByTestId('gradient-css').textContent;
    expect(css).not.toBe(previousCss);
    expect(css).toMatch(/^linear-gradient\(359deg, #[0-9a-f]{6}, #[0-9a-f]{6}\)$/);
    expect(css).toContain(screen.getByTestId('color-1').textContent);
    expect(css).toContain(screen.getByTestId('color-2').textContent);
  });
});
