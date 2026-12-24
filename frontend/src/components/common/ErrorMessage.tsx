
interface ErrorMessageProps {
  title?: string;
  message: string;
}

export default function ErrorMessage({
  title,
  message,
}: ErrorMessageProps) {
  if (!message) return null;

  return (
    <div className="alert alert--error" role="alert">
      <div>
        {title && <strong>{title}</strong>}
        <p>{message}</p>
      </div>
    </div>
  );
}
