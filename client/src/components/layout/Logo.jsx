/** Text wordmark placeholder — the real logo is pending client confirmation. */
export default function Logo({ to }) {
  const content = (
    <>
      <svg className="logo__mark" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M4 17 16 6l12 11" fill="none" stroke="#f6b800" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 16v10h16V16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span className="logo__text"><span>Sarthak</span><span>Traders</span></span>
    </>
  );
  return to ? <a className="logo" href={to} aria-label="Sarthak Traders home">{content}</a> : <span className="logo">{content}</span>;
}
