import type { ReactNode } from "react"

const shapes = {
  calendar: (
    <>
      <path
        fillRule="evenodd"
        d="M4.3 2h15.4A3.3 3.3 0 0 1 23 5.3v13.4a3.3 3.3 0 0 1-3.3 3.3H4.3A3.3 3.3 0 0 1 1 18.7V5.3A3.3 3.3 0 0 1 4.3 2Zm.2 6a1 1 0 0 0-1 1v9.5a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1Z"
      />
      <path d="M10 9.7h2.1v2H10zm4.1 0h2.1v2h-2.1zm-8.2 3H8v2H5.9zm4.1 0h2.1v2H10zm4.1 0h2.1v2h-2.1zm-8.2 3H8v2H5.9zm4.1 0h2.1v2H10z" />
    </>
  ),
  profile: (
    <path
      fillRule="evenodd"
      d="M12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22Zm0 4.9c-2 0-3.5 1.5-3.5 3.6 0 2.2 1.5 3.8 3.5 3.8s3.5-1.6 3.5-3.8c0-2.1-1.5-3.6-3.5-3.6Zm0 8.9c-2.8 0-5.2 1.2-6 3.1a8.4 8.4 0 0 0 12 0c-.8-1.9-3.2-3.1-6-3.1Z"
    />
  ),
  book: (
    <path d="M11.4 5.1C8.3 2.3 4.7 2 1.5 3.7c-.6.3-.9.8-.9 1.5v15c0 .7.5 1 1.1.7 3.4-1.7 6.7-1.6 9.7.5Zm1.2 0C15.7 2.3 19.3 2 22.5 3.7c.6.3.9.8.9 1.5v15c0 .7-.5 1-1.1.7-3.4-1.7-6.7-1.6-9.7.5Z" />
  ),
  arrow: (
    <path
      d="M3 12h17M13 4.7l7.5 7.3-7.5 7.3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  plus: (
    <path
      d="M12 4.4v15.2M4.4 12h15.2"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  ),
  consumption: (
    <path
      fillRule="evenodd"
      d="M12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22Zm0 4.4C10.6 7.6 7.4 11 7.4 14a4.6 4.6 0 1 0 9.2 0c0-3-3.2-6.4-4.6-8.6Z"
    />
  ),
  bottle: (
    <path
      fillRule="evenodd"
      d="M9 1h6v3l-1 1v2c0 .6.3 1 .9 1.5 2 1.5 3.1 3.2 3.1 5.6V21a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6.9c0-2.4 1.1-4.1 3.1-5.6.6-.5.9-.9.9-1.5V5L9 4Zm2.8 4v2.3c0 1.5-.6 2.3-1.8 3.2-1.3 1-2 2-2 3.6v.9h8v-.9c0-1.6-.7-2.6-2-3.6-1.2-.9-1.8-1.7-1.8-3.2V5ZM8 17v4h8v-4Z"
    />
  ),
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof shapes

export function HydrationIcon({
  name,
  className,
}: {
  name: IconName
  className: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      {shapes[name]}
    </svg>
  )
}
