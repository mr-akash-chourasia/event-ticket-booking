export default function LoadingState({ message = 'Loading...' }) {
  return <div className="ui-state" role="status"><span className="ui-spinner" aria-hidden="true" /><span>{message}</span></div>;
}
