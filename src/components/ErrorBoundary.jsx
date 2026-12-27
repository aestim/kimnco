import { Component } from "react";

const COPY = {
  ko: {
    heading: "페이지를 불러오지 못했습니다",
    body: "일시적인 문제일 수 있습니다. 새로고침해 주세요.",
    cta: "새로고침",
  },
  en: {
    heading: "This page failed to load",
    body: "This may be temporary. Please reload the page.",
    cta: "Reload",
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
          className="mt-10 inline-flex items-center justify-center rounded-full bg-bronze-500 px-10 py-4 text-sm font-bold uppercase tracking-wider text-midnight-950 transition-colors hover:bg-bronze-400"
        >
          {copy.cta}
        </button>
      </section>
    );
  }
}

export default ErrorBoundary;
