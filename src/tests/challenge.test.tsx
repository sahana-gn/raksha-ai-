import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import ChallengePage from '../pages/ChallengePage';
import RescuePage from '../pages/RescuePage';

it('gives immediate feedback for three choices, scores them, and resets', () => {
 render(<MemoryRouter><ChallengePage /></MemoryRouter>);
 fireEvent.click(screen.getByRole('button', { name: 'Keep the call open while they explain' }));
 expect(screen.getByRole('alert')).toHaveTextContent('Safest choice: End the call');
 fireEvent.click(screen.getByRole('button', { name: 'Next scenario' }));
 fireEvent.click(screen.getByRole('button', { name: /Call someone you trust using/ }));
 expect(screen.getByRole('alert')).toHaveTextContent('Safest response');
 fireEvent.click(screen.getByRole('button', { name: 'Next scenario' }));
 fireEvent.click(screen.getByRole('button', { name: /Pause the transfer/ }));
 fireEvent.click(screen.getByRole('button', { name: 'See results' }));
 expect(screen.getByText(/2 of 3 scenarios/)).toBeVisible();
 fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
 expect(screen.getByText('Scenario 1 of 3')).toBeVisible();
});

it('exposes emergency actions and the existing Family Shield without an assessment', () => {
 render(<MemoryRouter><RescuePage /></MemoryRouter>);
 const center = screen.getByRole('region', { name: 'Emergency Action Center' });
 expect(center).toBeVisible();
 expect(screen.getByRole('link', { name: 'Call 1930 for financial cyber fraud' })).toHaveAttribute('href', 'tel:1930');
 expect(screen.getByRole('link', { name: 'Open the official reporting portal' })).toHaveAttribute('href', 'https://cybercrime.gov.in/');
 expect(screen.getByRole('link', { name: 'Message someone you trust' })).toHaveAttribute('href', '#trusted-person');
 expect(screen.getByRole('button', { name: 'Copy message' })).toBeVisible();
});
