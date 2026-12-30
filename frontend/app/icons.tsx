type Name='mark'|'search'|'heart'|'bag'|'user'|'chevron'|'left'|'menu'|'close'|'grid';
export function Icon({name,size=22,filled=false}:{name:Name;size?:number;filled?:boolean}) {
  const paths:Record<Name,React.ReactNode>={
    mark:<><path d="M3 3c7 0 14 4 18 18C8 17 3 10 3 3Z"/><path d="M21 3C8 7 3 14 3 21c7 0 14-4 18-18Z"/><circle cx="12" cy="12" r="7"/></>,
    search:<><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
    heart:<path d="M20.5 8.5c0 4.5-8.5 11-8.5 11S3.5 13 3.5 8.5a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>,
    bag:<><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    user:<><circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7Z"/></>,
    chevron:<path d="m6 9 6 6 6-6"/>,left:<path d="m15 5-7 7 7 7"/>,
    menu:<path d="M3 6h18M3 12h18M3 18h18"/>,close:<path d="m5 5 14 14M19 5 5 19"/>,
    grid:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
