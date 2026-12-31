import logo from '../assets/logo.svg';

export function GreetingView() {
  return (
    <div className="overlay greeting">
      <img className="greeting-logo" src={logo} alt="Instantiate" />
      <h1>Have a wonderful and safe 2027!</h1>
      <p>Got an idea for 2027? Build your own app with Instantiate.</p>
      <a href="https://instantiate.com.au" target="_blank" rel="noopener noreferrer">Start building at instantiate.com.au</a>
    </div>
  );
}
