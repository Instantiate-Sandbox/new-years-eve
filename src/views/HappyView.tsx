import logo from '../assets/logo.svg';
import { Plug } from '../components/Plug';

export function HappyView({ fade = false }: { fade?: boolean }) {
  return (
    <div className={'overlay happy' + (fade ? ' replay-in' : '')}>
      <img className="happy-logo" src={logo} alt="Instantiate" />
      <h1>Happy New Year from Instantiate</h1>
      <Plug />
    </div>
  );
}
