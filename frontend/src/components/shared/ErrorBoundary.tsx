import { Alert, Button } from "antd";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error({ error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert
          type="error"
          message="Something went wrong"
          description="Refresh the page or retry the action."
          action={
            <Button onClick={() => this.setState({ hasError: false })} type="primary">
              Retry
            </Button>
          }
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

