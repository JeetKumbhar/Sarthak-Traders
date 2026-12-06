import { render, screen } from '@testing-library/react';
import FitToWidth from './FitToWidth.jsx';

describe('FitToWidth', () => {
  it('renders its content at the design width without shrinking when there is room', () => {
    render(<FitToWidth designWidth={794}><p>Sheet</p></FitToWidth>);
    const inner = screen.getByText('Sheet').parentElement;
    expect(inner).toHaveStyle({ width: '794px' });
    expect(inner.style.transform).toBe('scale(1)');
  });
});
