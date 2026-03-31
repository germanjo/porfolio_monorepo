export interface CardProps {
  /** Card title */
  title: string;
  /** Card content/body */
  content?: string;
  /** Optional footer content */
  footer?: string;
  /** CSS class for custom styling */
  className?: string;
}

/**
 * Reusable Card component
 * @example
 * ```tsx
 * <Card title="My Card" content="Card content here" />
 * ```
 */
export function Card({ title, content, footer, className = '' }: CardProps) {
  return `
    <div class="card ${className}">
      <h3 class="card-title">${title}</h3>
      ${content ? `<p class="card-content">${content}</p>` : ''}
      ${footer ? `<footer class="card-footer">${footer}</footer>` : ''}
    </div>
  `;
}
