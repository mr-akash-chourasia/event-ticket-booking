export default function ErrorState({ title = 'Something went wrong', message, action }) {
  return <div className="ui-state" role="alert"><strong>{title}</strong>{message && <span>{message}</span>}{action}</div>;
}
