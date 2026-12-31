import logo from '../assets/logo.svg';

/** Shown in every phase; small, so it never covers the countdown. */
export function Footer() {
  return (
    <footer className="brand-footer">
      <img src={logo} alt="" aria-hidden="true" />
      <a href="https://instantiate.com.au" target="_blank" rel="noopener noreferrer">An Instantiate app</a>
    </footer>
  );
}
