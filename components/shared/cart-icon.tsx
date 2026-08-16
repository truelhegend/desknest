export function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* handle */}
      <path d="M2 3h2l3.6 7.59-1.35 2.44C5.52 14.37 6.48 16 8 16h10" />
      {/* basket body */}
      <path d="M8 16l-1.5 5h13l2-5" />
      {/* wheels */}
      <circle cx="9.5" cy="21.5" r="1.5" />
      <circle cx="17.5" cy="21.5" r="1.5" />
      {/* items inside basket */}
      <path d="M8 11l4.5-4.5" />
      <path d="M13 11l-2-4" />
    </svg>
  );
}
