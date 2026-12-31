import logo from '../assets/logo.svg';
import { Plug } from '../components/Plug';

export function HappyView() {
  return (
    <div className="overlay happy">
      <img className="happy-logo" src={logo} alt="Instantiate" />
      <h1>Happy New Year from Instantiate</h1>
      <Plug />
    </div>
  );
}
