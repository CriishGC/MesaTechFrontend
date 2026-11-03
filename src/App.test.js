import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('@azure/msal-react', () => ({
  useMsal: () => ({ instance: {}, accounts: [] }),
  AuthenticatedTemplate: () => null,
  UnauthenticatedTemplate: ({ children }) => children
}));

test('muestra el acceso con Microsoft sin una sesión', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Iniciar sesión con Microsoft' })).toBeInTheDocument();
});
