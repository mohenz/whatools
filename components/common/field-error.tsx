// 오류는 해당 필드 가까이에 표시하고 해결 방법을 포함한다(Bloom 10.2). 위쪽 입력에 aria-describedby로 연결한다.
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}
