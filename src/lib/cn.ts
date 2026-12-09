import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Junta classes; a última utilitária do Tailwind vence. As classes `db-*` passam intactas. */
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
