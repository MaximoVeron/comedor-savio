import { AppRouter } from './routes/AppRouter';
import { AuthProvider } from './context/AuthProvider';

export const App = () => {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
};
