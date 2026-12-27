export default function LoadingScreen({ message = 'Loading VCET Bus E46 System...' }) {
  return (
    <div className="loading-screen">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}
