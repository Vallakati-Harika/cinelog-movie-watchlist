export default function LoadingSpinner() {
  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', width: 36, height: 36, border: '4px solid #ccc', borderTopColor: '#333', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
