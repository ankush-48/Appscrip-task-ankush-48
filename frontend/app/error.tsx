'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}) {
  return <main className="wrap empty" role="alert">
    <h1>Something went wrong</h1><p>We couldn’t load the collection.</p>
    <button className="solid-btn" onClick={reset}>Try again</button>
  </main>;
}
