import { type HTMLAttributes } from "react";
import styles from "./PageShell.module.css";

export interface PageShellProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function PageShell({ className = "", children, ...props }: PageShellProps) {
  return (
    <div className={`${styles.shell} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
