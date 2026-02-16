import { type HTMLAttributes } from "react";
import styles from "./Card.module.css";

export type CardPadding = "default" | "compact" | "spacious";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  children: React.ReactNode;
}

export function Card({
  padding = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  const paddingClass =
    padding === "compact"
      ? styles.cardCompact
      : padding === "spacious"
        ? styles.cardSpacious
        : "";
  return (
    <div
      className={`${styles.card} ${paddingClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardTitleProps {
  children: React.ReactNode;
}

export function CardTitle({ children }: CardTitleProps) {
  return <h3 className={styles.cardTitle}>{children}</h3>;
}

export interface CardBodyProps {
  children: React.ReactNode;
}

export function CardBody({ children }: CardBodyProps) {
  return <p className={styles.cardBody}>{children}</p>;
}
