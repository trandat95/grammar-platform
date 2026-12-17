import React from "react";

export const SVG_ENHANCEMENTS_ENABLED =
  process.env.NEXT_PUBLIC_DISABLE_SVG_ENHANCEMENTS !== "1";

class VisualErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default function SafeVisualBox({ children, className = "", style = undefined }) {
  if (!SVG_ENHANCEMENTS_ENABLED) return null;
  return (
    <VisualErrorBoundary>
      <div className={`gp-enh-scope ${className}`.trim()} style={style}>
        {children}
      </div>
    </VisualErrorBoundary>
  );
}
