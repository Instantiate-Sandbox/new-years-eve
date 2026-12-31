import { Credits } from './Credits';
import logo from '../assets/logo.svg';

export function Plug() {
  return (
    <div className="plug">
      <img className="brand-logo" src={logo} alt="Instantiate" />
      <p>Build your own app with Instantiate.</p>
      <a href="https://instantiate.com.au" target="_blank" rel="noopener noreferrer">instantiate.com.au</a>
      <Credits />
    </div>
  );
}
