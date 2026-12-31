"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "react-aria-components";
import styles from "./ListingErrorBoundary.module.css";

type ListingErrorBoundaryProps = {
  children: ReactNode;
};

type ListingErrorBoundaryState = {
  hasError: boolean;
  resetKey: number;
};

export class ListingErrorBoundary extends Component<
  ListingErrorBoundaryProps,
  ListingErrorBoundaryState
> {
  state: ListingErrorBoundaryState = {
    hasError: false,
    resetKey: 0,
  };

  static getDerivedStateFromError(): Partial<ListingErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info);
  }

  handleReset = () => {
    this.setState((current) => ({
      hasError: false,
      resetKey: current.resetKey + 1,
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.fallback} role="alert">
          <p>Something went wrong.</p>
          <Button className={styles.button} onPress={this.handleReset}>
            Try again
          </Button>
        </div>
      );
    }

    return <div key={this.state.resetKey}>{this.props.children}</div>;
  }
}
