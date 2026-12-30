export default function Loading() {
  return <main className="wrap loading-view" aria-busy="true" aria-label="Loading products">
    <div className="loading-heading"/><div className="product-grid">
      {Array.from({length:6},(_,i)=><div className="loading-card" key={i}/>)}
    </div>
  </main>;
}
