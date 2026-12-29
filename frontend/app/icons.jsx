export function Icon({name,size=22}) {
  const paths = {
    search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    bag:<><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    heart:<path d="M20.5 8.5c0 4.5-8.5 11-8.5 11s-8.5-6.5-8.5-11a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>,
    chevron:<path d="m7 10 5 5 5-5"/>,
    right:<path d="m9 5 7 7-7 7"/>,
    left:<path d="m15 5-7 7 7 7"/>,
    filter:<><path d="M3 6h18M3 12h18M3 18h18"/><path d="M8 4v4M16 10v4M10 16v4"/></>,
    close:<path d="m6 6 12 12M18 6 6 18"/>,
    star:<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
