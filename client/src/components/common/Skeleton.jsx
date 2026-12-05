export default function Skeleton({ width = '100%', height = 16, style, ...rest }) {
  return <span className="skeleton" aria-hidden="true" style={{ width, height, ...style }} {...rest} />;
}
