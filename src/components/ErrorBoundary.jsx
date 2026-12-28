import { Component } from "react";

const COPY = {
  ko: {
    heading: "페이지를 불러오지 못했습니다",
    body: "잠시 후 페이지를 새로고침해 주세요.",
    cta: "새로고침",
  },
  en: {
    heading: "We couldn’t load this page",
    body: "Wait a moment, then reload the page.",
    cta: "Reload Page",
  },
};

// Without a boundary, one uncaught error unmounts the whole app and leaves a
// blank page. When resetKey changes (navigation), the children get another try.
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    // Read the URL directly: the router or i18n may be what failed.
    const copy = window.location.pathname.startsWith("/en") ? COPY.en : COPY.ko;

    return (
      <section
        role="alert"
        className="flex min-h-dvh flex-col items-center justify-center bg-midnight-950 px-6 text-center"
      >
        <h1 className="break-keep text-3xl font-bold text-white md:text-5xl">
          {copy.heading}
        </h1>
        <p className="mt-4 max-w-md break-keep text-base text-silver-400">
          {copy.body}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="button-gold mt-10"
        >
          {copy.cta}
        </button>
      </section>
    );
  }
}

export default ErrorBoundary;
