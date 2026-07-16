/** Simple CSS loading spinner — used while data is being fetched. */
export function Spinner() {
  return (
    <div className="flex justify-center items-center p-4">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
    </div>
  );
}
