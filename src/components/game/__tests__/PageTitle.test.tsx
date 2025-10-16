import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PageTitle } from '../PageTitle';
import { Bot } from 'lucide-react';

describe('PageTitle', () => {
  it('renders the title correctly', () => {
    render(<PageTitle title="My Test Title" />);
    expect(screen.getByRole('heading', { name: /my test title/i })).toBeInTheDocument();
  });

  it('renders the subtitle when provided', () => {
    render(<PageTitle title="Test Title" subtitle="This is a subtitle" />);
    expect(screen.getByText('This is a subtitle')).toBeInTheDocument();
  });

  it('does not render a subtitle when not provided', () => {
    render(<PageTitle title="Test Title" />);
    expect(screen.queryByText('This is a subtitle')).not.toBeInTheDocument();
  });

  it('renders the icon when provided', () => {
    render(<PageTitle title="Test Title" icon={<Bot data-testid="test-icon" />} />);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders actions when provided', () => {
    render(<PageTitle title="Test Title" actions={<button>Click Me</button>} />);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });
});