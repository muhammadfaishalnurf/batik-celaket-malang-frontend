export default function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-xl border border-[#E8C2B5] bg-[#FBEDE8] px-3.5 py-2.5 text-[13px] text-[#8A2F17]">
      {message}
    </div>
  );
}
