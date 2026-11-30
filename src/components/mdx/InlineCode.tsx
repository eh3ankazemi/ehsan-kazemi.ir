import React from "react"

type InlineCodeProps = {
  children: React.ReactNode
}

/**
 * Inline code. Isolated and left-to-right so code stays readable inside Persian (RTL) sentences.
 * @param children - The content of the inline code.
 */
export const InlineCode = ({ children }: InlineCodeProps) => {
  return (
    <code
      dir="ltr"
      className="break-words rounded-md border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[0.875em] text-gray-800 [unicode-bidi:isolate] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
    >
      {children}
    </code>
  )
}
