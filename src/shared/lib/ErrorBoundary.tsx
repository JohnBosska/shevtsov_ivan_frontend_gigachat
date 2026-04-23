import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, _info: unknown) {
    console.error('[ErrorBoundary]', error);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div style={{ padding: 24, color: '#fff', background: '#2a1a1a', borderRadius: 8 }}>
            <h3>Что-то пошло не так</h3>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre>
            <button onClick={this.reset}>Попробовать снова</button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
