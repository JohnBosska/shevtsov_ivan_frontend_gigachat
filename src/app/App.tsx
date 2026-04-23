import { StoreProvider } from './providers/StoreProvider';
import { ChatPage } from '@/pages/chat/ChatPage';
import { ErrorBoundary } from '@/shared/lib/ErrorBoundary';

export function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <ChatPage />
      </StoreProvider>
    </ErrorBoundary>
  );
}
