import type { Ref } from "react";

/** Um ref só para o mesmo nó: o do componente e o que o app passou. */
export function juntarRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (no: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(no);
      else if (ref) ref.current = no;
    }
  };
}
