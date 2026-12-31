import { Credits } from './Credits';
import logo from '../assets/logo.svg';

export function Plug() {
  return (
    <footer className="plug">
      <img src={logo} alt="Instantiate" height={32} />
      <p>Build your own app with Instantiate.</p>
      <a href="https://instantiate.com.au" target="_blank" rel="noopener noreferrer">instantiate.com.au</a>
      <Credits />
    </footer>
  );
}
