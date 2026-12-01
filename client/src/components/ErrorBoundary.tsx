import { Component, type ReactNode } from "react";

interface State {
    failed: boolean;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
    state: State = { failed: false };

    static getDerivedStateFromError(): State {
        return { failed: true };
    }

    componentDidCatch(error: unknown) {
        console.error("[UI] Page crashed", error);
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
                <div>
                    <h2 style={{ marginBottom: 8 }}>Something went wrong</h2>
                    <p style={{ color: "var(--muted)", marginBottom: 18 }}>Please reload the page. If it keeps happening, tell the canteen staff.</p>
                    <button className="primary" onClick={() => window.location.reload()}>
                        Reload
                    </button>
                </div>
            </div>
        );
    }
}